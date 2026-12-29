/* v620 · JEFE DE RAID COMPARTIDO: los celestiales del Zodiaco como UN solo cuerpo del servidor.
   Todos los jugadores pelean contra el MISMO jefe (misma posición, misma vida, mismas fases). El servidor decide a quién persigue, qué ataque lanza, cuándo explota, cuándo huye
   y cuánto daño le entra de cada jugador (tope por segundo). La vida y el daño de cada jugador se guardan en el disco: un reinicio del servidor no los borra.
   Al caer, el sorteo y el pago son los de la v618 (market.js · evSettle): UN ganador del botín grande, cofre raro + XP para los demás y NADA de oro.
   Este módulo no toca la red ni el disco por su cuenta: world.js le presta los jugadores, el mapa y el reloj (así se prueba con un reloj falso y jugadores de mentira). */
module.exports=function(D){
const PL=D.PL,send=D.send,log=D.log||(()=>{}),rnd=D.rnd||Math.random;
const envN=(k,d,lo,hi)=>{const v=parseFloat(process.env[k]);return Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):d};
/* Cifras que se afinan con variables de Render (sin tocar el código): RAID_DPS = daño por segundo que cuenta cada jugador (1200 como en la v618),
   RAID_BURST = ráfaga máxima acumulable, RAID_DM = fuerza de los golpes del jefe (1 = normal; 0,5 = la mitad). */
const C={dps:envN('RAID_DPS',1200,1,1e12),burst:envN('RAID_BURST',5e4,1,1e13),dm:envN('RAID_DM',1,.05,5),
 aggro:620,leash:1100,reach:700,melee:84,view:1900,tick:.1,hold:8000,save:5000,keep:40*864e5};
/* los 12 centinelas: [nombre corto, nombre completo, habilidades]. En el cuerpo compartido NO existen «invocar» (s) ni «curar» (h): nadie puede deshacer el progreso de todos. */
const ZN=[['Aries','Aries, el Carnero Primordial','cslnb'],['Tauro','Tauro, el Toro del Alba','lncah'],['Géminis','Géminis, los Gemelos Eternos','sbnpd'],['Cáncer','Cáncer, el Coloso de la Marea','alpdh'],['Leo','Leo, el Rey Dorado','cnlbd'],['Virgo','Virgo, la Doncella Estelar','hapns'],['Libra','Libra, la Balanza del Juicio','alnbh'],['Escorpio','Escorpio, el Aguijón Carmesí','pcdbs'],['Sagitario','Sagitario, el Centauro Cazador','cnbls'],['Capricornio','Capricornio, la Cabra Abisal','alhnc'],['Acuario','Acuario, el Portador de Aguas','pnhdb'],['Piscis','Piscis, los Peces Gemelos','bpdnh']];
const ZPH=[.85,.65,.45,.25,.10],TWCO={c:30,l:26,n:34,b:22,a:30,p:28,d:26},MMP=150;
/* daño como % de la vida máxima del jugador (así vale igual para quien tiene nivel 20 que para quien tiene 600): [golpe normal, tajo, nova, embestida, drenaje, charco por medio segundo, explosión de fase, explosión final, explosión de furia] */
const PCT={mel:.05,l:.18,n:.12,c:.15,d:.08,p:.025,x1:.45,x2:.65,x3:.35};
/* sitio de cada estatua (círculo zodiacal del mapa principal). Lo calcula el cliente al iniciar (zzInit); una prueba de punta a punta comprueba que coinciden. */
const ARENA=D.arena||{cx:0,cy:0,R:7,T:32};
const homeOf=i=>{const a=i*Math.PI/6-Math.PI/2;return[(ARENA.cx+Math.round(Math.cos(a)*ARENA.R))*ARENA.T+16,(ARENA.cy+Math.round(Math.sin(a)*ARENA.R))*ARENA.T+16]};
const B=new Map();   /* clave del evento → jefe vivo en el mundo */
let lastSync=0,lastSave=0,dirty=0;
const store=()=>{const o=D.store();return o&&typeof o==='object'?o:null};
const atk=p=>!!(p&&p.ws&&!p.city&&!p.dg&&!p.uw&&p.hp>0&&!p.ar&&!p.asp);
const near=(x,y,r)=>{const o=[];for(const p of PL.values())if(Math.hypot(p.x-x,p.y-y)<=r)o.push(p);return o};
function bc(m,msg,r){for(const p of PL.values()){if(p.dg||p.ar)continue;if(r&&Math.hypot(p.x-m.x,p.y-m.y)>r)continue;send(p.ws,msg)}}
const fx=(m,x,y,r,c)=>bc(m,{t:'wz',k:'fx',x:Math.round(x),y:Math.round(y),r,c},C.view);
const say=(m,s,ms)=>bc(m,{t:'wz',k:'msg',m:s,ms:ms||4500},C.view*1.4);
function mv(m,dx,dy){const nx=m.x+dx,ny=m.y+dy;if(!D.solid(nx,m.y)&&!D.inCity(nx,m.y))m.x=nx;if(!D.solid(m.x,ny)&&!D.inCity(m.x,ny))m.y=ny}
function mvTo(m,tx,ty,sp,dt){const dx=tx-m.x,dy=ty-m.y,d=Math.hypot(dx,dy)||1,s=Math.min(d,sp*dt);mv(m,dx/d*s,dy/d*s);m.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');return d}
/* ───────── persistencia ───────── */
function rec(key){const s=store();if(!s)return null;let r=s[key];if(!r||typeof r!=='object'||typeof r.dmg!=='object')return null;return r}
function recMake(W,t){const s=store();if(!s)return null;for(const k of Object.keys(s))if(k!==W.key&&t-(+s[k].t0||0)>C.keep)delete s[k];
 return s[W.key]=s[W.key]||{k:W.key,i:W.i,mx:W.hp,hp:W.hp,t0:t,dead:0,dmg:{},fi:{}}}
function markDirty(){dirty=1}
function flush(t,force){if(!dirty||!(force||t-lastSave>=C.save))return;dirty=0;lastSave=t;try{D.dirty&&D.dirty()}catch(e){}}
/* ───────── ciclo de vida: nace con el calendario, desaparece al terminar la ventana, no renace si ya cayó ───────── */
function spawn(W,t){const r=recMake(W,t);if(!r||r.dead)return null;if(!(r.hp>0))return null;const i=W.i,h=homeOf(i);
 if(D.solid(h[0],h[1])){log('raid: la estatua de '+ZN[i][0]+' está en un sitio sólido: el jefe compartido no nace (el juego usa el modo local)');return null}
 const m=D.add('zz_z'+i,8,h[0],h[1],{k:'raid',hp:W.hp,nm:ZN[i][1],nv:60,rz:0});if(!m)return null;
 m.W=W;m.zi=i;m.zk=ZN[i][2].replace(/[sh]/g,'');m.hx=h[0];m.hy=h[1];m.mx=W.hp;m.hp=Math.min(W.hp,Math.max(1,r.hp));m.rec=r;
 m.sp0=58.05;m.dmm=1;m.spm=1;m.df0=.6;m.df=.6;m.nb=0;m.enr=0;m.mp=MMP;m.exh=0;m.ac=3;m.mt=0;m.inv=0;m.bar=0;m.zc=null;m.flee=null;m.ret=0;m.chg=null;m.zpe=14;m.q=[];m.pools=[];m.thr={};m.rb={};m.tgt=null;m.tgT=0;m.idle=0;m.fl=0;m.dfi=60;m.dead=0;m.mj=0;
 m.zph=0;{const f=m.hp/m.mx;while(m.zph<5&&f<=ZPH[m.zph]){m.zph++;buff(m)}}   /* quien llega tarde (o tras un reinicio) encuentra al jefe con la fuerza de las fases ya superadas */
 if(m.hp<m.mx*.35&&!m.enr)enrage(m,true);
 for(const u in r.dmg)m.thr[u]=0;
 B.set(W.key,m);flags(m);
 log('raid: '+ZN[i][1]+' despertó ('+W.key+') · vida '+Math.round(m.hp)+'/'+m.mx+' · '+Object.keys(r.dmg).length+' jugadores con daño guardado');
 if(!r.ann){r.ann=1;dirty=1;try{D.announce&&D.announce('🌋 ¡RÉPLICA DEL GRAN TEMBLOR! 🌟 ¡EL ZODÍACO DESPIERTA! '+ZN[i][1]+' se alza en el Círculo Zodiacal. Dura 4 horas: ¡todos contra el MISMO centinela!')}catch(e){}}
 return m}
function despawn(m,why){B.delete(m.W.key);try{D.del(m)}catch(e){}if(why)log('raid: '+ZN[m.zi][1]+' se retira ('+why+')')}
function sync(t){if(t-lastSync<1500)return;lastSync=t;let act=[];try{act=D.active(t)||[]}catch(e){act=[]}
 const keys=new Set(act.map(w=>w.key));
 for(const [k,m] of [...B]){if(m.dead){if(t-m.deadAt>C.hold)despawn(m);continue}if(!keys.has(k)){despawn(m,'terminó la ventana del evento');try{say(m,'🗿 El centinela del Zodíaco volvió a la piedra…',6000)}catch(e){}}}
 for(const W of act){if(B.has(W.key))continue;spawn(W,t)}}
/* ───────── fuerza del jefe ───────── */
function buff(m){m.dmm*=1.18;m.spm*=1.06;m.df0=Math.min(.8,m.df0+.04);m.nb++;if(!(m.exh>0)&&!m.bar)m.df=m.df0}
function enrage(m,silent){m.enr=1;m.dmm*=1.35;m.spm*=1.25;m.mp=MMP;m.exh=0;m.df=m.df0;if(!silent)fx(m,m.x,m.y,70,'255,60,40')}
const sp=m=>m.sp0*m.spm;
/* ───────── daño del jefe a un jugador ───────── */
function hurt(m,p,pct,t,opt){opt=opt||{};if(!atk(p))return 0;
 let f=pct*C.dm*m.dmm*(1+.05*m.zi),mh=Math.max(60,+p.mhp||0);f=Math.min(f,opt.big?.9:.5);
 /* nadie muere de un golpe corriente: tope por segundo según su vida máxima (las explosiones con aviso se salen de esta regla porque se ven venir) */
 let d=f*mh;if(!opt.big){const w=p.rdw||(p.rdw=[]);while(w.length&&t-w[0][0]>1050)w.shift();let s=0;for(const a of w)s+=a[1];d=Math.min(d,Math.max(0,mh*.45-s));if(d>=.1)w.push([t,d])}
 if(d<.1)return 0;d=Math.round(d*10)/10;send(p.ws,{t:'wd',d,mid:m.id});if(p.ct)p.ct.tk+=d;return d}
function blast(m,x,y,r,pct,t,opt){let n=0;for(const p of PL.values()){if(Math.hypot(p.x-x,p.y-y)<r&&hurt(m,p,pct,t,opt))n++}return n}
/* ───────── aviso de explosión: círculo rojo en el suelo y daño al terminar ───────── */
function boom(m,r,pct,sec,msg,t){const bx=m.x,by=m.y;bc(m,{t:'wz',k:'boom',x:Math.round(bx),y:Math.round(by),r,ms:Math.round(sec*1000),m:msg||''},C.view);
 m.q.push({t:sec+.15,f:(tt)=>{fx(m,bx,by,r,'255,110,40');blast(m,bx,by,r,pct,tt,{big:1})}})}
/* ───────── objetivo: el que más daño hizo hace poco (con un poco de inercia) o, si nadie le ha pegado, el más cercano ───────── */
function target(m,t){let cur=m.tgt&&PL.get(m.tgt);if(cur&&(!atk(cur)||Math.hypot(cur.x-m.x,cur.y-m.y)>C.aggro+260||Math.hypot(cur.x-m.hx,cur.y-m.hy)>C.leash))cur=null;
 if(cur&&t-m.tgT<1500)return cur;
 let b=null,bs=-1,bd=1e9;for(const p of PL.values()){if(!atk(p))continue;const d=Math.hypot(p.x-m.x,p.y-m.y);if(d>C.aggro||Math.hypot(p.x-m.hx,p.y-m.hy)>C.leash)continue;const th=m.thr[p.uid]||0;if(th>bs+1e-9||(Math.abs(th-bs)<1e-9&&d<bd)){b=p;bs=th;bd=d}}
 if(cur&&b&&b!==cur&&(m.thr[cur.uid]||0)*1.25>=bs)b=cur;
 m.tgt=b?b.uid:null;m.tgT=t;return b}
function decay(m,dt){const k=Math.pow(.5,dt/6);for(const u in m.thr){m.thr[u]*=k;if(m.thr[u]<1)m.thr[u]=0}}
/* ───────── fases (como el centinela de la v618: explosión con aviso → huye inmune → regresa más fuerte; a 10% entra en furia) ───────── */
function phases(m,dt,t,tg){const f=m.hp/m.mx;
 if(m.flee){const q=m.flee;q.t-=dt;m.inv=1;const d=Math.hypot(q.tx-m.x,q.ty-m.y);if(d>30&&q.t>0)mvTo(m,q.tx,q.ty,sp(m)*2.4,dt);
  if(q.t<=0){m.flee=null;m.inv=0;buff(m);m.mp=MMP;m.exh=0;m.ac=1.2;m.ret=24;fx(m,m.x,m.y,130,'255,60,40');say(m,'💢 ¡'+ZN[m.zi][1]+' regresa con más fuerza!',4500)}
  return 1}
 if(m.zc){const c=m.zc;c.t-=dt;if(c.t>0)return 1;m.zc=null;
  if(c.k<5){const o=tg||nearest(m,1e9),a0=o?Math.atan2(m.y-o.y,m.x-o.x):Math.random()*6.283;let tx=m.x,ty=m.y;for(let i=0;i<9;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*.45,nx=m.x+Math.cos(a)*900,ny=m.y+Math.sin(a)*900;if(!D.solid(nx,ny)&&!D.inCity(nx,ny)){tx=nx;ty=ny;break}}
   m.flee={t:40,tx,ty};m.inv=1;say(m,'🏃 ¡'+ZN[m.zi][1]+' huye herido! Es inmune… pero volverá más fuerte.',5000)}
  else{buff(m);m.enr=1;m.zpe=12;say(m,'🔥 ¡'+ZN[m.zi][1]+' entra en FURIA! Ya no huirá.',4500)}
  return 1}
 if(m.ret>0){m.ret-=dt;const o=nearest(m,1400),tx=o?o.x:m.hx,ty=o?o.y:m.hy,d=Math.hypot(tx-m.x,ty-m.y);if(d>240){mvTo(m,tx,ty,sp(m)*1.9,dt);return 1}m.ret=0}
 if(m.zph<5&&f<=ZPH[m.zph]){while(m.zph+1<5&&f<=ZPH[m.zph+1]){m.zph++;buff(m)}m.zph++;const k=m.zph;
  boom(m,k<5?270:340,k<5?PCT.x1:PCT.x2,k<5?4:4.6,'⚠️ ¡'+ZN[m.zi][1]+' reúne su poder para una EXPLOSIÓN! ¡Aléjate del círculo!',t);m.zc={t:(k<5?4:4.6)+.1,k};dirty=1;return 1}
 if(m.zph>=5){m.zpe-=dt;if(m.zpe<=0&&near(m.x,m.y,480).some(atk)){m.zpe=16;boom(m,230,PCT.x3,3.4,'',t)}}
 return 0}
const nearest=(m,r)=>{let b=null,bd=r;for(const p of PL.values()){if(!atk(p))continue;const d=Math.hypot(p.x-m.x,p.y-m.y);if(d<bd){bd=d;b=p}}return b};
/* ───────── habilidades: c embestida · l tajo · n nova · b salto · a barrera · p charcos de veneno · d drenaje ───────── */
function mana(m,dt){if(m.exh>0){m.exh-=dt;m.df=-.4;if(m.exh<=0){m.df=m.df0;m.mp=MMP*.4}}else m.mp=Math.min(MMP,m.mp+7*dt)}
function abil(m,dt,t,tg){
 if(m.chg){const c=m.chg;c.t-=dt;mv(m,c.vx*dt,c.vy*dt);for(const p of PL.values())if(!c.h.has(p.uid)&&Math.hypot(p.x-m.x,p.y-m.y)<42){c.h.add(p.uid);hurt(m,p,PCT.c,t)}if(c.t<=0)m.chg=null;return 1}
 if(!m.enr&&m.hp<m.mx*.35)enrage(m);
 m.ac-=dt;if(!tg||m.exh>0||m.ac>0)return 0;
 const d=Math.hypot(tg.x-m.x,tg.y-m.y);if(d>520)return 0;
 if(m.mp<10){m.exh=5.5;m.df=-.4;m.ac=1;say(m,'💨 '+ZN[m.zi][1]+' está agotado: ¡ahora es vulnerable!',2500);return 0}
 const opts=[...m.zk].filter(k=>{if(TWCO[k]>m.mp)return 0;if(k=='c')return d>110&&d<420;if(k=='b')return d>150;if(k=='l'||k=='d')return d<150;if(k=='a')return m.df<=m.df0+.01&&!m.bar;return 1});
 if(!opts.length){m.ac=.6;return 0}
 const k=opts[Math.floor(rnd()*opts.length)];m.mp-=TWCO[k];m.ac=Math.max(1.1,2.4-.2*5)*(m.enr?.7:1);
 const bx=m.x,by=m.y;
 if(k=='c'){const a=Math.atan2(tg.y-m.y,tg.x-m.x);m.chg={t:.5,vx:Math.cos(a)*460,vy:Math.sin(a)*460,h:new Set()};bc(m,{t:'wz',k:'fx',x:Math.round(bx),y:Math.round(by),r:60,c:'255,200,80'},C.view);return 1}
 if(k=='l'){bc(m,{t:'wz',k:'boom',x:Math.round(bx),y:Math.round(by),r:95,ms:800,m:''},C.view);m.q.push({t:.85,f:(tt)=>{fx(m,bx,by,95,'255,170,60');blast(m,bx,by,95,PCT.l,tt)}})}
 else if(k=='n'){bc(m,{t:'wz',k:'boom',x:Math.round(bx),y:Math.round(by),r:170,ms:600,m:''},C.view);m.q.push({t:.65,f:(tt)=>{fx(m,bx,by,170,'90,170,255');blast(m,bx,by,170,PCT.n,tt)}})}
 else if(k=='b'){const a=rnd()*6.283,nx=tg.x+Math.cos(a)*48,ny=tg.y+Math.sin(a)*48;if(!D.solid(nx,ny)&&!D.inCity(nx,ny)){m.x=nx;m.y=ny}fx(m,m.x,m.y,40,'200,120,255')}
 else if(k=='a'){m.bar=4;m.df=.75;m.q.push({t:4,f:()=>{if(m.exh<=0)m.df=m.df0;m.bar=0}});fx(m,m.x,m.y,50,'180,220,255')}
 else if(k=='p'){for(let i=0;i<3;i++){const a=rnd()*6.28,r=i?50+rnd()*60:0,x=tg.x+Math.cos(a)*r,y=tg.y+Math.sin(a)*r;if(D.solid(x,y)||D.inCity(x,y))continue;m.pools.push({x,y,r:44,t:7,tk:0});bc(m,{t:'wz',k:'pool',x:Math.round(x),y:Math.round(y),r:44,ms:7000},C.view)}}
 else if(k=='d'){hurt(m,tg,PCT.d,t);fx(m,m.x,m.y,60,'200,40,80')}
 return 0}
function pools(m,dt,t){for(let i=m.pools.length-1;i>=0;i--){const h=m.pools[i];h.t-=dt;h.tk-=dt;if(h.t<=0){m.pools.splice(i,1);continue}
  if(h.tk<=0){h.tk=.5;for(const p of PL.values())if(Math.hypot(p.x-h.x,p.y-h.y)<h.r)hurt(m,p,PCT.p,t)}}}
function queue(m,dt,t){for(let i=m.q.length-1;i>=0;i--){const q=m.q[i];q.t-=dt;if(q.t<=0){m.q.splice(i,1);try{q.f(t)}catch(e){log('raid: '+e.message)}}}}
/* ───────── marcas para el cliente: se envían junto a la posición en cada foto del mundo ───────── */
function flags(m){m.fl=(m.inv?1:0)|(m.zc?2:0)|(m.enr?4:0)|(m.exh>0?8:0)|(m.bar>0?16:0)|(m.zph<<5);m.dfi=Math.round(m.df*100)}
/* ───────── un paso del jefe (cada 100 ms) ───────── */
function step(m,t,dt){
 if(m.dead)return;
 decay(m,dt);queue(m,dt,t);pools(m,dt,t);mana(m,dt);
 const tg=target(m,t);
 const ph=phases(m,dt,t,tg);
 if(!ph){const ab=abil(m,dt,t,tg);
  if(!ab){
   if(tg){m.idle=0;const d=Math.hypot(tg.x-m.x,tg.y-m.y);
    if(d>C.melee*.8)mvTo(m,tg.x,tg.y,sp(m),dt);else m.dir=Math.abs(tg.x-m.x)>Math.abs(tg.y-m.y)?(tg.x>m.x?'right':'left'):(tg.y>m.y?'down':'up');
    m.mt-=dt;if(d<=C.melee&&m.mt<=0&&!m.zc){m.mt=.8;hurt(m,tg,PCT.mel,t)}}
   else{m.idle+=dt;const d=Math.hypot(m.hx-m.x,m.hy-m.y);if(d>30)mvTo(m,m.hx,m.hy,sp(m),dt)}}}
 flags(m)}
/* ───────── el jefe cae ───────── */
function die(m,t){if(m.dead)return;m.dead=1;m.deadAt=t;m.hp=0;m.inv=0;m.q=[];m.pools=[];m.chg=null;m.zc=null;m.flee=null;const r=m.rec;r.dead=t;r.hp=0;dirty=1;flush(t,true);
 let n=0;for(const u in r.dmg)n++;
 bc(m,{t:'wz',k:'dead',key:m.W.key,i:m.zi,nm:ZN[m.zi][1],n},1e9);
 log('raid: '+ZN[m.zi][1]+' cayó ('+m.W.key+') · '+n+' jugadores con daño');
 try{D.announce&&D.announce('🌟 ¡'+ZN[m.zi][1]+' ha caído! Todos los que pelearon entran al sorteo del botín grande.')}catch(e){}}
/* ───────── daño de un jugador al jefe: tope por segundo (como la v618) y todo se anota por jugador ───────── */
function hit(p,m,dm,t){if(!m||m.k!=='raid'||m.dead||m.inv||!m.rec)return 0;dm=+dm;if(!(dm>0)||!isFinite(dm))return 0;
 if(p.dg||p.city||p.hp<=0||p.ar)return 0;if(Math.hypot(p.x-m.x,p.y-m.y)>C.reach)return 0;
 let b=m.rb[p.uid];if(!b)b=m.rb[p.uid]={t,v:C.burst};b.v=Math.min(C.burst,b.v+Math.max(0,t-b.t)/1000*C.dps);b.t=t;
 let take=Math.floor(Math.min(dm,b.v,m.hp));if(!(take>0))return 0;b.v-=take;
 m.hp-=take;const r=m.rec;r.dmg[p.uid]=(r.dmg[p.uid]||0)+take;if(!r.fi[p.uid])r.fi[p.uid]=t;r.hp=m.hp;m.thr[p.uid]=(m.thr[p.uid]||0)+take;dirty=1;
 if(p.ct)p.ct.dm+=take;
 if(D.ev)try{D.ev([m.id,take,p.uid,Math.round(m.x),Math.round(m.y)])}catch(e){}
 if(m.hp<=0)die(m,t);return take}
/* ───────── reloj del módulo ───────── */
function tick(t,dt){try{sync(t)}catch(e){log('raid sync: '+e.message)}
 for(const m of B.values()){try{step(m,t,dt||C.tick);if(!m.dead)m.rec.hp=m.hp}catch(e){log('raid paso: '+(e&&e.stack||e))}}
 try{flush(t)}catch(e){}}
/* estado para TODOS los jugadores (aunque estén lejos): [clave, signo, vida, vida máxima, marcas, ¿cayó?]. Se mantiene hasta que termina la ventana, así quien entra tarde sabe que ya cayó. */
let stT=-1e9,stV=[];
function status(t){if(t-stT<900)return stV;stT=t;const out=[];let act=[];try{act=D.active(t)||[]}catch(e){act=[]}
 for(const W of act){const m=B.get(W.key);if(m){out.push([W.key,m.zi,Math.round(m.hp),m.mx,m.fl|0,m.dead?1:0]);continue}const r=rec(W.key);if(r&&r.dead)out.push([W.key,W.i,0,W.hp,0,1])}
 return stV=out}
/* filas para el sorteo de market.js (evRows): [personaje, daño, hora del primer golpe] */
function docs(key){const r=rec(key),o={};if(!r)return o;for(const u in r.dmg){const d=+r.dmg[u];if(d>0)o[key+'_'+u]={ev:key,u,d,f:+r.fi[u]||0}}return o}
return{tick,hit,docs,has:k=>!!rec(k),status,step,sync,spawn,die,homeOf,live:()=>[...B.values()],get:k=>B.get(k),rec,C,ZN,ZPH,PCT,flags,atk,flush:()=>flush(Date.now(),true)}};
