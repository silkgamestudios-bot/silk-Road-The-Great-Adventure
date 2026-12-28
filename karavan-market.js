'use strict';
/* Karavan Online · MERCADO KARAVAN (jugador ↔ jugador, de WALLET A WALLET, SIN custodia) · v610 (v611: requisitos y topes para vender · v612: oro y compra por partes)
   El comprador paga con KARAVAN DIRECTO a la wallet del vendedor. El juego NO recibe, NO guarda y NO mueve dinero: no tiene llaves,
   no firma y no acuña. Solo hace dos cosas: (1) retiene el ARTÍCULO del juego en garantía mientras alguien lo está pagando y
   (2) LEE la cadena de Solana; cuando ve el pago real (finalizado) en la wallet del vendedor, entrega el artículo al comprador, una sola vez.

   Flujo
   1. El vendedor registra su «wallet de cobro» (una dirección de Solana). Si la cambia, la nueva espera un tiempo (por defecto 24 h)
      antes de poder usarse en anuncios nuevos: así, si le roban la cuenta del juego, el ladrón no puede cobrar al instante.
   2. Publica un objeto/mascota/boleto/gemas con precio en KARAVAN. El artículo queda en garantía en el servidor y el anuncio guarda
      una FOTO de la wallet con la que se publicó (cambiarla después no redirige ventas ya publicadas).
   3. El comprador pulsa Comprar: se reserva el anuncio y se crea una orden con monto exacto, una referencia única de Solana Pay y
      un tiempo para pagar. Paga desde su wallet (botón o QR; sin comisión también puede ser a mano).
   4. El servidor mira la cadena: por la referencia (Solana Pay) y, si la wallet del comprador no la envió, por la wallet del vendedor
      + monto exacto + ventana de tiempo. Comprueba mint, destinatario, éxito y finalidad y entrega. Cada firma se usa UNA sola vez.
   Lo raro (monto menor, pago tardío con el artículo ya vendido, dos órdenes iguales…) va a la lista de revisión del GM.

   APAGADO DE FÁBRICA: modo 0 apagado · 1 solo master y «probadores» (hasta 10 personajes que el GM nombra, para probar con una 2.ª cuenta) · 2 todos (Zona GM › ◎ Mercado KARAVAN).
   La red, el mint y el RPC salen de las MISMAS variables de entorno del pago de gemas (KVT_*): este módulo no agrega ninguna.
   COMISIÓN (v610): el Mercado cobra una comisión EN KARAVAN solo sobre las ventas entre jugadores (por defecto 3 %; el GM la fija de 0 a 10 %).
   El comprador paga el precio publicado en UNA sola transacción con DOS pagos: el resto (97 %) directo a la wallet del vendedor y la comisión
   (3 %) a la wallet de tesorería. La transacción la ARMA el servidor SIN firmar (karavan-txreq.js) y la firma la wallet del comprador mediante
   una «solicitud de transacción» de Solana Pay: o se hacen los dos pagos o no se hace ninguno. El servidor sigue SIN llaves, SIN firmar y SIN
   mover dinero. Con comisión 0 % todo funciona como en la v609 (transferencia simple, sirve cualquier wallet).
   v611 · PARA VENDER (comprar solo pide el 👑 Plan Jugador): cuenta con el nivel mínimo (por defecto 6) y la antigüedad mínima (3 días), Plan Jugador activo y,
   si el GM lo pide, cuenta ligada a Google. UNA wallet de cobro = UNA cuenta (una wallet que dejó una cuenta no la puede usar otra durante 30 días).
   TOPES DIARIOS por cuenta (ventana móvil de 24 h; 0 = sin tope): artículos publicados (5; 2 durante los primeros 30 días de la cuenta) y KARAVAN publicados
   (sin tope hasta que el GM lo fije al lanzar el token). Master y probadores (en modo «solo master y probadores») quedan fuera para poder probar.
   v612 · ORO y COMPRA POR PARTES. El oro del juego también se vende por KARAVAN: queda en garantía en el servidor (sale de tu oro al publicar y vuelve si retiras
   el anuncio) y llega al comprador cuando el servidor ve el pago en la cadena. Gemas, boletos y oro se pueden comprar POR PORCIONES: el vendedor lo permite al
   publicar (activado por defecto) y el comprador elige cuántas unidades quiere. Reglas: la compra mínima es el «mp» % del lote original (10 % de fábrica; 100 =
   solo el lote entero) y lo que queda después de una compra debe ser 0 o al menos ese mínimo (nunca quedan migajas); comprar TODO lo que queda libre siempre se
   puede. El precio de n unidades sale del precio del lote ORIGINAL: piso(…) hacia arriba al grano más pequeño de KARAVAN (ceil(precio × n / unidades)), así que
   la suma de las porciones nunca baja del precio del lote y solo lo pasa por el redondeo (menos de una millonésima de KARAVAN por porción). Varias personas pueden
   tener cada una su porción en pago a la vez: las unidades que esperan pago (o están en el margen de pagos en camino) NO se pueden vender a otro. Cada porción es
   su propia orden con su propia comisión (3 %). Tope diario por cuenta de oro puesto en venta (dgold; 1,000,000 de fábrica; 0 = sin tope). */
const crypto=require('crypto');
const U=require('./karavan-token').util;
const TXQ=require('./karavan-txreq');

module.exports=function(S,E,X){
X=X||{};
const {KV,MK}=X,LM=X.LM||null,C=KV.chain,DB=S.DB,log=S.log,now=()=>Date.now(),err=e=>({e});
const SCAN_MS=Math.max(1500,+process.env.KVT_SCAN_MS||6000),IDLE_MS=120000;
const DUP=10*60000,LATE=30*60000,KEEP=7*864e5,MAXLIVE=200,MAXREV=300,MAXSALES=400,MINU_T=30*60000;
const KINDS=['it','pet','tk','gem','gold'],FUNG=['tk','gem','gold'],MAXTP=10;   /* MAXTP: probadores que ven el mercado en modo «solo master» · FUNG: se pueden comprar por porciones */
const MINGOLD=1000,MAXGOLD=1e12;   /* v612: el oro se publica desde 1,000 (hasta un billón) */
const SYS='11111111111111111111111111111111';
const NOWALLET=new Set([SYS,U.TOKEN_PROGRAM,U.ATA_PROGRAM,'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb','ComputeBudget111111111111111111111111111111','So11111111111111111111111111111111111111112','Stake11111111111111111111111111111111111111','Vote111111111111111111111111111111111111111','BPFLoaderUpgradeab1e11111111111111111111111','MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr','SysvarRent111111111111111111111111111111111','SysvarC1ock11111111111111111111111111111111']);
const PAYP='/kvm-pay/',MAXRQ=12,RLN=40,BHMS=()=>(process.env.KVM_BH_MS!=null&&process.env.KVM_BH_MS!==''&&+process.env.KVM_BH_MS>=0)?+process.env.KVM_BH_MS:8000;   /* KVM_BH_MS: solo para pruebas */
const MAXTOK=10n**12n;                      /* precio máximo: un billón de KARAVAN (el suministro del token es mucho mayor que eso) */
const D=()=>{const d=DB.kvm=DB.kvm||{};d.l=d.l||{};d.o=d.o||{};d.s=d.s||{};d.w=d.w||{};d.tx=d.tx||{};d.bx=d.bx||{};d.wh=d.wh||{};d.rv=Array.isArray(d.rv)?d.rv:[];return d};
const DEFS={m:0,ttl:15,gr:5,wcd:24,vip:1,maxl:15,fee:300,lv:6,age:3,gg:0,dmax:5,dnew:2,dold:30,dtok:0,mp:10,dgold:1000000,go:0};   /* v616: go = ¿se puede PUBLICAR oro? 0 = cerrado de fábrica (se abre desde la Zona GM cuando termine el refuerzo de la economía) */   /* v612: valores de FÁBRICA (fee en centésimas de %: 300 = 3 %) */
function cfg(){const o=(DB.cfg&&DB.cfg.kvm)||{},F=DEFS,n=(v,d,lo,hi)=>{v=(v==null||v==='')?NaN:+v;return Number.isFinite(v)?Math.min(hi,Math.max(lo,Math.round(v))):d};
 return{m:n(o.m,F.m,0,2),ttl:n(o.ttl,F.ttl,5,60),gr:n(o.gr,F.gr,0,30),wcd:n(o.wcd,F.wcd,0,168),vip:n(o.vip,F.vip,0,1),maxl:n(o.maxl,F.maxl,1,50),fee:n(o.fee,F.fee,0,1000),
  lv:n(o.lv,F.lv,1,1200),age:n(o.age,F.age,0,365),gg:n(o.gg,F.gg,0,1),dmax:n(o.dmax,F.dmax,0,1000),dnew:n(o.dnew,F.dnew,0,1000),dold:n(o.dold,F.dold,0,365),dtok:n(o.dtok,F.dtok,0,1e12),
  mp:n(o.mp,F.mp,1,100),dgold:n(o.dgold,F.dgold,0,1e12),go:n(o.go,F.go,0,1),tp:(Array.isArray(o.tp)?o.tp:[]).map(x=>String(x).slice(0,60)).filter(Boolean).slice(0,MAXTP)}}
const visible=u=>{const c=cfg();return c.m===2||(c.m===1&&(!!S.isMaster(u)||c.tp.includes(prim(u))))};
const prim=u=>{try{return E.prim(u)}catch(e){return u}};
function uidByNm(raw){const n=String(raw||'').trim().toLowerCase().slice(0,40);if(!n)return '';let id='';try{id=E.uidByName(n)||''}catch(e){}
 if(!id){const A=(S.ECO&&S.ECO.acc)||{};for(const k in A){const q=A[k];if(q&&[q.nm,q.pn].some(x=>x&&String(x).toLowerCase()===n)){id=k;break}}}
 if(!id&&S.ECO&&S.ECO.acc&&S.ECO.acc[String(raw)])id=String(raw);return id?prim(id):''}
const nmOf=u=>{const a=E.acct(u);return String((a&&(a.nm||a.pn))||'Jugador').slice(0,24)};
const short=w=>w?String(w).slice(0,4)+'…'+String(w).slice(-4):'';
/* ---------- comisión ---------- */
const fmtU=(x,dec)=>U.commas(U.fmtUnits(x,dec==null?C.dec():dec));
const pctTxt=b=>{b=b|0;return b%100===0?String(b/100):(b/100).toFixed(2).replace(/0+$/,'').replace(/\.$/,'')};   /* 300 → «3», 250 → «2.5» */
const split=(tot,bps)=>{const t=BigInt(tot),f=bps>0?t*BigInt(bps)/10000n:0n;return{tot:t,fee:f,sel:t-f}};          /* comisión = piso(precio × bps / 10000); el vendedor recibe el resto */
const parts=o=>{const t=BigInt(o.a),f=o.fa?BigInt(o.fa):0n;return{tot:t,fee:f,sel:o.sa?BigInt(o.sa):t-f}};
const hasFee=o=>!!(o&&o.tk&&o.fa&&o.fa!=='0');
const newTk=()=>crypto.randomBytes(16).toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
/* dirección pública del servidor para el enlace de «solicitud de transacción» (debe ser https). En Render la da la plataforma sola (RENDER_EXTERNAL_URL). */
function pubBase(){const b=String(process.env.KVM_PUBLIC_URL||process.env.RENDER_EXTERNAL_URL||'').trim().replace(/\/+$/,'');
 if(/^https:\/\/[A-Za-z0-9][A-Za-z0-9.\-]*(:\d{1,5})?$/.test(b))return b;
 if(process.env.KVM_TEST_HTTP==='1'&&/^http:\/\/(127\.0\.0\.1|localhost)(:\d{1,5})?$/.test(b))return b;return ''}
const GRMS=()=>(process.env.KVM_GR_MS!=null&&process.env.KVM_GR_MS!==''&&+process.env.KVM_GR_MS>=0)?+process.env.KVM_GR_MS:cfg().gr*60000;   /* KVM_GR_MS y KVM_TTL_MS: solo para pruebas */
const TTLMS=()=>+process.env.KVM_TTL_MS>=2000?+process.env.KVM_TTL_MS:cfg().ttl*60000;
const vipOk=u=>{try{const a=E.acct(u);return !!(S.isMaster(u)||(a&&a.vip>now()))}catch(e){return false}};
const ex=(kind,v)=>'https://solscan.io/'+kind+'/'+v+(C.test?'?cluster=devnet':'');
/* ---------- v611: requisitos para VENDER, una wallet por cuenta y topes diarios ---------- */
const DAYMS=864e5,WHOLD=30*DAYMS,fmtN=x=>U.commas(String(Math.round(+x||0)));
const exempt=u=>{const c=cfg();return !!S.isMaster(u)||(c.m===1&&c.tp.includes(prim(u)))};   /* el master y los probadores (solo en modo 1) pueden probar sin esperar 3 días */
const isYoung=(u,c)=>E.acctAge(u)<c.dold*DAYMS;
const capNow=(u,c)=>isYoung(u,c)?c.dnew:c.dmax;
function sellBase(u){const c=cfg();if(exempt(u))return '';
 const lv=E.maxLv(u);if(lv<c.lv)return 'Para vender en el Mercado KARAVAN tu cuenta necesita llegar al Nivel '+c.lv+' (ahora tiene Nivel '+lv+')';
 const ag=E.acctAge(u);if(ag<c.age*DAYMS){const f=Math.max(1,Math.ceil((c.age*DAYMS-ag)/DAYMS));return 'Tu cuenta necesita al menos '+c.age+' día'+(c.age===1?'':'s')+' de antigüedad para vender: te '+(f===1?'falta 1 día':'faltan '+f+' días')}
 if(c.gg){const A=S.ACC&&S.ACC[prim(u)];if(!(A&&A.gs))return 'Para vender en el Mercado KARAVAN tu cuenta debe estar ligada a Google (vincúlala en tu cuenta)'}
 return ''}
function sellCap(u,pu,k,q){const c=cfg();if(!LM||exempt(u))return '';
 const cp=capNow(u,c);
 if(cp>0){const n=Math.round(LM.used(u,'kvn'));if(n>=cp){LM.ctr('bks');return 'Tope diario: tu cuenta puede publicar '+cp+' artículo'+(cp===1?'':'s')+' cada 24 h'+(isYoung(u,c)?' (durante los primeros '+c.dold+' días de la cuenta el tope es menor)':'')+'. Hoy ya publicaste '+n+'. Podrás publicar otro en '+LM.waitTxt(LM.wait(u,'kvn'))+'.'}}
 if(c.dtok>0){const t=LM.used(u,'kvt'),pr=Number(U.fmtUnits(pu,C.dec()));if(t+pr>c.dtok+1e-9){LM.ctr('bks');const left=Math.max(0,c.dtok-t);
  return 'Tope diario en KARAVAN: tu cuenta puede publicar hasta '+fmtN(c.dtok)+' KARAVAN cada 24 h (ya publicaste '+fmtN(t)+'). '+(left>0?'Hoy puedes publicar hasta '+fmtN(left)+' KARAVAN más, o esperar '+LM.waitTxt(LM.wait(u,'kvt'))+'.':'Podrás publicar de nuevo en '+LM.waitTxt(LM.wait(u,'kvt'))+'.')}}
 if(k==='gold'&&c.dgold>0){const t=LM.used(u,'kvg'),qq=int(q);if(t+qq>c.dgold){LM.ctr('bks');const left=Math.max(0,c.dgold-t);
  return 'Tope diario de oro: tu cuenta puede poner en venta hasta '+fmtN(c.dgold)+' 🪙 de oro cada 24 h (ya publicaste '+fmtN(t)+'). '+(left>0?'Hoy puedes publicar hasta '+fmtN(left)+' 🪙 más, o esperar '+LM.waitTxt(LM.wait(u,'kvg'))+'.':'Podrás publicar de nuevo en '+LM.waitTxt(LM.wait(u,'kvg'))+'.')+' Retirar un anuncio no devuelve el cupo.'}}
 return ''}
/* una wallet de cobro = una cuenta: la usa otra cuenta ahora, o la dejó hace menos de 30 días */
function walletOwner(a,p){const d=D();for(const q in d.w){if(q!==p&&d.w[q]&&d.w[q].a===a)return q}
 const h=d.wh[a];if(h&&h.p&&h.p!==p&&now()-h.t<WHOLD)return h.p;return ''}
function sellInfo(u){const c=cfg(),why=sellBase(u),ag=E.acctAge(u);
 return{ok:why?0:1,why,lv:c.lv,age:c.age,gg:c.gg,cap:capNow(u,c),young:isYoung(u,c)?1:0,old:c.dold,dtok:c.dtok,used:LM?Math.round(LM.used(u,'kvn')):0,usedT:LM?Math.round(LM.used(u,'kvt')):0,myLv:E.maxLv(u),myAge:isFinite(ag)?Math.floor(ag/DAYMS):9999,ex:exempt(u)?1:0,dg:c.dgold,go:(c.go||exempt(u))?1:0,usedG:LM?Math.round(LM.used(u,'kvg')):0}}
function gate(u,write){
 if(!visible(u))return err('El Mercado KARAVAN aún no está disponible');
 if(!C.ready())return err('El Mercado KARAVAN no está listo ahora mismo: intenta de nuevo en unos minutos');
 if(write&&cfg().vip&&!vipOk(u))return err('Para comerciar en el Mercado KARAVAN necesitas un 👑 Plan Jugador activo');
 return null}
function inbox(u,m,k){const b=D().bx,p=prim(u);const l=b[p]=b[p]||[];l.unshift({t:now(),m:String(m).slice(0,260),k:k||''});if(l.length>80)l.length=80;S.dirty();
 try{S.push(u,{t:'note',m:String(m).slice(0,200)})}catch(e){}}
/* ---------- v612: oro y COMPRA POR PARTES ---------- */
const int=x=>Math.floor(+x)||0;                                                  /* ojo: el oro llega a billones, no usar «|0» */
const isF=k=>FUNG.includes(k);                                                    /* gemas, boletos y oro se pueden comprar por porciones */
const isPart=L=>!!(L&&L.pt===1&&isF(L.k));                                        /* anuncio que acepta porciones (lo permitió el vendedor al publicar) */
const qOf=L=>isF(L.k)?int(L.q):1;                                                 /* unidades que quedan en el anuncio (objetos y mascotas: 1) */
const q0Of=L=>int(L.q0)||qOf(L);
const portionPrice=(L,n)=>{const tot=BigInt(L.pu),q0=BigInt(q0Of(L)),k=BigInt(int(n));return k>=q0?tot:(tot*k+q0-1n)/q0};   /* n unidades: precio del lote ORIGINAL × n / unidades, redondeado hacia ARRIBA */
const minUnits=L=>{const q0=BigInt(q0Of(L));return Math.max(1,Number((q0*BigInt(cfg().mp)+99n)/100n))};                       /* compra mínima: mp % del lote original (hacia arriba) */
const holds=(o,t)=>o.st==='p'?t<o.x:(o.st==='exp'&&t<o.x+GRMS());                  /* una orden retiene sus unidades mientras espera el pago (+ el margen de pagos en camino) */
function heldBy(t){const m={},d=D();for(const id in d.o){const o=d.o[id];if(o.pa&&o.st!=='paid'&&holds(o,t))m[o.lid]=(m[o.lid]||0)+int(o.n)}return m}
function heldOf(L,t,exc){let n=0;const d=D();for(const id in d.o){const o=d.o[id];if(o.pa&&o.st!=='paid'&&o.lid===L.id&&o.id!==exc&&holds(o,t))n+=int(o.n)}return n}
const freeOf=(L,t,exc)=>Math.max(0,qOf(L)-heldOf(L,t,exc));                       /* unidades libres (sin contar las de la orden «exc») */
const nOk=(n,fr,mn)=>n>=1&&n<=fr&&(n===fr||(n>=mn&&fr-n>=mn));                    /* comprar TODO lo libre siempre se puede; si no, la compra y el resto deben ser ≥ mínimo */
const canDel=(o,L)=>!!(o&&L&&o.st!=='paid'&&(o.pa?freeOf(L,now(),o.id)>=int(o.n):((L.st==='r'&&L.oid===o.id)||(L.st==='o'&&!L.oid))));
function desc(L,n){const q=n==null?qOf(L):int(n);if(L.k==='gem')return q+' 💎 gemas';if(L.k==='gold')return fmtN(q)+' 🪙 de oro';if(L.it)return L.it.n||'Objeto';if(L.pet)return '🐾 '+(L.pet.n||L.pet.nm||'Mascota');if(L.tk)return '🎫 '+q+'× boleto '+L.tk;return 'Artículo'}

/* ---------- precio ---------- */
function parsePrice(str,dec){
 const s=String(str==null?'':str).trim().replace(',','.');
 if(!/^\d{1,13}(\.\d+)?$/.test(s))throw new Error('Escribe el precio en KARAVAN (por ejemplo 150000 o 1250.5)');
 const fr=(s.split('.')[1]||'');if(fr.length>dec)throw new Error('KARAVAN solo admite '+dec+' decimal'+(dec===1?'':'es')+(dec===0?' (usa números enteros)':''));
 const u=U.parseDec(s,dec);if(u<10n**BigInt(dec))throw new Error('El precio mínimo es 1 KARAVAN');if(u>MAXTOK*10n**BigInt(dec))throw new Error('El precio máximo es 1,000,000,000,000 KARAVAN');return u}
/* equivalente aproximado en USD (solo informativo): el precio de mercado cambia, lo que vale es la cantidad de KARAVAN */
function usdOf(pu,dec){try{const px=C.usd();if(!px.ok)return '';const v=BigInt(pu)*px.p/(10n**BigInt(dec+12));  /* → USD × 1e6 */
 const n=Number(v)/1e6;return n>=0.01?n.toFixed(2):(n>0?'<0.01':'0')}catch(e){return ''}}

/* ---------- wallet de cobro ---------- */
async function checkWallet(a){
 if(!U.isKey(a))return err('Esa no parece una dirección de wallet de Solana (son de 32 a 44 letras y números, sin espacios)');
 if(NOWALLET.has(a)||a===C.mint||a===C.treasury)return err('Esa dirección no sirve como wallet de cobro');
 if(!U.onCurve(U.b58dec(a)))return err('Esa dirección no es una wallet normal (parece la cuenta de un token). Copia la dirección de TU wallet (Phantom, Solflare, Backpack…), la que ves en «Recibir».');
 let v=null;try{const r=await C.rpc('getAccountInfo',[a,{encoding:'base64',commitment:C.commit,dataSlice:{offset:0,length:0}}]);v=r&&r.value}catch(e){return err('No pude comprobar esa wallet en la red ahora mismo: intenta de nuevo en un minuto')}
 if(v&&v.owner!==SYS)return err('Esa dirección pertenece a un programa o a una cuenta de token, no a una wallet normal. Copia la dirección de TU wallet (la de «Recibir»).');
 return{ok:1,fresh:!v}}
function myWallet(u){const w=D().w[prim(u)];if(!w||!w.a)return null;const t=now();return{a:w.a,s:short(w.a),ok:w.ok||0,wait:Math.max(0,(w.ok||0)-t),ex:ex('account',w.a)}}

/* ---------- vistas ---------- */
function view(L,u,cx){cx=cx||{};const mine=prim(L.u)===prim(u),dec=C.dec(),fb=cfg().fee,part=isPart(L),q=qOf(L),cur=part?portionPrice(L,q):BigInt(L.pu),sp=split(cur,fb);
 const hd=part?int((cx.hm||heldBy(now()))[L.id]):0,fr=part?Math.max(0,q-hd):(L.st==='o'?q:0),me=cx.me===undefined?mineActive(u):cx.me;
 /* pu/puF/usd = precio de lo que queda del anuncio; p0 y q0 = precio y unidades del lote ORIGINAL (con ellos el cliente calcula el precio de cada porción igual que el servidor) */
 return{id:L.id,k:L.k,d:desc(L),pu:cur.toString(),puF:U.commas(U.fmtUnits(cur,dec)),fb,fp:pctTxt(fb),feF:sp.fee>0n?fmtU(sp.fee,dec):'',rcF:fmtU(sp.sel,dec),usd:usdOf(cur,dec),sn:L.nm,mine:mine?1:0,st:part?(fr>0?'o':'r'):L.st,ts:L.ts,it:L.it||null,pet:L.pet||null,tk:L.tk||'',q:isF(L.k)?q:0,ws:short(L.w),
  buy:part?(me&&me.lid===L.id?1:0):(L.b&&prim(L.b)===prim(u)?1:0),pt:part?1:0,q0:part?q0Of(L):q,p0:String(L.pu),fr,hd,mn:part?minUnits(L):0}}
function payUrl(o,full){if(o.tk){const b=pubBase();return b?'solana:'+b+PAYP+o.tk:''}   /* con comisión: «solicitud de transacción» (el servidor arma el pago doble) */
 const amt=U.fmtUnits(o.a,o.dec);return 'solana:'+o.dest+'?amount='+encodeURIComponent(amt)+'&spl-token='+C.mint+'&reference='+o.ref+'&label='+encodeURIComponent(full?'Karavan Online':'Karavan')+(full?'&message='+encodeURIComponent(String(o.d||'').replace(/[^\p{L}\p{N} ·.\-+]/gu,'').slice(0,40)):'')}
function oview(o){const t=now(),live=o.st==='p'&&t<o.x,st=o.st==='paid'?'paid':o.st==='x'?'x':(live?'p':'exp'),amt=U.fmtUnits(o.a,o.dec);
 return{id:o.id,lid:o.lid,d:o.d,n:o.n||0,pa:o.pa|0,st,amt,amtF:U.commas(amt),sym:'KARAVAN',ref:o.ref,to:o.dest,ws:short(o.dest),sn:o.sn,mint:C.mint,url:payUrl(o,true),qr:payUrl(o,false),left:live?Math.max(0,o.x-t):0,ttl:o.x-o.t,test:C.test,cl:C.cluster,tx:o.tx||'',exw:ex('account',o.dest),fee:hasFee(o)?(()=>{const P=parts(o);return{p:pctTxt(o.fb),sa:U.fmtUnits(P.sel,o.dec),saF:fmtU(P.sel,o.dec),fa:U.fmtUnits(P.fee,o.dec),faF:fmtU(P.fee,o.dec),tr:short(C.treasury),ext:ex('account',C.treasury)}})():null}}
const mineActive=u=>{const d=D(),p=prim(u),t=now();for(const id in d.o){const o=d.o[id];if(o.st==='p'&&t<o.x&&prim(o.b)===p)return o}return null};
function usedAmts(dest,t){const s=new Set(),d=D();for(const id in d.o){const o=d.o[id];if(o.dest!==dest||o.st==='paid')continue;if(t<o.x+LATE)s.add(o.a)}return s}

/* ---------- liberar reservas vencidas ---------- */
function strike(u){try{const a=E.acct(u);const s=a.kvmS=a.kvmS&&typeof a.kvmS==='object'?a.kvmS:{n:0,t:0};s.n=(s.n|0)+1;s.t=now()}catch(e){}}
function sweep(){const d=D(),t=now();let ch=0;
 for(const id in d.o){const o=d.o[id];
  if(o.st==='p'&&t>=o.x){o.st='exp';ch=1;strike(o.b)}
  const L=d.l[o.lid];
  if(L&&L.st==='r'&&L.oid===o.id&&o.st!=='paid'&&o.st!=='p'&&t>=o.x+GRMS()){L.st='o';delete L.oid;delete L.b;ch=1}   /* su tiempo + el margen para pagos en camino se acabó */
  if(o.st!=='paid'&&t>o.x+KEEP){delete d.o[id];ch=1}}
 for(const id in d.l){const L=d.l[id];if(L.st==='r'){const o=d.o[L.oid];if(!o||o.st==='paid'){L.st='o';delete L.oid;delete L.b;ch=1}}}
 const k=Object.keys(d.tx);if(k.length>20000){k.sort((a,b)=>d.tx[a].t-d.tx[b].t).slice(0,k.length-15000).forEach(x=>delete d.tx[x]);ch=1}
 for(const k of Object.keys(d.wh)){if(!d.wh[k]||t-d.wh[k].t>=WHOLD){delete d.wh[k];ch=1}}
 const sk=Object.keys(d.s);if(sk.length>MAXSALES){sk.sort((a,b)=>d.s[a].t-d.s[b].t).slice(0,sk.length-MAXSALES+50).forEach(x=>delete d.s[x]);ch=1}
 if(ch)S.dirty()}

const ops={};
ops['kvm.cfg']=(u)=>{
 if(!visible(u))return{ok:1,on:0};
 const c=cfg(),rdy=C.ready();
 return{ok:1,on:1,rdy:rdy?1:0,why:S.isMaster(u)?(rdy?'':C.why()):'',test:C.test,cl:C.cluster,sym:'KARAVAN',mint:C.mint,dec:C.dec(),ttl:c.ttl,wcd:c.wcd,vip:c.vip,vipOk:vipOk(u)?1:0,maxl:c.maxl,mp:c.mp,mg:MINGOLD,fb:c.fee,fp:pctTxt(c.fee),w:myWallet(u),exm:ex('token',C.mint),sell:sellInfo(u)}};

ops['kvm.wallet.set']=async(u,m)=>{
 const g=gate(u,false);if(g)return g;
 const a=String(m.a||'').trim(),a2=String(m.a2||'').trim();
 if(!a)return err('Pega la dirección de tu wallet');if(a!==a2)return err('Las dos direcciones no son iguales: copia y pega la misma en los dos cuadros');
 const d=D(),p=prim(u),old=d.w[p],t=now();
 if(old&&old.a===a)return{ok:1,same:1,w:myWallet(u)};
 if(walletOwner(a,p))return err('Esa wallet ya está registrada en otra cuenta de Karavan Online. Cada wallet de cobro solo puede usarse en una cuenta (si es tuya y perdiste el acceso a la otra cuenta, avisa al GM).');
 const acc=E.acct(u);acc.kvmW=(acc.kvmW||[]).filter(x=>t-x<864e5);if(acc.kvmW.length>=4)return err('Cambiaste la wallet muchas veces hoy: espera un poco');
 const r=await checkWallet(a);if(r.e)return r;
 if(r.fresh&&!m.cf)return{ok:1,need:1,msg:'Esa wallet todavía no tiene movimientos en la red. Si la copiaste de tu wallet, está bien (las wallets nuevas no tienen). Si la escribiste a mano, revisa que no tenga errores: los KARAVAN enviados a una dirección equivocada NO se pueden recuperar. ¿Seguro que es tu wallet?'};
 const c=cfg(),first=!old;
 if(old&&old.a)d.wh[old.a]={p,t};   /* v611: la wallet que dejas queda 30 días sin poder usarla otra cuenta */
 d.w[p]={a,t,p:old?old.a:'',ok:first?t:t+c.wcd*3600000,by:u};acc.kvmW.push(t);S.dirty();
 inbox(u,first?'👛 Registraste tu wallet de cobro '+short(a)+'. Ya puedes publicar en el Mercado KARAVAN.':'👛 Cambiaste tu wallet de cobro a '+short(a)+'. Por seguridad podrás publicar con ella en '+c.wcd+' h; tus anuncios anteriores siguen cobrando en la wallet con la que se publicaron. Si no fuiste tú, avisa al GM.','w');
 log('[kvm] '+nmOf(u)+(first?' registra':' cambia')+' wallet de cobro '+short(a));
 return{ok:1,w:myWallet(u),first:first?1:0}};

ops['kvm.list']=(u,m)=>{
 const g=gate(u,false);if(g)return g;sweep();
 const k=String(m.k||''),cx={hm:heldBy(now()),me:mineActive(u)};const l=Object.values(D().l).filter(L=>!k||L.k===k).sort((a,b)=>b.ts-a.ts).slice(0,200).map(L=>view(L,u,cx));
 return{ok:1,l,dec:C.dec(),test:C.test}};

function escrow(u,m,k,id,pu,w){
 const base={id,u,nm:nmOf(u),pu:pu.toString(),w,ts:now(),st:'o',k},pt=isF(k)&&!(m.pt!=null&&['0','false','no','off'].includes(String(m.pt).toLowerCase()))?1:0;   /* por partes: activado salvo que el vendedor lo apague */
 if(k==='gem'){const a=E.acct(u),q=Math.floor(+m.q);if(!(q>=1&&q<=1e6))return err('Cantidad de gemas inválida');if(E.gTot(a)<q)return err('No tienes tantas gemas');
  if(!E.spendGems(a,q,false,'Puestas en el Mercado KARAVAN'))return err('Saldo insuficiente');
  D().l[id]=Object.assign(base,{k:'gem',q,q0:q,pt});E.pushEnt(u);return{ok:1}}
 if(k==='gold'){const a=E.acct(u),q=Math.floor(+m.q);if(!(q>=MINGOLD&&q<=MAXGOLD))return err('El oro se publica desde '+fmtN(MINGOLD)+' 🪙 en adelante (y hasta '+fmtN(MAXGOLD)+')');
  if(E.avail(a,'gold')<q)return err('No tienes tanto oro (sincroniza e inténtalo de nuevo)');
  E.deliver(u,{gold:-q,note:'📢 Oro puesto en el Mercado KARAVAN: −'+fmtN(q)+' 🪙 (queda en garantía hasta que se venda o lo retires)'});
  D().l[id]=Object.assign(base,{k:'gold',q,q0:q,pt});return{ok:1}}
 const r=MK.ops['offer.new'](u,Object.assign({},m,{kind:k,p:1,cur:''}));if(!r||r.e)return r||err('No se pudo publicar');
 const o=DB.offers&&DB.offers[r.id];if(!o)return err('No se pudo publicar');
 delete DB.offers[r.id];try{S.bc('offers',r.id,o,null)}catch(e){}
 const q={};if(o.q)q.q=o.q;if(k==='tk'){q.q0=int(o.q);q.pt=pt}D().l[id]=Object.assign(base,{it:o.it,pet:o.pet,tk:o.tk,pv:o.pv,ec:o.ec,wh:o.wh},q,{k});return{ok:1}}

ops['kvm.sell']=(u,m)=>{
 const g=gate(u,true);if(g)return g;sweep();
 const k=String(m.kind||'');if(!KINDS.includes(k))return err('Tipo de artículo no válido');
 if(k==='gold'&&!cfg().go&&!exempt(u)){if(LM)LM.ctr('bks');return err('La venta de oro por KARAVAN abre pronto. Mientras tanto puedes vender objetos, mascotas, boletos y gemas.')}   /* v616: interruptor del oro (el master y los probadores en «solo yo» pueden probar) */
 {const rq=sellBase(u);if(rq){if(LM)LM.ctr('bks');return err(rq)}}   /* v611: nivel, antigüedad y (opcional) Google */
 const c=cfg(),w=D().w[prim(u)];if(!w||!w.a)return err('Primero registra tu wallet de cobro (pestaña «👛 Mi wallet»)');
 if((w.ok||0)>now())return err('Tu wallet nueva se podrá usar para publicar en '+Math.ceil((w.ok-now())/3600000)+' h (medida de seguridad por el cambio)');
 let pu;try{pu=parsePrice(m.price,C.dec())}catch(e){return err(e.message)}
 const qq=k==='gold'?int(m.q):0;if(k==='gold'&&!(qq>=MINGOLD&&qq<=MAXGOLD))return err('El oro se publica desde '+fmtN(MINGOLD)+' 🪙 en adelante (y hasta '+fmtN(MAXGOLD)+')');   /* v612: primero se valida la cantidad, después el tope diario */
 {const cp=sellCap(u,pu,k,qq);if(cp)return err(cp)}   /* v611: topes diarios por cuenta */
 const p=prim(u);if(Object.values(D().l).filter(L=>prim(L.u)===p).length>=c.maxl)return err('Máximo '+c.maxl+' anuncios activos');
 const a=E.acct(u);a.kvmN=(a.kvmN||[]).filter(x=>now()-x<600000);if(a.kvmN.length>=12)return err('Demasiadas publicaciones seguidas: espera unos minutos');
 const id='v'+E.rid(7),r=escrow(u,m,k,id,pu,w.a);if(r.e)return r;a.kvmN.push(now());S.dirty();
 if(LM){LM.ctr('kvp');if(!exempt(u)){LM.add(u,'kvn',1);LM.add(u,'kvt',Number(U.fmtUnits(pu,C.dec())))}if(k==='gold'){const gq=int(D().l[id].q);LM.ctr('kvg',gq);if(!exempt(u))LM.add(u,'kvg',gq)}}   /* v611: cuenta contra el tope diario (aunque luego lo cancele) */
 log('[kvm] '+nmOf(u)+' publica '+desc(D().l[id])+' por '+U.fmtUnits(pu,C.dec())+' KARAVAN → '+short(w.a)+(D().l[id].pt===1?' · por partes (mínimo '+fmtN(minUnits(D().l[id]))+')':''));
 return{ok:1,id,ent:E.ent(u)}};

ops['kvm.cancel']=(u,m)=>{sweep();const id=String(m.id||''),L=D().l[id];if(!L||prim(L.u)!==prim(u))return err('No es tu anuncio');
 if(isPart(L)){const h=heldOf(L,now());if(h>0)return err('Alguien está pagando '+fmtN(h)+' de este anuncio: espera unos minutos y podrás retirar lo que quede')}
 else if(L.st!=='o')return err('Alguien lo está pagando: espera unos minutos');
 if(L.k==='gem'){const a=E.acct(L.u);a.gem.own+=int(L.q);E.glAdd(a,int(L.q),'Anuncio del Mercado KARAVAN retirado');E.pushEnt(L.u)}
 else if(L.k==='gold')E.deliver(L.u,{gold:int(L.q),note:'↩️ Oro devuelto: retiraste tu anuncio del Mercado KARAVAN (+'+fmtN(L.q)+' 🪙)'});
 else MK.giveBack(L);
 delete D().l[id];S.dirty();return{ok:1,ent:E.ent(u)}};

ops['kvm.buy']=(u,m)=>{
 const g=gate(u,true);if(g)return g;sweep();
 const d=D(),id=String(m.id||''),L=d.l[id];if(!L)return err('Ese anuncio ya no existe');
 if(prim(L.u)===prim(u))return err('Es tu propio anuncio');
 const me=mineActive(u),part=isPart(L);let n=part?int(m.n):qOf(L);
 if(me&&me.lid===id){if(!part||!n||int(me.n)===n)return Object.assign({ok:1,again:1},oview(me));return err('Ya tienes un pago pendiente en este anuncio por otra cantidad ('+fmtN(me.n)+'): termínalo o cancélalo primero')}
 if(part){const fr=freeOf(L,now()),mn=minUnits(L),all=qOf(L);
  if(fr<1)return err('Ya no queda nada libre: otros compradores lo están pagando. Prueba en unos minutos');
  if(!n&&fr===all)n=all;   /* un cliente que no manda cantidad: se toma todo, solo si el lote está completo y libre */
  if(!n)return err('Elige cuántas unidades quieres comprar');
  if(n>fr)return err('Solo quedan '+fmtN(fr)+' libres ahora mismo'+(fr<all?' (otros compradores están pagando el resto)':''));
  if(!nOk(n,fr,mn))return err(n<mn?'La compra mínima en este anuncio es de '+fmtN(mn)+' ('+pctTxt(cfg().mp*100)+' % del lote)':'Si compras '+fmtN(n)+' quedarían '+fmtN(fr-n)+', menos del mínimo ('+fmtN(mn)+'). Compra todo lo que queda ('+fmtN(fr)+') o una cantidad menor')}
 else if(L.st!=='o')return err('Alguien lo está pagando: espera unos minutos');
 if(me)return err('Ya tienes un pago pendiente: termínalo o cancélalo primero');
 const a=E.acct(u),t=now(),s=a.kvmS;if(s&&(s.n|0)>=3&&t-(+s.t||0)<MINU_T)return err('Dejaste varias compras sin pagar: espera '+Math.ceil((MINU_T-(t-s.t))/60000)+' min para volver a comprar');
 a.kvmB=(a.kvmB||[]).filter(x=>t-x<600000);if(a.kvmB.length>=8)return err('Demasiadas compras seguidas: espera unos minutos');
 let live=0;for(const k in d.o){const o=d.o[k];if(o.st==='p'&&t<o.x)live++}if(live>=MAXLIVE)return err('Hay muchas compras en curso ahora mismo: intenta de nuevo en un minuto');
 const dec=C.dec(),c=cfg(),price=part?portionPrice(L,n):BigInt(L.pu),sp=split(price,c.fee),dsc=desc(L,n);let amt=price,more={};
 if(sp.fee>0n){   /* CON comisión: el monto es exacto (la referencia identifica la orden); el pago doble lo arma /kvm-pay/<token> */
  if(!pubBase())return err('El Mercado KARAVAN todavía no puede cobrar la comisión: falta la dirección pública del servidor. Avisa al GM.');
  more={tk:newTk(),fb:c.fee,fa:sp.fee.toString(),sa:sp.sel.toString()}}
 else{const used=usedAmts(L.w,t);for(let i=0;i<=40;i++,amt+=1n)if(!used.has(amt.toString()))break;if(used.has(amt.toString()))return err('Ese vendedor tiene muchas ventas en curso: intenta en unos minutos')}
 const oid='o'+E.rid(8),o=d.o[oid]=Object.assign({id:oid,lid:id,b:u,su:L.u,sn:L.nm,d:dsc,dest:L.w,a:amt.toString(),dec,ref:C.newRef(),t,x:t+TTLMS(),st:'p',n,pa:part?1:0},more);
 if(!part){L.st='r';L.oid=oid;L.b=u}   /* por porciones no se marca el anuncio: lo retenido se calcula con las órdenes */
 a.kvmB.push(t);S.dirty();
 inbox(L.u,'🏷️ Alguien está comprando «'+dsc+'» por '+U.fmtUnits(price,dec)+' KARAVAN'+(part&&n<qOf(L)?' (una parte de tu anuncio)':'')+'. Si paga, '+(sp.fee>0n?'recibirás '+fmtU(sp.sel,dec)+' KARAVAN ('+pctTxt(10000-c.fee)+' %) directo en tu wallet '+short(L.w)+' (el '+pctTxt(c.fee)+' % es la comisión del juego).':'los KARAVAN llegan directo a tu wallet '+short(L.w)+'.'),'s');
 log('[kvm] orden '+oid+': '+nmOf(u)+' compra '+dsc+(part&&n<qOf(L)?' (parte de '+fmtN(qOf(L))+')':'')+' de '+L.nm+' por '+U.fmtUnits(amt,dec)+' KARAVAN → '+short(L.w)+(sp.fee>0n?' (vendedor '+U.fmtUnits(sp.sel,dec)+' + comisión '+U.fmtUnits(sp.fee,dec)+' a tesorería)':'')+(C.test?' · DEVNET':''));
 return Object.assign({ok:1},oview(o))};

ops['kvm.abort']=(u,m)=>{sweep();const d=D(),o=d.o[String(m.id||'')];if(!o||prim(o.b)!==prim(u))return err('No hay un pago pendiente tuyo con ese número');
 if(o.st==='paid')return err('Ese pago ya fue recibido');
 if(o.st==='p'){o.st='x';o.x=Math.min(o.x,now())}   /* se sigue vigilando un rato por si ya había pagado */
 const L=d.l[o.lid];if(L&&L.st==='r'&&L.oid===o.id){L.st='o';delete L.oid;delete L.b}
 S.dirty();return{ok:1}};

let lastKick=0;
ops['kvm.status']=(u,m)=>{const o=D().o[String(m.id||'')];if(!o||prim(o.b)!==prim(u))return err('Orden no encontrada');
 if(o.st!=='paid'&&now()<o.x+LATE&&now()-lastKick>3500){lastKick=now();scan()}
 const v=oview(o);v.chk=lastOk?Math.round((now()-lastOk)/1000):-1;if(o.st==='paid')v.ent=E.ent(u);return Object.assign({ok:1},v)};

ops['kvm.box']=(u)=>{const g=gate(u,false);if(g)return g;sweep();const d=D(),p=prim(u),dec=C.dec(),act=mineActive(u),cx={hm:heldBy(now()),me:act};
 const mine=Object.values(d.l).filter(L=>prim(L.u)===p).sort((a,b)=>b.ts-a.ts).map(L=>view(L,u,cx));
 const S2=Object.values(d.s);
 const buys=S2.filter(x=>prim(x.bu)===p).sort((a,b)=>b.t-a.t).slice(0,30).map(x=>({d:x.d,amt:U.commas(U.fmtUnits(x.a,dec)),fe:x.fa&&x.fa!=='0'?fmtU(x.fa,dec):'',t:x.t,sn:x.sn,tx:x.tx}));
 const sales=S2.filter(x=>prim(x.su)===p).sort((a,b)=>b.t-a.t).slice(0,30).map(x=>({d:x.d,amt:U.commas(U.fmtUnits(x.sa||x.a,dec)),fe:x.fa&&x.fa!=='0'?fmtU(x.fa,dec):'',t:x.t,bn:x.bnm,tx:x.tx}));
 return{ok:1,msgs:(d.bx[p]||[]).slice(0,60),mine,buying:act?oview(act):null,buys,sales,w:myWallet(u),adm:S.isMaster(u)?1:0,exb:ex('tx','')}};

ops['kvm.report']=(u,m)=>{
 const t=now(),a=E.acct(u)||{},gp=DB.gpay=DB.gpay||{};gp.rp=Array.isArray(gp.rp)?gp.rp:[];
 a.kvRp=(a.kvRp||[]).filter(x=>t-x<3600000);if(a.kvRp.length>=3)return err('Ya enviaste varios reportes: espera un rato, el GM los está revisando');
 const note=String(m.note||'').replace(/[<>]/g,'').trim().slice(0,500),kind=String(m.kind||'').replace(/[^a-z]/g,'').slice(0,12)||'otro',p=prim(u);
 const mine=Object.values(D().o).filter(o=>prim(o.b)===p||prim(o.su)===p).sort((x,y)=>y.t-x.t).slice(0,5).map(o=>({id:o.id,b:0,g:0,c:0,cur:'KVM',amt:U.fmtUnits(o.a,o.dec),sat:0,t:o.t,st:o.st,tx:o.tx||''}));
 const r={id:'r'+E.rid(6),ts:t,u,nm:String(a.nm||a.pn||'').slice(0,40),gem:a.gem|0,kind,note,orders:mine,done:0};
 gp.rp.unshift(r);gp.rp=gp.rp.slice(0,200);a.kvRp.push(t);S.dirty();
 log('[kvm] REPORTE '+r.id+' de '+(r.nm||u)+' ('+kind+')');
 try{S.notify('🚨 KARAVAN ONLINE · Problema en el Mercado KARAVAN\nJugador: '+(r.nm||u)+'\nTipo: '+kind+'\nÓrdenes recientes: '+(mine.length?mine.map(o=>o.id+' '+o.amt+' KARAVAN '+o.st).join(' | '):'ninguna')+'\nMensaje: '+(note||'(sin detalle)'))}catch(e){}
 return{ok:1,id:r.id,message:'Reporte enviado al GM. Te ayudará en cuanto lo vea.'}};

/* ---------- entregar y revisión ---------- */
function pushRv(why_,sig,ts,delta,o,a,info){
 const d=D(),dec=C.dec();
 d.rv.push({tx:sig,ts,delta:String(delta),dec,why:why_,oid:o?o.id:'',lid:o?o.lid:'',need:o?String(o.a):'',nm:o?nmOf(o.b):'',sn:o?o.sn:'',w:o?o.dest:'',d:o?o.d:'',snd:(a&&a.sender)||'',tr:(a&&a.tr!=null)?String(a.tr):'',info:info?1:0,r:now()});while(d.rv.length>MAXREV)d.rv.shift();S.dirty();
 log('[kvm] '+(info?'AVISO ':'REVISIÓN MANUAL ')+why_+' · '+U.fmtUnits(delta,dec)+' KARAVAN · tx '+sig);
 if(!info)try{S.notify((C.test?'🧪 (devnet) ':'')+'⚠️ KARAVAN ONLINE · Mercado KARAVAN: pago por revisar\n'+why_+'\nMonto: '+U.fmtUnits(delta,dec)+' KARAVAN · tx '+sig+(o?'\nComprador: '+nmOf(o.b)+' · Vendedor: '+o.sn+'\nArtículo: '+o.d:''))}catch(e){}}
function toReview(why_,sig,ts,delta,o,a,info){const d=D();if(d.tx[sig])return;d.tx[sig]={t:now(),s:'rv'};pushRv(why_,sig,ts,delta,o,a,info)}
function deliver(o,L,sig,a,how){
 const d=D(),bu=o.b,dec=o.dec;
 if(o.st==='paid')return false;
 const n=int(o.n)||qOf(L),dsc=desc(L,n),rest=!!o.pa&&n<qOf(L);   /* rest: la orden era una porción y el anuncio sigue con lo que queda */
 const prev={st:o.st,x:o.x};o.st='paid';o.tx=sig;o.pt=now();o.bt=a.ts;o.how=how||'auto';o.rcv=a.delta.toString();o.snd=a.sender||'';d.tx[sig]={t:now(),o:o.id,s:'ok'};
 try{if(L.k==='gem'){const b=E.acct(bu);b.gem.own+=n;E.glAdd(b,n,'Mercado KARAVAN');E.pushEnt(bu)}
  else if(L.k==='gold')E.deliver(bu,{gold:n,note:'🪙 Compraste '+fmtN(n)+' de oro en el Mercado KARAVAN'})
  else MK.deliverOffer(L.tk&&n!==int(L.q)?Object.assign({},L,{q:n}):L,bu)}
 catch(e){o.st=prev.st;o.x=prev.x;delete o.tx;delete o.pt;delete o.bt;delete o.how;delete o.rcv;delete o.snd;delete d.tx[sig];log('[kvm] ERROR entregando '+o.id+': '+(e&&e.stack||e));throw e}
 if(rest)L.q=qOf(L)-n;else delete d.l[L.id];
 const P=parts(o),fr=a.tr!=null?BigInt(a.tr):0n,sid='s'+E.rid(6);d.s[sid]={id:sid,bu,bnm:nmOf(bu),su:L.u,sn:L.nm,d:dsc,k:L.k,n,a:o.a,sa:P.sel.toString(),fa:fr.toString(),dec,tx:sig,t:now(),w:L.w,how:o.how};   /* fa = la comisión que de verdad llegó a la tesorería */
 try{const ac=E.acct(bu);if(ac.kvmS)ac.kvmS={n:0,t:0}}catch(e){}
 S.dirty();
 const amt=U.commas(U.fmtUnits(o.a,dec));
 inbox(bu,'🛒 ¡Pago confirmado! Recibiste «'+dsc+'» (pagaste '+amt+' KARAVAN). Gracias por comprar.','b');
 inbox(L.u,fr>0n?'💰 Se vendió «'+dsc+'»'+(rest?' (una parte de tu anuncio; quedan '+fmtN(qOf(L))+')':'')+' por '+amt+' KARAVAN: recibiste '+fmtU(P.sel,dec)+' directo en tu wallet '+short(L.w)+' y '+fmtU(fr,dec)+' ('+pctTxt(o.fb)+' %) fue la comisión del juego.':'💰 Se vendió «'+dsc+'»'+(rest?' (una parte de tu anuncio; quedan '+fmtN(qOf(L))+')':'')+' por '+amt+' KARAVAN. El pago llegó directo a tu wallet '+short(L.w)+'.','s');
 log('[kvm] VENTA '+dsc+(rest?' (parte; quedan '+fmtN(qOf(L))+')':'')+' · '+L.nm+' → '+nmOf(bu)+' · '+U.fmtUnits(o.a,dec)+' KARAVAN'+(fr>0n?' (vendedor '+U.fmtUnits(P.sel,dec)+' + comisión '+U.fmtUnits(fr,dec)+')':'')+' → '+short(L.w)+' · tx '+sig+' ('+o.how+')'+(C.test?' · DEVNET':''));
 return true}
/* de un ingreso ya leído: ¿a qué orden pertenece? por referencia, o por wallet del vendedor + monto exacto dentro de la ventana.
   Las órdenes CON comisión solo se entregan por referencia (la transacción que arma el juego, con los dos pagos); un pago directo al
   vendedor sin la comisión no entrega nada solo: va a revisión del GM. */
function candidates(a,dest){
 const live=Object.values(D().o).filter(o=>o.st!=='paid'&&now()<o.x+LATE);
 const byRef=live.filter(o=>a.keys.has(o.ref));if(byRef.length)return{by:'ref',list:byRef};
 const ds=a.delta.toString(),inWin=o=>a.ts>=o.t-15000&&a.ts<=o.x+LATE;
 const byAmt=live.filter(o=>!hasFee(o)&&o.dest===dest&&o.a===ds&&inWin(o));if(byAmt.length)return{by:'amt',list:byAmt};
 const noFee=live.filter(o=>hasFee(o)&&o.dest===dest&&(o.a===ds||o.sa===ds)&&inWin(o));if(noFee.length)return{by:'nofee',list:noFee};
 return{by:'',list:[]}}
/* a = ingreso a la wallet del vendedor; ta = ingreso a la tesorería en la MISMA transacción (solo órdenes con comisión) */
function settle(o,sig,a,ta){
 const d=D(),P=parts(o),dec=o.dec,need=P.sel;
 if(P.fee>0n)a.tr=ta?ta.delta:0n;   /* lo que llegó a la tesorería en esta misma transacción */
 if(o.st==='paid'){if(sig!==o.tx)toReview('Pagó dos veces la misma orden (el segundo pago es un sobrante: devuélvelo si corresponde)',sig,a.ts,a.delta,o,a,true);else d.tx[sig]={t:now(),o:o.id,s:'ok'};return}
 if(a.ts<o.t-15000){toReview('El pago es anterior a la orden',sig,a.ts,a.delta,o,a);return}
 if(a.delta<need){toReview('Monto menor al de la orden ('+(P.fee>0n?'el vendedor recibió ':'pagó ')+U.fmtUnits(a.delta,dec)+', faltan '+U.fmtUnits(need-a.delta,dec)+')',sig,a.ts,a.delta,o,a);return}
 if(P.fee>0n){const td=ta?ta.delta:0n;if(td<P.fee){toReview('Pagó al vendedor, pero la comisión del juego NO llegó completa a la tesorería (llegaron '+U.fmtUnits(td,dec)+' de '+U.fmtUnits(P.fee,dec)+')',sig,a.ts,a.delta,o,a);return}}
 const L=d.l[o.lid];
 if(!L){toReview('Pagó, pero el artículo ya no existe (se vendió a otro o fue retirado). El vendedor recibió los KARAVAN: hay que devolverlos',sig,a.ts,a.delta,o,a);return}
 let how='auto';
 if(o.pa){const t=now(),fr=freeOf(L,t,o.id);   /* por porciones: ¿siguen libres sus unidades? (las de otras órdenes en pago no cuentan) */
  if(fr<int(o.n)){toReview('Pagó, pero ya no quedan tantas unidades libres en el anuncio (quedan '+fmtN(fr)+' libres y la orden era de '+fmtN(o.n)+'). El vendedor recibió los KARAVAN: hay que devolverlos',sig,a.ts,a.delta,o,a);return}
  how=holds(o,t)?'auto':'late'}
 else{const mineRes=L.st==='r'&&L.oid===o.id,free=L.st==='o'&&!L.oid;
  if(!mineRes&&!free){toReview('Pagó, pero el artículo ya está reservado por otro comprador',sig,a.ts,a.delta,o,a);return}
  how=mineRes?'auto':'late'}
 if(L.w!==o.dest){toReview('La wallet del anuncio no coincide con la de la orden',sig,a.ts,a.delta,o,a);return}
 deliver(o,L,sig,a,how);
 if(a.delta>need)pushRv('Pagó de más ('+U.fmtUnits(a.delta-need,dec)+' KARAVAN de sobra): ya se entregó, el vendedor puede devolver el sobrante si quiere',sig,a.ts,a.delta-need,o,a,true)}
function handle(sig,t,o0,dest){
 const d=D();if(d.tx[sig])return;
 const own=o0?o0.dest:dest,a=C.analyzeFor(t,own);
 if(!a||a.delta<=0n){d.tx[sig]={t:now(),s:'ign'};return}
 let o=o0;
 if(!o){const c=candidates(a,dest);if(!c.by){d.tx[sig]={t:now(),s:'ign'};return}   /* un ingreso a la wallet del vendedor que no es de ninguna orden: no es asunto del juego */
  if(c.by==='nofee'){toReview('Pago directo al vendedor SIN la comisión del juego: el comprador no usó el botón ni el QR, así que el artículo no se entrega solo',sig,a.ts,a.delta,c.list[0],a);return}
  if(c.list.length>1){toReview('Dos órdenes coinciden con este pago',sig,a.ts,a.delta,c.list[0],a);return}o=c.list[0]}
 settle(o,sig,a,hasFee(o)?C.analyzeFor(t,C.treasury):null)}

/* ---------- lectura de la cadena ---------- */
let busy=false,lastScan=0,lastOk=0,lastErr='',lastErrT=0,errN=0,timer=null,started=false;const NX={},NXD={};
const liveOrders=()=>{const t=now();return Object.values(D().o).filter(o=>o.st==='paid'?t<(o.pt||0)+DUP:t<o.x+LATE)};   /* las ya pagadas se vigilan un rato para avisar si pagaron dos veces */
async function takeSig(e,o,dest){
 const d=D(),sig=e.signature;if(d.tx[sig])return;
 if(e.err){d.tx[sig]={t:now(),s:'err'};return}
 const t=await C.rpc('getTransaction',[sig,{encoding:'jsonParsed',commitment:C.commit,maxSupportedTransactionVersion:0}]);
 if(!t){const n=d.rt=d.rt||{};n[sig]=(n[sig]|0)+1;if(n[sig]>=8){delete n[sig];toReview('No pude leer esta transacción en la red (revísala en un explorador)',sig,now(),0n,o||null,null)}return}
 handle(sig,t,o,dest)}
async function scan(){
 if(busy||cfg().m===0||!C.ready())return;busy=true;
 try{
  const t=now(),all=liveOrders();if(!all.length){lastScan=now();lastOk=now();errN=0;lastErr='';sweep();return}
  /* 1) por referencia (Solana Pay): una consulta por orden; las órdenes viejas se miran menos seguido */
  for(const o of all.slice(0,60)){
   const age=t-o.t,every=age<120000?0:age<600000?SCAN_MS*2.5:SCAN_MS*6;if(NX[o.id]&&t<NX[o.id])continue;NX[o.id]=t+every;
   const sigs=await C.rpc('getSignaturesForAddress',[o.ref,{limit:10,commitment:C.commit}]);
   for(const e of (sigs||[]).slice().reverse()){if(e.blockTime&&e.blockTime*1000<o.t-60000)continue;await takeSig(e,o,null)}}
  /* 2) por la wallet del vendedor, para quien pagó a mano sin la referencia (solo órdenes que siguen esperando) */
  const by=new Map();for(const o of all){if(o.st==='paid')continue;const a=by.get(o.dest)||{min:o.t,max:o.t};a.min=Math.min(a.min,o.t);a.max=Math.max(a.max,o.t);by.set(o.dest,a)}
  for(const [dest,v] of by){
   const age=t-v.max,every=age<120000?0:age<600000?SCAN_MS*2.5:SCAN_MS*6;if(NXD[dest]&&t<NXD[dest])continue;NXD[dest]=t+every;
   const sigs=await C.rpc('getSignaturesForAddress',[C.ata(dest),{limit:20,commitment:C.commit}]);
   for(const e of (sigs||[]).slice().reverse()){if(e.blockTime&&e.blockTime*1000<v.min-15000)continue;await takeSig(e,null,dest)}}
  lastScan=now();lastOk=now();errN=0;lastErr='';sweep()}
 catch(e){errN=Math.min(errN+1,6);lastErr=String((e&&e.message)||e).slice(0,160);if(now()-lastErrT>300000){lastErrT=now();log('[kvm] error leyendo la cadena: '+lastErr)}}
 finally{busy=false;lastScan=now()}}
async function tick(){
 try{if(C.configured()&&cfg().m>0){sweep();if(now()-lastScan>=(liveOrders().length?SCAN_MS*Math.pow(2,Math.min(errN,3)):IDLE_MS))await scan()}}catch(e){}
 timer=setTimeout(tick,2000);if(timer.unref)timer.unref()}
function start(){
 if(started)return;started=true;C.want(()=>cfg().m>0);
 log('[kvm] Mercado KARAVAN (wallet a wallet) · modo '+['APAGADO','solo master y probadores','todos'][cfg().m]+(C.configured()?'':' · sin configurar: '+C.why()));
 try{if(typeof C.claim==='function')C.claim(claimTreasury)}catch(e){}
 timer=setTimeout(tick,3500);if(timer.unref)timer.unref()}

/* ---------- Solana Pay · «solicitud de transacción» (v610) ----------
   GET  /kvm-pay/<token>            → {label, icon}
   POST /kvm-pay/<token> {account}  → {transaction (base64, SIN firmar), message}
   Solo para órdenes con comisión. El servidor únicamente ARMA la transacción con los dos pagos; la wallet del comprador la muestra, la firma
   y la envía. El <token> es único por orden (imposible de adivinar) y solo sirve mientras la orden espera el pago. */
const TXH={'content-type':'application/json; charset=utf-8','cache-control':'no-store','access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'Content-Type, Authorization, Content-Encoding, Accept-Encoding','access-control-max-age':'86400'};
const RL=new Map();
function rateOk(ip){const t=now(),a=(RL.get(ip)||[]).filter(x=>t-x<60000);if(a.length>=RLN){RL.set(ip,a);return false}a.push(t);RL.set(ip,a);
 if(RL.size>3000){for(const [k,v] of RL)if(!v.length||t-v[v.length-1]>60000)RL.delete(k)}return true}
const BH={h:'',t:0,p:null};
async function blockhash(){const t=now();if(BH.h&&t-BH.t<BHMS())return BH.h;if(BH.p)return BH.p;
 BH.p=(async()=>{try{const r=await C.rpc('getLatestBlockhash',[{commitment:'confirmed'}]),h=r&&r.value&&r.value.blockhash;if(!U.isKey(h))throw new Error('blockhash inválido');BH.h=h;BH.t=now();return h}finally{BH.p=null}})();return BH.p}
const byTk=tk=>{const d=D();for(const id in d.o){if(d.o[id].tk===tk)return d.o[id]}return null};
async function txRequest(o,account){
 const P=parts(o);
 if(o.st==='paid')return{st:409,j:{message:'Esta orden ya está pagada. No vuelvas a pagar.'}};
 if(o.st!=='p'||now()>=o.x)return{st:410,j:{message:'Esta orden ya venció. Vuelve al juego y pulsa Comprar otra vez.'}};
 const L=D().l[o.lid];if(!L||!(o.pa?qOf(L)>=int(o.n):(L.st==='r'&&L.oid===o.id)))return{st:410,j:{message:'Este artículo ya no está reservado para ti. Vuelve al juego.'}};
 if(!hasFee(o))return{st:400,j:{message:'Esta orden no usa solicitud de transacción.'}};
 if(!C.ready())return{st:503,j:{message:'El Mercado KARAVAN no está listo ahora mismo. Intenta de nuevo en un minuto.'}};
 if(!(U.isKey(account)&&U.onCurve(U.b58dec(account))))return{st:400,j:{message:'La dirección de tu wallet no es válida.'}};
 if(account===o.dest||account===C.treasury)return{st:400,j:{message:'Esa wallet no puede pagar esta orden (es la del vendedor o la del juego).'}};
 o.rq=(o.rq|0)+1;if(o.rq>MAXRQ)return{st:429,j:{message:'Demasiados intentos con esta orden. Vuelve al juego y pulsa Comprar otra vez.'}};
 if(o.rq===1)log('[kvm] '+o.id+': la wallet '+short(account)+' pidió la transacción de pago');
 /* aviso amable si le faltan KARAVAN (si la consulta falla, la wallet lo dirá al simular) */
 try{const r=await C.rpc('getTokenAccountBalance',[U.deriveAta(account,C.mint),{commitment:'confirmed'}]),bal=BigInt((r&&r.value&&r.value.amount)||'0');
  if(bal<P.tot)return{st:422,j:{message:'Tu wallet tiene '+fmtU(bal,o.dec)+' KARAVAN y esta compra necesita '+fmtU(P.tot,o.dec)+'.'}}}
 catch(e){if(/could not find account/i.test(String((e&&e.message)||e)))return{st:422,j:{message:'Tu wallet no tiene KARAVAN. Esta compra necesita '+fmtU(P.tot,o.dec)+'.'}}}
 let bh;try{bh=await blockhash()}catch(e){return{st:503,j:{message:'No pude hablar con la red de Solana. Intenta de nuevo en un momento.'}}}
 let b;try{b=TXQ.build({payer:account,mint:C.mint,dec:o.dec,legs:[{to:o.dest,amount:P.sel},{to:C.treasury,amount:P.fee}],ref:o.ref,blockhash:bh})}
 catch(e){log('[kvm] ERROR armando la transacción de '+o.id+': '+((e&&e.message)||e));return{st:500,j:{message:'No pude preparar el pago. Avisa al GM.'}}}
 return{st:200,j:{transaction:b.b64,message:'Karavan Online · '+String(o.d||'').replace(/[^\p{L}\p{N} ·.\-+]/gu,'').slice(0,40)+' · '+pctTxt(o.fb)+' % comisión'}}}
function httpPay(q,r){
 const H=Object.assign({},TXH),send=(st,j)=>{if(r.headersSent)return;const b=Buffer.from(JSON.stringify(j));H['content-length']=b.length;r.writeHead(st,H);r.end(b)};
 try{
  if(q.method==='OPTIONS'){r.writeHead(204,TXH);r.end();return}
  const m=/^\/kvm-pay\/([A-Za-z0-9_-]{16,64})\/?$/.exec(String(q.url||'').split('?')[0]);
  if(!m)return send(404,{message:'Enlace no válido'});
  const ip=String(q.headers['x-forwarded-for']||q.socket.remoteAddress||'').split(',')[0].trim().slice(0,64);
  if(!rateOk(ip))return send(429,{message:'Demasiados intentos. Espera un minuto.'});
  const o=byTk(m[1]);
  if(q.method==='GET'){if(!o)return send(404,{message:'Orden no encontrada'});const b=pubBase();return send(200,{label:'Karavan Online',icon:b?b+'/icon-192.png':undefined})}
  if(q.method!=='POST')return send(405,{message:'Método no permitido'});
  let body='',big=false;
  q.on('data',c=>{if(big)return;body+=c;if(body.length>4096){big=true;body=''}});
  q.on('error',()=>{});
  q.on('end',async()=>{try{
   if(big)return send(413,{message:'Solicitud demasiado grande'});
   if(!o)return send(404,{message:'Orden no encontrada'});
   let j={};try{j=JSON.parse(body||'{}')}catch(e){return send(400,{message:'Solicitud no válida'})}
   const x=await txRequest(o,String((j&&j.account)||'').trim());send(x.st,x.j)}
   catch(e){send(500,{message:'Error del servidor'})}})
 }catch(e){try{send(500,{message:'Error del servidor'})}catch(z){}}}
/* un ingreso a la tesorería que trae la referencia de una orden del Mercado es una comisión de venta: no es un pago de gemas */
function claimTreasury(a){const d=D();for(const id in d.o){const o=d.o[id];if(o.tk&&a.keys.has(o.ref))return true}return false}

/* ---------- panel del GM ---------- */
const gm=u=>S.isMaster(u)?null:err('Solo el master');
ops['adm.kvm.get']=(u)=>{const x=gm(u);if(x)return x;sweep();
 const c=cfg(),d=D(),t=now(),dec=C.dec();let n=0,tok=0n,live=0,fees=0n;for(const id in d.s){n++;tok+=BigInt(d.s[id].a);fees+=BigInt(d.s[id].fa||0)}for(const id in d.o){const o=d.o[id];if(o.st==='p'&&t<o.x)live++}
 let lo=0,lr=0;const hm=heldBy(t);for(const id in d.l){const L=d.l[id];if(isPart(L)?!(hm[id]>0):L.st==='o')lo++;else lr++}
 const orders=Object.values(d.o).sort((a,b)=>b.t-a.t).slice(0,12).map(o=>({id:o.id,d:o.d,b:nmOf(o.b),sn:o.sn,w:short(o.dest),amt:U.commas(U.fmtUnits(o.a,o.dec)),fe:hasFee(o)?fmtU(o.fa,o.dec):'',st:o.st==='paid'?'paid':(o.st==='p'&&t<o.x?'p':o.st==='x'?'x':'exp'),how:o.how||'',t:o.t,tx:o.tx||''}));
 const sales=Object.values(d.s).sort((a,b)=>b.t-a.t).slice(0,8).map(x=>({d:x.d,sn:x.sn,bn:x.bnm,amt:U.commas(U.fmtUnits(x.a,dec)),t:x.t,tx:x.tx}));
 return{ok:1,cfg:c,fp:pctTxt(c.fee),pub:pubBase(),conf:C.configured(),rdy:C.ready()?1:0,why:C.why(),test:C.test,cl:C.cluster,mint:C.mint,dec,
  st:{ls:lo,lr,live,n,tok:U.commas(U.fmtUnits(tok,dec)),fee:fmtU(fees,dec),w:Object.keys(d.w).length,rv:d.rv.filter(r=>!r.done&&!r.info).length},tpn:c.tp.map(nmOf),orders,sales,last:lastOk||0,errn:lastErr||''}};
ops['adm.kvm.set']=(u,m)=>{const x=gm(u);if(x)return x;
 const cf=DB.cfg=DB.cfg||{},old=cfg(),by=String((E.acct(u)||{}).nm||u).slice(0,18),n=(v,d,lo,hi)=>{if(v==null||v==='')return d;v=Math.round(+v);return Number.isFinite(v)&&v>=lo&&v<=hi?v:null};
 const nw={m:n(m.m,old.m,0,2),ttl:n(m.ttl,old.ttl,5,60),gr:n(m.gr,old.gr,0,30),wcd:n(m.wcd,old.wcd,0,168),vip:n(m.vip,old.vip,0,1),maxl:n(m.maxl,old.maxl,1,50),
  lv:n(m.lv,old.lv,1,1200),age:n(m.age,old.age,0,365),gg:n(m.gg,old.gg,0,1),dmax:n(m.dmax,old.dmax,0,1000),dnew:n(m.dnew,old.dnew,0,1000),dold:n(m.dold,old.dold,0,365),dtok:n(m.dtok,old.dtok,0,1e12),mp:n(m.mp,old.mp,1,100),dgold:n(m.dgold,old.dgold,0,1e12),go:n(m.go,old.go,0,1)};
 if(Object.values(nw).some(v=>v==null))return err('Revisa los valores: modo 0 a 2, vigencia 5 a 60 min, margen 0 a 30 min, espera de wallet nueva 0 a 168 h, VIP 0 o 1, anuncios por jugador 1 a 50, nivel mínimo para vender 1 a 1200, días de antigüedad 0 a 365, Google 0 o 1, publicaciones por día 0 a 1000 (0 = sin tope), primer mes 0 a 1000, días del primer mes 0 a 365, tope diario en KARAVAN 0 o más (0 = sin tope), compra mínima por partes 1 a 100 % del lote (100 = solo el lote entero), oro puesto en venta por día 0 o más (0 = sin tope), venta de oro 0 o 1');
 nw.fee=old.fee;
 if(m.fee!=null&&m.fee!==''){const t=String(m.fee).trim().replace(',','.').replace('%','').trim();
  if(!/^\d{1,2}(\.\d{1,2})?$/.test(t))return err('La comisión se escribe en porcentaje, de 0 a 10 (por ejemplo 3 o 2.5)');
  const f=Math.round(parseFloat(t)*100);if(!(f>=0&&f<=1000))return err('La comisión debe estar entre 0 y 10 %');nw.fee=f}
 nw.tp=old.tp.slice();
 if(m.tp!=null){const names=String(m.tp).split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean),ids=[];
  for(const nm of names){const id=uidByNm(nm);if(!id)return err('No encontré a «'+nm.slice(0,30)+'». Escribe el nombre del personaje tal como sale en el juego');if(!ids.includes(id))ids.push(id)}
  if(ids.length>MAXTP)return err('Máximo '+MAXTP+' probadores');nw.tp=ids}
 if(nw.m>0&&!C.configured())return err('Primero faltan variables en Render: '+C.why());
 if(nw.m>0&&nw.fee>0&&!pubBase())return err('Con comisión hace falta la dirección pública del servidor (variable KVM_PUBLIC_URL en Render; en Render suele llenarse sola). Mientras tanto pon la comisión en 0.');
 if(nw.m===2&&!C.ready())return err('No puedo encender para todos: la comprobación de la cadena falla ('+(C.why()||'sin comprobar')+')');
 cf.kvm=Object.assign({},nw,{ts:now(),by:String((E.acct(u)||{}).nm||u).slice(0,20)});S.dirty();
 const txt='modo '+['APAGADO','solo master y probadores','todos'][nw.m]+' · orden '+nw.ttl+' min (+'+nw.gr+') · wallet nueva espera '+nw.wcd+' h · VIP '+(nw.vip?'sí':'no')+' · máx. '+nw.maxl+' anuncios · comisión '+pctTxt(nw.fee)+' % · '+nw.tp.length+' probador(es) · vende: nivel '+nw.lv+', '+nw.age+' d'+(nw.gg?', Google':'')+', '+(nw.dmax||'sin tope')+'/día ('+(nw.dnew||'sin tope')+' los primeros '+nw.dold+' d), KARAVAN/día '+(nw.dtok||'sin tope')+', oro/día '+(nw.dgold?fmtN(nw.dgold):'sin tope')+', publicar oro '+(nw.go?'ABIERTO':'cerrado')+' · por partes: mínimo '+nw.mp+' %';S.log('[master] Mercado KARAVAN: '+txt+(C.test?' · DEVNET':''));
 try{const e=S.ECO;e.gm=e.gm||{};e.gm.log=e.gm.log||[];e.gm.log.unshift({t:now(),by,k:'kvm',to:'',q:0,m:txt.slice(0,80)});if(e.gm.log.length>200)e.gm.log.length=200;S.dirty()}catch(z){}
 if(nw.m>0){Promise.resolve(C.probe()).then(()=>C.pxFetch()).catch(()=>{})}
 return{ok:1,cfg:nw}};
ops['adm.kvm.rv']=(u)=>{const x=gm(u);if(x)return x;const d=D();
 const l=d.rv.filter(r=>!r.done).slice(-100).reverse().map(r=>{const o=r.oid&&d.o[r.oid],L=o&&d.l[o.lid];return Object.assign({},r,{can:(!r.info&&canDel(o,L)&&BigInt(r.delta)>=parts(o).sel)?1:0,exw:r.w?ex('account',r.w):''})});
 return{ok:1,l,dec:C.dec(),test:C.test,ext:ex('tx','')}};
ops['adm.kvm.rvok']=(u,m)=>{const x=gm(u);if(x)return x;const d=D(),r=d.rv.find(z=>z.tx===String(m.tx||''));if(!r)return err('No encontrado');if(r.done)return err('Ya estaba resuelto');
 if(m.deliver){const o=r.oid&&d.o[r.oid],L=o&&d.l[o.lid];if(!o||o.st==='paid'||!L)return err('Esa orden ya no se puede entregar');if(r.info)return err('Este aviso es solo informativo');
  if(BigInt(r.delta)<parts(o).sel)return err('El monto recibido es menor que el de la orden: no se puede entregar');
  if(!canDel(o,L))return err(o.pa?'Ya no quedan tantas unidades libres en ese anuncio':'El artículo ya está reservado por otro comprador');
  try{deliver(o,L,r.tx,{ts:r.ts,delta:BigInt(r.delta),sender:r.snd,tr:(r.tr!==''&&r.tr!=null)?BigInt(r.tr):undefined},'manual')}catch(e){return err('No se pudo entregar: '+String((e&&e.message)||e))}}
 r.done=1;r.by=String((E.acct(u)||{}).nm||u).slice(0,20);r.dt=now();S.dirty();return{ok:1}};

/* v612 · GET /kvm-rules: las reglas EN VIGOR del Mercado (solo lectura, sin datos de nadie). La wiki las muestra tal cual están hoy, junto a los valores de fábrica. */
function rulesJson(){const c=cfg();return{ok:1,t:now(),mode:c.m,on:c.m>0?1:0,test:C.test?1:0,sym:'KARAVAN',
 fee:c.fee,fp:pctTxt(c.fee),vip:c.vip,lv:c.lv,age:c.age,gg:c.gg,dmax:c.dmax,dnew:c.dnew,dold:c.dold,dtok:c.dtok,dgold:c.dgold,go:c.go,mp:c.mp,maxl:c.maxl,ttl:c.ttl,gr:c.gr,wcd:c.wcd,mg:MINGOLD,wh:30,df:Object.assign({},DEFS)}}
function httpRules(q,r){
 const H=Object.assign({},TXH,{'cache-control':'public, max-age=30','access-control-allow-methods':'GET,HEAD,OPTIONS'});
 const send=(st,j)=>{if(r.headersSent)return;const b=Buffer.from(JSON.stringify(j));H['content-length']=b.length;r.writeHead(st,H);r.end(q.method==='HEAD'?undefined:b)};
 try{if(q.method==='OPTIONS'){r.writeHead(204,H);r.end();return}
  if(q.method!=='GET'&&q.method!=='HEAD')return send(405,{message:'Método no permitido'});
  const ip=String(q.headers['x-forwarded-for']||q.socket.remoteAddress||'').split(',')[0].trim().slice(0,64);
  if(!rateOk('r'+ip))return send(429,{message:'Demasiados intentos. Espera un minuto.'});
  send(200,rulesJson())}catch(e){try{send(500,{message:'Error del servidor'})}catch(z){}}}
setInterval(()=>{try{sweep()}catch(e){}},30000).unref();
return{ops,start,http:httpPay,rules:httpRules,defs:DEFS,get:id=>D().o[id]||null,on:()=>C.configured()&&cfg().m>0,
 _t:{int,isF,isPart,qOf,q0Of,portionPrice,minUnits,heldBy,heldOf,freeOf,nOk,canDel,desc,sellCap,sellInfo,rulesJson,escrow,MINGOLD,split,parts,pctTxt,pubBase,hasFee,fmtU,txRequest,httpPay,byTk,BH,RL,rateOk,claimTreasury,blockhash,NXD,D,cfg,parsePrice,usdOf,checkWallet,sweep,scan,handle,settle,deliver,candidates,oview,view,payUrl,usedAmts,toReview,pushRv,liveOrders,short,busy:()=>busy,NX,lastOk:()=>lastOk}}};
