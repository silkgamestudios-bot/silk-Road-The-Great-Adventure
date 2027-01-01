'use strict';
/* Karavan Online · PAGOS CON EL TOKEN KARAVAN (token SPL en Solana) · v608 (v611: la guarda de liquidez mide el dinero REAL del pool)
   v624: BONO DE GEMAS por pagar con KARAVAN. Porcentaje en Zona GM › Gemas › ◎ Pagos KARAVAN (10 % de fábrica, 0 = sin bono). El precio en KARAVAN NO cambia:
   el jugador recibe gemas de más. El bono se cuenta en centésimas de gema (10 % de 1 gema = 0,10); se entregan gemas enteras y la fracción sobrante se guarda en la
   cuenta (a.kvb) para la próxima compra con KARAVAN, igual que el bono de BTC (que usa a.bnf: son dos saldos separados).
   Solo LEE la cadena: el servidor NO tiene llaves, NO firma, NO mueve fondos y NO acuña nada. Quien paga lo hace desde su wallet
   hacia la wallet de tesorería; el servidor mira la cadena, comprueba el pago y acredita las gemas UNA sola vez.

   Flujo: el jugador elige un paquete (precio en USDT) → el servidor cotiza cuántos KARAVAN valen eso al precio de mercado de ese
   momento (menor entre el precio actual y el promedio de 5 min, con control de liquidez y de saltos bruscos) → el jugador confirma →
   se crea una orden con monto EXACTO (único), una referencia única (Solana Pay) y 15 min de vida → paga desde su wallet →
   el servidor lee los ingresos de la cuenta de token de la tesorería, cruza referencia o monto exacto + ventana de tiempo,
   comprueba mint, destinatario, éxito y finalidad de la transacción, y acredita (guarda la firma: jamás dos veces).
   Lo que no coincide (monto menor, tarde, dos órdenes, el precio cayó mucho…) va a la lista de revisión del GM.

   APAGADO DE FÁBRICA: modo 0 apagado · 1 solo master (prueba real) · 2 todos. Se cambia en Zona GM › ◎ Pagos KARAVAN.
   La red, el mint y la wallet de tesorería salen SOLO de variables de entorno (Render → Environment), nunca del panel:
     KVT_CLUSTER      devnet (por defecto, pruebas) o mainnet-beta (dinero real)
     KVT_RPC_URL      endpoint JSON-RPC de Solana (Helius, QuickNode, Alchemy… o el público para devnet)
     KVT_MINT         dirección del mint del token KARAVAN (token SPL clásico; Token-2022 aún no)
     KVT_TREASURY     wallet de tesorería que recibe los pagos (la cuenta de token se deriva sola)
     KVT_COMMITMENT   finalized (por defecto) o confirmed
     KVT_PRICE_MODE   dexscreener (por defecto) o fixed (solo devnet, para pruebas) · KVT_FIXED_USD precio fijo en USD
     KVT_PRICE_URL    (opcional) base del servicio de precios; por defecto https://api.dexscreener.com/latest/dex/tokens/
     KVT_POOL         (v611, recomendado en mainnet) dirección del pool OFICIAL en DexScreener (pairAddress): si se pone, solo se usa el precio de ESE pool
   Seguridad: la identidad sale de la sesión; paquete y gemas los fija el servidor; el cliente solo ve y pide; enteros BigInt;
   la URL del RPC nunca se muestra (puede llevar una llave): solo su host. */
const crypto=require('crypto');

/* ---------- base58, curva ed25519 y direcciones derivadas (sin dependencias) ---------- */
const B58='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
function b58enc(buf){let n=0n;for(const b of buf)n=(n<<8n)|BigInt(b);let s='';while(n>0n){s=B58[Number(n%58n)]+s;n/=58n}for(const b of buf){if(b===0)s='1'+s;else break}return s}
function b58dec(str){str=String(str);let n=0n;for(const c of str){const i=B58.indexOf(c);if(i<0)throw new Error('base58 inválido');n=n*58n+BigInt(i)}let z=0;for(const c of str){if(c==='1')z++;else break}let hex=n===0n?'':n.toString(16);if(hex.length%2)hex='0'+hex;return Buffer.concat([Buffer.alloc(z),Buffer.from(hex,'hex')])}
const isKey=s=>{try{return typeof s==='string'&&/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s)&&b58dec(s).length===32}catch(e){return false}};
const P25519=(1n<<255n)-19n;
function mpow(b,e,m){let r=1n;b%=m;while(e>0n){if(e&1n)r=r*b%m;b=b*b%m;e>>=1n}return r}
const minv=a=>mpow(((a%P25519)+P25519)%P25519,P25519-2n,P25519);
const D25519=(((-121665n%P25519)+P25519)%P25519)*minv(121666n)%P25519;
/* ¿los 32 bytes son un punto válido de la curva ed25519? (igual que Pubkey::is_on_curve de Solana) */
function onCurve(buf){let y=0n;for(let i=31;i>=0;i--)y=(y<<8n)|BigInt(buf[i]);y&=(1n<<255n)-1n;y%=P25519;const y2=y*y%P25519,u=(y2-1n+P25519)%P25519,v=(D25519*y2+1n)%P25519;if(u===0n)return true;return mpow(u*minv(v)%P25519,(P25519-1n)/2n,P25519)===1n}
function findPda(seeds,prog){for(let bump=255;bump>=0;bump--){const h=crypto.createHash('sha256');for(const s of seeds)h.update(s);h.update(Buffer.from([bump]));h.update(prog);h.update('ProgramDerivedAddress');const d=h.digest();if(!onCurve(d))return b58enc(d)}throw new Error('no hay dirección derivada')}
const TOKEN_PROGRAM='TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',ATA_PROGRAM='ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL';
function deriveAta(owner,mint){return findPda([b58dec(owner),b58dec(TOKEN_PROGRAM),b58dec(mint)],b58dec(ATA_PROGRAM))}

/* ---------- decimales exactos con BigInt ---------- */
const PS=18;                                   /* el precio USD por token se guarda ×10^18 (tokens con precios de 1e-9 siguen teniendo 9 cifras) */
const p10=n=>10n**BigInt(n);
function parseDec(str,scale){const m=/^(\d+)(?:\.(\d+))?$/.exec(String(str).trim());if(!m)throw new Error('decimal inválido');return BigInt(m[1])*p10(scale)+BigInt((m[2]||'').padEnd(scale,'0').slice(0,scale)||'0')}
function fmtUnits(u,dec){const s=BigInt(u).toString().padStart(dec+1,'0'),w=s.slice(0,s.length-dec),f=s.slice(s.length-dec).replace(/0+$/,'');return f?w+'.'+f:w}
/* KARAVAN (unidades mínimas) que valen "cents" centavos de USD al precio p (USD por token ×10^18), redondeado SIEMPRE hacia arriba */
function unitsFor(cents,p,dec){const num=BigInt(cents)*p10(PS+dec),den=100n*BigInt(p);return (num+den-1n)/den}
const commas=s=>{const a=String(s).split('.');a[0]=a[0].replace(/\B(?=(\d{3})+(?!\d))/g,',');return a.join('.')};

function factory(S,E,X){
X=X||{};
const log=S.log,DB=S.DB,now=()=>Date.now(),err=e=>({e});
const envv=n=>{const v=process.env[n];return v&&String(v).trim()?String(v).trim().replace(/^["']+|["']+$/g,''):''};
const CLUSTER=(envv('KVT_CLUSTER')||'devnet').toLowerCase(),RPC=envv('KVT_RPC_URL'),MINT=envv('KVT_MINT'),TREASURY=envv('KVT_TREASURY');
const COMMIT=envv('KVT_COMMITMENT')==='confirmed'?'confirmed':'finalized';
const PXMODE=(envv('KVT_PRICE_MODE')||'dexscreener').toLowerCase(),FIXED=envv('KVT_FIXED_USD');
const PXURL=(envv('KVT_PRICE_URL')||'https://api.dexscreener.com/latest/dex/tokens/').replace(/\/?$/,'/');
const POOL=isKey(envv('KVT_POOL'))?envv('KVT_POOL'):'';   /* v611: pool oficial (opcional). Cualquiera puede crear otro pool con el mismo token: con esto el juego solo mira el suyo */
const GENESIS={'devnet':'EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG','mainnet-beta':'5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d'};
const TEST=CLUSTER!=='mainnet-beta';
const QTTL=Math.max(5000,Math.min(120000,+process.env.KVT_QUOTE_MS||60000));   /* la cotización que ve el jugador vale 60 s (KVT_QUOTE_MS solo para pruebas) */
const SCAN_MS=Math.max(1500,+process.env.KVT_SCAN_MS||6000),IDLE_MS=120000,PX_MS=Math.max(1000,+process.env.KVT_PX_MS||30000),PROBE_MS=600000;
const LATE=30*60000,GRACE=20000,KEEP=7*864e5,MAXREV=500,MAXLIVE=300;
const PXWIN=5*60000;                                                       /* promedio de precio de 5 min */
const PACKS=()=>{try{const p=X.PY&&X.PY._PACKS&&X.PY._PACKS();if(p&&Object.keys(p).length)return p}catch(e){}return {1:1,3:3,5:5,10:10,20:20,50:50}};
/* v624: bono de gemas. bonusH = centésimas de gema del bono (gemas × %); bnStr = esas centésimas como texto con 2 decimales */
const bonusH=(g,pct)=>Math.max(0,Math.round((+g||0)*(pct|0)));
const bnStr=h=>((h|0)/100).toFixed(2);
const G=()=>{const d=DB.kvt=DB.kvt||{};d.o=d.o||{};d.tx=d.tx||{};d.rt=d.rt||{};d.rv=Array.isArray(d.rv)?d.rv:[];return d};
function cfg(){const o=(DB.cfg&&DB.cfg.kvt)||{},n=(v,d,lo,hi)=>{v=(v==null||v==='')?NaN:+v;return Number.isFinite(v)?Math.min(hi,Math.max(lo,Math.round(v))):d};
 return{m:n(o.m,0,0,2),ttl:n(o.ttl,15,5,60),gd:n(o.gd,5,0,50),dev:n(o.dev,15,1,60),liq:n(o.liq,1000,0,1e7),dcap:n(o.dcap,300,0,1e6),acap:n(o.acap,100,0,1e5),ev:n(o.ev,30,0,100),bp:n(o.bp,10,0,100)}}
function configured(){return !!(RPC&&isKey(MINT)&&isKey(TREASURY)&&GENESIS[CLUSTER]&&(PXMODE==='dexscreener'||(PXMODE==='fixed'&&TEST&&/^\d+(\.\d+)?$/.test(FIXED)&&parseDec(FIXED,PS)>0n)))}
function why(){return !RPC?'Falta KVT_RPC_URL':!isKey(MINT)?'Falta KVT_MINT (o no es una dirección válida)':!isKey(TREASURY)?'Falta KVT_TREASURY (o no es una dirección válida)':!GENESIS[CLUSTER]?'KVT_CLUSTER debe ser devnet o mainnet-beta':PXMODE==='fixed'&&!TEST?'El precio fijo solo se permite en devnet':PXMODE==='fixed'&&!/^\d+(\.\d+)?$/.test(FIXED)?'Falta KVT_FIXED_USD':PXMODE!=='dexscreener'&&PXMODE!=='fixed'?'KVT_PRICE_MODE debe ser dexscreener o fixed':''}
const visible=u=>{const c=cfg();return c.m===2||(c.m===1&&!!S.isMaster(u))};
const host=()=>{try{return new URL(RPC).host}catch(e){return ''}};

/* ---------- RPC de Solana (solo lectura) ---------- */
async function rpc(method,params){
 const r=await fetch(RPC,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw new Error('RPC HTTP '+r.status);const j=await r.json();if(j.error)throw new Error('RPC '+method+': '+String((j.error&&j.error.message)||'error').slice(0,120));return j.result}

/* ---------- estado de la cadena (se vuelve a comprobar cada 10 min) ---------- */
let CH={ok:false,err:'sin comprobar',t:0};
async function probe(){
 const st={ok:false,t:now(),err:'',cluster:CLUSTER};
 try{
  const w=why();if(w)throw new Error(w);
  const gh=await rpc('getGenesisHash',[]);if(gh!==GENESIS[CLUSTER])throw new Error('El RPC está conectado a otra red (se esperaba '+CLUSTER+')');
  const mi=await rpc('getAccountInfo',[MINT,{encoding:'jsonParsed',commitment:COMMIT}]),v=mi&&mi.value;
  if(!v)throw new Error('El mint no existe en '+CLUSTER);
  if(v.owner!==TOKEN_PROGRAM)throw new Error('El mint no es un token SPL clásico (Token-2022 todavía no está soportado)');
  const pr=v.data&&v.data.parsed,info=pr&&pr.info;if(!info||pr.type!=='mint')throw new Error('Esa dirección no es un mint');
  st.dec=info.decimals|0;st.supply=String(info.supply||'0');st.mintAuth=info.mintAuthority||null;st.freezeAuth=info.freezeAuthority||null;
  if(!(st.dec>=0&&st.dec<=12))throw new Error('Decimales del token fuera de rango');
  st.ata=deriveAta(TREASURY,MINT);
  const ai=await rpc('getAccountInfo',[st.ata,{encoding:'jsonParsed',commitment:COMMIT}]),av=ai&&ai.value;
  if(av){const p=av.data&&av.data.parsed&&av.data.parsed.info;if(av.owner!==TOKEN_PROGRAM||!p||p.mint!==MINT||p.owner!==TREASURY)throw new Error('La cuenta de token de la tesorería no corresponde al mint o a la wallet');st.ataOk=true;st.bal=String((p.tokenAmount&&p.tokenAmount.amount)||'0')}
  else{st.ataOk=false;st.bal='0'}
  st.ok=true}
 catch(e){st.err=String((e&&e.message)||e).slice(0,200)}
 CH=st;lastProbe=now();return st}

/* ---------- precio de KARAVAN (USD por token ×10^18): muestras cada 30 s, promedio de 5 min y controles ---------- */
const PX={p:0n,t:0,liq:0,liqt:0,src:'',err:'',h:[]};   /* liq = dinero REAL del pool en USD (lado SOL/USDC); liqt = lo que DexScreener cuenta en total (cuenta también los KARAVAN al precio de mercado) */
const pxStr=v=>{if(typeof v==='number')return Number.isFinite(v)&&v>0?v.toFixed(PS):'';v=String(v==null?'':v).trim();if(/e/i.test(v)){const n=Number(v);return Number.isFinite(n)&&n>0?n.toFixed(PS):''}return v};
async function pxFetch(){
 const t=now();
 try{let p,liq=0,liqt=0,src='';
  if(PXMODE==='fixed'){p=parseDec(FIXED,PS);liq=1e15;liqt=1e15;src='fijo (prueba)'}
  else{
   const r=await fetch(PXURL+MINT,{headers:{accept:'application/json'},signal:AbortSignal.timeout(7000)});if(!r.ok)throw new Error('servicio de precios HTTP '+r.status);
   const j=await r.json(),all=(Array.isArray(j&&j.pairs)?j.pairs:[]).filter(x=>x&&x.chainId==='solana'&&x.baseToken&&x.baseToken.address===MINT&&/^\d+(\.\d+)?$/.test(pxStr(x.priceUsd))&&(!POOL||String(x.pairAddress||'')===POOL));
   /* v611: DINERO REAL del pool = el lado SOL/USDC (liquidity.quote × precio de esa moneda en USD = priceUsd ÷ priceNative). El «liquidity.usd» de DexScreener cuenta también los KARAVAN al precio de mercado:
      en un pool que nace con solo KARAVAN eso parece mucha liquidez sin que haya un solo dólar de verdad. Con el mínimo en 0 (Zona GM) no se exige dinero real y vale el total de DexScreener (menos seguro). */
   const realOf=x=>{const l=x.liquidity||{},qn=+l.quote,pn=+x.priceNative,pu=+x.priceUsd;return qn>0&&pn>0&&pu>0?qn*pu/pn:0},totOf=x=>+((x.liquidity||{}).usd)||0,need=cfg().liq>0;
   const L=all.filter(x=>need?realOf(x)>0:totOf(x)>0);
   if(!L.length)throw new Error(all.length?(need?'el pool todavía no tiene dinero real (SOL o USDC) del lado de cobro':'el pool no reporta liquidez'):(POOL?'DexScreener todavía no muestra el pool oficial (KVT_POOL)':'todavía no hay un pool con liquidez para este token'));
   L.sort((a,b)=>need?realOf(b)-realOf(a):totOf(b)-totOf(a));const q=L[0];p=parseDec(pxStr(q.priceUsd),PS);liq=need?realOf(q):totOf(q);liqt=totOf(q);src=String(q.dexId||'dex').slice(0,12)+':'+String(q.pairAddress||'').slice(0,6)}
  if(!(p>0n))throw new Error('precio inválido');
  PX.p=p;PX.t=t;PX.liq=liq;PX.liqt=liqt;PX.src=src;PX.err='';PX.h.push({t,p});PX.h=PX.h.filter(x=>t-x.t<20*60000).slice(-90)}
 catch(e){PX.err=String((e&&e.message)||e).slice(0,160)}
 lastPx=t}
function twap(){const t=now(),w=PX.h.filter(x=>t-x.t<=PXWIN);if(!w.length)return{n:0,p:0n,span:0};let s=0n;for(const x of w)s+=x.p;return{n:w.length,p:s/BigInt(w.length),span:w[w.length-1].t-w[0].t}}
/* precio de cobro: el MENOR entre el actual y el promedio de 5 min. Lanza un texto claro si no es seguro cotizar */
function quotePrice(){
 const c=cfg(),t=now();
 if(!PX.p||t-PX.t>Math.max(90000,PX_MS*3))throw new Error('No pude obtener el precio de KARAVAN ahora mismo: intenta de nuevo en un minuto');
 if(PXMODE!=='fixed'&&PX.liq<c.liq)throw new Error('La liquidez real del pool (el dinero en SOL o USDC) todavía es muy baja para cobrar con seguridad');
 const w=twap();
 if(PXMODE!=='fixed'&&(w.n<3||w.span<60000))throw new Error('El precio de KARAVAN se está calibrando: intenta de nuevo en uno o dos minutos');
 if(PXMODE!=='fixed'&&w.p>0n){const a=PX.p>w.p?PX.p-w.p:w.p-PX.p;if(a*100n>w.p*BigInt(c.dev))throw new Error('El precio de KARAVAN se mueve demasiado rápido ahora mismo: intenta de nuevo en unos minutos')}
 const p=w.p>0n&&w.p<PX.p?w.p:PX.p;return{p,spot:PX.p,twap:w.p,liq:PX.liq,liqt:PX.liqt}}
const pxView=p=>fmtUnits(p,PS);

/* ---------- topes de venta (24 h móviles) ---------- */
function usedUsd(u){const t=now(),d=G(),since=t-864e5,P=u?E.prim(u):null;let s=0;for(const id in d.o){const o=d.o[id];if(o.t<since)continue;if(!(o.st==='paid'||(o.st==='p'&&t<o.x)))continue;if(P&&E.prim(o.u)!==P)continue;s+=o.b}return s}
function capErr(u,base){const c=cfg();if(c.acap>0&&usedUsd(u)+base>c.acap)return 'Llegaste al tope diario de compras con KARAVAN ('+c.acap+' USDT en 24 horas). Prueba otra vez más tarde.';if(c.dcap>0&&usedUsd(null)+base>c.dcap)return 'Hoy ya se alcanzó el máximo de ventas con KARAVAN. Prueba otra vez más tarde.';return ''}

/* ---------- órdenes ---------- */
const QU={};   /* una cotización viva por jugador (solo en memoria; si el servidor reinicia, se pide otra) */
function usedUnits(t,skipU){const s=new Set(),d=G();for(const id in d.o){const o=d.o[id];if(o.st!=='paid'&&t<o.x+LATE)s.add(o.a)}for(const u in QU){if(u===skipU)continue;const q=QU[u];if(q&&t<q.x)s.add(q.a)}return s}
function pickUnits(n0,t,u){const used=usedUnits(t,u);let K=n0/3000n;if(K<1n)K=1n;if(K>100000n)K=100000n;const k=Number(K);
 for(let i=0;i<300;i++){const c=n0+BigInt(crypto.randomInt(k+1));if(!used.has(c.toString()))return c}
 for(let i=0;i<=k;i++){const c=n0+BigInt(i);if(!used.has(c.toString()))return c}return n0+BigInt(crypto.randomInt(k+1))}   /* si todo estaba ocupado, la referencia distingue igual */
function newRef(){const{publicKey}=crypto.generateKeyPairSync('ed25519');return b58enc(publicKey.export({type:'spki',format:'der'}).subarray(-32))}
function pending(u){const d=G(),t=now();for(const id in d.o){const o=d.o[id];if(o.u===u&&o.st==='p'&&t<o.x)return o}return null}
function payUrl(o,qr){return 'solana:'+TREASURY+'?amount='+encodeURIComponent(fmtUnits(o.a,o.dec))+'&spl-token='+MINT+'&reference='+o.ref+'&label='+encodeURIComponent(qr?'Karavan':'Karavan Online')+(qr?'':'&message='+encodeURIComponent(o.g+' gemas · orden '+o.id))}
function view(o){const t=now(),live=o.st==='p'&&t<o.x,st=o.st==='paid'?'paid':(live?'p':'exp'),amt=fmtUnits(o.a,o.dec);
 return{id:o.id,st,b:o.b,g:o.g,amt,amtF:commas(amt),sym:'KARAVAN',ref:o.ref,to:TREASURY,mint:MINT,url:payUrl(o),qr:payUrl(o,1),px:pxView(BigInt(o.pu)),left:live?Math.max(0,o.x-t):0,ttl:o.x-o.t,test:TEST,cl:CLUSTER,tx:o.tx||'',bp:o.bp|0,bn:bnStr(o.bh),bg:o.st==='paid'?(o.bg|0):0}}
function clean(){const d=G(),t=now();for(const u in QU)if(QU[u].x<t)delete QU[u];
 for(const id in d.o){const o=d.o[id];if(o.st!=='paid'&&t>o.x+KEEP){delete d.o[id];S.dirty()}}
 const k=Object.keys(d.tx);if(k.length>20000){k.sort((a,b)=>d.tx[a].t-d.tx[b].t).slice(0,k.length-15000).forEach(x=>delete d.tx[x]);S.dirty()}}

const ops={};
ops['kvt.cfg']=(u)=>{
 if(!visible(u))return{ok:1,on:0};
 const c=cfg(),rdy=!!(configured()&&CH.ok&&G().init),p=PACKS();
 return{ok:1,on:1,rdy:rdy?1:0,why:S.isMaster(u)?(why()||(!CH.ok?CH.err:'')):'',test:TEST,cl:CLUSTER,sym:'KARAVAN',mint:MINT,to:TREASURY,dec:CH.dec==null?0:CH.dec,ttl:c.ttl,bp:c.bp,bnf:(((E.acct(u)||{}).kvb)|0),
  packs:Object.keys(p).map(b=>({b:+b,g:p[b],bn:bnStr(bonusH(p[b],c.bp))})).sort((x,y)=>x.b-y.b)}};
ops['kvt.quote']=async(u,m)=>{
 if(!visible(u))return err('El pago con KARAVAN aún no está disponible');
 if(!configured()||!CH.ok||!G().init)return err('El pago con KARAVAN no está listo ahora mismo: intenta de nuevo en unos minutos');
 const base=+m.pk,p=PACKS();if(!Number.isInteger(base)||!p[base])return err('Paquete no válido');
 const a=E.acct(u),t0=now();a.kvQ=(a.kvQ||[]).filter(x=>t0-x<300000);if(a.kvQ.length>=20)return err('Demasiadas cotizaciones seguidas: espera un momento');a.kvQ.push(t0);
 const ce=capErr(u,base);if(ce)return err(ce);
 let q;try{if(now()-PX.t>PX_MS)await pxFetch();q=quotePrice()}catch(e){return err(String((e&&e.message)||e))}
 const t=now(),n0=unitsFor(base*100,q.p,CH.dec),units=pickUnits(n0,t,u),id='q'+E.rid(8),bp=cfg().bp,bh=bonusH(p[base],bp),bnf=(a.kvb|0),acc=bnf+bh;
 QU[u]={id,b:base,a:units.toString(),pu:q.p.toString(),t,x:t+QTTL,g:p[base],bh,bp};
 const amt=fmtUnits(units,CH.dec);
 return{ok:1,qid:id,b:base,g:p[base],amt,amtF:commas(amt),sym:'KARAVAN',px:pxView(q.p),left:QTTL,ttl:cfg().ttl,test:TEST,cl:CLUSTER,ts:t,bp,bn:bnStr(bh),bnf,bgn:Math.floor(acc/100),bna:acc%100}};
ops['kvt.new']=(u,m)=>{
 if(!visible(u))return err('El pago con KARAVAN aún no está disponible');
 if(!configured()||!CH.ok||!G().init)return err('El pago con KARAVAN no está listo ahora mismo: intenta de nuevo en unos minutos');
 const base=+m.pk,p=PACKS();if(!Number.isInteger(base)||!p[base])return err('Paquete no válido');
 const a=E.acct(u),t=now();a.kvN=(a.kvN||[]).filter(x=>t-x<600000);if(a.kvN.length>=6)return err('Demasiadas órdenes seguidas: espera unos minutos');
 const ex=pending(u);if(ex&&ex.b===base&&ex.x-t>60000)return Object.assign({ok:1},view(ex));
 const q=QU[u];if(!q||q.id!==String(m.qid||'')||q.b!==base||t>q.x)return{ok:1,rq:1,msg:'La cotización venció. Revisa el nuevo monto y confirma otra vez.'};
 if((q.bh|0)!==bonusH(p[base],cfg().bp))return{ok:1,rq:1,msg:'Cambió el bono de este paquete. Revisa el nuevo resumen y confirma otra vez.'};
 const ce=capErr(u,base);if(ce)return err(ce);
 const d=G();let live=0;for(const id in d.o){const o=d.o[id];if(o.st==='p'&&t<o.x)live++}if(live>=MAXLIVE)return err('Hay muchos pedidos ahora mismo: intenta de nuevo en un minuto');
 if(ex){ex.st='exp';ex.x=Math.min(ex.x,t)}   /* otro paquete: la orden anterior se cierra (su monto queda reservado un rato por si ya pagaron) */
 a.kvN.push(t);delete QU[u];
 const id='k'+E.rid(8),o=d.o[id]={id,u,k:'kvt',cur:'KVT',b:base,g:q.g,a:q.a,dec:CH.dec,pu:q.pu,ref:newRef(),t,x:t+cfg().ttl*60000,st:'p',bh:q.bh|0,bp:q.bp|0};S.dirty();
 log('[kvt] orden '+id+' de '+(a.nm||u)+': '+fmtUnits(o.a,o.dec)+' KARAVAN ('+pxView(BigInt(o.pu))+' USD c/u) → '+o.g+' gemas'+(o.bh?' + bono '+bnStr(o.bh)+' ('+(o.bp|0)+' %)':'')+' (paquete '+base+')'+(TEST?' · DEVNET':''));
 return Object.assign({ok:1},view(o))};
ops['kvt.status']=(u,m)=>{const o=G().o[String(m.id||'')];if(!o||o.u!==u)return err('Orden no encontrada');if(o.st==='p'&&now()<o.x+LATE)kick();const v=view(o);v.chk=lastOkScan?Math.round((now()-lastOkScan)/1000):-1;return Object.assign({ok:1},v)};
ops['kvt.mine']=(u)=>{const o=visible(u)?pending(u):null;return o?Object.assign({ok:1},view(o)):{ok:1,none:1}};
ops['kvt.report']=(u,m)=>{
 const t=now(),a=E.acct(u)||{},gp=DB.gpay=DB.gpay||{};gp.rp=Array.isArray(gp.rp)?gp.rp:[];
 a.kvRp=(a.kvRp||[]).filter(x=>t-x<3600000);if(a.kvRp.length>=3)return err('Ya enviaste varios reportes: espera un rato, el GM los está revisando');
 const note=String(m.note||'').replace(/[<>]/g,'').trim().slice(0,500),kind=String(m.kind||'').replace(/[^a-z]/g,'').slice(0,12)||'otro';
 const mine=Object.values(G().o).filter(o=>o&&o.u===u).sort((x,y)=>y.t-x.t).slice(0,5).map(o=>({id:o.id,b:o.b,g:o.g,c:0,cur:'KVT',amt:fmtUnits(o.a,o.dec),sat:0,t:o.t,st:o.st,tx:o.tx||''}));
 const r={id:'r'+E.rid(6),ts:t,u,nm:String(a.nm||a.pn||'').slice(0,40),gem:a.gem|0,kind,note,orders:mine,done:0};
 gp.rp.unshift(r);gp.rp=gp.rp.slice(0,200);a.kvRp.push(t);S.dirty();
 log('[kvt] REPORTE de pago '+r.id+' de '+(r.nm||u)+' ('+kind+')');
 try{S.notify('🚨 KARAVAN ONLINE · Problema con un pago en KARAVAN\nJugador: '+(r.nm||u)+'\nTipo: '+kind+'\nÓrdenes recientes: '+(mine.length?mine.map(o=>o.id+' '+o.amt+' KARAVAN '+o.st).join(' | '):'ninguna')+'\nMensaje: '+(note||'(sin detalle)')+'\nRevísalo en Zona GM > Pagos por revisar.')}catch(e){}
 return{ok:1,id:r.id,message:'Reporte enviado al GM. Te ayudará en cuanto lo vea.'}};

/* ---------- acreditar y revisión manual ---------- */
function credit(o,sig,ts,how,a){
 if(o.st==='paid')return false;const d=G(),ac=E.acct(o.u);
 /* v624: bono = lo que la cuenta tenía guardado + el de esta orden (centésimas); se entregan gemas enteras y el resto se guarda. UNA sola entrega de gemas: si falla, no se acredita nada y la fracción guardada no se toca */
 const acc=((ac&&ac.kvb)|0)+(o.bh|0),bg=Math.floor(acc/100),rem=acc%100;
 o.st='paid';o.tx=sig;o.pt=now();o.bt=ts;o.how=how||'auto';d.tx[sig]={t:now(),o:o.id,s:'ok'};
 if(a){o.rcv=a.delta.toString();o.snd=a.sender||'';o.sl=a.slot|0}
 try{E.grantGems(o.u,o.g+bg,'own','pago KARAVAN '+fmtUnits(o.a,o.dec)+(bg>0?' + bono '+bg+' ('+(o.bp|0)+' %)':'')+' (Solana '+sig.slice(0,10)+'…)')}
 catch(e){o.st='p';delete o.tx;delete o.pt;delete o.bt;delete o.how;delete d.tx[sig];log('[kvt] ERROR acreditando '+o.id+': '+(e&&e.stack||e));throw e}
 if(ac)ac.kvb=rem;o.bg=bg;o.bf=rem;const tot=o.g+bg;
 S.dirty();
 try{S.push(o.u,{t:'note',m:'💎 ¡Pago con KARAVAN recibido! Se acreditaron '+tot+' gemas'+(bg>0?' (incluye +'+bg+' de bono KARAVAN)':'')})}catch(e){}
 log('[kvt] PAGADA '+o.id+' '+(ac.nm||o.u)+': '+fmtUnits(o.a,o.dec)+' KARAVAN → +'+o.g+' gemas +'+bg+' de bono (resto del bono guardado: '+rem+'/100) · tx '+sig+' ('+(how||'auto')+')'+(TEST?' · DEVNET':''));
 try{S.notify((TEST?'🧪 (devnet) ':'')+'◎ KARAVAN ONLINE · Pago en KARAVAN recibido\nJugador: '+String(ac.nm||o.u).slice(0,30)+'\nMonto: '+fmtUnits(o.a,o.dec)+' KARAVAN (≈ '+o.b+' USDT) → '+tot+' 💎 (bono '+bg+')\nTx: '+sig)}catch(e){}
 return true}
function pushRv(why_,sig,ts,delta,o,a,info){
 const d=G(),nm=o?String((E.acct(o.u)||{}).nm||o.u).slice(0,24):'';
 d.rv.push({tx:sig,ts,delta:String(delta),dec:CH.dec,why:why_,oid:o?o.id:'',need:o?String(o.a):'',nm,snd:(a&&a.sender)||'',info:info?1:0,r:now()});while(d.rv.length>MAXREV)d.rv.shift();S.dirty();
 log('[kvt] '+(info?'AVISO ':'REVISIÓN MANUAL ')+why_+' · '+fmtUnits(delta,CH.dec||0)+' KARAVAN · tx '+sig);
 if(!info)try{S.notify((TEST?'🧪 (devnet) ':'')+'⚠️ KARAVAN ONLINE · Pago en KARAVAN por revisar\n'+why_+'\nMonto: '+fmtUnits(delta,CH.dec||0)+' KARAVAN · tx '+sig+(o?'\nOrden de '+nm:''))}catch(e){}}
function toReview(why_,sig,ts,delta,o,a,info){const d=G();if(d.tx[sig])return;d.tx[sig]={t:now(),s:'rv'};pushRv(why_,sig,ts,delta,o,a,info)}

/* ---------- lectura de la cadena ---------- */
/* de una transacción ya leída (jsonParsed): cuánto KARAVAN entró a la tesorería, quién lo mandó y qué cuentas toca */
function analyze(t){return analyzeFor(t,TREASURY)}
function analyzeFor(t,OWN){
 if(!t||!t.meta||t.meta.err||!t.transaction||!t.transaction.message)return null;
 const keys=new Set();for(const k of (t.transaction.message.accountKeys||[]))keys.add(typeof k==='string'?k:k&&k.pubkey);
 const la=t.meta.loadedAddresses;if(la){for(const k of (la.writable||[]))keys.add(k);for(const k of (la.readonly||[]))keys.add(k)}
 const sum=(arr,own)=>{let s=0n;for(const b of (arr||[])){if(b&&b.mint===MINT&&b.owner===own)s+=BigInt((b.uiTokenAmount&&b.uiTokenAmount.amount)||'0')}return s};
 const delta=sum(t.meta.postTokenBalances,OWN)-sum(t.meta.preTokenBalances,OWN);
 let sender='',drop=0n;const byIdx=new Map();
 for(const b of (t.meta.preTokenBalances||[]))if(b&&b.mint===MINT&&b.owner!==OWN)byIdx.set(b.accountIndex,{o:b.owner,pre:BigInt((b.uiTokenAmount&&b.uiTokenAmount.amount)||'0'),post:0n});
 for(const b of (t.meta.postTokenBalances||[]))if(b&&b.mint===MINT&&byIdx.has(b.accountIndex))byIdx.get(b.accountIndex).post=BigInt((b.uiTokenAmount&&b.uiTokenAmount.amount)||'0');
 for(const v of byIdx.values()){const x=v.pre-v.post;if(x>drop){drop=x;sender=v.o}}
 return{keys,delta,sender,slot:t.slot|0,ts:t.blockTime?t.blockTime*1000:now()}}
/* ¿a qué orden pertenece este ingreso? por referencia (Solana Pay) o por monto exacto dentro de su ventana de tiempo */
function candidates(a){
 const live=Object.values(G().o).filter(o=>o.st!=='paid'&&o.k==='kvt'),ds=a.delta.toString();
 const byRef=live.filter(o=>a.keys.has(o.ref));if(byRef.length)return{by:'ref',list:byRef};
 const byAmt=live.filter(o=>o.a===ds&&a.ts>=o.t-10000&&a.ts<=o.x+GRACE);if(byAmt.length)return{by:'amt',list:byAmt};
 const late=live.filter(o=>o.a===ds&&a.ts>o.x+GRACE&&a.ts<=o.x+LATE);if(late.length)return{by:'late',list:late};
 return{by:'',list:[]}}
async function handleTx(sig,t){
 const d=G();if(d.tx[sig])return;
 const a=analyze(t);if(!a||a.delta<=0n){d.tx[sig]={t:now(),s:'ign'};return}
 let mine=false;try{mine=!!CLAIM(a)}catch(e){}
 if(mine){d.tx[sig]={t:now(),s:'kvm'};return}
 const c=candidates(a);
 if(!c.by){
  const live=Object.values(d.o).filter(o=>o.st==='p'&&now()<o.x),near=live.find(o=>{const x=BigInt(o.a),df=a.delta>x?a.delta-x:x-a.delta;return df*50n<=x});
  toReview(near?'Monto distinto al de la orden activa de '+String((E.acct(near.u)||{}).nm||near.u).slice(0,20)+' ('+fmtUnits(near.a,near.dec)+')':'Ingreso sin orden (no coincide con ninguna orden)',sig,a.ts,a.delta,near||null,a,!near);return}
 if(c.list.length>1){toReview('Dos órdenes coinciden con este pago',sig,a.ts,a.delta,c.list[0],a);return}
 const o=c.list[0],need=BigInt(o.a);
 if(c.by==='late'||a.ts>o.x+GRACE){toReview('Llegó tarde (la orden ya había vencido)',sig,a.ts,a.delta,o,a);return}
 if(a.ts<o.t-10000){toReview('El pago es anterior a la orden',sig,a.ts,a.delta,o,a);return}
 if(a.delta<need){toReview('Monto menor al de la orden (pagó '+fmtUnits(a.delta,o.dec)+', faltan '+fmtUnits(need-a.delta,o.dec)+')',sig,a.ts,a.delta,o,a);return}
 /* control de precio: si KARAVAN valía mucho menos al pagar que al cotizar, el GM decide */
 const gd=cfg().gd;
 if(gd>0){try{if(now()-PX.t>60000)await pxFetch()}catch(e){}
  if(PX.p&&now()-PX.t<120000&&PX.p*100n<BigInt(o.pu)*BigInt(100-gd)){toReview('KARAVAN cayó más de '+gd+' % desde la cotización ('+pxView(BigInt(o.pu))+' → '+pxView(PX.p)+' USD)',sig,a.ts,a.delta,o,a);return}}
 if(o.st==='paid')return;
 credit(o,sig,a.ts,'auto',a);
 if(a.delta>need)pushRv('Pagó de más ('+fmtUnits(a.delta-need,o.dec)+' KARAVAN de sobra): ya se acreditó la orden, devuelve el sobrante si quieres',sig,a.ts,a.delta-need,o,a,true)}
function sweep(){const d=G(),t=now();for(const id in d.o){const o=d.o[id];if(o.st==='p'&&t>=o.x){o.st='exp';S.dirty()}}clean()}
let CLAIM=()=>false;   /* v610: el Mercado KARAVAN reclama los ingresos de comisión que llegan a la tesorería (son suyos, no pagos de gemas) */
let WANT=()=>false;   /* v609: el Mercado KARAVAN pide que se mantenga la comprobación de la cadena aunque el pago de gemas esté apagado */
let busy=false,lastScan=0,lastOkScan=0,lastErr='',lastErrT=0,errN=0,lastProbe=0,lastPx=0,lastBal=0,timer=null,started=false;
async function scan(){
 if(busy||!configured()||cfg().m===0)return;busy=true;
 try{
  if(!CH.ok){await probe();if(!CH.ok){lastErr=CH.err;return}}
  const d=G();let all=[],before=null;
  for(let i=0;i<5;i++){const p={limit:100,commitment:COMMIT};if(d.ck)p.until=d.ck;if(before)p.before=before;const part=await rpc('getSignaturesForAddress',[CH.ata,p]);all=all.concat(part||[]);if(!part||part.length<100)break;before=part[part.length-1].signature}
  lastScan=now();
  if(!d.init){d.init=true;if(all.length)d.ck=all[0].signature;S.dirty();lastOkScan=now();errN=0;lastErr='';return}   /* primera vez: solo se marca el punto de partida; lo anterior no se mira */
  let last=null,stuck=false;
  try{
   for(const e of all.slice().reverse()){
    const sig=e.signature;
    if(e.err){d.tx[sig]={t:now(),s:'err'};last=sig;continue}
    if(d.tx[sig]){last=sig;continue}
    const t=await rpc('getTransaction',[sig,{encoding:'jsonParsed',commitment:COMMIT,maxSupportedTransactionVersion:0}]);
    if(!t){const n=d.rt[sig]=(d.rt[sig]|0)+1;if(n<8){stuck=true;break}delete d.rt[sig];toReview('No pude leer esta transacción en la red (revísala en un explorador)',sig,now(),0n,null,null);last=sig;continue}
    await handleTx(sig,t);delete d.rt[sig];last=sig}
  }finally{if(last&&last!==d.ck){d.ck=last;S.dirty()}}   /* el punto de lectura avanza solo hasta lo que sí se procesó */
  lastOkScan=now();if(!stuck){errN=0;lastErr=''}sweep()}
 catch(e){errN=Math.min(errN+1,6);lastErr=String((e&&e.message)||e).slice(0,160);if(now()-lastErrT>300000){lastErrT=now();log('[kvt] error leyendo la cadena: '+lastErr)}}
 finally{busy=false}}
function kick(){if(!busy&&now()-lastScan>3500)scan()}
const liveOrders=()=>{const d=G(),t=now();for(const id in d.o){const o=d.o[id];if(o.st==='p'&&t<o.x+GRACE)return true;if(o.st==='exp'&&t<o.x+LATE)return true}return false};
async function tick(){
 try{
  if(configured()&&(cfg().m>0||WANT())){
   if(!CH.ok?now()-lastProbe>(errN>2?60000:15000):now()-lastProbe>PROBE_MS)await probe();
   if(now()-lastPx>=PX_MS)await pxFetch();
   if(now()-lastScan>=(liveOrders()?SCAN_MS*Math.pow(2,Math.min(errN,3)):IDLE_MS))await scan()}
 }catch(e){}
 timer=setTimeout(tick,2000);if(timer.unref)timer.unref()}
function start(){
 if(started)return;started=true;
 if(!configured())log('[kvt] pago con KARAVAN SIN CONFIGURAR: '+why()+' (el juego sigue igual: el modo está apagado)');
 else log('[kvt] pago con KARAVAN listo para configurar · red '+CLUSTER+' · RPC '+host()+' · modo '+['APAGADO','solo master','todos'][cfg().m]);
 timer=setTimeout(tick,3000);if(timer.unref)timer.unref()}

/* ---------- panel del GM (solo master) ---------- */
let balCache=null;
async function treasuryBal(){if(!CH.ok)return null;if(balCache&&now()-lastBal<15000)return balCache;try{const r=await rpc('getTokenAccountBalance',[CH.ata,{commitment:COMMIT}]);balCache=String((r&&r.value&&r.value.amount)||'0');lastBal=now()}catch(e){if(!CH.ataOk)balCache='0'}return balCache}
ops['adm.kvt.get']=async(u)=>{if(!S.isMaster(u))return err('Solo el master');
 const c=cfg(),d=G(),t=now();let pe='',px=null;
 if(configured()&&c.m>0&&now()-PX.t>PX_MS)await pxFetch();
 try{const q=quotePrice();px={p:pxView(q.p),spot:pxView(q.spot),twap:q.twap?pxView(q.twap):'',liq:Math.round(q.liq),liqt:Math.round(q.liqt||0),age:t-PX.t,src:PX.src}}catch(e){pe=String((e&&e.message)||e);px=PX.p?{p:'',spot:pxView(PX.p),twap:twap().p?pxView(twap().p):'',liq:Math.round(PX.liq),liqt:Math.round(PX.liqt||0),age:t-PX.t,src:PX.src}:null}
 if(configured()&&c.m>0&&now()-lastProbe>60000)await probe();
 let n=0,tok=0n,usd=0,pend=0,bgs=0;for(const id in d.o){const o=d.o[id];if(o.st==='paid'){n++;tok+=BigInt(o.rcv||o.a);usd+=o.b;bgs+=o.bg|0}else if(o.st==='p'&&t<o.x)pend++}
 const l=Object.values(d.o).sort((a,b)=>b.t-a.t).slice(0,15).map(o=>({id:o.id,nm:String((E.acct(o.u)||{}).nm||o.u).slice(0,20),b:o.b,amt:fmtUnits(o.a,o.dec),st:o.st==='paid'?'paid':(o.st==='p'&&t<o.x?'p':'exp'),how:o.how||'',t:o.t,tx:o.tx||'',snd:o.snd||'',bg:o.bg|0}));
 const bal=await treasuryBal(),dec=CH.dec||0;
 return{ok:1,cfg:c,conf:configured(),why:why(),test:TEST,cl:CLUSTER,rpc:host(),commit:COMMIT,pxm:PXMODE,mint:MINT,to:TREASURY,
  ch:{ok:CH.ok,err:CH.err,age:CH.t?t-CH.t:0,dec:CH.dec,supply:CH.supply,mintAuth:CH.mintAuth,freezeAuth:CH.freezeAuth,ata:CH.ata,ataOk:CH.ataOk,bal:bal},
  px,perr:pe,st:{n,tok:tok.toString(),usd,pend,bg:bgs,evTok:(tok*BigInt(c.ev)/100n).toString(),rv:d.rv.filter(x=>!x.done).length,init:!!d.init},l,
  last:lastOkScan||0,errn:lastErr||'',dec}};
ops['adm.kvt.set']=(u,m)=>{if(!S.isMaster(u))return err('Solo el master');
 const cf=DB.cfg=DB.cfg||{},old=cfg(),by=String((E.acct(u)||{}).nm||u).slice(0,18),n=(v,d,lo,hi)=>{if(v==null||v==='')return d;v=Math.round(+v);return Number.isFinite(v)&&v>=lo&&v<=hi?v:null};
 const nw={m:n(m.m,old.m,0,2),ttl:n(m.ttl,old.ttl,5,60),gd:n(m.gd,old.gd,0,50),dev:n(m.dev,old.dev,1,60),liq:n(m.liq,old.liq,0,1e7),dcap:n(m.dcap,old.dcap,0,1e6),acap:n(m.acap,old.acap,0,1e5),ev:n(m.ev,old.ev,0,100),bp:n(m.bp,old.bp,0,100)};
 if(Object.values(nw).some(x=>x==null))return err('Revisa los valores: modo 0 a 2, vigencia 5 a 60 min, caída 0 a 50 %, salto 1 a 60 %, dinero real mínimo en el pool ≥ 0, topes ≥ 0, eventos 0 a 100 %, bono 0 a 100 %');
 if(nw.m>0&&!configured())return err('Primero faltan variables en Render: '+why());
 if(nw.m===2&&!CH.ok)return err('No puedo encender para todos: la comprobación de la cadena falla ('+(CH.err||'sin comprobar')+')');
 cf.kvt=Object.assign({},nw,{ts:now(),by:String((E.acct(u)||{}).nm||u).slice(0,20)});S.dirty();
 const txt='modo '+['APAGADO','solo master','todos'][nw.m]+' · bono '+nw.bp+' % · orden '+nw.ttl+' min · caída '+nw.gd+' % · salto '+nw.dev+' % · dinero real mín. en el pool '+nw.liq+' USD · topes '+nw.dcap+'/'+nw.acap+' USDT';S.log('[master] pagos KARAVAN: '+txt+(TEST?' · DEVNET':''));
 try{const e=S.ECO;e.gm=e.gm||{};e.gm.log=e.gm.log||[];e.gm.log.unshift({t:now(),by,k:'kvt',to:'',q:0,m:txt.slice(0,80)});if(e.gm.log.length>200)e.gm.log.length=200;S.dirty()}catch(x){}
 if(nw.m>0){probe().then(()=>pxFetch()).then(()=>kick()).catch(()=>{})}
 return{ok:1,cfg:nw}};
ops['adm.kvt.probe']=async(u)=>{if(!S.isMaster(u))return err('Solo el master');await probe();await pxFetch();balCache=null;return{ok:1,ch:{ok:CH.ok,err:CH.err}}};
ops['adm.kvt.rv']=(u)=>{if(!S.isMaster(u))return err('Solo el master');const d=G();return{ok:1,l:d.rv.filter(x=>!x.done).slice(-100).reverse(),dec:CH.dec||0,test:TEST}};
ops['adm.kvt.rvok']=(u,m)=>{if(!S.isMaster(u))return err('Solo el master');const d=G(),r=d.rv.find(x=>x.tx===String(m.tx||''));if(!r)return err('No encontrado');if(r.done)return err('Ya estaba resuelto');
 if(m.credit){const o=r.oid&&d.o[r.oid];if(!o||o.st==='paid')return err('Esa orden no se puede acreditar');if(r.info)return err('Este aviso es solo informativo');if(BigInt(r.delta)<BigInt(o.a))return err('El monto recibido es menor que el de la orden: no se puede acreditar');
  try{credit(o,r.tx,r.ts,'manual')}catch(e){return err('No se pudo acreditar: '+String((e&&e.message)||e))}}
 r.done=1;r.by=String((E.acct(u)||{}).nm||u).slice(0,20);r.dt=now();S.dirty();return{ok:1}};

return{ops,start,get:id=>G().o[id]||null,on:()=>configured()&&cfg().m>0,
 /* v609: lo que usa el Mercado KARAVAN (solo lectura de la cadena) */
 chain:{ready:()=>configured()&&CH.ok,configured:()=>configured(),why:()=>why()||(!CH.ok?(CH.err||'sin comprobar'):''),dec:()=>CH.dec==null?0:CH.dec|0,mint:MINT,treasury:TREASURY,cluster:CLUSTER,test:TEST,commit:COMMIT,host,
  rpc:(m,p)=>rpc(m,p),analyzeFor,ata:w=>deriveAta(w,MINT),newRef,probe:()=>probe(),pxFetch:()=>pxFetch(),want:fn=>{WANT=typeof fn==='function'?fn:(()=>false)},claim:fn=>{CLAIM=typeof fn==='function'?fn:(()=>false)},
  usd:()=>({p:PX.p,t:PX.t,liq:PX.liq,liqt:PX.liqt,ok:!!PX.p&&now()-PX.t<Math.max(180000,PX_MS*6)})},
 _t:{probe,pxFetch,scan,tick,quotePrice,analyze,candidates,twap,CH:()=>CH,setCH:v=>{CH=v},PX,QU,G,cfg,view,payUrl,handleTx,configured,why,kick,sweep,credit,clean,usedUnits,pickUnits,busy:()=>busy,resetPx:()=>{PX.p=0n;PX.t=0;PX.h=[]}}}}
module.exports=factory;
factory.util={b58enc,b58dec,isKey,onCurve,findPda,deriveAta,parseDec,fmtUnits,unitsFor,commas,PS,TOKEN_PROGRAM,ATA_PROGRAM};
