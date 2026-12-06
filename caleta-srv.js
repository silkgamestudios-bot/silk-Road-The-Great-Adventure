'use strict';
/* v596 · LA CALETA AHOGADA — servidor.
   Un pueblo pesquero abandonado de la costa sur de Sericia, un hoyo bajo la casa del muelle y las Bodegas de la Caleta (4 plantas, mobs Nv 25/35/45/50)
   con 500 cofres ENTERRADOS y una NPC (Marenka) con 6 misiones ÚNICAS y difíciles. Todo lo que importa lo decide el SERVIDOR:
   · cofres: el servidor conoce las 500 posiciones (caleta-geo.js, el mismo archivo que usa el cliente), comprueba que estés DENTRO de la cueva y pegado al cofre,
     guarda un mapa de bits por personaje (cada cofre se abre UNA sola vez por personaje), limita el ritmo (1 cada 1,1 s · 90/hora · 260/día) y tira él mismo el botín;
   · botín (sin regalar gemas ni oro de verdad): oro pequeño, pociones, equipo común/épico y reliquias de colección; el equipo único solo sale de las misiones y de hitos de reliquias;
   · misiones: se aceptan hablando con Marenka (el servidor mira que estés a su lado), los objetivos se cuentan aquí (cofres abiertos = exactos; monstruos y jefes = lo que informe el cliente,
     pero solo cuenta si estás dentro de la cueva, con tope por minuto y con la misión aceptada), cada misión se entrega UNA vez por personaje y el premio lo crea el servidor.
   Estado por personaje en acct.ct (se guarda con el resto de la economía). */
const crypto=require('crypto');
module.exports=function(S,E,X){
 X=X||{};
 const G=X.geo||require('./caleta-geo.js');
 const ops={},err=e=>({e}),now=()=>(X.now?X.now():Date.now());
 const T=G.T,NCH=G.NCHT,NB=Math.ceil(NCH/8),NREL=24,NQ=G.Q.length;
 const dirty=()=>{try{S.dirty&&S.dirty()}catch(e){}};
 const push=(u,m)=>{try{S.push&&S.push(u,m)}catch(e){}};
 const logS=t=>{try{S.log&&S.log('[caleta] '+t)}catch(e){}};
 const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
 const where=u=>{try{return X.where?X.where(u):(S.world&&S.world.where?S.world.where(u):null)}catch(e){return null}};
 const ACC=u=>{try{return E.acct?E.acct(u):(S.ECO&&S.ECO.acc&&S.ECO.acc[u])}catch(e){return null}};
 const int=(v,lo,hi,d)=>{if(typeof v==='string'){if(!/^\s*-?\d{1,15}(\.\d+)?\s*$/.test(v))return d}else if(typeof v!=='number')return d;v=Math.floor(+v);return Number.isFinite(v)&&v>=lo&&v<=hi?v:d};   /* solo números o texto numérico: null, [], true… no valen */
 /* ───────── estado del personaje ───────── */
 const zero=()=>Buffer.alloc(NB).toString('base64');
 const CT=a=>{let c=a.ct;if(!c||typeof c!=='object')c=a.ct={};
  if(typeof c.o!=='string'||Buffer.from(c.o,'base64').length!==NB)c.o=zero();
  c.n=c.n|0;if(!Array.isArray(c.fl)||c.fl.length!==4)c.fl=[0,0,0,0];
  c.rl=c.rl|0;c.rm=c.rm|0;c.qi=Math.max(0,Math.min(NQ,c.qi|0));if(!Array.isArray(c.qp))c.qp=[];c.qa=Number.isFinite(+c.qa)&&+c.qa>0?+c.qa:0;
  if(!c.bk||typeof c.bk!=='object')c.bk={};if(!c.kt||typeof c.kt!=='object')c.kt={t:0,n:0};if(!c.dg||typeof c.dg!=='object')c.dg={t:0,h:0,nh:0,d:'',nd:0};
  return c};
 const bitGet=(o,i)=>{const b=Buffer.from(o,'base64');return(b[i>>3]>>(i&7))&1};
 const bitSet=(c,i)=>{const b=Buffer.from(c.o,'base64');b[i>>3]|=1<<(i&7);c.o=b.toString('base64')};
 const popc=n=>{let k=0;n=n|0;while(n){k+=n&1;n>>>=1}return k};
 const dayKey=t=>new Date(t-4*36e5).toISOString().slice(0,10);
 /* ───────── geometría en píxeles ───────── */
 const REG=G.REG,PX0=REG.rx*T,PY0=REG.ry*T,PX1=(REG.rx+REG.w)*T,PY1=(REG.ry+REG.h)*T;
 const inReg=w=>w.x>=PX0&&w.x<PX1&&w.y>=PY0&&w.y<PY1;
 const NPCX=(G.VIL.x+G.NPC.x+.5)*T,NPCY=(G.VIL.y+G.NPC.y+.5)*T;
 const nearNpc=w=>!w.dg&&Math.hypot(w.x-NPCX,w.y-NPCY)<=6*T;
 /* ───────── objetos únicos (igual que los jefes de mazmorra y los mini‑jefes) ───────── */
 const RMS=(E.RM&&E.RM.length>=4)?E.RM:[1,1.6,2.4,3.5];
 function setSt(it,m){const sl=it.sl,K=it.k;if(sl==0)it.dm=Math.round(5*m);else if(sl==1)it.hp=Math.round(8*m);else if(sl==2){it.hp=Math.round(4*m);it.dm=Math.round(1*m)}else if(sl==3){it.dm=Math.round(2*m);it.hp=Math.round(2*m)}else if(sl==4)it.hp=Math.round(5*m);else if(sl==5)it.sp=Math.round(2*m);else{if(K==2||K==4||K==6)it.mp=Math.round(8*m);else{it.hp=Math.round(3*m);if(K==0)it.gd=Math.round(4*m)}}}
 const regItem=(u,it)=>{const c=E.cleanItem?E.cleanItem(it):it;if(!c)return null;S.ECO.reg[c.id]={o:u,k:'i',t:now()};return c};
 function mkUnique(u,a,q){const cls=a.cls>=0&&a.cls<=7?a.cls|0:0;
  const it={sl:q.sl,t:q.t,li:Math.min(9,q.t*2+1),r:q.r,k:cls,n:q.n,du:100,u:1,id:E.rid(6)};setSt(it,RMS[q.r]*(1+q.t*.6)*q.mul);return regItem(u,it)}
 /* equipo normal de los cofres: nada de nombres propios, estadísticas bajas (nivel 25‑50), rareza según la clase del cofre */
 const RARW=[[70,28,2,0],[35,50,14,1],[0,40,50,10]];
 const pickW=w=>{let x=Math.random()*w.reduce((s,v)=>s+v,0);for(let i=0;i<w.length;i++){if(x<w[i])return i;x-=w[i]}return 0};
 function mkChestItem(u,a,f,g){const t=f<=2?0:1,li=Math.min(9,t*2+(f%2==0?1:0)),r=pickW(RARW[g]),sl=Math.floor(Math.random()*7),cls=a.cls>=0&&a.cls<=7?a.cls|0:0;
  const k=Math.random()<.7?cls:Math.floor(Math.random()*8);const it={sl,t,li,r,k,du:100,id:E.rid(6)};setSt(it,RMS[r]*(1+t*.6));const c=regItem(u,it);return c?{it:c,r}:null}
 /* ───────── premios de las misiones (uno por misión; el cliente solo muestra el texto) ───────── */
 /* xp = fracción del nivel actual (xpNeed) que se concede de golpe; el cliente la aplica con gainXp (respeta eventos de XP doble) */
 /* XP de golpe: el antitrampas del servidor (economy.audit) recorta los saltos grandes de experiencia; hasta 0,40 de un nivel entra siempre (probado de Nv 25 a Nv 1100), por eso ninguna recompensa pasa de ahí */
 const QR=[
  {xp:.30,pot:16,mpot:10,eq:{sl:4,t:0,r:2,mul:1.2,n:'Calzas de Pescador Maldito'}},
  {xp:.35,pot:20,mpot:12,eq:{sl:5,t:0,r:2,mul:1.3,n:'Botas del Marinero Ahogado'}},
  {xp:.40,pot:24,mpot:16,eq:{sl:3,t:1,r:2,mul:1.2,n:'Guantes de la Madre Marea'}},
  {xp:.40,pot:28,mpot:18,eq:{sl:2,t:1,r:3,mul:1.2,n:'Gorro del Capitán Ahogado'}},
  {xp:.40,pot:40,mpot:25,eq:{sl:0,t:2,r:3,mul:1.4,n:'Arpón del Leviatán Varado'}},
  {xp:.40,pot:30,mpot:20,eq:{sl:1,t:2,r:3,mul:1.3,n:'Cota de Escamas del Leviatán'}}];
 const RELM=[{at:8,xp:.25,pot:20,mpot:14,eq:null},{at:16,xp:.40,pot:25,mpot:18,eq:{sl:6,t:1,r:2,mul:1.2,n:'Rodela de Coral Negro'}}];
 /* ───────── misiones: vista y progreso ───────── */
 const stepN=s=>s.t==='rel'?NREL:s.n;
 function stepP(c,q,i){const s=q.st[i];if(s.t==='rel')return popc(c.rl);return Math.min(stepN(s),c.qp[i]|0)}
 function qDone(c,q){return q.st.every((s,i)=>stepP(c,q,i)>=stepN(s))}
 function qView(a){const c=CT(a),qi=c.qi;
  if(qi>=NQ)return{i:NQ,n:NQ,all:1};
  const q=G.Q[qi],lvok=(a.lv|0)>=q.lv,acc=!!c.qa,ready=acc&&qDone(c,q);
  return{i:qi,n:NQ,id:q.id,nm:q.nm,lv:q.lv,tx:q.tx,fin:q.fin,rw:q.rw,lvok:lvok?1:0,acc:acc?1:0,rdy:ready?1:0,
   st:q.st.map((s,i)=>({t:s.t,tx:s.tx,n:stepN(s),p:acc||s.t==='rel'?stepP(c,q,i):0,f:s.f||0}))}}
 const full=a=>{const c=CT(a);return{ok:1,n:c.n,fl:c.fl.slice(),o:c.o,rl:c.rl,nr:popc(c.rl),q:qView(a),lv:a.lv|0}};
 ops['clt.me']=(u,m)=>{const a=ACC(u);if(!a)return err('Sin cuenta');return full(a)};
 /* ───────── cofres enterrados ───────── */
 const GOLD0=[55,95,150,220],GM=[1,2,4];
 const LIM={hr:90,day:260,gap:1100,reach:3.2*T};
 ops['clt.dig']=(u,m)=>{
  const a=ACC(u);if(!a||!a.nm)return err('Elige primero el nombre de tu personaje');
  const id=int(m.id,0,NCH-1,-1),ch=id>=0?G.chest(id):null;if(!ch)return err('Cofre no válido');
  const c=CT(a);if(bitGet(c.o,id))return{ok:1,dup:1,id,o:c.o,n:c.n,txt:'Ya desenterraste este cofre.'};
  const w=where(u);if(!w)return err('Todavía no veo tu posición en el mundo: espera un segundo y vuelve a cavar.');
  if(!w.dg||!inReg(w))return err('Solo se puede cavar dentro de las Bodegas de la Caleta.');
  const cw=G.chestWorld(ch);if(Math.hypot(w.x-cw.x,w.y-cw.y)>LIM.reach)return err('Acércate al montículo para cavar.');
  const t=now(),L=c.dg;
  if(t-(L.t||0)<LIM.gap)return err('Despacio: la pala necesita un respiro.');
  const hk=Math.floor(t/36e5),dk=dayKey(t);if(L.h!==hk){L.h=hk;L.nh=0}if(L.d!==dk){L.d=dk;L.nd=0}
  if(L.nh>=LIM.hr)return err('Tus brazos no dan más por esta hora: descansa un rato.');
  if(L.nd>=LIM.day)return err('Hoy ya has cavado muchísimo: vuelve mañana.');
  L.t=t;L.nh++;L.nd++;bitSet(c,id);c.n++;c.fl[ch.f-1]=(c.fl[ch.f-1]|0)+1;
  const f=ch.f,g=Math.max(0,Math.min(2,ch.g|0)),cu=!!ch.cu,rb=cu?1.5:1;
  const R={gold:0,pot:0,mpot:0,item:null,rel:null,ms:[]};
  /* botín base: oro pequeño + pociones; el equipo es raro */
  R.gold=Math.round(GOLD0[f-1]*GM[g]*rb*(.7+Math.random()*.6));
  if(Math.random()<.6)R.pot=ri(2,5)*(g+1);if(Math.random()<.55)R.mpot=ri(1,4)*(g+1);
  const pe=[.04,.10,.24][g]+(cu?.06:0);
  const d={note:'⛏️ Cofre desenterrado: +'+R.gold+' 🪙'+(R.pot?' · +'+R.pot+' 🧪':'')+(R.mpot?' · +'+R.mpot+' 💧':''),gold:R.gold};
  if(R.pot)d.pot=R.pot;if(R.mpot)d.mpot=R.mpot;
  E.deliver(u,d);
  if(Math.random()<pe){const q=mkChestItem(u,a,f,g);if(q){E.deliver(u,{item:q.it,note:'🎁 Del cofre: '+(q.it.n||'equipo')});R.item={r:q.r,sl:q.it.sl,n:q.it.n||''}}}
  /* reliquias: solo en los cofres dorados marcados (6 por planta) */
  if(ch.rl>=0&&!((c.rl>>ch.rl)&1)){c.rl|=1<<ch.rl;R.rel={k:ch.rl,nm:G.RELN[ch.rl]};
   for(const ms of RELM)if(popc(c.rl)>=ms.at&&!((c.rm>>RELM.indexOf(ms))&1)){c.rm|=1<<RELM.indexOf(ms);const x={at:ms.at,xp:ms.xp};
    E.deliver(u,{pot:ms.pot,mpot:ms.mpot,note:'🎁 🏺 '+ms.at+' reliquias: botín de la Caleta (+'+ms.pot+' 🧪 +'+ms.mpot+' 💧)'});
    if(ms.eq){const it=mkUnique(u,a,ms.eq);if(it){E.deliver(u,{item:it,note:'🎁 🏺 Equipo único: '+ms.eq.n});x.it=ms.eq.n}}R.ms.push(x)}}
  /* misión en curso: abrir cofres de esa planta cuenta (exacto, lo cuenta el servidor) */
  let qch=0;if(c.qa&&c.qi<NQ){const q=G.Q[c.qi];q.st.forEach((s,i)=>{if(s.t==='dig'&&(s.f===0||s.f===f)&&(c.qp[i]|0)<s.n){c.qp[i]=(c.qp[i]|0)+1;qch=1}})}
  dirty();
  const xq=[.004,.007,.015][g]+(cu?.005:0);          /* fracción del nivel actual (≈3‑4 niveles en total si abres los 500) */
  return{ok:1,id,f,g,cu:cu?1:0,r:R,xq,amb:cu?1:0,o:c.o,n:c.n,fl:c.fl.slice(),rl:c.rl,nr:popc(c.rl),q:qch||R.rel?qView(a):null}};
 /* ───────── Marenka y las misiones ───────── */
 ops['clt.q']=(u,m)=>{
  const a=ACC(u);if(!a||!a.nm)return err('Elige primero el nombre de tu personaje');
  const c=CT(a),act=String(m.a||'view');
  if(act==='view')return{ok:1,q:qView(a),n:c.n,fl:c.fl.slice(),nr:popc(c.rl),lv:a.lv|0};
  const w=where(u);if(!w)return err('Todavía no veo tu posición en el mundo: espera un segundo.');
  if(!nearNpc(w))return err('Acércate a Marenka para hablar de la misión.');
  if(c.qi>=NQ)return err('Ya cumpliste todas las misiones de Marenka.');
  const q=G.Q[c.qi];
  if(act==='start'){
   if((a.lv|0)<q.lv)return err('Esta misión pide nivel '+q.lv+'.');
   if(c.qa)return err('Ya aceptaste esta misión.');
   c.qa=now();c.qp=q.st.map(()=>0);dirty();return{ok:1,started:1,q:qView(a)}}
  if(act==='turn'){
   if(!c.qa)return err('Primero acepta la misión.');
   if(!qDone(c,q))return err('Todavía no has cumplido todos los objetivos.');
   const rw=QR[c.qi],R={xq:rw.xp,item:null};
   const it=mkUnique(u,a,rw.eq);if(!it)return err('No se pudo preparar el premio. Inténtalo de nuevo.');
   /* se consuma ANTES de entregar: si algo fallara después, no se puede repetir la misión */
   const done=c.qi;c.qi++;c.qa=0;c.qp=[];dirty();
   E.deliver(u,{item:it,pot:rw.pot,mpot:rw.mpot,note:'🎁 📜 Misión «'+q.nm+'» cumplida: '+rw.eq.n+' (+'+rw.pot+' 🧪 +'+rw.mpot+' 💧)'});
   logS(u+' completó '+q.id+' ('+(a.nm||'?')+')');
   return{ok:1,done:1,i:done,eq:rw.eq.n,r:rw.eq.r,xq:rw.xp,pot:rw.pot,mpot:rw.mpot,fin:q.fin,q:qView(a)}}
  return err('Acción no válida')};
 /* ───────── bajas y jefes que informa el cliente (con topes) ───────── */
 const KMAX=120;
 ops['clt.kill']=(u,m)=>{
  const a=ACC(u);if(!a||!a.nm)return err('Sin personaje');
  const f=int(m.f,1,G.NFL,0),n=int(m.n,1,12,0);if(!f||!n)return err('Datos no válidos');
  const c=CT(a);if(!c.qa||c.qi>=NQ)return{ok:1,ign:1};
  const w=where(u);if(!w||!w.dg||!inReg(w))return{ok:1,ign:1};
  const t=now(),K=c.kt;if(t-(K.t||0)>=6e4){K.t=t;K.n=0}if(K.n>=KMAX)return{ok:1,cap:1};const take=Math.min(n,KMAX-K.n);K.n+=take;
  const q=G.Q[c.qi];let ch=0;
  q.st.forEach((s,i)=>{if(s.t==='kill'&&s.f===f&&(c.qp[i]|0)<s.n){c.qp[i]=Math.min(s.n,(c.qp[i]|0)+take);ch=1}});
  if(ch)dirty();return{ok:1,q:ch?qView(a):null}};
 const BOSSF={mid:3,fin:4};
 ops['clt.boss']=(u,m)=>{
  const a=ACC(u);if(!a||!a.nm)return err('Sin personaje');
  const b=String(m.b||'');if(!BOSSF[b])return err('Jefe no válido');
  const c=CT(a);if(!c.qa||c.qi>=NQ)return{ok:1,ign:1};
  const q=G.Q[c.qi],si=q.st.findIndex(s=>s.t==='boss'&&s.b===b);if(si<0)return{ok:1,ign:1};
  if((c.qp[si]|0)>=q.st[si].n)return{ok:1,ign:1};
  const w=where(u);if(!w||!w.dg||!inReg(w))return err('Esa victoria solo vale dentro de las Bodegas.');
  const F=G.floor(BOSSF[b]),bw={x:(REG.rx+F.boss.x+.5)*T,y:(REG.ry+F.boss.y+.5)*T};
  if(Math.hypot(w.x-bw.x,w.y-bw.y)>38*T)return err('Estás demasiado lejos de la cámara del jefe.');
  const t=now();if(t-c.qa<90000)return err('Demasiado rápido: la misión acaba de empezar.');
  if(t-(c.bk[b]||0)<180000)return err('El jefe todavía no ha reaparecido.');
  c.bk[b]=t;c.qp[si]=(c.qp[si]|0)+1;dirty();logS(u+' mató al jefe '+b);return{ok:1,q:qView(a)}};
 return{ops,G,CT,qView,full,LIM,mkUnique}};
