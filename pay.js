/* Karavan Online · COBRO AUTOMÁTICO EN USDT (Binance Pay, API de SOLO LECTURA).
   Flujo: el jugador elige un paquete → el servidor crea una orden con un monto ÚNICO (precio base − 0.01…0.49) válida 15 min →
   el jugador paga ese monto exacto al Pay ID → el servidor lee el historial de Binance Pay cada pocos segundos, cruza monto+ventana
   y acredita las gemas UNA sola vez (guarda el ID de transacción de Binance). Lo que no coincide va a la lista de revisión manual.

   Seguridad: la identidad del jugador sale de la sesión (u), jamás de datos del navegador; el paquete y las gemas los fija este archivo.
   Persistencia: DB.gpay vive en db.json (disco persistente de Render, DATA_DIR) junto con las cuentas; mismo guardado atómico y copias.

   Variables de entorno (Render → Environment):
     BINANCE_API_KEY, BINANCE_SECRET   llave de SOLO LECTURA (sin retiros, sin trading)
     BINANCE_PAY_ID                    Pay ID de la cuenta que recibe (ya se usa en el resto del juego)
     PAY_PACKS (opcional)              JSON {"precio_base_USDT":gemas}, por defecto {"1":1,"3":3,"5":5,"10":10,"20":20,"50":50}
     PAY_MAXDISC_PCT (opcional)        descuento máximo en % del precio base (5)
     PAY_TTL_MIN (opcional)            minutos de vida de la orden (15)
     PAY_POLL_MS (opcional)            cada cuánto se consulta Binance con órdenes pendientes (8000)
     PAY_BTC_MIN (opcional)            paquete mínimo (USDT) que se puede pagar en BTC (3)
     PAY_TAIL_MIN (opcional)           relay duerme: minutos que se sigue mirando Binance después de que vence la última orden, para ver pagos tardíos (30)

   31 dic 2026 · EL RELAY DUERME: sin órdenes vivas NO se consulta Binance (ni el relay). Antes se preguntaba cada 60 s aunque no hubiera
   ninguna compra, y el relay gratis de Render nunca se dormía. Ahora: al crear una orden se despierta la consulta (cada 8 s), sigue
   mientras haya órdenes pendientes y, cuando vence la última, mira cada 60 s durante PAY_TAIL_MIN minutos (pagos que llegan tarde
   van a revisión como siempre). Después se queda quieto hasta la próxima orden. Al arrancar el servidor tampoco se llama al relay
   si no hay nada pendiente (la hora de Binance se sincroniza justo antes de la primera consulta).

   v590 · PAGOS EN BTC (misma lectura de Binance Pay, otra moneda). Apagado de fábrica: se enciende en Zona GM → ₿ Pagos BTC
   (modo 0 apagado · 1 solo master, para la prueba real · 2 todos). El jugador pide una cotización (precio spot BTC/USDT de Binance,
   válida 60 s), ve el resumen y confirma: la orden fija un monto EXACTO en satoshis (único por orden) y el bono BTC (10 %, sin tope,
   solo si pagan en BTC). El servidor lee el historial de Binance Pay y cruza moneda BTC + satoshis exactos + ventana de tiempo.
*/
const crypto=require('crypto');
module.exports=function(S,E,X){
X=X||{};
const log=S.log,DB=S.DB;
const envv=(...ns)=>{/* sin distinguir mayúsculas: Binance_Api_key = BINANCE_API_KEY */const ks=Object.keys(process.env);for(const n of ns){const k=ks.find(x=>x.toUpperCase()===n.toUpperCase());if(k){const v=process.env[k];if(v&&String(v).trim())return String(v).trim().replace(/^["']+|["']+$/g,'')}}return ''};
const KEY=envv('BINANCE_API_KEY','BINANCE_APIKEY','BINANCE_KEY','BINANCE_API'),SEC=envv('BINANCE_SECRET','BINANCE_SECRET_KEY','BINANCE_API_SECRET','BINANCE_SECRETKEY','BINANCE_APISECRET'),PAY_ID=String(envv('BINANCE_PAY_ID','BINANCE_PAYID','BINANCE_PAY')||X.PAY_ID||'').trim();
const ON=!!(KEY&&SEC);
const TTL=Math.max(5,Math.min(60,+process.env.PAY_TTL_MIN||15))*60000;
const POLL=Math.max(4000,+process.env.PAY_POLL_MS||8000),IDLE=60000;
const TAIL=Math.max(0,Math.min(120,+(process.env.PAY_TAIL_MIN==null||process.env.PAY_TAIL_MIN===''?30:process.env.PAY_TAIL_MIN)||0))*60000;   /* relay duerme: después de vencer la última orden se sigue mirando este rato (pagos tardíos) y luego se para */
const DISC=Math.max(1,Math.min(49,+process.env.PAY_MAXDISC_PCT||5));   /* % máximo de descuento sobre el precio base */
const FREE_LAG=120000;            /* el monto de una orden vencida queda reservado 2 min más (por si Binance tarda en mostrar el pago) */
const KEEP=7*864e5;               /* órdenes viejas se limpian a los 7 días */
const MAXREV=500;
const BTC_MIN=Math.max(1,Math.floor(+process.env.PAY_BTC_MIN||3));   /* paquete mínimo (USDT) que se puede pagar en BTC */
const QTTL=Math.max(5000,Math.min(120000,+process.env.PAY_QUOTE_MS||60000));   /* la cotización que ve el jugador vale 60 s (PAY_QUOTE_MS solo para pruebas) */
const SATK=0.003;                 /* al monto en satoshis se le suma hasta 0.3 % (mín. 24 sats) para que cada orden tenga un monto único */
const BFREE=30*60000;             /* el monto de una orden BTC vencida sigue reservado 30 min (el pago "tardío" se revisa 30 min) */
let PACKS={1:1,3:3,5:5,10:10,20:20,50:50};
try{if(process.env.PAY_PACKS){const j=JSON.parse(process.env.PAY_PACKS),o={};for(const k in j){const b=Math.floor(+k),g=Math.floor(+j[k]);if(b>=1&&b<=1000&&g>=1&&g<=1e6)o[b]=g}if(Object.keys(o).length)PACKS=o}}catch(e){log('[pay] PAY_PACKS inválido, uso el de fábrica')}
const G=()=>{const d=DB.gpay=DB.gpay||{};d.o=d.o||{};d.tx=d.tx||{};d.rv=Array.isArray(d.rv)?d.rv:[];return d};
const err=e=>({e});
const fmt=c=>(c/100).toFixed(2);
const now=()=>Date.now();
/* v590: configuración del pago en BTC (DB.cfg.btc, la edita el master): m 0 apagado · 1 solo master · 2 todos; pct = bono %; ttl = minutos de la orden; gd = % de caída de BTC que obliga a revisar a mano */
function bcfg(){const o=(DB.cfg&&DB.cfg.btc)||{},n=(v,d,lo,hi)=>{v=(v==null||v==='')?NaN:+v;return Number.isFinite(v)?Math.min(hi,Math.max(lo,Math.round(v))):d};
 return{m:n(o.m,0,0,2),pct:n(o.pct,10,0,100),ttl:n(o.ttl,15,5,60),gd:n(o.gd,3,0,50)}}
function btcOn(u){if(!ON||!PAY_ID)return false;const c=bcfg();return c.m===2||(c.m===1&&!!S.isMaster(u))}
function sBTC(s){s=Math.max(0,Math.round(+s||0));return Math.floor(s/1e8)+'.'+String(s%1e8).padStart(8,'0')}   /* satoshis → "0.00010345" */

/* ---------- órdenes ---------- */
function cents(o){return o.c}
function busy(c,t){/* ¿algún pedido con esa cantidad sigue "vivo"? (pendiente, o vencido hace menos de FREE_LAG) */
 const d=G();for(const id in d.o){const o=d.o[id];if(o.cur==='BTC'||o.c!==c||o.st==='paid')continue;if(t<o.x+FREE_LAG)return true}return false}
function dmax(base){return Math.max(5,Math.min(49,Math.floor(base*DISC)))}   /* descuento máximo en centavos: DISC % del precio base (5% → 1 USDT: 5 c · 3: 15 c · 5: 25 c · 10 o más: 49 c) */
function pickCentsC(bc,t){const free=[],M=Math.max(5,Math.min(49,Math.floor(bc*DISC/100)));for(let d=1;d<=M;d++)if(!busy(bc-d,t))free.push(bc-d);if(!free.length)return 0;return free[crypto.randomInt(free.length)]}
function pickCents(base,t){const b=base*100,free=[],M=dmax(base);for(let d=1;d<=M;d++)if(!busy(b-d,t))free.push(b-d);if(!free.length)return 0;return free[crypto.randomInt(free.length)]}
function pending(u){const d=G(),t=now();for(const id in d.o){const o=d.o[id];if(o.u===u&&o.st==='p'&&t<o.x&&o.k!=='mk')return o}return null}
function view(o){const t=now(),live=o.st==='p'&&t<o.x,st=o.st==='paid'?'paid':(live?'p':'exp');
 if(o.cur==='BTC')return{id:o.id,k:'',st,cur:'BTC',amt:sBTC(o.sat),sat:o.sat,usdt:o.b,base:o.b,g:o.g,bn:((o.bh|0)/100).toFixed(2),pct:o.bp|0,qp:o.qp,pb:o.pm?o.pm.b:0,bg:o.bg|0,left:live?Math.max(0,o.x-t):0,pid:PAY_ID,ttl:o.x-o.t}
 return{id:o.id,k:o.k||'',st,amt:fmt(o.c),usdt:o.c/100,base:o.b,g:o.g,pb:o.pm?o.pm.b:0,left:live?Math.max(0,o.x-t):0,pid:PAY_ID,ttl:TTL}}
function clean(){const d=G(),t=now();for(const u in QU)if(QU[u].x<t)delete QU[u];for(const id in d.o){const o=d.o[id];if(o.st!=='paid'&&t>o.x+KEEP){delete d.o[id];S.dirty()}}
 const k=Object.keys(d.tx);if(k.length>20000){k.sort((a,b)=>d.tx[a].t-d.tx[b].t).slice(0,k.length-15000).forEach(x=>delete d.tx[x]);S.dirty()}}

/* ---------- promo (Black Friday): misma regla que el juego — DB.cfg.promo manda; si falta, valores de fábrica ---------- */
const PD={id:'bf26',on:1,t0:Date.UTC(2026,10,12,4),t1:Date.UTC(2026,10,26,4),t2:Date.UTC(2026,11,1,4),p1:25,p2:100,cap:20};
function promo(){const o=(DB.cfg&&DB.cfg.promo)||{},n=(k,d,lo,hi)=>{const v=(o[k]==null||o[k]==='')?NaN:+o[k];return Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):d};
 const c={id:String(o.id||PD.id).replace(/[^\w-]/g,'').slice(0,16)||PD.id,on:(o.on===0||o.on===false||o.on==='0')?0:1,t0:n('t0',PD.t0,0,4e12),t1:n('t1',PD.t1,0,4e12),t2:n('t2',PD.t2,0,4e12),p1:Math.round(n('p1',PD.p1,0,300)),p2:Math.round(n('p2',PD.p2,0,300)),cap:Math.round(n('cap',PD.cap,0,5000))};
 if(c.t1<c.t0)c.t1=c.t0;if(c.t2<c.t1)c.t2=c.t1;return c}
function usedPromo(u,c,skip){/* USDT de promo ya usados por la CUENTA: órdenes automáticas pagadas o vivas + solicitudes manuales viejas */
 const P=E.prim(u),d=G(),t=now();let s=0;
 for(const id in d.o){const o=d.o[id];if(id===skip||!o.pm||o.pm.i!==c.id||E.prim(o.u)!==P)continue;if(o.st==='paid'||(o.st==='p'&&t<o.x))s+=o.pm.u}
 const R=DB.gemreq||{};for(const k in R){const r=R[k];if(!r||!r.pm||r.pm.i!==c.id||(r.st!=='a'&&r.st!=='p'))continue;if(String(r.pa||E.prim(String(r.u||'')))===P)s+=Math.max(0,+r.pm.u||0)}return s}
function calc(u,base,t,skip){const c=promo(),g0=PACKS[base];let ph=0;if(c.on&&t>=c.t0&&t<c.t2)ph=t<c.t1?1:2;
 const pc=ph===1?c.p1:ph===2?c.p2:0,pu=pc>0?Math.max(0,Math.min(base,c.cap-usedPromo(u,c,skip))):0,pb=pc>0?Math.round(pu*pc/100):0;return{g:g0+pb,pb,pu,i:c.id,pc}}
/* v590: gemas de un paquete pagado en BTC = las del paquete + el bono BTC (en centésimas de gema, sin tope); si hay una promo vigente mayor, vale la promo (nunca se suman) */
function calcB(u,base,t,skip){const g0=PACKS[base],cx=calc(u,base,t,skip),c=bcfg(),bh=g0*c.pct;
 if(cx.pb*100>=bh)return{g:g0+cx.pb,g0,bh:0,pct:0,pb:cx.pb,pm:cx.pb>0?{i:cx.i,u:cx.pu,b:cx.pb}:null};
 return{g:g0,g0,bh,pct:c.pct,pb:0,pm:null}}

const H={};
/* v410: orden de pago para el Mercado USDT (precio publicado en centavos); se verifica igual que las gemas */
function newMk(u,baseCents,ref,kind){if(!ON)return err('El pago automático aún no está activado');if(!PAY_ID)return err('Falta configurar la cuenta de cobro');const t=now(),c=pickCentsC(baseCents,t);if(!c)return err('Hay muchos pedidos ahora mismo: intenta de nuevo en un minuto');
 const id='p'+E.rid(8),o=G().o[id]={id,u,b:baseCents/100,g:0,c,t,x:t+TTL,st:'p',k:'mk',ref:String(ref||'').slice(0,40),pk:String(kind||'').slice(0,4)};S.dirty();log('[pay] orden mercado '+id+' de '+((E.acct(u)||{}).nm||u)+': '+fmt(c)+' USDT ('+(kind||'')+' '+ref+')');wake();return{ok:1,o,v:view(o)}}
const ops={};
ops['pay.new']=(u,m)=>{
 if(!ON)return err('El pago automático aún no está activado');
 if(!PAY_ID)return err('Falta configurar la cuenta de cobro');
 const base=Math.floor(+m.pk);if(!PACKS[base])return err('Paquete no válido');
 if(String(m.cur||'')==='BTC')return newBtc(u,m,base);
 const a=E.acct(u),t=now();a.pyN=(a.pyN||[]).filter(x=>t-x<600000);if(a.pyN.length>=6)return err('Demasiadas órdenes seguidas: espera unos minutos');
 const ex=pending(u);if(ex){if(!ex.cur&&ex.b===base&&ex.x-t>60000)return Object.assign({ok:1},view(ex));ex.st='exp';ex.x=Math.min(ex.x,t)}/* otro paquete: la anterior se cierra (su monto queda reservado un rato por si ya pagaron) */
 const c=pickCents(base,t);if(!c)return err('Hay muchos pedidos ahora mismo: intenta de nuevo en un minuto');
 const cx=calc(u,base,t),g=cx.g;a.pyN.push(t);const id='p'+E.rid(8),o=G().o[id]={id,u,b:base,g,c,t,x:t+TTL,st:'p'};if(cx.pb>0)o.pm={i:cx.i,u:cx.pu,b:cx.pb};S.dirty();
 log('[pay] orden '+id+' de '+(a.nm||u)+': '+fmt(c)+' USDT → '+g+' gemas (paquete '+base+')');wake();return Object.assign({ok:1},view(o))};
ops['pay.status']=(u,m)=>{const o=G().o[String(m.id||'')];if(!o||o.u!==u)return err('Orden no encontrada');const v=view(o);v.chk=lastOk?Math.round((now()-lastOk)/1000):-1;return Object.assign({ok:1},v)};
ops['pay.mine']=(u)=>{const o=pending(u);return o?Object.assign({ok:1},view(o)):{ok:1,none:1}};
ops['pay.packs']=(u)=>{const t=now(),bo=btcOn(u),bc=bcfg();return{ok:1,on:ON,pid:PAY_ID,why:S.isMaster(u)?why():'',btc:bo?{on:1,pct:bc.pct,ttl:bc.ttl,min:BTC_MIN,bnf:((E.acct(u)||{}).bnf)|0}:{on:0},
 packs:Object.keys(PACKS).map(b=>{const c=calc(u,+b,t),r={b:+b,g:c.g,pb:c.pb};if(bo&&+b>=BTC_MIN){const cb=calcB(u,+b,t);r.bg=cb.g;r.bn=(cb.bh/100).toFixed(2)}return r}).sort((x,y)=>x.b-y.b)}};

/* ---------- v590: pagos en BTC ---------- */
const QU={};            /* una cotización viva por jugador: {id,b,sat,sat0,p,t,x} (solo en memoria: si el servidor reinicia, se pide otra) */
let PQ=null,PQp=null,PQerr='';
async function pubget(path){const r=await fetch(BASE+path,{headers:RH,signal:AbortSignal.timeout(6000)}),j=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error('Binance '+r.status+' '+String(j.msg||'').slice(0,80)+(r.status===404||r.status===401?' (¿actualizaste el relay?)':''));return j}
/* precio BTC/USDT en vivo de Binance (spot): último precio + promedio de 5 min como control (si se separan más de 3 %, no se cotiza) */
function btcPrice(force){const t=now();if(!force&&PQ&&t-PQ.t<4000)return Promise.resolve(PQ);if(PQp)return PQp;
 PQp=(async()=>{try{
  const [a,b]=await Promise.allSettled([pubget('/api/v3/ticker/price?symbol=BTCUSDT'),pubget('/api/v3/avgPrice?symbol=BTCUSDT')]);
  if(a.status!=='fulfilled')throw a.reason;
  const p=Number(a.value&&a.value.price),v=b.status==='fulfilled'?Number(b.value&&b.value.price):0;
  if(!(p>1000&&p<1e7))throw new Error('precio de BTC fuera de rango ('+(a.value&&a.value.price)+')');
  if(v>0&&Math.abs(p-v)/v>0.03)throw new Error('el mercado se mueve demasiado rápido ('+p+' contra promedio '+v+')');
  PQ={p,v:v>0?v:p,t:now()};PQerr='';return PQ}
 catch(e){PQerr=String(e&&e.message||e);throw e}
 finally{PQp=null}})();return PQp}
function busyS(sat,t,skipU){const d=G();for(const id in d.o){const o=d.o[id];if(o.cur!=='BTC'||o.sat!==sat||o.st==='paid')continue;if(t<o.x+BFREE)return true}
 for(const u in QU){if(u===skipU)continue;const q=QU[u];if(q&&q.sat===sat&&t<q.x)return true}return false}
function pickSat(sat0,t,u){for(let f=1;f<=4;f*=2){const K=Math.max(24,Math.floor(sat0*SATK))*f,free=[];for(let k=0;k<=K;k++)if(!busyS(sat0+k,t,u))free.push(sat0+k);if(free.length)return free[crypto.randomInt(free.length)]}return 0}
ops['pay.quote']=async(u,m)=>{
 if(!ON||!PAY_ID)return err('El pago automático aún no está activado');
 if(!btcOn(u))return err('El pago con BTC aún no está disponible');
 const base=Math.floor(+m.pk);if(!PACKS[base]||base<BTC_MIN)return err('Para pagar en BTC el paquete mínimo es de '+BTC_MIN+' USDT');
 const a=E.acct(u),t0=now();a.pyQ=(a.pyQ||[]).filter(x=>t0-x<300000);if(a.pyQ.length>=20)return err('Demasiadas cotizaciones seguidas: espera un momento');a.pyQ.push(t0);
 let q;try{q=await btcPrice()}catch(e){log('[pay] sin precio de BTC: '+(e&&e.message||e));return err('No pude obtener el precio de BTC ahora mismo: intenta de nuevo en un minuto')}
 const t=now(),sat0=Math.ceil(base*1e8/q.p-1e-6),sat=pickSat(sat0,t,u);if(!sat)return err('Hay muchos pedidos ahora mismo: intenta de nuevo en un minuto');
 const cb=calcB(u,base,t),id='q'+E.rid(8),bnf=a.bnf|0,acc=bnf+cb.bh;QU[u]={id,b:base,sat,sat0,p:q.p,t,x:t+QTTL,cg:cb.g,cbh:cb.bh};
 return{ok:1,qid:id,b:base,sat,btc:sBTC(sat),p:q.p,g0:cb.g0,g:cb.g,pb:cb.pb,bn:(cb.bh/100).toFixed(2),pct:cb.pct,bnf,bgn:Math.floor(acc/100),bna:acc%100,left:QTTL,ttl:bcfg().ttl,ts:t}};
function newBtc(u,m,base){
 if(!btcOn(u))return err('El pago con BTC aún no está disponible');
 if(base<BTC_MIN)return err('Para pagar en BTC el paquete mínimo es de '+BTC_MIN+' USDT');
 const a=E.acct(u),t=now();a.pyN=(a.pyN||[]).filter(x=>t-x<600000);if(a.pyN.length>=6)return err('Demasiadas órdenes seguidas: espera unos minutos');
 const ex=pending(u);if(ex&&ex.cur==='BTC'&&ex.b===base&&ex.x-t>60000)return Object.assign({ok:1},view(ex));
 const q=QU[u];if(!q||q.id!==String(m.qid||'')||q.b!==base||t>q.x)return{ok:1,rq:1,msg:'La cotización venció. Revisa el nuevo monto y confirma otra vez.'};
 const cb=calcB(u,base,t),c=bcfg();
 if(cb.g!==q.cg||cb.bh!==q.cbh)return{ok:1,rq:1,msg:'Cambió el bono de este paquete. Revisa el nuevo resumen y confirma otra vez.'};
 if(ex){ex.st='exp';ex.x=Math.min(ex.x,t)}
 a.pyN.push(t);delete QU[u];
 const id='p'+E.rid(8),o=G().o[id]={id,u,b:base,g:cb.g,c:0,t,x:t+c.ttl*60000,st:'p',cur:'BTC',sat:q.sat,qp:q.p,qt:q.t,bh:cb.bh,bp:cb.pct};if(cb.pm)o.pm=cb.pm;S.dirty();
 log('[pay] orden BTC '+id+' de '+(a.nm||u)+': '+sBTC(o.sat)+' BTC (precio '+o.qp+') → '+o.g+' gemas + bono '+(o.bh/100).toFixed(2)+' (paquete '+base+')');wake();return Object.assign({ok:1},view(o))}
function creditBtc(o,a,tx,how){
 const acc=((a&&a.bnf)|0)+(o.bh|0),bg=Math.floor(acc/100);if(a)a.bnf=acc%100;o.bg=bg;o.bf=a?(a.bnf|0):0;
 E.grantGems(o.u,o.g,'own','pago BTC '+sBTC(o.sat)+' (Binance '+tx+')');
 if(bg>0)E.grantGems(o.u,bg,'own','bono BTC '+(o.bp|0)+' %');
 S.dirty();const tot=o.g+bg;
 try{S.push(o.u,{t:'note',m:'💎 ¡Pago en BTC recibido! Se acreditaron '+tot+' gemas'+(bg>0?' (incluye +'+bg+' de bono BTC)':'')})}catch(e){}
 log('[pay] PAGADA BTC '+o.id+' '+((a&&a.nm)||o.u)+': '+sBTC(o.sat)+' BTC → +'+o.g+' gemas +'+bg+' de bono (resto del bono guardado: '+o.bf+'/100) · tx '+tx+' ('+(how||'auto')+')');
 try{S.notify('₿ KARAVAN ONLINE · Pago en BTC recibido\nJugador: '+String((a&&a.nm)||o.u).slice(0,30)+'\nMonto: '+sBTC(o.sat)+' BTC (≈ '+o.b+' USDT al precio de la orden) → '+tot+' 💎 (bono '+bg+')\nTx Binance: '+tx)}catch(e){}return true}
/* entrada en BTC del historial de Binance Pay: cruza satoshis exactos + ventana de la orden (misma lógica que el USDT) */
async function btcIn(d,x,tx,amt,t){
 if(!(amt>0))return;const ot=String(x.orderType||'');if(ot!=='C2C'&&ot!=='PAY'&&ot!=='C2C_HOLDING')return;
 const ts=+x.transactionTime||t,sat=Math.round(amt*1e8),X={cur:'BTC',sat};if(sat<1)return;
 if(Math.abs(amt*1e8-sat)>1e-3){toReview('Monto BTC con más de 8 decimales ('+x.amount+')',tx,ts,0,null,X);return}
 const all=Object.values(d.o).filter(o=>o.cur==='BTC'&&o.st!=='paid'&&o.k!=='mk');
 const cand=all.filter(o=>o.sat===sat&&ts>=o.t-5000&&ts<=o.x);
 if(cand.length===1){const o=cand[0],gd=bcfg().gd;
  if(gd>0){let q=null;try{q=await btcPrice()}catch(e){}
   if(q&&sat/1e8*q.p<o.b*(1-gd/100)){toReview('BTC cayó más de '+gd+' % desde la cotización ('+o.qp+' → '+q.p+')',tx,ts,0,o,X);return}}
  credit(o,tx,ts,'auto');return}
 if(cand.length>1){toReview('Dos órdenes BTC con el mismo monto en la misma ventana',tx,ts,0,cand[0],X);return}
 const late=all.filter(o=>o.sat===sat&&ts>o.x&&ts<=o.x+30*60000).sort((a,b)=>b.x-a.x)[0];
 if(late){toReview('Llegó tarde (la orden BTC ya había vencido)',tx,ts,0,late,X);return}
 const tol=Math.max(30,Math.floor(sat*0.01)),near=all.find(o=>o.st==='p'&&t<o.x&&Math.abs(o.sat-sat)<=tol);
 toReview(near?'Monto BTC distinto al de la orden activa de '+String((E.acct(near.u)||{}).nm||near.u).slice(0,20)+' ('+sBTC(near.sat)+')':'Sin orden BTC que coincida',tx,ts,0,near||null,X)}
/* lo último que Binance dijo haber recibido (cualquier moneda): sirve para ver en la prueba real cómo aparece un pago en BTC */
function seen(x,tx,cur){const d=G();d.sn=Array.isArray(d.sn)?d.sn:[];if(d.sn.some(s=>s.tx===tx))return;
 d.sn.push({tx,ts:+x.transactionTime||0,cur,amt:String(x.amount),ot:String(x.orderType||''),fd:Array.isArray(x.fundsDetail)?x.fundsDetail.slice(0,4).map(f=>String((f&&f.currency)||'')+':'+String((f&&f.amount)||'')):[]});
 while(d.sn.length>40)d.sn.shift();S.dirty()}
ops['adm.btc.get']=async(u)=>{if(!S.isMaster(u))return err('Solo el master');
 const c=bcfg(),d=G(),t=now();let q=null,pe='';try{q=await btcPrice()}catch(e){pe=String((e&&e.message)||e)}
 let n=0,sat=0,usd=0,bg=0,pend=0;for(const id in d.o){const o=d.o[id];if(o.cur!=='BTC')continue;if(o.st==='paid'){n++;sat+=o.sat;usd+=o.b;bg+=o.bg|0}else if(o.st==='p'&&t<o.x)pend++}
 const l=Object.values(d.o).filter(o=>o.cur==='BTC').sort((a,b)=>b.t-a.t).slice(0,15).map(o=>({id:o.id,nm:String((E.acct(o.u)||{}).nm||o.u).slice(0,20),b:o.b,btc:sBTC(o.sat),st:o.st==='paid'?'paid':(o.st==='p'&&t<o.x?'p':'exp'),how:o.how||'',t:o.t,bg:o.bg|0}));
 return{ok:1,cfg:c,on:ON,pid:!!PAY_ID,why:why(),relay:!!RELAY,min:BTC_MIN,price:q?{p:q.p,v:q.v,age:t-q.t}:null,perr:pe,
  st:{n,btc:sBTC(sat),usd,bg,pend,val:q?Math.round(sat/1e8*q.p*100)/100:null},l,seen:(d.sn||[]).slice(-12).reverse(),last:lastOk||0,errn:lastErr||''}};
ops['adm.btc.set']=(u,m)=>{if(!S.isMaster(u))return err('Solo el master');
 const cfg=DB.cfg=DB.cfg||{},old=bcfg(),by=String((E.acct(u)||{}).nm||u).slice(0,18),n=(v,d,lo,hi)=>{if(v==null||v==='')return d;v=Math.round(+v);return Number.isFinite(v)&&v>=lo&&v<=hi?v:null};
 const nw={m:n(m.m,old.m,0,2),pct:n(m.pct,old.pct,0,100),ttl:n(m.ttl,old.ttl,5,60),gd:n(m.gd,old.gd,0,50)};
 if(Object.values(nw).some(x=>x==null))return err('Revisa los valores: modo 0 a 2, bono 0 a 100 %, vigencia 5 a 60 min, control de caída 0 a 50 %');
 if(nw.m>0&&(!ON||!PAY_ID))return err('Primero deben estar configuradas las llaves de Binance ('+why()+')');
 cfg.btc=Object.assign({},nw,{ts:now(),by:String((E.acct(u)||{}).nm||u).slice(0,20)});S.dirty();
 const txt='modo '+['APAGADO','solo master','todos'][nw.m]+' · bono '+nw.pct+' % · orden '+nw.ttl+' min · caída '+nw.gd+' %';S.log('[master] pagos BTC: '+txt);
 try{const e=S.ECO;e.gm=e.gm||{};e.gm.log=e.gm.log||[];e.gm.log.unshift({t:now(),by,k:'btc',to:'',q:0,m:txt.slice(0,80)});if(e.gm.log.length>200)e.gm.log.length=200;S.dirty()}catch(x){}
 return{ok:1,cfg:nw}};

/* ---------- v469: el jugador reporta un problema con su pago → alerta al GM ---------- */
ops['pay.report']=(u,m)=>{
 const t=now(),a=E.acct(u)||{},d=G();d.rp=Array.isArray(d.rp)?d.rp:[];
 a.pyRp=(a.pyRp||[]).filter(x=>t-x<3600000);if(a.pyRp.length>=3)return err('Ya enviaste varios reportes: espera un rato, el GM los está revisando');
 const note=String(m.note||'').replace(/[<>]/g,'').trim().slice(0,500),kind=String(m.kind||'').replace(/[^a-z]/g,'').slice(0,12)||'otro';
 const mine=Object.values(d.o).filter(o=>o&&o.u===u).sort((x,y)=>y.t-x.t).slice(0,5).map(o=>({id:o.id,b:o.b,g:o.g,c:o.c,cur:o.cur||'',sat:o.sat|0,t:o.t,st:o.st,tx:o.tx||''}));
 const r={id:'r'+E.rid(6),ts:t,u,nm:String(a.nm||a.pn||'').slice(0,40),gem:a.gem|0,kind,note,orders:mine,done:0};
 d.rp.unshift(r);d.rp=d.rp.slice(0,200);a.pyRp.push(t);S.dirty();
 log('[pay] REPORTE de pago '+r.id+' de '+(r.nm||u)+' ('+kind+')');
 try{S.notify('🚨 KARAVAN ONLINE · Problema con un pago\nJugador: '+(r.nm||u)+'\nTipo: '+kind+'\nÓrdenes recientes: '+(mine.length?mine.map(o=>o.id+' '+(o.cur==='BTC'?sBTC(o.sat)+' BTC':fmt(o.c)+' USDT')+' '+o.st).join(' | '):'ninguna')+'\nMensaje: '+(note||'(sin detalle)')+'\nRevísalo en Zona GM > Pagos por revisar.')}catch(e){}
 return{ok:1,id:r.id,message:'Reporte enviado al GM. Te ayudará en cuanto lo vea.'}};
ops['adm.pay.rp']=(u)=>{if(!S.isMaster(u))return err('Solo el master');const l=G().rp||[];return{ok:1,n:l.filter(x=>!x.done).length,l:l.filter(x=>!x.done).slice(0,50)}};
ops['adm.pay.rpn']=(u)=>{if(!S.isMaster(u))return{ok:1,n:0};return{ok:1,n:(G().rp||[]).filter(x=>!x.done).length}};
ops['adm.pay.rpdone']=(u,m)=>{if(!S.isMaster(u))return err('Solo el master');const r=(G().rp||[]).find(x=>x.id===String(m.id||''));if(!r)return err('No encontrado');r.done=1;r.by=u;r.at=now();S.dirty();return{ok:1}};

/* ---------- lista de revisión manual (solo master) ---------- */
ops['adm.pay.rv']=(u)=>{if(!S.isMaster(u))return err('Solo el master');const d=G();return{ok:1,l:d.rv.filter(x=>!x.done).slice(-100).reverse(),on:ON,last:lastOk||0,errn:lastErr||''}};
ops['adm.pay.rvok']=(u,m)=>{if(!S.isMaster(u))return err('Solo el master');const d=G(),r=d.rv.find(x=>x.tx===String(m.tx||''));if(!r)return err('No encontrado');if(r.done)return err('Ya estaba resuelto');
 if(m.credit){const o=r.oid&&d.o[r.oid];if(!o||o.st==='paid')return err('Esa orden no se puede acreditar');if((r.cur||'USDT')!==(o.cur||'USDT'))return err('La moneda no coincide con la orden');if(o.cur==='BTC'?r.sat!==o.sat:r.c!==o.c)return err('El monto no coincide con la orden');credit(o,r.tx,r.ts,'manual');}
 r.done=1;r.by=String((E.acct(u)||{}).nm||u).slice(0,20);r.dt=now();S.dirty();return{ok:1}};

function credit(o,tx,ts,how){if(o.st==='paid')return false;const a=E.acct(o.u);o.st='paid';o.tx=tx;o.pt=now();o.bt=ts;o.how=how||'auto';G().tx[tx]={t:now(),o:o.id,s:'ok'};
 if(o.cur==='BTC')return creditBtc(o,a,tx,how);
 if(o.k==='mk'){S.dirty();log('[pay] PAGADA (mercado USDT) '+o.id+' '+(a.nm||o.u)+': '+fmt(o.c)+' USDT · tx '+tx+' ('+(how||'auto')+')');try{H.onMk&&H.onMk(o,tx)}catch(e){log('[mercado-usdt] error entregando: '+(e&&e.stack||e));try{S.notify('⚠️ KARAVAN ONLINE · Pago de mercado recibido pero la entrega falló\nOrden '+o.id+' · '+fmt(o.c)+' USDT · tx '+tx)}catch(x){}}return true}
 E.grantGems(o.u,o.g,'own','pago USDT '+fmt(o.c)+' (Binance '+tx+')');S.dirty();
 try{S.push(o.u,{t:'note',m:'💎 ¡Pago recibido! Se acreditaron '+o.g+' gemas'})}catch(e){}
 log('[pay] PAGADA '+o.id+' '+(a.nm||o.u)+': '+fmt(o.c)+' USDT → +'+o.g+' gemas · tx '+tx+' ('+(how||'auto')+')');
 try{S.notify('💎 KARAVAN ONLINE · Pago automático recibido\nJugador: '+String(a.nm||o.u).slice(0,30)+'\nMonto: '+fmt(o.c)+' USDT → '+o.g+' 💎\nTx Binance: '+tx)}catch(e){}return true}
function toReview(why,tx,ts,c,o,X){const d=G();if(d.tx[tx])return;d.tx[tx]={t:now(),s:'rv'};const bt=!!(X&&X.cur==='BTC'),txt=bt?sBTC(X.sat)+' BTC':fmt(c)+' USDT',nm=o?String((E.acct(o.u)||{}).nm||o.u).slice(0,24):'';
 d.rv.push(Object.assign({tx,ts,c,why,oid:o?o.id:'',nm,r:now()},bt?{cur:'BTC',sat:X.sat}:{}));while(d.rv.length>MAXREV)d.rv.shift();S.dirty();
 log('[pay] REVISIÓN MANUAL '+why+' · '+txt+' · tx '+tx);try{if(!(bt&&X.sat<500))S.notify('⚠️ KARAVAN ONLINE · Pago por revisar\n'+why+'\nMonto: '+txt+' · tx '+tx+(o?'\nOrden de '+nm:''))}catch(e){}}

/* ---------- consulta a Binance ---------- */
let off=0,lastOk=0,lastErr='',lastErrT=0,busyQ=false,timer=null;
const RELAY=String(envv('BINANCE_RELAY_URL')||'').trim().replace(/\/+$/,''),RTK=String(envv('RELAY_TOKEN')||'').trim(),BASE=RELAY||'https://api.binance.com',RH=RELAY?{'X-Relay-Token':RTK}:{};
const sign=q=>crypto.createHmac('sha256',SEC).update(q).digest('hex');
async function bget(path,params){const q=new URLSearchParams(Object.assign({},params,{timestamp:String(now()+off),recvWindow:'10000'})).toString(),url=BASE+path+'?'+q+'&signature='+sign(q);
 const r=await fetch(url,{headers:Object.assign({'X-MBX-APIKEY':KEY},RH)}),j=await r.json().catch(()=>({}));if(!r.ok||j.success===false||(j.code&&j.code!=='000000'&&j.code!==0&&String(j.code)!=='000000')){const e=new Error('Binance '+r.status+' '+(j.code||'')+' '+String(j.msg||j.message||'').slice(0,120));e.code=j.code;throw e}return j}
let synced=false;
async function syncTime(){try{const r=await fetch(BASE+'/api/v3/time',{headers:RH}),j=await r.json();if(j&&j.serverTime){off=j.serverTime-now();synced=true}}catch(e){}}

async function check(){
 if(!ON||busyQ)return;busyQ=true;
 try{
  if(!synced)await syncTime();   /* relay duerme: la hora de Binance se pide solo cuando de verdad hay que consultar */
  const t=now();
  const d=G();const j=await bget('/sapi/v1/pay/transactions',{startTime:String(t-90*60000),endTime:String(t+60000),limit:'100'});
  const list=Array.isArray(j.data)?j.data:[];lastOk=now();lastErr='';
  list.sort((a,b)=>(+a.transactionTime||0)-(+b.transactionTime||0));
  for(const x of list){
   const tx=String(x.transactionId||'');if(!tx||d.tx[tx])continue;
   const cur=String(x.currency||'').toUpperCase(),amt=Number(x.amount);if(amt>0)seen(x,tx,cur);if(cur==='BTC'){await btcIn(d,x,tx,amt,t);continue}if(cur!=='USDT')continue;if(!(amt>0))continue;     /* solo entradas en USDT */
   const ot=String(x.orderType||'');if(ot!=='C2C'&&ot!=='PAY'&&ot!=='C2C_HOLDING')continue;
   const ts=+x.transactionTime||t,c=Math.round(amt*100);
   if(c<1||Math.abs(amt*100-c)>1e-6){toReview('Monto con más de 2 decimales ('+x.amount+')',tx,ts,c,null);continue}
   /* órdenes con ese monto cuya ventana contiene la hora del pago (aunque ya se haya vencido hace poco o Binance tarde en mostrarlo) */
   const cand=Object.values(d.o).filter(o=>!o.cur&&o.c===c&&o.st!=='paid'&&ts>=o.t-5000&&ts<=o.x);
   if(cand.length===1){credit(cand[0],tx,ts,'auto');continue}
   if(cand.length>1){toReview('Dos órdenes con el mismo monto en la misma ventana',tx,ts,c,cand[0]);continue}
   const late=Object.values(d.o).filter(o=>!o.cur&&o.c===c&&o.st!=='paid'&&ts>o.x&&ts<=o.x+30*60000).sort((a,b)=>b.x-a.x)[0];
   if(late){toReview('Llegó tarde (la orden ya había vencido)',tx,ts,c,late);continue}
   /* ¿monto cercano a una orden viva? probablemente se equivocó */
   const near=Object.values(d.o).find(o=>!o.cur&&o.st==='p'&&t<o.x&&Math.abs(o.c-c)<=100);
   toReview(near?'Monto distinto al de la orden activa de '+String((E.acct(near.u)||{}).nm||near.u).slice(0,20)+' ('+fmt(near.c)+')':'Sin orden que coincida',tx,ts,c,near||null)}
  /* marca como vencidas las órdenes que pasaron su ventana */
  for(const id in d.o){const o=d.o[id];if(o.st==='p'&&t>=o.x){o.st='exp';S.dirty();if(o.k==='mk'){try{H.onMkExp&&H.onMkExp(o)}catch(e){}}}}
  clean()}
 catch(e){const m=String(e&&e.message||e);if(/-1021|timestamp/i.test(m))await syncTime();lastErr=m;if(now()-lastErrT>300000){lastErrT=now();log('[pay] error consultando Binance: '+m)}}
 finally{busyQ=false}}

let nextAt=0,started=false;
function sched(wait){clearTimeout(timer);nextAt=now()+wait;timer=setTimeout(async()=>{timer=null;await check();loop()},wait)}
/* relay duerme: ¿qué hay que vigilar? 2 = órdenes vivas (consulta rápida) · 1 = solo la cola de pagos tardíos · 0 = nada (no se llama al relay) */
function need(){const d=G(),t=now();let w=0;for(const id in d.o){const o=d.o[id];if(o.st==='paid')continue;
  if(o.st==='p'&&t<o.x+FREE_LAG)return 2;
  if(t<o.x+Math.max(FREE_LAG,TAIL))w=1}return w}
function loop(){const w=need();if(w===2)sched(POLL);else if(w===1)sched(IDLE);else{clearTimeout(timer);timer=null;nextAt=0}}
/* v401: al crearse una orden se adelanta la próxima consulta (antes, con el servidor sin órdenes, la siguiente podía tardar hasta 60 s y el jugador esperaba de más) */
function wake(){if(!ON||!started)return;if(!timer||nextAt-now()>POLL)sched(POLL)}   /* relay duerme: si estaba dormido (sin timer), se despierta */
function why(){return !KEY&&!SEC?'No llegan BINANCE_API_KEY ni BINANCE_SECRET al servidor':!KEY?'Falta BINANCE_API_KEY':!SEC?'Falta BINANCE_SECRET':!PAY_ID?'Falta BINANCE_PAY_ID':''}
function start(){if(!ON){log('[pay] pagos automáticos APAGADOS: '+why()+' · variables con "BINANCE" que ve el servidor: '+(Object.keys(process.env).filter(k=>/binance/i.test(k)).join(', ')||'ninguna'));return}if(!PAY_ID)log('[pay] ⚠️ falta BINANCE_PAY_ID');started=true;log('[pay] pagos automáticos ACTIVOS · paquetes '+JSON.stringify(PACKS)+' · orden de '+TTL/60000+' min · BTC: '+['apagado','solo master','todos'][bcfg().m]+' · sin órdenes no se consulta Binance (cola de pagos tardíos '+TAIL/60000+' min)');if(need())sched(1500);}
return{ops,start,check,hooks:H,newMk,view,get:id=>G().o[id]||null,on:()=>ON&&!!PAY_ID,PAY_ID,_PACKS:()=>PACKS,_btc:{bcfg,price:btcPrice,calcB,sBTC,QU,reset:()=>{PQ=null}}}};
