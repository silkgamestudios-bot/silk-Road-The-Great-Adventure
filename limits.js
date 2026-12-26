'use strict';
/* Karavan Online · v611 (v612: el tablero del Mercado KARAVAN suma también el ORO vendido; el contador «kvg» de karavan-market.js llega solo) · TOPES DIARIOS POR CUENTA + TABLERO DE MEDICIÓN (Zona GM › 🪙 Oro › 🧱 Topes y medición)

   Qué hace (todo se puede cambiar en Zona GM; «0» = sin tope):
   1) Gemas compradas con ORO en el Mercado de Gemas (libro de ofertas de seda.js): tope por cuenta y por día (ventana móvil de 24 h). Por defecto 10 gemas.
      Cuenta a quien COMPRA las gemas, sea porque aceptó una oferta de venta o porque otro llenó su orden de compra. Es el tope que frena que oro
      fabricado por un cliente modificado se convierta en gemas (y de ahí en dinero real). seda.js llama a gemErr() antes y a gemBought() después.
   2) Oro entregado en TRATO DIRECTO: tope simbólico por cuenta y por día. Por defecto 100.000 de oro. Las cantidades grandes van por los mercados oficiales.
   3) Enviar gemas a otro jugador (gem.tx): la cuenta debe tener nivel y antigüedad mínimos. Por defecto Nivel 6 y 3 días.
   4) Contadores del TABLERO DE MEDICIÓN (solo lectura): oro validado por hora y por nivel, cuentas cerca del techo del antitrampas,
      concentración del oro, cuentas que comparten wallet / WhatsApp / conexión, Mercado de Gemas y Mercado KARAVAN.
   5) Ayudas para karavan-market.js (requisitos y topes de venta): used / add / wait / ctr.

   Cómo se conecta: server.js llama a install(OPS) una vez: envuelve gem.tx, trade.gold y trade.ok (revisan ANTES y anotan DESPUÉS;
   si algo de aquí falla, el juego sigue como antes) y registra adm.eco.get y adm.eco.set. No cambia ninguna regla de precio ni de comisión.
   Los topes por cuenta cuentan a la CUENTA (todos sus personajes juntos), el master queda fuera. */
const crypto=require('crypto');

module.exports=function(S,E,X){
X=X||{};
const DAY=864e5,now=()=>Date.now(),err=e=>({e});
const DEF={gb:10,tg:100000,glv:6,gage:3};
const dayKey=t=>E.mtDay(t);

/* ---------- configuración (Zona GM) ---------- */
function cfg(){const o=(S.DB.cfg&&S.DB.cfg.lim)||{},n=(v,d,lo,hi)=>{v=(v==null||v==='')?NaN:+v;return Number.isFinite(v)?Math.min(hi,Math.max(lo,Math.round(v))):d};
 return{gb:n(o.gb,DEF.gb,0,1e6),tg:n(o.tg,DEF.tg,0,1e12),glv:n(o.glv,DEF.glv,1,1200),gage:n(o.gage,DEF.gage,0,365)}}

/* ---------- contadores por CUENTA, ventana móvil de 24 h ---------- */
const LIM=()=>S.ECO.lim||(S.ECO.lim={});
const slotOf=u=>{const p=E.prim(u),L=LIM();return L[p]||(L[p]={})};
const peek=(u,k)=>{const o=LIM()[E.prim(u)];return o&&Array.isArray(o[k])?o[k]:null};
function used(u,k,win){const l=peek(u,k);if(!l)return 0;const c=now()-(win||DAY);let s=0;for(const e of l)if(e[0]>=c)s+=e[1];return s}
function add(u,k,n){const o=slotOf(u),l=o[k]=Array.isArray(o[k])?o[k]:[],t=now();l.push([t,+n||0]);const c=t-DAY;while(l.length&&l[0][0]<c)l.shift();if(l.length>400)l.splice(0,l.length-400);S.dirty()}
function wait(u,k){const l=peek(u,k);if(!l)return 0;const t=now(),c=t-DAY;for(const e of l)if(e[0]>=c)return Math.max(0,e[0]+DAY-t);return 0}
/* días en que la cuenta llegó al tope (los últimos 7): sirve para ver quién vive pegado al tope */
function hitDay(u,k){const o=slotOf(u),a=o[k]=Array.isArray(o[k])?o[k]:[],d=dayKey();if(!a.includes(d)){a.push(d);while(a.length>7)a.shift();S.dirty()}}

/* ---------- contadores GLOBALES por día (hora de RD), 40 días ---------- */
function ctr(k,n){const M=S.ECO.mt||(S.ECO.mt={days:{}});M.days=M.days||{};const d=dayKey(),D=M.days[d]||(M.days[d]={});D[k]=(D[k]||0)+(n==null?1:+n);
 const ks=Object.keys(M.days);if(ks.length>45){ks.sort();for(const x of ks.slice(0,ks.length-40))delete M.days[x]}S.dirty()}

/* ---------- textos ---------- */
const fmt=n=>String(Math.round(+n||0)).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
function waitTxt(ms){const m=Math.max(1,Math.ceil(ms/6e4));if(m<60)return m+' min';const h=Math.floor(m/60),r=m%60;return h+' h'+(r?' '+r+' min':'')}
function ageTxt(ms){if(!isFinite(ms))return 'cuenta antigua';const d=Math.floor(ms/DAY);return d<1?'menos de 1 día':d+' día'+(d===1?'':'s')}
const nmOfP=p=>{try{const a=E.acct(p);return String((a&&(a.nm||a.pn))||((S.ACC&&S.ACC[p]&&S.ACC[p].n)||'Jugador')).slice(0,24)}catch(e){return 'Jugador'}};

/* ---------- ayuda para envolver las operaciones ---------- */
function wrap(OPS,name,before,after){const f=OPS[name];if(typeof f!=='function')throw new Error('limits.js: falta la operación '+name);
 OPS[name]=function(u,m){let e=null;try{e=before?before(u,m||{}):null}catch(x){S.log('[topes] error antes de '+name+': '+((x&&x.message)||x))}if(e)return e;
  const r=f.apply(this,arguments);try{if(after&&r&&typeof r==='object'&&!r.e&&typeof r.then!=='function')after(u,m||{},r)}catch(x){S.log('[topes] error después de '+name+': '+((x&&x.message)||x))}return r};
 OPS[name]._lim=1}

/* ---------- gemas compradas con oro (las llama seda.js) ---------- */
/* cuántas gemas más puede COMPRAR hoy con oro esta cuenta (Infinity = sin tope: master o tope 0) */
function room(u){if(S.isMaster(u))return Infinity;const c=cfg();if(!(c.gb>0))return Infinity;return Math.max(0,c.gb-used(u,'gb'))}
/* ¿puede esta cuenta COMPRAR n gemas más con oro hoy? Devuelve el texto del error o ''. other=1: el comprador es otra persona (una orden de compra que alguien más quiere llenar). */
function gemErr(u,n,other){if(S.isMaster(u))return '';const c=cfg();if(!(c.gb>0))return '';n=Math.floor(+n)||0;if(n<1)return '';const us=used(u,'gb');if(us+n<=c.gb)return '';ctr('bgb');
 const left=Math.max(0,c.gb-us);
 if(other)return left>0?'Esa orden solo se puede llenar con '+left+' 💎 más por ahora (tope diario de gemas compradas con oro de quien la publicó). Baja la cantidad.':'Esa orden de compra no se puede llenar ahora: quien la publicó llegó a su tope diario de gemas compradas con oro. Prueba con otra o vuelve más tarde.';
 if(left<=0)return 'Tope diario de gemas: tu cuenta puede comprar hasta '+c.gb+' 💎 por día con oro y hoy ya llegaste. Podrás comprar más en '+waitTxt(wait(u,'gb'))+'. (Las gemas de la tienda no tienen este tope.)';
 return 'Hoy solo puedes comprar '+left+' 💎 más con oro (tope diario por cuenta: '+c.gb+'). Baja la cantidad o vuelve en '+waitTxt(wait(u,'gb'))+'.'}
/* lo que ve el jugador en el Mercado de Gemas: tope, cuánto lleva hoy y cuándo se libera más (gb 0 = sin tope) */
function capInfo(u){const c=cfg();if(S.isMaster(u)||!(c.gb>0))return{gb:0,used:0,left:0,w:''};const us=Math.round(used(u,'gb')),left=Math.max(0,c.gb-us);return{gb:c.gb,used:us,left,w:us>0?waitTxt(wait(u,'gb')):''}}
function gemBought(u,n){n=Math.floor(+n)||0;if(n<1)return;ctr('gb',n);ctr('gbn',1);if(S.isMaster(u))return;add(u,'gb',n);const c=cfg();if(c.gb>0&&used(u,'gb')>=c.gb)hitDay(u,'gbd')}

/* ---------- las operaciones del juego ---------- */
const openTrade=u=>{const T=S.ECO.trd||{};for(const id in T){const t=T[id];if(t&&(t.a===u||t.b===u))return t}return null};
let closing=null;
function install(OPS){
 /* 1) gemas compradas con oro: lo revisa seda.js con gemErr()/gemBought() (el libro de ofertas vive allí; el gmk.* viejo está desactivado en server.js) */
 /* 2) enviar gemas: nivel y antigüedad mínimos */
 wrap(OPS,'gem.tx',(u,m)=>{if(S.isMaster(u))return null;const c=cfg(),lv=E.maxLv(u),ag=E.acctAge(u);if(lv>=c.glv&&ag>=c.gage*DAY)return null;ctr('bgx');
   return err('Para enviar gemas tu cuenta necesita Nivel '+c.glv+(c.gage>0?' y '+c.gage+' día'+(c.gage===1?'':'s')+' de antigüedad':'')+'. Ahora tiene Nivel '+lv+' y '+ageTxt(ag)+'.')},
  (u,m,r)=>{const q=Math.floor(+m.q);if(!(q>=1))return;ctr('gx',q);ctr('gxn',1)});
 /* 3) oro en trato directo: se revisa al poner el oro en la oferta y se anota cuando el trato se cierra */
 wrap(OPS,'trade.gold',(u,m)=>{if(S.isMaster(u))return null;const c=cfg();if(!(c.tg>0))return null;const g=Math.floor(+m.g)||0;if(g<=0)return null;
   const us=used(u,'tg');if(us+g<=c.tg)return null;ctr('btg');const left=Math.max(0,c.tg-us);
   if(left<=0)return err('Tope diario de oro en trato directo: tu cuenta puede entregar hasta '+fmt(c.tg)+' 🪙 por día y hoy ya llegaste. Podrás volver a ofrecer oro en '+waitTxt(wait(u,'tg'))+'. Para cantidades grandes usa el Mercado de Gemas.');
   return err('Tope diario de oro en trato directo: hoy solo puedes entregar '+fmt(left)+' 🪙 más (tope por cuenta: '+fmt(c.tg)+'). Para cantidades grandes usa el Mercado de Gemas.')});
 wrap(OPS,'trade.ok',(u,m)=>{closing=null;const t=openTrade(u);if(t&&t.st==='open'&&t.sa&&t.sb){const o=t.a===u?t.sb:t.sa;if(o.ok)closing={id:t.id,a:t.a,b:t.b,ga:Math.floor(+t.sa.gold||0),gb:Math.floor(+t.sb.gold||0)}}return null},
  (u,m,r)=>{const c=closing;closing=null;if(!c||(S.ECO.trd&&S.ECO.trd[c.id]))return;   /* el trato sigue abierto: no se cerró */
   let any=0;for(const [p,g] of [[c.a,c.ga],[c.b,c.gb]]){if(g>0){any=1;ctr('tg',g);if(!S.isMaster(p)){add(p,'tg',g);const k=cfg();if(k.tg>0&&used(p,'tg')>=k.tg)hitDay(p,'tgd')}}}
   if(any)ctr('tgn',1)});
 /* 4) panel del GM */
 OPS['adm.eco.get']=(u)=>{if(!S.isMaster(u))return err('Solo el master');return board()};
 OPS['adm.eco.set']=(u,m)=>{if(!S.isMaster(u))return err('Solo el master');return setCfg(u,m||{})};
}

function setCfg(u,m){
 const cf=S.DB.cfg=S.DB.cfg||{},old=cfg(),by=String((E.acct(u)||{}).nm||u).slice(0,18);
 const n=(v,d,lo,hi)=>{if(v==null||v==='')return d;v=Math.round(+v);return Number.isFinite(v)&&v>=lo&&v<=hi?v:null};
 const nw={gb:n(m.gb,old.gb,0,1e6),tg:n(m.tg,old.tg,0,1e12),glv:n(m.glv,old.glv,1,1200),gage:n(m.gage,old.gage,0,365)};
 if(Object.values(nw).some(v=>v==null))return err('Revisa los valores: gemas por día 0 a 1.000.000 (0 = sin tope), oro por día 0 a 1 billón (0 = sin tope), nivel mínimo 1 a 1200, días de antigüedad 0 a 365');
 cf.lim=Object.assign({},nw,{ts:now(),by});S.dirty();
 const txt='gemas con oro/día '+(nw.gb||'SIN TOPE')+' · oro en trato/día '+(nw.tg?fmt(nw.tg):'SIN TOPE')+' · enviar gemas: nivel '+nw.glv+' y '+nw.gage+' d';
 S.log('[master] topes de la economía: '+txt);
 try{const e=S.ECO;e.gm=e.gm||{};e.gm.log=e.gm.log||[];e.gm.log.unshift({t:now(),by,k:'lim',to:'',q:0,m:txt.slice(0,80)});if(e.gm.log.length>200)e.gm.log.length=200;S.dirty()}catch(x){}
 return{ok:1,cfg:nw}}

/* ---------- huella de conexión (solo para cruzar cuentas repetidas; NO se guarda la IP) ---------- */
const SALT=crypto.createHash('sha256').update('lim611:'+(process.env.MASTER_PASSWORD||'')+'|'+(process.env.RENDER_SERVICE_ID||'')+'|'+(process.env.KVT_MINT||'')).digest('hex');
const ipTag=ip=>crypto.createHash('sha256').update(SALT+'|'+String(ip||'').trim()).digest('base64').replace(/[+/=]/g,'').slice(0,10);
const IPKEEP=30*DAY;
function seen(u0,ip){if(!ip||!u0)return;const p=E.prim(u0),T=S.ECO.ipt||(S.ECO.ipt={}),tag=ipTag(ip),t=now(),o=T[p]||(T[p]={l:[]});
 const i=o.l.findIndex(x=>x[0]===tag);if(i>=0){if(t-o.l[i][1]<36e5)return;o.l[i][1]=t}else{o.l.push([tag,t]);while(o.l.length>4)o.l.shift()}S.dirty()}

/* ---------- Tablero de medición (se calcula al abrir el panel; no guarda nada) ---------- */
const med=a=>{if(!a.length)return 0;const s=a.slice().sort((x,y)=>x-y),h=s.length>>1;return s.length%2?s[h]:(s[h-1]+s[h])/2};
const pctl=(a,p)=>{if(!a.length)return 0;const s=a.slice().sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(p*s.length))]};
const BK=[[1,5],[6,10],[11,20],[21,30],[31,50],[51,100],[101,1200]];
const ceilH=lv=>(E.CFG.goldRate+E.CFG.goldPerLv*Math.max(1,lv))*3600*E.CFG.slack;   /* techo del antitrampas por hora, sin jefes ni ventas */
function goldBoard(){
 const d0=dayKey(),d1=dayKey(now()-DAY),A=S.ECO.acc||{},smp=[];
 for(const id in A){const a=A[id];if(!a||!a.mt||typeof a.mt!=='object')continue;if(S.isMaster(id))continue;const m=a.mt,nm=String(a.nm||a.pn||'').slice(0,24);
  const one=(g,s,lv)=>{g=+g||0;s=+s||0;if(s>=1800)smp.push({nm,lv:Math.max(1,lv|0),g,s,r:g/s*3600})};
  if(m.d===d0){one(m.g,m.s,m.lv);if(m.p)one(m.p.g,m.p.s,m.p.lv)}else if(m.d===d1)one(m.g,m.s,m.lv)}
 const rows=BK.map(([lo,hi])=>{const L=smp.filter(x=>x.lv>=lo&&x.lv<=hi),r=L.map(x=>x.r),md=med(r);
  return{lo,hi,n:L.length,med:Math.round(md),p95:Math.round(pctl(r,.95)),max:Math.round(r.length?Math.max(...r):0),x10:r.length>=5?r.filter(v=>md>0&&v>md*10).length:0,ceil:Math.round(ceilH(lo))}});
 const near=smp.map(x=>({nm:x.nm,lv:x.lv,r:Math.round(x.r),ceil:Math.round(ceilH(x.lv)),k:x.r/ceilH(x.lv)})).filter(x=>x.k>=.5).sort((a,b)=>b.k-a.k).slice(0,10).map(x=>({nm:x.nm,lv:x.lv,r:x.r,ceil:x.ceil,pc:Math.round(x.k*100)}));
 return{rows,near,n:smp.length}}
function concBoard(){
 const A=S.ECO.acc||{},by={};
 for(const id in A){const a=A[id];if(!a||E.chBlank(a)||S.isMaster(id))continue;const p=E.prim(id);by[p]=(by[p]||0)+(+(a.res&&a.res.gold)||0)+(+(a.res&&a.res.bk)||0)}
 const v=Object.values(by).sort((a,b)=>b-a),N=v.length,tot=v.reduce((s,x)=>s+x,0);
 const top=k=>{const n=Math.max(1,Math.ceil(N*k));return tot>0?Math.round(v.slice(0,n).reduce((s,x)=>s+x,0)/tot*1000)/10:0};
 return{n:N,tot,top1:N?top(.01):0,top10:N?top(.1):0,max:N&&tot>0?Math.round(v[0]/tot*1000)/10:0}}
const maskWa=w=>{w=String(w||'').replace(/\D/g,'');return w.length>4?'…'+w.slice(-4):w};
function crossBoard(){
 const out={wa:[],ip:[],w:[]},grp=(map,label,list,mask)=>{for(const k in map){const g=map[k];if(g.size<2)continue;list.push({k:mask?mask(k):label,n:g.size,nm:[...g].slice(0,6).map(nmOfP)})}list.sort((a,b)=>b.n-a.n);if(list.length>12)list.length=12};
 /* WhatsApp: el número que se da al registrarse (sin verificar) */
 if(X.USR){const by={};for(const k in X.USR){const x=X.USR[k];if(!x||!x.w||!x.u)continue;(by[x.w]=by[x.w]||new Set()).add(E.prim(x.u))}grp(by,'',out.wa,maskWa)}
 /* conexión: huella de los últimos 30 días */
 {const T=S.ECO.ipt||{},by={},c=now()-IPKEEP;for(const p in T){for(const [tag,t] of (T[p].l||[]))if(t>=c)(by[tag]=by[tag]||new Set()).add(p)}grp(by,'',out.ip,k=>k.slice(0,4)+'…')}
 /* wallet de cobro del Mercado KARAVAN */
 {const W=(S.DB.kvm&&S.DB.kvm.w)||{},by={};for(const p in W){const a=W[p]&&W[p].a;if(a)(by[a]=by[a]||new Set()).add(p)}grp(by,'',out.w,k=>k.slice(0,4)+'…'+k.slice(-4))}
 return out}
function gemBoard(){
 const h=(S.ECO.smh||[]).filter(x=>x&&x.mk==='g'&&x.p>0&&x.n>0),n=h.length,pr=h.map(x=>+x.p||0),last=pr.slice(-10),prev=pr.slice(-20,-10),ml=med(last),mp=med(prev),t=now();
 const d1=h.filter(x=>t-x.ts<DAY).map(x=>+x.p),d2=h.filter(x=>t-x.ts>=DAY&&t-x.ts<2*DAY).map(x=>+x.p),m1=med(d1),m2=med(d2);
 const L=Object.values(S.DB.sm||{}).filter(o=>o&&o.mk==='g'&&o.q>0);
 const asks=L.filter(o=>o.sd==='s').map(o=>o.p),bids=L.filter(o=>o.sd==='b').map(o=>o.p);
 return{n,med:Math.round(med(pr)),last:Math.round(ml),prev:Math.round(mp),ch:mp>0&&last.length>=3&&prev.length>=3?Math.round((ml-mp)/mp*1000)/10:null,
  d1:Math.round(m1),d2:Math.round(m2),chD:m2>0&&d1.length>=2&&d2.length>=2?Math.round((m1-m2)/m2*1000)/10:null,n1:d1.length,
  min:n?Math.min(...pr):0,max:n?Math.max(...pr):0,vol:h.reduce((s,x)=>s+(+x.n||0),0),t0:n?h[0].ts:0,t1:n?h[n-1].ts:0,
  ask:asks.length?Math.min(...asks):null,bid:bids.length?Math.max(...bids):null}}
function kvmBoard(){
 const K=S.DB.kvm||{},c=now()-7*DAY,sales=Object.values(K.s||{}).filter(x=>x&&x.t>=c),by={};let vol=0,gold=0;const pr=[];
 for(const x of sales){let v=0;try{v=Number(BigInt(String(x.a||'0')))/Math.pow(10,x.dec|0)}catch(e){continue}if(!Number.isFinite(v))continue;vol+=v;pr.push(v);const p=E.prim(x.su);by[p]=(by[p]||0)+v;if(x.k==='gold'){const g=+x.n;if(Number.isFinite(g)&&g>0)gold+=g}}
 const top=Object.entries(by).sort((a,b)=>b[1]-a[1])[0],rv=(K.rv||[]).filter(r=>!r.done&&!r.info),old=rv.reduce((m,r)=>Math.min(m,r.r||now()),now());
 return{n:sales.length,vol:Math.round(vol),gold:Math.round(gold),sellers:Object.keys(by).length,med:Math.round(med(pr)),top:top?nmOfP(top[0]):'',share:top&&vol>0?Math.round(top[1]/vol*1000)/10:0,rv:rv.length,rvAge:rv.length?Math.round((now()-old)/36e5):0}}
function capBoard(){
 const c=cfg(),L=LIM(),out={gb:0,tg:0,gbd:[]};
 for(const p in L){const o=L[p];if(c.gb>0&&used(p,'gb')>=c.gb)out.gb++;if(c.tg>0&&used(p,'tg')>=c.tg)out.tg++;
  const d7=(o.gbd||[]).length;if(d7>=3)out.gbd.push({nm:nmOfP(p),d:d7})}
 out.gbd.sort((a,b)=>b.d-a.d);out.gbd=out.gbd.slice(0,8);return out}
let BERR=0;
const part=(w,f,d)=>{try{return f()}catch(e){const t=now();if(t-BERR>6e4){BERR=t;S.log('[topes] el tablero «'+w+'» falló y se entregó vacío: '+((e&&e.stack)||e))}return d}};
function board(){
 const M=(S.ECO.mt&&S.ECO.mt.days)||{},days=part('días',()=>Object.keys(M).sort().reverse().slice(0,7).map(d=>Object.assign({d},M[d])),[]);
 const c=cfg();let accs=part('cuentas',()=>{const seen=new Set();for(const id in (S.ECO.acc||{})){const a=S.ECO.acc[id];if(a&&typeof a==='object'&&!E.chBlank(a))seen.add(E.prim(id))}return seen.size},0);
 return{ok:1,cfg:c,def:DEF,today:dayKey(),days,accs,gold:part('oro',goldBoard,{rows:[],near:[],n:0}),conc:part('concentración',concBoard,{n:0,tot:0,top1:0,top10:0,max:0}),cross:part('cruces',crossBoard,{wa:[],ip:[],w:[]}),
  gem:part('gemas',gemBoard,{n:0}),kvm:part('mercado karavan',kvmBoard,{n:0,vol:0,gold:0,sellers:0,med:0,top:'',share:0,rv:0,rvAge:0}),caps:part('topes',capBoard,{gb:0,tg:0,gbd:[]})}}

/* ---------- limpieza (cada hora) ---------- */
function clean(){const t=now(),c=t-DAY;let ch=0;const L=S.ECO.lim;if(L)for(const p in L){const o=L[p];let live=0;for(const k in o){if(Array.isArray(o[k])&&o[k].length&&Array.isArray(o[k][0])){while(o[k].length&&o[k][0][0]<c)o[k].shift();if(o[k].length)live++;else{delete o[k];ch=1}}else if(Array.isArray(o[k])&&o[k].length){const dk=dayKey(t-8*DAY);o[k]=o[k].filter(x=>typeof x!=='string'||x>=dk);if(o[k].length)live++;else{delete o[k];ch=1}}}if(!live){delete L[p];ch=1}}
 const T=S.ECO.ipt;if(T)for(const p in T){const l=(T[p].l||[]).filter(x=>t-x[1]<IPKEEP);if(l.length!==(T[p].l||[]).length){ch=1;T[p].l=l}if(!l.length){delete T[p];ch=1}}
 if(ch)S.dirty()}
const iv=setInterval(()=>{try{clean()}catch(e){}},36e5);if(iv.unref)iv.unref();

return{install,cfg,used,add,wait,room,capInfo,ctr,hitDay,seen,board,gemErr,gemBought,ageTxt,waitTxt,fmt,
 _t:{wrap,openTrade,goldBoard,concBoard,crossBoard,gemBoard,kvmBoard,capBoard,clean,setCfg,ipTag,DEF,med,pctl}}};
