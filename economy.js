/* Karavan Online · EL SERVIDOR MANDA: cuentas, gemas, apariencias, validación de guardados (antitrampas), entregas y nombres.
   Principio: el cliente NUNCA aumenta oro/objetos/gemas por sí mismo; el servidor acepta un guardado solo si es plausible
   (límites de ritmo por nivel/tiempo, objetos con estadísticas legales y sin duplicados) y recorta lo que no lo es. */
const crypto=require('crypto');
const {ESC620,escMig,escWalk}=require('./escala.js');   /* v619 · ESCALA 620: tope de nivel y conversión de objetos viejos (el cliente lleva el mismo bloque) */
module.exports=function(S){
const {ECO,cat,log}=S;
ECO.acc=ECO.acc||{};ECO.reg=ECO.reg||{};ECO.names=ECO.names||{};
const num=(v,a,b,d)=>Number.isFinite(+v)?Math.min(b,Math.max(a,+v)):d;
const int=(v,a,b,d)=>Math.floor(num(v,a,b,d));
const CFG={slack:+(process.env.AUDIT_SLACK||1.5),mode:process.env.AUDIT_MODE||'enforce',masterExempt:process.env.MASTER_EXEMPT!=='0',
 lvMax:ESC620.LV,goldRate:400,goldPerLv:6,xpRate:12,xpBurst:6000,dtMax:7200,bossLv:[20,22,24,26,28,29,30,30],bossGold:i=>150000*(i+1),bossUp:.35,
 impGold:+(process.env.IMPORT_GOLD_PER_LV||150000),impOff:process.env.FIRST_IMPORT==='0',goodsCap:30000,goodsBase:[60,40,80,30,25],provCap:9999,provRate:2,ecRate:2,ecBurst:400,dlTtl:90e3};
const RM=[1,1.6,2.4,3.5],EVK=['hl','nv','lu','am','nz'],PRK=['au','ap','lt','bl','es','pv','bh','tr'];
const xpNeed=l=>Math.round((30+90*l+3*l*l)*(1.3+.05*l)*1.6);
/* v440: KXP.ba 105 → 78,75 (−25 % de bajas por nivel = ×1,333 de XP por baja): el margen sube de ×1,5 a ×2 (1,5 · 105/78,75) para no recortar a quien sube de forma legítima. */
/* v439: la curva de EXP del cliente da ≈1,43 veces más XP por baja que la original (KXP.ba 150 → 105 en play.html; v438 la había subido ~6 veces y se moderó): el margen del antitrampas sube ×1,5 a todos los niveles para no recortar a quien sube de forma legítima (hordas, élites, grupos). Si cambias KXP.ba, ajusta este factor en proporción (150/ba). */
/* v451: REGLA ÚNICA DE EXP: misma tabla KXA que play.html. Margen = (muertes/hora generosas: 1.800 × XP base × peso máx. 4) ÷ lo que ya permite la config por hora. */
const KXA=[[1,29],[5,55],[10,130],[20,300],[30,450],[50,650],[100,900],[200,1100],[400,1300],[800,1500],[1200,1700]];
const kxk0=L=>{L=Math.max(1,L);for(let i=1;i<KXA.length;i++)if(L<=KXA[i][0]){const a=KXA[i-1][0],ka=KXA[i-1][1],b=KXA[i][0],kb=KXA[i][1];return Math.exp(Math.log(ka)+Math.log(L/a)/Math.log(b/a)*Math.log(kb/ka))}return KXA[KXA.length-1][1]};
/* v621 · subir de nivel cuesta más desde el Nv 8: la tabla KXA se multiplica por KXF(nivel) = ×1 hasta el Nv 8 y sube (escala logarítmica) hasta ×2 en el Nv 620. IGUAL que play.html (KXT, KXC, KXM). */
const KXT=8,KXC=620,KXM=2,KXF=L=>L<=KXT?1:1+(KXM-1)*Math.min(1,Math.log(L/KXT)/Math.log(KXC/KXT)),kxk=L=>kxk0(L)*KXF(L);
const xpLvSc=l=>{const nd=Math.round((30+90*l+3*l*l)*(1.3+.05*l)*2);return Math.max(2,1800*4*nd/kxk(l)/((CFG.xpRate*3600+CFG.xpBurst*6)*CFG.slack))};
const xpTot=(lv,xp)=>{let t=xp;for(let l=1;l<lv;l++)t+=xpNeed(l);return t};
const xpInv=t=>{let l=1;while(l<CFG.lvMax&&t>=xpNeed(l)){t-=xpNeed(l);l++}return[l,Math.floor(t)]};
const rid=n=>crypto.randomBytes(n||8).toString('hex');
/* ---------- v611: medición del oro validado y requisitos de cuenta (Tablero de medición, Zona GM) ----------
   SOLO MIDE: no cambia nada de lo que el juego acepta o rechaza. a.mt = {d: día (hora de RD), g: oro nuevo del día, s: segundos de juego del día, lv, p: el día anterior {g,s,lv}}.
   Cuenta únicamente guardados seguidos (hasta 5 min entre uno y otro): así el oro por hora es el de quien de verdad está jugando. */
const mtDay=t=>new Date((t||Date.now())-4*36e5).toISOString().slice(0,10);
function meterGold(a,gain,dt,lv){if(!(dt>=1&&dt<=300))return;const d=mtDay();let m=a.mt;
 if(!m||typeof m!=='object'||m.d!==d){const y=(m&&m.d&&m.d===mtDay(Date.now()-864e5))?{g:Math.floor(+m.g||0),s:Math.floor(+m.s||0),lv:m.lv|0}:null;m=a.mt={d,g:0,s:0,lv:lv|0,p:y}}
 m.g=Math.floor(+m.g||0)+Math.max(0,Math.floor(+gain||0));m.s=(+m.s||0)+dt;m.lv=lv|0}
/* ---------- minerales (se comercian como provisiones) y potenciación ---------- */
const COOK={carne:'cocida',car2:'coc2',car3:'coc3',car4:'coc4',car5:'coc5',fi1:'fc1',fi2:'fc2',fi3:'fc3',fi4:'fc4'};/* crudo → cocido */
/* fletchería (v139): lote de 20 flechas = 1 punta de mineral + madera; las básicas ar0 solo se compran con oro (5 c/u) */
const ARQ={ar1:['pie',1,1],ar2:['cob',1,1],ar3:['hie',1,2],ar4:['pla',1,2],ar5:['aur',1,3],ar6:['mit',1,3],ar7:['dia',1,4]};
const KEYK=new Set(['kl1','kl2','kl3','kl4','kl5','kl6','cf1','cf2','cf3','cf4','cf5','cf6','sg1','sg2','sg3','sg4','tpg','esc']);
const MNK=['fr1','fr2','fr3','fr4','fr5','fr6','fr7','fr8','pie','cob','hie','pla','aur','mit','rub','esm','zaf','dia','car2','car3','car4','car5','coc2','coc3','coc4','coc5','fi1','fi2','fi3','fi4','fc1','fc2','fc3','fc4','hil','mad','tel','cur','pat','ar0','ar1','ar2','ar3','ar4','ar5','ar6','ar7','ph2','ph3','ph4','ph5','pm2','pm3','pm4','pm5','ph6','ph7','pm6','pm7','gh1','gh2','gh3','gh4','gh5','gh6','gh7','am1','am2','am3','am4','am5','am6','am7','des','dco','kl1','cf1','kl2','cf2','kl3','cf3','kl4','cf4','kl5','cf5','kl6','cf6','cbl','obs','cua','tur','mgm','jad','ama','amb','top','esa','cri','opf','lte','ant','sg1','sg2','sg3','sg4','tpg','esc','mbo1','mbo2','mbo3','mbt1','mbt2','mbt3','mbt4','arz','bam','prl','jen','hte','cin','lfa','clv','ecn','pim','azf','nmo','esn','ecm','aqt','cie','mgl','msg','orq','ccm','lts','obv','brv','azu','cmz','nmg','acr','fge','mpd','hpi','ama','les','cng','esi','tkr','cef','hbl','lau','cpl','cpu','lhi','xal','xtp','xlt','xbr','hmm','pyt','ecg','rcg','an1','an2','an3','an4','an5','an6','an7','mm11','mm12','mm13','mm21','mm22','mm23','mm31','mm32','mm33'];/* v391: ANTORCHA: «ant» = antorcha de estaca (se fabrica con madera; se clava en el mundo; se comercia) · v433: ofrendas (mbo), tokens (mbt) y materiales (mm) de los mini-jefes */
const UPC=[null,{g:1500,m:{pie:8,cob:4},p:1},{g:6000,m:{pie:16,cob:8},p:1},{g:13500,m:{cob:12,hie:6},p:1},{g:24000,m:{hie:12,pla:4},p:.9},{g:37500,m:{hie:16,pla:8},p:.8},{g:54000,m:{pla:14,aur:4},p:.66},{g:73500,m:{pla:18,aur:8,rub:1},p:.52},{g:96000,m:{aur:12,mit:4,esm:2},p:.4},{g:121500,m:{aur:14,mit:8,dia:1},p:.28},{g:150000,m:{mit:14,dia:3,zaf:2},p:.18},{g:220000,m:{mit:20,dia:4,des:6},p:.1},{g:320000,m:{dia:8,des:12,dco:1},p:.05}];
/* ---------- v381: VARIOS PERSONAJES POR CUENTA ----------
   Cada personaje es un jugador completo (uid, guardado, nombre, nivel, gremio y mercado propios). El PRIMERO es el uid de la cuenta de siempre (no se migra nada);
   los demás se anotan en ACC[cuenta].ch y ACC[cuenta].cc recuerda el último elegido. La CARTERA de la cuenta (gemas, apariencias, VIP, licencias, boletos, idioma,
   avisos antitrampa) existe UNA sola vez, en el registro de la cuenta: los otros personajes la leen y escriben a través de ella (nunca hay dos copias).
   CHAR_SLOTS (variable de Render) cambia cuántos personajes caben por cuenta (por defecto 3). */
const CHR=Object.create(null),BOUND=new WeakSet();
const SHARED=['gem','gl','sk','ev','px','vip','lic','tk','tks','strikes','flags','lang','wa'];
const CH_MAX=Math.max(1,Math.min(8,parseInt(process.env.CHAR_SLOTS||'3',10)||3));
const prim=u=>CHR[u]||u;
function chIndex(){for(const k in CHR)delete CHR[k];for(const p in (S.ACC||{})){const l=S.ACC[p]&&S.ACC[p].ch;if(Array.isArray(l))for(const c of l)if(typeof c==='string'&&c&&c!==p)CHR[c]=p}}
function bindW(a,p){if(!a||BOUND.has(a))return;BOUND.add(a);for(const k of SHARED){try{delete a[k]}catch(e){}Object.defineProperty(a,k,{get(){return acct(p)[k]},set(v){acct(p)[k]=v},enumerable:false,configurable:true})}}
chIndex();for(const c in CHR)if(ECO.acc[c])bindW(ECO.acc[c],CHR[c]);
/* v615 · PREMIUM GRATIS PARA TODOS hasta el 27 de febrero de 2027 (fin del día en hora de República Dominicana = 28 feb 04:00 UTC).
   Cómo funciona: mientras dure, cada vez que el servidor lee una cuenta se le escribe el vencimiento «27 feb 2027» en sus servicios premium (Combo: loot y poción automáticos, Comercio, Licencia de Cazador, pv)
   y en el VIP; a los Mercaderes también la Escolta y la Licencia de Mercader. Es un «max»: lo que alguien ya había comprado y vence DESPUÉS no se toca, y lo que compre durante el regalo se suma después del 27 feb.
   Al llegar la fecha no hay nada que apagar: esos vencimientos simplemente caducan. PREMIUM_FREE_UNTIL (Render › Environment) cambia la fecha (ej. 2027-03-15T04:00:00Z) o lo apaga con «0».
   NO incluye apariencias, trajes, mascota T-Rex, gremio, boletos ni gemas. */
const FREE_DEF=Date.UTC(2027,1,28,4,0,0);
const FREE_UNTIL=(()=>{const v=String(process.env.PREMIUM_FREE_UNTIL==null?'':process.env.PREMIUM_FREE_UNTIL).trim();if(!v)return FREE_DEF;if(/^(0|off|no|apagado)$/i.test(v))return 0;const t=Date.parse(v);return t>0?t:FREE_DEF})();
const FREE_PX=['lt','ap','tr','pv','bh'];
const freeOn=()=>FREE_UNTIL>0&&Date.now()<FREE_UNTIL;
function grantFree(a){if(!a||!freeOn())return;const px=a.px;if(!px||typeof px!=='object')return;let ch=0;
  for(const k of FREE_PX)if(!(px[k]>=FREE_UNTIL)){px[k]=FREE_UNTIL;ch=1}
  if(!(a.vip>=FREE_UNTIL)){a.vip=FREE_UNTIL;ch=1}
  if(a.cls===0){if(!(px.es>=FREE_UNTIL)){px.es=FREE_UNTIL;ch=1}if(!(a.lic>=FREE_UNTIL)){a.lic=FREE_UNTIL;ch=1}}
  if(ch)S.dirty()}
/* ---------- cuentas ---------- */
function acct(u){let a=ECO.acc[u];if(!a){a=ECO.acc[u]={gem:{own:0,tr:0},sk:[],ev:[],px:{au:0,ap:0,lt:0,bl:0,es:0,pv:0,bh:0,tr:0},vip:0,lic:0,
  res:{gold:0,g:[0,0,0,0,0],fd:Object.assign({carne:0,cocida:0,pasto:0,hierba:0,lazo:0},Object.fromEntries(MNK.map(k=>[k,0]))),ec:{hl:0,nv:0,lu:0,am:0,nz:0},pot:0,mpot:0},
  ts:0,lv:1,xp:0,sx:[1,1,1],cls:-1,nm:'',first:1,dl:[],mint:{},gb:{v:0,t:0},strikes:0,flags:[],gld:'',nmts:0,created:Date.now()};S.dirty()}if(CHR[u]&&!BOUND.has(a))bindW(a,CHR[u]);for(const k of MNK)if(a.res&&a.res.fd&&a.res.fd[k]==null)a.res.fd[k]=0;if(!a.bxl)a.bxl={t:[0,0,0,0],a:[0,0,0,0],x:[0,0,0,0],m:0};if(!Array.isArray(a.gl))a.gl=[];if(!a.hl)a.hl={f:{},n:{},ts:0};if(a.gem&&a.gem.tr>0){/* v380: ya no existen gemas "transferidas": todas valen para todo */a.gem.own+=a.gem.tr;a.gem.tr=0;S.dirty()}grantFree(a);return a}
/* v380: migración única al arrancar — las gemas transferidas de todas las cuentas pasan a gemas normales */
(function(){let n=0,t=0;for(const id in ECO.acc){const a=ECO.acc[id];if(a&&a.gem&&a.gem.tr>0){t+=a.gem.tr;a.gem.own=(a.gem.own|0)+a.gem.tr;a.gem.tr=0;n++}}if(n){S.dirty();log('[gemas] v380: '+t+' gemas transferidas unificadas en '+n+' cuentas')}})();
const ent=u=>{const a=acct(u),L=a.bxl;return{sk:a.sk,ev:a.ev,gem:a.gem.own,gemT:a.gem.tr,cls:a.cls>=0?a.cls:undefined,px:a.px,vip:a.vip,lic:a.lic,tk:a.tk||{},tks:Array.isArray(a.tks)?a.tks:[],nm:a.nm,gld:a.gld,nch:a.nch|0,bx:L.x.map((x,i)=>x+Math.max(0,L.t[i]-L.a[i])),bxt:L.t.slice()}};
const pushEnt=u=>S.push(u,{t:'ent',ent:ent(u)});
/* v381: lista, creación y cambio de personajes de una cuenta */
const chBlank=a=>!a||(!(a.cls>=0)&&!a.nm&&!a.pn);
const chSlots=p=>{const A=S.ACC[p],l=A&&A.ch;return[p].concat(Array.isArray(l)?l.filter(c=>typeof c==='string'&&c!==p):[])};
const chCur=p=>{const A=S.ACC[p],c=A&&A.cc,sl=chSlots(p),ok=x=>x&&sl.includes(x)&&!(ECO.acc[x]&&ECO.acc[x].sale);return ok(c)?c:ok(p)?p:(sl.find(x=>ok(x)&&!chBlank(ECO.acc[x]))||sl.find(ok)||p)};
let saleInfo=null;const onSale=f=>{saleInfo=f};
function chView(c,live){const a=ECO.acc[c],b=chBlank(a);return{u:c,nm:a?String(a.nm||a.pn||'').slice(0,24):'',cl:a&&a.cls>=0?a.cls:-1,lv:a?Math.max(1,a.lv|0):1,ts:a?(+a.ts||0):0,cur:c===live?1:0,blank:b?1:0,slot:chSlots(prim(c)).indexOf(c),sale:a&&a.sale?(saleInfo?saleInfo(a.sale):{id:String(a.sale)}):undefined}}
/* personajes que se muestran: los que ya existen + el que se está jugando ahora (aunque aún no tenga nombre). Los lugares vacíos se reutilizan al crear otro. */
function chList(u){const p=prim(u),L=[];for(const c of chSlots(p)){const v=chView(c,u);if(v.blank&&!v.cur)continue;L.push(v)}return{chars:L,max:CH_MAX,sel:chCur(p)}}
function chNew(u){const p=prim(u),A=S.ACC[p];if(!A)return{e:'Los personajes adicionales necesitan una cuenta con usuario'};
 const sl=chSlots(p);if(sl.filter(c=>!chBlank(ECO.acc[c])).length>=CH_MAX)return{e:'Ya tienes '+CH_MAX+' personajes: borra uno para poder crear otro'};
 let t=sl.find(c=>c!==u&&chBlank(ECO.acc[c]))||(chBlank(ECO.acc[u])?u:null);
 if(!t){if(sl.length>=CH_MAX)return{e:'Ya tienes '+CH_MAX+' personajes: borra uno para poder crear otro'};
  do{t='u'+rid(10)}while(ECO.acc[t]||CHR[t]||S.ACC[t]);
  A.ch=(Array.isArray(A.ch)?A.ch:[]).concat(t);CHR[t]=p}
 acct(t);A.cc=t;S.dirty();return{u:t}}
function chSel(u,t){const p=prim(u),A=S.ACC[p];t=String(t||'');if(!chSlots(p).includes(t))return{e:'Ese personaje no es de tu cuenta'};if(ECO.acc[t]&&ECO.acc[t].sale)return{e:'Ese personaje está en venta: cancela la venta para volver a jugarlo'};if(A){A.cc=t;S.dirty()}return{u:t}}
/* v382: VENTA DE PERSONAJES. Un personaje adicional cambia de cuenta: se queda con todo lo suyo (partida, nombre, nivel, oro, objetos, mascotas) y pasa a leer la cartera de la cuenta nueva (gemas, VIP, apariencias, boletos). El 1.º personaje lleva el login y la cartera de su cuenta: no se vende. */
function rebindW(a,p){if(!a)return;BOUND.add(a);for(const k of SHARED){try{delete a[k]}catch(e){}Object.defineProperty(a,k,{get(){return acct(p)[k]},set(v){acct(p)[k]=v},enumerable:false,configurable:true})}}
/* ¿cabe otro personaje en esa cuenta? Los lugares vacíos ocultos se reutilizan; el que se está jugando y los conectados nunca. */
function chRoom(toP){const B=S.ACC[toP];if(!B)return{e:'La cuenta que recibe no existe'};const sl=chSlots(toP),cur=chCur(toP),used=sl.filter(c=>!chBlank(ECO.acc[c])||c===cur).length;
 if(used>=CH_MAX)return{e:'Esa cuenta ya tiene '+CH_MAX+' personajes: hay que borrar uno para recibir otro'};
 const cap=CH_MAX+(chBlank(ECO.acc[toP])&&cur!==toP?1:0);/* v383: el lugar 1.º vacío (su personaje se vendió) es el de la cuenta y no cuenta como personaje */
 let drop=null;if(sl.length>=cap){drop=sl.slice(1).find(c=>c!==cur&&chBlank(ECO.acc[c])&&!S.online(c));if(!drop)return{e:'Esa cuenta no tiene un lugar libre: hay que borrar un personaje'}}
 return{ok:1,drop}}
function chXfer(t,toP){t=String(t||'');const fromP=prim(t),A=S.ACC[fromP],B=S.ACC[toP];
 if(!A||!B||!ECO.acc[t]||fromP===toP||t===fromP||t===toP||!chSlots(fromP).includes(t))return{e:'Traspaso no válido'};
 if(S.online(t))return{e:'El personaje está conectado'};
 const rm=chRoom(toP);if(rm.e)return rm;
 if(rm.drop){B.ch=B.ch.filter(c=>c!==rm.drop);delete CHR[rm.drop];delete ECO.acc[rm.drop]}
 A.ch=(A.ch||[]).filter(c=>c!==t);if(A.cc===t)A.cc=fromP;
 B.ch=(Array.isArray(B.ch)?B.ch:[]).concat(t);CHR[t]=toP;rebindW(ECO.acc[t],toP);
 S.dirty();return{ok:1,from:fromP,to:toP,drop:rm.drop||null}}
/* v383: el 1.º personaje también se vende. Su uid es el de la CUENTA (login, cartera, sesiones): no se mueve. Lo que cambia de dueño es su contenido (partida, nombre, nivel, oro, objetos, mascotas…), que pasa a un uid nuevo (x);
   el lugar 1.º queda como un personaje nuevo, vacío, y la cuenta sigue igual. El archivo de la partida lo copia quien llama ANTES (si no se puede copiar no se toca nada). Después x se entrega con chXfer como cualquier adicional. */
function chSplit(t,x){t=String(t||'');const p=prim(t),A=ECO.acc[p],B=S.ACC[p];
 if(t!==p||!A||!B)return{e:'Traspaso no válido'};
 if(!x||ECO.acc[x]||S.ACC[x]||CHR[x])return{e:'Identificador no válido'};
 if(S.online(t))return{e:'El personaje está conectado'};
 const rec={},KEEP=['created','rfd'];/* de la CUENTA aunque estén en el registro del 1.º: la fecha de alta y «ya cobró su referido» */
 for(const k of Object.keys(A))if(!SHARED.includes(k))rec[k]=A[k];
 delete rec.sale;delete rec.wdt;delete rec.cdt;delete rec.rfd;rec.dl=[];
 const tmp='~'+rid(5),F=acct(tmp);delete ECO.acc[tmp];/* plantilla de un personaje nuevo: la misma de siempre */
 const keep={};for(const k of KEEP)if(A[k]!==undefined)keep[k]=A[k];
 for(const k of Object.keys(A))if(!SHARED.includes(k))delete A[k];
 for(const k of Object.keys(F))if(!SHARED.includes(k))A[k]=F[k];
 Object.assign(A,keep);A.wdt=Date.now();/* wdt: ninguna copia vieja en otro aparato puede volver a crear al personaje vendido */
 ECO.acc[x]=rec;
 const nk=String(rec.nm||'').toLowerCase();if(nk&&ECO.names[nk]===t)ECO.names[nk]=x;
 for(const id in ECO.reg){const r=ECO.reg[id];if(r&&r.o===t)r.o=x}
 B.ch=(Array.isArray(B.ch)?B.ch:[]).concat(x);CHR[x]=p;rebindW(rec,p);
 S.dirty();return{ok:1,x}}
/* v611: edad de la CUENTA (ms; Infinity si no hay fecha: cuentas muy viejas) y nivel más alto entre sus personajes. Sirven para los requisitos de venta y de envío de gemas. */
function acctAge(u){const p=prim(u),A=S.ACC&&S.ACC[p],a=ECO.acc[p],t=+((A&&A.ts)||(a&&a.created)||0);return t>0?Math.max(0,Date.now()-t):Infinity}
function maxLv(u){const p=prim(u);let m=1;for(const c of chSlots(p)){const x=ECO.acc[c];if(x&&!chBlank(x))m=Math.max(m,x.lv|0)}return m}
function flag(u,why,w){const a=acct(u);{const nk=x=>String(x).replace(/[0-9+]/g,'').slice(0,60),k=nk(why),t=Date.now();if((a.flags||[]).some(f=>f&&t-f[0]<6e5&&nk(f[1])===k))return}a.strikes+=w==null?1:w;a.flags.push([Date.now(),String(why).slice(0,120)]);if(a.flags.length>30)a.flags.shift();S.dirty();
 log('[antitrampas] '+u+' ('+(a.nm||'?')+'): '+why+' · strikes '+a.strikes);
 if(a.strikes>=3&&!a.notified){a.notified=Date.now();S.notify('⚠️ KARAVAN ONLINE · Posible trampa\nJugador: '+(a.nm||u)+'\nMotivo: '+why+'\nStrikes: '+a.strikes)}}
/* ---------- gemas ---------- */
const gTot=a=>a.gem.own+a.gem.tr;
const glAdd=(a,d,why)=>{if(!Array.isArray(a.gl))a.gl=[];a.gl.push([Date.now(),d,String(why||'').slice(0,48),a.gem.own,a.gem.tr]);if(a.gl.length>40)a.gl.shift()};
/* v380: TODAS las gemas valen para TODO (apariencias, VIP, boletos, gremios, carteles…). El parámetro ownOnly se conserva por compatibilidad pero ya no restringe nada. */
function spendGems(a,n,ownOnly,why){n=Math.floor(n);if(!(n>0))return 0;if(gTot(a)<n)return 0;const t=Math.min(a.gem.tr,n);a.gem.tr-=t;a.gem.own-=n-t;glAdd(a,-n,why);S.dirty();return 1}
function grantGems(u,q,ownTr,why){const a=acct(u);a.gem.own+=q;glAdd(a,q,why||'recarga');S.dirty();pushEnt(u);log('[gemas] +'+q+' a '+u+' '+(why||''))}
/* Bonus premium (⭐🪙🛡️❤️): lo COMPRADO lo decide el servidor; el cliente solo gasta el tiempo mientras juega */
const BX={ms:4*36e5,max:20*36e5,cost:2};
/* ---------- entregas (idempotentes) ---------- */
/* v307: Forja de Lete: hechizos (encantamientos) de equipo con materiales del Submundo */
const ENCN=[null,'Llama','Escarcha','Tormenta','Arcano','Fortuna','Furia','Sabiduría','Eclipse'];
const ENCM=[null,['mgm','amb','esa'],['cua','ama','cri'],['cbl','top','cri'],['tur','ama','esa'],['jad','top','esa'],['obs','amb','cri'],['tur','top','esa'],['ama','esa','cri']];
const ENCL=[null,{a:6,b:0,g:3e4,p:1},{a:12,b:2,g:9e4,p:.85},{a:20,b:5,g:25e4,p:.65},{a:30,b:10,x:2,g:7e5,p:.4},{a:45,b:18,x:4,l:1,g:18e5,p:.22}];
function encCost(e,L){const c=ENCL[L],m=ENCM[e],o={};const add=(k,q)=>{if(q>0)o[k]=(o[k]||0)+q};add(m[0],c.a);add(m[1],c.b);add(m[2],c.x||0);add('lte',c.l||0);return{m:o,g:c.g,p:c.p}}
const FGQ=[null,{t:2,r:1,li:5,el:1,a:12,b:0,x:0,g:12e4},{t:3,r:2,li:7,el:2,a:28,b:8,x:0,g:6e5},{t:4,r:3,li:9,el:3,a:50,b:20,x:3,g:25e5}];
function forgeCost(e,q){const c=FGQ[q],m=ENCM[e],o={};const add=(k,n)=>{if(n>0)o[k]=(o[k]||0)+n};add(m[0],c.a);add(m[1],c.b);add(m[2],c.x);return{m:o,g:c.g}}
/* v306: mochilas 25..500. Loot: solo 40 y 65. Las demás las entrega el servidor (misiones, jefes, GM) con grantBag */
const BAGT=[25,40,65,90,120,160,210,270,340,420,500],BAGN={40:'Bolso de Caminante',65:'Bolso de Fuego',90:'Morral del Explorador',120:'Mochila del Cazador',160:'Alforja del Mercader',210:'Mochila de Escolta',270:'Mochila del Capitán',340:'Mochila Real',420:'Mochila del Gran Maestro',500:'Mochila Sin Fondo'};
function grantBag(u,sz,why){sz=+sz;if(!BAGT.includes(sz)||sz<40)return false;const a=acct(u);a.bgr=Math.max(a.bgr|0,sz);deliver(u,{bag:sz,note:'🎒 ¡'+(why?why+': ':'')+BAGN[sz]+' de '+sz+' espacios! Úsala desde 🎒 Objetos'});return true}
function deliver(u,d){const a=acct(u);d.id=d.id||'d'+rid(6);d.ts=Date.now();d.sent=0;a.dl.push(d);if(a.dl.length>600)a.dl.shift();S.dirty();if(S.onDeliver)S.onDeliver(u);flushDl(u);return d}
function flushDl(u){const a=acct(u);if(!a.dl.length||!S.online(u))return;const now=Date.now();a.dl.forEach(d=>{if(!d.sent)d.sent=now});S.push(u,{t:'dl',list:a.dl.slice(0,40)})}
/* Modelo: R (a.res) = estado YA aplicado por el cliente. Una entrega con delta negativo reserva el recurso (no se puede gastar dos veces);
   si el cliente no la confirma en dlTtl tras recibirla, el servidor la aplica a la fuerza (así nadie se queda con el objeto y el oro). */
const dKeys=d=>{const o=[];if(d.gold)o.push(['gold',null,d.gold]);if(d.goods)o.push(['g',d.goods.g,d.goods.q]);if(d.prov)o.push(['prov',d.prov.pk,d.prov.q]);if(d.ec)o.push(['ec',d.ec.k,d.ec.q]);if(d.pot)o.push(['pot',null,d.pot]);if(d.mpot)o.push(['mpot',null,d.mpot]);return o};
function reserved(a,key,sub){let t=0;for(const d of a.dl){if(d.forced)continue;for(const [k,s2,q] of dKeys(d))if(k===key&&q<0&&(sub==null||s2===sub))t-=q}return t}
function resVal(a,key,sub){const R=a.res;return key==='gold'?R.gold:key==='g'?R.g[sub]:key==='prov'?R.fd[sub]:key==='ec'?R.ec[sub]:key==='pot'?R.pot:key==='mpot'?R.mpot:0}
const avail=(a,key,sub)=>Math.max(0,resVal(a,key,sub)-reserved(a,key,sub));
function applyRes(a,key,sub,q){const R=a.res;if(key==='gold')R.gold=Math.max(0,R.gold+q);else if(key==='g')R.g[sub]=Math.max(0,R.g[sub]+q);else if(key==='prov')R.fd[sub]=Math.max(0,R.fd[sub]+q);else if(key==='ec')R.ec[sub]=Math.max(0,R.ec[sub]+q);else if(key==='pot')R.pot=Math.max(0,Math.min(800,R.pot+q));else if(key==='mpot')R.mpot=Math.max(0,Math.min(800,R.mpot+q))}
function forceExpired(a){const now=Date.now();let n=0;for(const d of a.dl){if(d.forced||!d.sent||now-d.sent<=CFG.dlTtl)continue;let neg=0;for(const [k,s2,q] of dKeys(d))if(q<0){applyRes(a,k,s2,q);neg=1}if(neg){d.forced=1;n++}}if(n)S.dirty();return n}
/* ---------- validación de objetos y mascotas ---------- */
const BASE={0:{dm:5},1:{hp:8},2:{hp:4,dm:1},3:{dm:2,hp:2},4:{hp:5},5:{sp:2},7:{dm:3},8:{hp:6,mp:3},9:{hp:3,mp:5}};/* 7 anillo, 8 amuleto, 9 pendientes */
function itemMax(it,k){const m=RM[it.r]*(1+it.t*.6)*2.6;let b;if(it.sl<6||it.sl>=7)b=BASE[it.sl];else b=(it.k===2||it.k===4||it.k===6)?{mp:8}:{hp:3,gd:4};return Math.ceil((b[k]||0)*m)+1}
/* v428 · EQUIPO DE MASCOTA: 4 piezas (1 Casco · 2 Peto · 3 Garras · 4 Grebas) × 5 niveles (Hueso, Acero, Mitril, Dracónico, Ancestral).
   Es un objeto normal (se vende, se cambia, se subasta). SOLO lo fabrica el Herrero (op pet.forge). Sus stats salen de la tabla del juego, nunca del guardado. */
const PGSL=[0,2,1,3,4],PGNM=[null,['','Casco de Hueso','Casco de Acero','Casco de Mitril','Casco Dracónico','Casco Ancestral'],['','Peto de Hueso','Peto de Acero','Peto de Mitril','Peto Dracónico','Peto Ancestral'],['','Garras de Hueso','Garras de Acero','Garras de Mitril','Garras Dracónicas','Garras Ancestrales'],['','Grebas de Hueso','Grebas de Acero','Grebas de Mitril','Grebas Dracónicas','Grebas Ancestrales']];
const PREMP=new Set(['trex']);/* mascotas premium: SOLO las crea la tienda (pets.js) o el master; un guardado del cliente no puede inventarlas ni convertir otra en una */
function cleanPG(x){const pg=int(x.pg,1,4,0),pt=int(x.pgt,1,5,0);if(!pg||!pt)return null;const o={sl:PGSL[pg],t:pt-1,r:Math.min(3,pt-1),li:Math.min(3,pt-1),du:100,pg,pgt:pt,n:PGNM[pg][pt]};
 if(x.id!=null){const id=String(x.id);if(!/^[\w-]{6,24}$/.test(id))return null;o.id=id}return o}
/* v428 · mascotas alquiladas: no se venden, subastan ni cambian (en ninguno de los mercados) */
function petLock(id){const r=ECO.reg[id];return r&&r.rent>Date.now()?'🔒 Las mascotas alquiladas no se pueden vender, subastar ni cambiar (solo las compradas).':''}
function petCount(u){let n=0;for(const id in ECO.reg){const r=ECO.reg[id];if(r&&r.o===u&&r.k==='p')n++}return n}
function cleanItem(x){if(!x||typeof x!=='object')return null;if(x.pg!=null)return cleanPG(x);const sl=int(x.sl,0,9,-1),t=int(x.t,0,4,-1),r=int(x.r,0,3,-1);if(sl<0||t<0||r<0)return null;
 const o={sl,t,r,li:int(x.li,0,9,0),du:int(x.du,0,100,100)};if(x.k!=null){const k=int(x.k,0,7,-1);if(k<0)return null;o.k=k}
 o.n=String(x.n||'Objeto').replace(/[^\p{L}\p{N} '.-]/gu,'').slice(0,34)||'Objeto';if(x.u)o.u=1;if(x.junk)o.junk=1;if(x.nt)o.nt=1;if(x.dv)o.dv=1;if(x.jv!=null){const jv=int(x.jv,0,300,0);if(jv)o.jv=jv}if(x.jm!=null){const jm=int(x.jm,1,150,10);if(jm!==10)o.jm=jm}if(x.rl!=null){o.rl=int(x.rl,0,1200,0);escMig(o)}   /* v619: acepta los niveles de antes (hasta 1200) y los pasa a la escala 620 */
 if(x.id!=null){const id=String(x.id);if(!/^[\w-]{6,24}$/.test(id))return null;o.id=id}
 if(x.up!=null){const up=int(x.up,0,12,0);if(up)o.up=up}
 if(x.ar!=null){const ar=int(x.ar,0,5,0);if(ar)o.ar=ar}
 if(x.en!=null){const en=int(x.en,0,8,0),el=int(x.el,0,5,0);if(en&&el){o.en=en;o.el=el}}
 for(const k of['dm','hp','sp','gd','mp']){if(x[k]==null||+x[k]===0)continue;const mx=itemMax(o,k);if(!mx||mx<=1&&k!=='hp')return null;const v=int(x[k],0,1e7,0);if(v>mx*(x.u?1:1))return null;if(v)o[k]=v}
 return o}
/* v597 · habilidades de mascota/montura ganadas POR NIVEL: mismas constantes que el juego (PSB/PSS en play.html).
 Antes el servidor solo conocía las del Templo (r.psk) y BORRABA las que el jugador ganaba entrenando (y sumaba strikes por «habilidades falsas»). */
const PSKB=[10,60,120,200],PSKS=[15,30,50,80];
const skAutoS=(lv,i)=>lv<PSKB[i]?0:Math.min(5,1+Math.floor((lv-PSKB[i])/PSKS[i]));
/* r = registro de la mascota (puede faltar); las alquiladas no ganan habilidades. Devuelve [n0,n1,n2,n3] con 0..5 */
function petSkEff(r,lv){const o=[0,0,0,0];if(r&&Array.isArray(r.psk))for(let i=0;i<4;i++)o[i]=int(r.psk[i],0,5,0);if(!(r&&r.rent>0)){const L=int(lv,1,600,1);for(let i=0;i<4;i++)o[i]=Math.max(o[i],skAutoS(L,i))}return o}
function cleanPetS(x){if(!x||typeof x!=='object')return null;const t=String(x.t||'');if(!/^[a-z]{2,12}$/.test(t))return null;
 const o={t,nm:String(x.nm||'').replace(/[^\p{L}\p{N} '-]/gu,'').slice(0,18)||t,lv:int(x.lv,1,600,1),xp:int(x.xp,0,1e8,0),q:int(x.q,0,3,0),fd:int(x.fd,0,100,80),ill:0,hp:num(x.hp,1,4e8,1),en:num(x.en,0,2e5,0)};
 if(x.id!=null){const id=String(x.id);if(!/^[\w-]{6,24}$/.test(id))return null;o.id=id}
 if(o.id){const r=ECO.reg[o.id];if(r&&r.k==='p'){if(Array.isArray(r.gr)&&r.gr.some(Boolean))o.gr=r.gr.slice(0,4).map(g=>g?cleanPG(g):null);if(r.rent>0)o.rt=r.rent}}/* v428: lo que dice el cliente de habilidades, equipo y alquiler no cuenta */
 {const r=o.id?ECO.reg[o.id]:null,e=petSkEff(r&&r.k==='p'?r:null,o.lv);if(e.some(n=>n>0))o.sk=e}/* v597: Templo (r.psk) o nivel, lo que sea mayor */
 return o}
const MINT={i:[[60,5e3],[25,40e3],[8,300e3],[3,1800e3]],p:[[15,60e3]]};
function mintOk(a,kind,idx,now){const cfg=(MINT[kind]||MINT.i)[idx],b=a.mint[kind+idx]||(a.mint[kind+idx]={v:cfg[0],t:now});b.v=Math.min(cfg[0],b.v+(now-b.t)/cfg[1]);b.t=now;if(b.v>=1){b.v-=1;return 1}return 0}
/* ---------- nombres ---------- */
function claimName(u,raw,force){const n=String(raw||'').trim().replace(/\s+/g,' ');if(!/^[\p{L}\p{N} _-]{3,14}$/u.test(n))return{e:'Usa de 3 a 14 letras, números, espacios, - o _'};
 const k=n.toLowerCase(),a=acct(u);if(k in Object.prototype)return{e:'Ese nombre no está disponible'};if(ECO.names[k]&&ECO.names[k]!==u)return{e:'Ese nombre ya está en uso'};
 if(a.nm&&a.nm.toLowerCase()!==k&&!force)return{e:'Cambiar el nombre cuesta 2.000 🪙 la primera vez y 1 💎 las siguientes (menú ⚙️ Sistema)'};
 if(a.nm&&ECO.names[a.nm.toLowerCase()]===u)delete ECO.names[a.nm.toLowerCase()];
 ECO.names[k]=u;a.nm=n;a.nmts=Date.now();S.dirty();if(a.gld&&S.guildName)S.guildName(u,n);return{nm:n}}
const uidByName=n=>{const k=String(n||'').trim().toLowerCase();return Object.prototype.hasOwnProperty.call(ECO.names,k)?(ECO.names[k]||null):null};
/* ---------- AUDITORÍA DEL GUARDADO ---------- */
function bossBudget(lv){let s=0;CFG.bossLv.forEach((l,i)=>{if(lv>=l)s+=CFG.bossGold(i)});return s}
function audit(u,raw,ack){const a=acct(u),now=Date.now();let v;
 try{v=JSON.parse(raw)}catch(e){return{rej:'JSON inválido'}}
 if(!v||typeof v!=='object'||Array.isArray(v))return{rej:'estructura inválida'};
 const master=CFG.masterExempt&&S.isMaster(u),fix={},notes=[];
 /* entregas confirmadas: el cliente dice que ya las aplicó */
 const acked=[];if(Array.isArray(ack))for(const id of ack.slice(0,60)){const i=a.dl.findIndex(d=>d.id===String(id));if(i>=0){acked.push(a.dl[i]);a.dl.splice(i,1)}}
 const dt=a.ts?Math.min(CFG.dtMax,Math.max(1,(now-a.ts)/1000)):CFG.dtMax;const first=a.first;
 /* tras un reinicio (o cuenta nueva) no se importa progreso viejo del navegador: se parte desde cero */
 const preBad=[];if(first&&!master&&process.env.FIRST_IMPORT!=='1'){const cnt=(Array.isArray(v.bag)?v.bag.length:0)+(v.eq&&typeof v.eq==='object'?Object.keys(v.eq).length:0)+(Array.isArray(v.pets)?v.pets.length:0);
  if((+v.lv||1)>5||(+v.g||0)>2000||cnt>6){const ids=[];const add=x=>{if(x&&x.id)ids.push(String(x.id))};if(v.eq&&typeof v.eq==='object')for(const k in v.eq)add(v.eq[k]);(Array.isArray(v.bag)?v.bag:[]).forEach(add);(Array.isArray(v.lb)?v.lb:[]).forEach(add);(Array.isArray(v.pets)?v.pets:[]).forEach(add);
   Object.assign(v,{g:0,i:[0,0,0,0,0],cb:[0,0,0,0,0],lv:1,xp:0,eq:{},bag:[],lb:[],dep:[],bk:0,bu:[],pets:[],sx:[1,1,1],fd:{},bgc:25,lgc:25});fix.rz=1;fix.g=0;fix.lv=1;fix.xp=0;fix.i=[0,0,0,0,0];fix.fd={};preBad.push(...ids);notes.push('reinicio: progreso viejo descartado')}}
 /* v269: bolsos de 40 y de 65 (Bolso de Fuego del Submundo) */
 {const cap=Math.max(65,a.bgr|0),bt=x=>{x=+x;let r=25;for(const t of BAGT)if(t<=x&&t<=cap)r=t;return r};v.bgc=bt(v.bgc);v.lgc=bt(v.lgc);v.bu=(Array.isArray(v.bu)?v.bu.map(x=>+x).filter(x=>BAGT.includes(x)&&x>=40&&x<=cap):[]).sort((x,y)=>y-x).slice(0,Math.max(0,2-(v.bgc>=40?1:0)-(v.lgc>=40?1:0)))}
 /* clase y nombre */
 let cl=int(v.cl,0,7,0);if(a.cls>=0&&v.ch&&a.cls!==cl){if(master){a.cls=cl}/* v269: el master (DM) puede cambiar de clase cuando quiera */else{flag(u,'cambio de clase '+a.cls+'→'+cl);cl=a.cls;v.cl=cl;fix.cl=cl}}
 if(!(a.cls>=0)&&(v.ch||v.cl!=null))a.cls=cl;
 if(a.nm){if(v.nm!==a.nm){v.nm=a.nm}}else v.nm=String(v.nm||'').replace(/[^\p{L}\p{N} _-]/gu,'').slice(0,14);
 /* nivel y XP */
 const lv0=a.lv,xp0=a.xp;let lv=int(v.lv,1,CFG.lvMax,1),xp=int(v.xp,0,1e12,0);
 if(!master){const prev=xpTot(lv0,xp0),cur=xpTot(lv,xp),xpAck=acked.reduce((s,d)=>s+(d&&d.xp>0?Math.min(1e12,Math.floor(+d.xp)||0):0),0),allow=(CFG.xpRate*dt+CFG.xpBurst*(1+Math.floor(dt/600)))*CFG.slack*xpLvSc(lv0)+xpAck;   /* v618: la XP de una entrega del servidor (xp) que el cliente confirma suma al margen */
  if(first&&!master){const cap=CFG.impOff?0:CFG.xpBurst*40;if(cur>cap){const r=xpInv(cap);lv=r[0];xp=r[1];notes.push('nivel importado recortado');fix.lv=lv;fix.xp=xp}}
  else if(cur>prev+allow){const r=xpInv(prev+allow);flag(u,'XP/nivel imposible: '+lv0+'→'+lv+' en '+Math.round(dt)+' s');lv=r[0];xp=r[1];fix.lv=lv;fix.xp=xp}}
 v.lv=lv;v.xp=xp;
 /* habilidades */
 if(Array.isArray(v.sx)){v.sx=[0,1,2].map(i=>int(v.sx[i],1,600,1));if(!master&&!first)v.sx=v.sx.map((x,i)=>{const mx=a.sx[i]+Math.ceil(dt/12)+6;if(x>mx){flag(u,'habilidad '+i+' '+a.sx[i]+'→'+x);fix.sx=1;return mx}return x});v.sx=v.sx.map(x=>Math.max(1,x))}
 /* ---- oro, mercancías, provisiones y monedas ---- */
 forceExpired(a);
 const R=a.res,dAck=(key,sub)=>{let cr=0,db=0;for(const d of acked)for(const [k,s2,q] of dKeys(d))if(k===key&&(sub==null||s2===sub)){if(q>0)cr+=q;else if(!d.forced)db+=q}return cr+db};
 const bk0=int(v.bk,0,1e14,0);let g=num(v.g,0,1e14,0)+bk0;const rate=(CFG.goldRate+CFG.goldPerLv*lv)*dt*CFG.slack,baseG=Math.max(0,R.gold+dAck('gold'))+(R.bk|0);let saleAllow=0;
 const gi=Array.isArray(v.i)?[0,1,2,3,4].map(i=>int(v.i[i],0,CFG.goodsCap,0)):R.g.slice();
 if(!master){for(let i=0;i<5;i++){const b=Math.max(0,R.g[i]+dAck('g',i));if(gi[i]<b)saleAllow+=(b-gi[i])*CFG.goodsBase[i]*2.2}
  const gb=a.gb,cap=bossBudget(lv)*CFG.bossUp*CFG.slack+400000;gb.v=Math.min(cap,(gb.v||0)+(bossBudget(lv)/900+300)*(a.ts?dt:60)*CFG.slack);
  let allowTot=baseG+rate+saleAllow;if(first)allowTot=master?Math.max(allowTot,1e7*Math.max(1,lv)):Math.max(allowTot,CFG.impOff?100:CFG.impGold*Math.max(1,lv));
  if(g>allowTot){const need=g-allowTot;if(need<=gb.v)gb.v-=need;else{const ok=Math.floor(allowTot+gb.v);flag(u,'oro imposible: '+Math.round(baseG)+'→'+Math.round(g)+' en '+Math.round(dt)+' s (permitido '+ok+')');gb.v=0;g=ok;fix.g=g}}
  /* comprar mercancía cuesta oro: lo que sube sin entrega debe estar pagado (mín. 50% del precio base) */
  const spent=Math.max(0,baseG-g)+rate;
  for(let i=0;i<5;i++){const b=Math.max(0,R.g[i]+dAck('g',i));if(gi[i]>b&&!first){const can=Math.floor(Math.max(0,spent)/(CFG.goodsBase[i]*.5));if(gi[i]-b>can){flag(u,'mercancía '+i+' sin pagar: '+b+'→'+gi[i]);gi[i]=b+can;fix.i=1}}}}
 v.bk=Math.min(bk0,Math.floor(g));v.g=Math.floor(g)-v.bk;v.i=gi;if(Array.isArray(v.cb))v.cb=gi.map((_,i)=>num(v.cb[i],0,1e15,0));
 let gsp=Math.max(0,baseG-g);
 if(v.fd&&typeof v.fd==='object'){const o={},qv={},cv={},ra=Math.ceil(CFG.provRate*dt*CFG.slack)+20;for(const k of Object.keys(R.fd))qv[k]=int(v.fd[k],0,CFG.provCap,0);
  /* cocinar: lo crudo que baja en este guardado se convierte en cocido (hasta +25% con la licencia del mercader); antes el cocido se recortaba y la carne desaparecía */
  if(!master&&!first)for(const rk in COOK){const ck=COOK[rk];if(!(ck in R.fd)||!(rk in R.fd))continue;const drop=Math.max(0,Math.max(0,R.fd[rk]+dAck('prov',rk))-qv[rk]);if(drop>0)cv[ck]=Math.ceil((drop+Math.min(drop,ra))*1.25)}
  if(!master&&!first){for(const ak in ARQ){const [mk,mc,wc]=ARQ[ak];if(!(ak in R.fd)||!(mk in R.fd)||!('mad' in R.fd))continue;const dm=Math.max(0,Math.max(0,R.fd[mk]+dAck('prov',mk))-qv[mk]),dw=Math.max(0,Math.max(0,R.fd.mad+dAck('prov','mad'))-qv.mad),bt=Math.min(Math.floor(dm/mc),Math.floor(dw/wc));if(bt>0)cv[ak]=bt*20}
   if('ar0' in R.fd){const inc=qv.ar0-Math.max(0,R.fd.ar0+dAck('prov','ar0'));if(inc>ra){const nb=Math.min(inc-ra,Math.floor(gsp*.6));if(nb>0){cv.ar0=nb;gsp-=Math.ceil(nb/.6)}}}}
  /* v391: ANTORCHA DE ESTACA: solo puede subir si baja la madera (3 por antorcha); sin el margen general de las provisiones */
  if(!master&&!first&&('ant' in R.fd)&&('mad' in R.fd)){const dw=Math.max(0,Math.max(0,R.fd.mad+dAck('prov','mad'))-qv.mad);cv.ant=Math.floor(dw/3)}
  /* v322: pociones por nivel (ph/pm/gh/am) pagadas con oro: cuenta el gasto declarado (pgs), limitado por el oro realmente gastado */
  const potC=Math.max(0,int(v.pgs,0,1e15,0)-(a.res.pgs|0));let pcr=master||first?0:Math.floor(Math.max(gsp,Math.min(potC,gsp+rate))/30);
  for(const k of Object.keys(R.fd)){let q=qv[k];if(!master&&!first){let mx=Math.max(0,R.fd[k]+dAck('prov',k))+(KEYK.has(k)||k==='ant'?0:ra)+(cv[k]||0);if(q>mx&&/^(ph|pm|gh|am)\d$/.test(k)&&pcr>0){const ex=Math.min(q-mx,pcr);mx+=ex;pcr-=ex}if(q>mx){flag(u,'provisión '+k+' '+R.fd[k]+'→'+q);q=mx;fix.fd=1}}o[k]=q}v.fd=o}
 if(v.ec&&typeof v.ec==='object'){const o={};let lgc=0;if(!master&&!a.calm&&v.calm!=null){a.calm=1;lgc=Math.min(int(v.calm,0,1e6,0),2500)}/* v222: calabazas viejas (antes sueltas) pasan a monedas, una sola vez y hasta 2.500 */
 for(const k of EVK){let q=int(v.ec[k],0,1e6,0);if(!master&&!first){const mx=Math.max(0,R.ec[k]+dAck('ec',k))+Math.ceil(CFG.ecRate*dt*CFG.slack+CFG.ecBurst)+(k==='hl'?lgc:0);if(q>mx){flag(u,'monedas '+k+' '+R.ec[k]+'→'+q);q=mx;fix.ec=1}}o[k]=q}v.ec=o}
 v.p=int(v.p,0,800,0);if(v.mpp!=null)v.mpp=int(v.mpp,0,800,0);const pgsNew=int(v.pgs,0,1e15,0);v.pgs=Math.max(pgsNew,a.res.pgs|0);
 /* pociones básicas: solo suben si se pagaron con oro (la más barata cuesta unos 38 🪙 en la feria) o por el goteo de botines; ya no se rellenan gratis editando el guardado */
 if(!master&&!first){const pb=a.pb&&typeof a.pb==='object'?a.pb:(a.pb={v:30,t:now});pb.v=Math.min(30,(+pb.v||0)+Math.max(0,now-(+pb.t||now))/6000);pb.t=now;
  /* el cliente anota el oro gastado en pociones (pgs); así comprar y ganar oro en la misma ventana ya no hace perder pociones.
     Lo reclamado se limita a lo que ya permite el oro (gasto neto + ritmo de ganancia), así que no abre nada nuevo. */
  const claim=Math.max(0,pgsNew-(a.res.pgs|0)),spendEff=Math.max(gsp,Math.min(claim,gsp+rate));let cr=Math.floor(spendEff/30);
  const lim=(cur,base)=>{const inc=cur-base;if(inc<=0)return cur;const a1=Math.min(inc,cr);cr-=a1;let rest=inc-a1;const a2=Math.min(rest,Math.floor(pb.v));pb.v-=a2;rest-=a2;return rest>0?cur-rest:cur};
  const np=lim(v.p,Math.max(0,R.pot+dAck('pot')));if(np!==v.p){v.p=np;fix.pp=np}
  if(v.mpp!=null){if(a.mpok){const nm=lim(v.mpp,Math.max(0,R.mpot|0));if(nm!==v.mpp){v.mpp=nm;fix.pm=nm}}}}
 /* mochila de loot: cuántas unidades de cada provisión están en la bolsa de loot (solo es una etiqueta, nunca da recursos) */
 if(v.fl&&typeof v.fl==='object'&&!Array.isArray(v.fl)){const o={};let n=0;for(const k of Object.keys(v.fl)){if(!/^[a-z0-9]{2,5}$/.test(k)||++n>80)continue;const q=int(v.fl[k],0,1e6,0);if(q)o[k]=q}v.fl=o}else if('fl' in v)delete v.fl;
 /* ---- objetos ---- */
 const seen=new Set(),idSet=new Set();let dropped=0;
 const bad=preBad.slice();const chk=(it,slot)=>{const r=chk0(it,slot);if(!r&&it&&it.id)bad.push(String(it.id));return r};const chk0=(it,slot)=>{const c=cleanItem(it);if(!c){dropped++;flag(u,'objeto inválido '+JSON.stringify(it).slice(0,90));return null}
  if(c.id){if(seen.has(c.id)){dropped++;flag(u,'objeto duplicado en la misma cuenta');return null}seen.add(c.id);const r=ECO.reg[c.id];
   if(r&&r.o!==u&&!master){dropped++;if(now-(r.t||0)>3e4)flag(u,'objeto de otro jugador/duplicado '+c.id,2);return null}
   if(!r){if(c.pg&&!master){dropped++;flag(u,'equipo de mascota inventado (solo lo fabrica el Herrero)',3);return null}if(!first&&!master&&!mintOk(a,'i',c.r,now)){dropped++;flag(u,'demasiados objetos nuevos de rareza '+c.r);return null}ECO.reg[c.id]={o:u,k:'i',t:now};S.dirty()}else if(r.o!==u&&master){ECO.reg[c.id]={o:u,k:'i',t:now}}}
  if(c.id&&ECO.reg[c.id]&&ECO.reg[c.id].nt)c.nt=1;else delete c.nt;   /* v398: intransferible = lo dice el registro del servidor */
  if(c.up){const rr=c.id&&ECO.reg[c.id],mx=(rr&&rr.up)|0;if(c.up>mx&&!master){flag(u,'potenciación falsa +'+c.up+' (permitido +'+mx+')');c.up=mx}if(!c.up)delete c.up}
  if(c.ar){const rr=c.id&&ECO.reg[c.id],mx=(rr&&rr.ar)|0;if(c.ar>mx&&!master){flag(u,'refuerzo arácnido falso '+c.ar+' (permitido '+mx+')');c.ar=mx}if(!c.ar)delete c.ar}
  if(c.en){const rr=c.id&&ECO.reg[c.id];if(!master&&!(rr&&rr.en===c.en&&(rr.el|0)>=1)){flag(u,'encantamiento falso '+c.en+' nv'+c.el);delete c.en;delete c.el}else if(!master&&c.el>(rr.el|0))c.el=rr.el|0}
  return c};
 if(v.eq&&typeof v.eq==='object'){const e={};for(const k of Object.keys(v.eq).slice(0,11)){const c=chk(v.eq[k]);if(c)e[k]=c}v.eq=e}
 if(Array.isArray(v.bag))v.bag=v.bag.slice(0,v.bgc).map(x=>chk(x)).filter(Boolean);
 if(Array.isArray(v.lb))v.lb=v.lb.slice(0,v.lgc).map(x=>chk(x)).filter(Boolean);else v.lb=[];
 if(Array.isArray(v.dep))v.dep=v.dep.slice(0,60).map(x=>chk(x)).filter(Boolean);else v.dep=[];
 /* Almacén general: los objetos guardados también cuentan como propiedad del jugador.
    Antes el registro de propiedad solo recorría mochila/equipo/loot y podía caducar
    la propiedad de objetos almacenados, haciendo que el mercado los rechazara. */
 if(Array.isArray(v.storage)){const st=[];for(const x of v.storage){if(!x||typeof x!=='object')continue;const k=String(x.k||'').slice(0,30),n=String(x.n||k).slice(0,80),q=int(x.q,1,1e9,0);if(!k||!q)continue;if(x.type==='item'){const it=chk(x.item);if(!it||!it.id)continue;st.push({k:it.id,n:it.n||n,q:1,type:'item',item:it})}else if(/^[a-z0-9_]{1,30}$/.test(k)){st.push({k,n,q,type:'res'})}}v.storage=st}else v.storage=[];
 const expd=[],fixp=[];let fixDn=0;/* v597: fixDn = alguna corrección de mascota BAJA algo (o toca equipo); si solo suben habilidades por nivel, el aviso es ligero */if(Array.isArray(v.pets)){const ids=[];v.pets=v.pets.slice(0,12).map(p=>{const c=cleanPetS(p);if(!c){dropped++;return null}if(c.id){if(seen.has(c.id)){dropped++;return null}seen.add(c.id);const r=ECO.reg[c.id];if(r&&r.o===u&&r.rent&&now>r.rent){expd.push(c.id);delete ECO.reg[c.id];return null}/* v428: alquiler vencido: se retira sin castigo */if(r&&r.o!==u&&!master){dropped++;bad.push(c.id);if(now-(r.t||0)>3e4)flag(u,'mascota de otro jugador '+c.id,2);return null}if(!r){if(!first&&!master&&!mintOk(a,'p',0,now)){dropped++;flag(u,'demasiadas mascotas nuevas');return null}if(PREMP.has(c.t)&&!master){dropped++;bad.push(c.id);flag(u,(c.t==='trex'?'T-Rex':'mascota premium «'+c.t+'»')+' inventado (solo se compra en la tienda)',3);return null}ECO.reg[c.id]={o:u,k:'p',t:now,ty:c.t,lv:c.lv};S.dirty()}else if(r.o===u){if(!r.ty){if(PREMP.has(c.t)&&!master){dropped++;bad.push(c.id);flag(u,'mascota convertida en premium «'+c.t+'»',3);return null}r.ty=c.t}else if(r.ty!==c.t)c.t=r.ty;r.lv=c.lv}{const gid=x=>[0,1,2,3].map(i=>{const g=Array.isArray(x)?x[i]:null;return g&&g.id||''}).join(','),cs=[0,1,2,3].map(i=>Array.isArray(c.sk)?c.sk[i]|0:0),ps=[0,1,2,3].map(i=>Array.isArray(p&&p.sk)?int(p.sk[i],0,5,0):0);if(cs.join()!==ps.join()||gid(c.gr)!==gid(p&&p.gr)){if(!master&&(cs.some((n,i)=>ps[i]>n)||(Array.isArray(p&&p.gr)&&p.gr.some(g=>g&&g.id&&!(ECO.reg[g.id]&&(ECO.reg[g.id].o===u||String(ECO.reg[g.id].o).startsWith('E:')))))))flag(u,'habilidades o equipo de mascota falsos',1);if(!(cs.every((n,i)=>n>=ps[i])&&gid(c.gr)===gid(p&&p.gr)))fixDn=1;fixp.push({id:c.id,sk:cs,gr:[0,1,2,3].map(i=>(c.gr||[])[i]||null)})}}}return c}).filter(Boolean)}
 if(expd.length)deliver(u,{prm:expd,note:'⏳ Terminó el alquiler de tu mascota: ya no está en tu establo'});
 if(fixp.length)fix.pets=fixp;
 if(dropped)fix.items=dropped;
 /* limpieza del registro: lo que ya no está en el guardado ni en el mercado deja de ser tuyo */
 const pendIds=new Set();for(const d of a.dl){if(d.item&&d.item.id)pendIds.add(d.item.id);if(d.pet&&d.pet.id)pendIds.add(d.pet.id)}
 for(const id in ECO.reg){const r=ECO.reg[id];if(r.o===u&&!seen.has(id)&&!pendIds.has(id)&&now-(r.t||0)>6e4){delete ECO.reg[id]}}
 /* ---- lo que paga el jugador con dinero real: SIEMPRE manda el servidor ---- */
 v.gm=a.gem.own;v.gx=a.gem.tr;
 {const L=a.bxl,hasK=Array.isArray(v.bxt),rp=Array.isArray(v.bx)?v.bx:[0,0,0,0],ck=hasK?v.bxt:[0,0,0,0],o4=[0,0,0,0],first=!L.m;
  if(!hasK){/* cliente nuevo/sin sincronizar (o versión vieja): su tiempo de Bonus no vale; manda el servidor hasta que sincronice */v.bx=L.x.map((x,i)=>x+Math.max(0,L.t[i]-L.a[i]));v.bxt=L.t.slice()}else{
  for(let i=0;i<4;i++){const rb=int(rp[i],0,BX.max,0),cl=Math.min(int(ck[i],0,1e13,0),L.t[i]);let ok=rb;
   if(!master){const cap=L.x[i]+Math.max(0,cl-L.a[i]);if(rb>cap+2000){if(!first)flag(u,'bonus '+i+' imposible: '+Math.round(L.x[i]/6e4)+'→'+Math.round(rb/6e4)+' min',2);ok=cap;fix.bx=1}}
   o4[i]=ok;L.x[i]=ok;L.a[i]=Math.max(L.a[i],cl)}
  L.m=1;v.bx=o4;v.bxt=L.t.slice()}}v.vp=a.vip;v.pr=Object.assign({},v.pr&&typeof v.pr==='object'?v.pr:{},a.px);v.lic=a.lic;v.bo=a.sk.slice();v.sk=a.ev.concat(Array.isArray(a.tks)?a.tks:[]);
 if(v.bsk&&!a.sk.includes(v.bsk))v.bsk='';
 v.ml=0;/* el master lo decide el servidor */
 /* ---- aceptar ---- */
 a.res.gold=v.g;a.res.bk=v.bk;a.res.g=v.i.slice();if(v.fd)a.res.fd=Object.assign({},v.fd);if(v.ec)a.res.ec=Object.assign({},v.ec);a.res.pot=v.p;a.res.pgs=v.pgs;if(v.mpp!=null){a.res.mpot=v.mpp;a.mpok=1}
 if(!master&&!first){try{meterGold(a,Math.floor(g)-baseG,dt,lv)}catch(e){}}/* v611: contador del Tablero de medición */
 a.lv=lv;a.xp=xp;if(S.refSeen&&lv>=15&&!a.rfd)S.refSeen(u,a);if(typeof v.nm==='string'&&v.nm)a.pn=v.nm.replace(/[^\p{L}\p{N} '_-]/gu,'').slice(0,18);if(Array.isArray(v.sx))a.sx=v.sx.slice();a.ts=now;a.first=0;S.dirty();
 /* lo que sigue sin aplicar (entregas pendientes) se descuenta del esperado para que no se aplique dos veces */
 return{out:JSON.stringify(v),fix:Object.keys(fix).length?(!fixDn&&Object.keys(fix).every(k=>k==='pets')?{pets:fix.pets,pu:1}/* v597: solo SUBEN habilidades de mascota por nivel: no se toca oro/objetos del jugador */:{g:v.g,bk:v.bk,i:v.i,lv:v.lv,xp:v.xp,fd:v.fd,ec:v.ec,sx:v.sx,items:dropped||0,bad,pets:fix.pets,cl:fix.cl,p:fix.pp,mp:fix.pm,bx:fix.bx?v.bx:undefined}):null,acked:acked.map(d=>d.id)}}
/* migración única: el mismo aviso repetido cada 8 s sumaba decenas de strikes y sacaba a jugadores del ranking; se cuentan solo los motivos distintos */
try{if(!ECO.fixDup){ECO.fixDup=1;let n=0;const nk=x=>String(x).replace(/[0-9+]/g,'').slice(0,60);for(const id in ECO.acc){const a=ECO.acc[id];if(!a||(a.strikes|0)<8)continue;const d=new Set((a.flags||[]).map(f=>nk(f&&f[1])));a.strikes=Math.min(a.strikes|0,Math.max(1,d.size));if(a.strikes<3)a.notified=0;n++}if(n){S.dirty();log('[antitrampas] migración: '+n+' cuenta(s) con strikes repetidos corregidas')}}}catch(e){log('migración strikes: '+e.message)}
/* migración única: quita los strikes falsos que el antitrampas daba por cocinar carne/pescado (ya no ocurre) */
try{if(!ECO.fixCook){ECO.fixCook=1;let n=0;for(const id in ECO.acc){const a=ECO.acc[id];if(!a||!Array.isArray(a.flags)||!a.flags.length)continue;const bad=a.flags.filter(f=>/^provisi.n (cocida|coc\d|fc\d) /.test(String(f&&f[1])));if(!bad.length)continue;a.flags=a.flags.filter(f=>!bad.includes(f));a.strikes=Math.max(0,(a.strikes|0)-bad.length);if(a.strikes<3)a.notified=0;n++}if(n){S.dirty();log('[antitrampas] migración: '+n+' cuenta(s) sin strikes falsos por cocinar')}}}catch(e){log('migración cocinar: '+e.message)}
return{escWalk,ESC620,reg:()=>ECO.reg,UPC,MNK,acct,ent,pushEnt,prim,acctAge,maxLv,mtDay,CH_MAX,chIndex,chSlots,chCur,chList,chNew,chSel,chBlank,chView,chXfer,chSplit,chRoom,onSale,audit,deliver,grantBag,BAGT,BAGN,ENCN,ENCM,ENCL,FGQ,encCost,forgeCost,flushDl,avail,reserved,forceExpired,applyRes,resVal,spendGems,grantGems,glAdd,gTot,claimName,uidByName,flag,cleanItem,cleanPetS,petSkEff,skAutoS,cleanPG,petLock,petCount,PREMP,CFG,xpNeed,rid,EVK,PRK,RM,BX}};
