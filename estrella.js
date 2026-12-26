'use strict';
/* v605 · LA ESTRELLA DE LAS OCHO SENDAS
   Ataque cooperativo de party. Todo lo decide el servidor:
   · Cualquier miembro de una party con otro miembro cerca (≤ 650 px) puede invocarla (mundo abierto, no ciudades/mazmorras/arena).
   · Cada héroe que canaliza manda un latido por segundo (el cliente solo lo manda si le queda MP) y aporta energía según su nivel.
   · VARIEDAD: el primer héroe de cada clase aporta 100 %; cada repetición de una clase, ~8 % («casi nulo»). 8 clases distintas = máximo poder (x1,6).
   · Carga máxima 5 min (+60 s de espera y se lanza sola). El invocador la lanza cuando quiere. Si un héroe muere / se queda sin MP / se aleja,
     pierde su aporte pero la esfera conserva lo acumulado. Si el invocador muere, pasa al héroe activo con más aporte.
   · Daño = % de la vida máxima de cada monstruo (normales hasta 100 %, jefes hasta 25 %), más una zona de devastación que sigue quemando.
   · El crédito de muerte se reparte entre quienes aportaron (m.dmg[uid]). Enfriamiento 30 min por party y por invocador.
   Mensajes: cliente→servidor 'wes' {a:'go'|'join'|'hb'|'fire'|'q'}; servidor→cliente 'wes' {a:'s'|'f'|'h'|'z'|'e'|'ok'|'no'|'c'}. */
module.exports=function(C){
 const PL=C.PL,BY=C.BY,send=C.send,pid=C.pid,inCity=C.inCity,log=C.log||(()=>{});
 const ES={k:Math.max(1,Math.min(200,+process.env.ES_TSCALE||1)),maxT:300000,hold:60000,range:650,hbTtl:2500,rep:.08,vmax:1.6,fall:3800,flight:1600,cd:30*60000,cdFail:3*60000,
  full:3840,pcap:1.5,viewR:2400,zoneMax:6,bossCap:.25,minP:.01,tick:250};
 const CLS_NAME=['Mercader','Caballero','Mago','Arquero','Sanador','Monje','Druida','Guerrera'];
 const SS=new Map(),ZS=[],CDP=new Map(),CDU=new Map();let seq=1;
 const lvF=lv=>Math.min(1.5,.3+(lv|0)/150);
 const mcOf=lv=>Math.min(.02,.010+(lv|0)*.00004);   /* fracción de MP por segundo */
 const hpOk=p=>p&&p.ws&&p.ws.readyState===1&&!(p.hp<=0)&&!p.city&&!p.dg&&!p.ar&&!p.asp;
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const mine=u=>{for(const s of SS.values())if(s.c.has(u))return s;return null};
 function sendNear(x,y,m,only){for(const q of PL.values()){if(!q.ws||q.dg)continue;if(only&&!only(q))continue;if(Math.hypot(q.x-x,q.y-y)<=ES.viewR)send(q.ws,m)}}
 /* ranking de variedad: devuelve [{uid,w}] de los aportantes ACTIVOS; el de más nivel de cada clase vale 1, las repeticiones ES.rep */
 function weights(list){const by=new Map();for(const q of list){if(!by.has(q.c))by.set(q.c,[]);by.get(q.c).push(q)}
  const out=new Map();let d=0;for(const [c,a] of by){d++;a.sort((x,y)=>(y.lv|0)-(x.lv|0)||String(x.uid).localeCompare(String(y.uid)));a.forEach((q,i)=>out.set(q.uid,i===0?1:ES.rep))}
  return{w:out,d,mult:1+(ES.vmax-1)*(d-1)/7}}
 function active(s,now){const a=[];for(const [u,c] of s.c){const q=PL.get(u);if(!q||!hpOk(q))continue;if(now-c.hb>ES.hbTtl)continue;if(Math.hypot(q.x-s.x,q.y-s.y)>ES.range+60)continue;a.push(q)}return a}
 function snap(s,now){const act=active(s,now),W=weights(act);
  return{t:'wes',a:'s',id:s.id,x:Math.round(s.x),y:Math.round(s.y),P:+s.P.toFixed(4),el:Math.round((now-s.t0)/1000),inv:s.inv,nm:(PL.get(s.inv)||{}).nm||'',
   n:act.length,d:W.d,cl:act.map(q=>[q.uid,q.c,+(W.w.get(q.uid)||0).toFixed(2)]),mt:ES.maxT/1000,pt:s.pt}}
 function start(p,now,why){
  if(!hpOk(p))return 'No puedes invocarla aquí (ciudades, mazmorras y arena están vedadas)';
  const pd=pid(p.uid);if(!pd)return 'Necesitas una party para invocar la Estrella';
  if(mine(p.uid))return 'Ya participas en una Estrella';
  for(const s of SS.values())if(s.pd===pd)return 'Tu party ya tiene una Estrella en marcha';
  const cd=Math.max((CDP.get(pd)||0)-now,(CDU.get(p.uid)||0)-now);if(cd>0)return 'La Estrella necesita '+Math.ceil(cd/60000)+' min para volver a despertar';
  let near=0;for(const q of PL.values()){if(q===p||pid(q.uid)!==pd||!hpOk(q))continue;if(dist(p,q)<=ES.range)near++}
  if(!near)return 'Necesitas al menos otro miembro de tu party cerca';
  const s={id:seq++,pd,inv:p.uid,x:p.x,y:p.y,t0:now,P:0,st:'charge',c:new Map(),last:now,pt:0,sT:0,share:new Map()};
  s.c.set(p.uid,{hb:now,e:0,cls:p.c,lv:p.lv});SS.set(s.id,s);
  for(const q of PL.values())if(q!==p&&pid(q.uid)===pd&&q.ws&&Math.hypot(q.x-s.x,q.y-s.y)<=ES.viewR)send(q.ws,{t:'wes',a:'i',id:s.id,inv:p.uid,nm:p.nm,x:Math.round(s.x),y:Math.round(s.y)});
  send(p.ws,{t:'wes',a:'ok',w:'go',id:s.id,mc:mcOf(p.lv),mt:ES.maxT/1000});
  return '';}
 function join(p,now){const pd=pid(p.uid);if(!pd)return 'Sin party';if(!hpOk(p))return 'No puedes unirte aquí';
  let s=null;for(const x of SS.values())if(x.pd===pd&&x.st==='charge'){s=x;break}if(!s)return 'Tu party no tiene Estrella en carga';
  if(dist(p,s)>ES.range+60)return 'Estás demasiado lejos de la esfera';
  if(!s.c.has(p.uid))s.c.set(p.uid,{hb:now,e:0,cls:p.c,lv:p.lv});else s.c.get(p.uid).hb=now;
  send(p.ws,{t:'wes',a:'ok',w:'join',id:s.id,mc:mcOf(p.lv),mt:ES.maxT/1000});return '';}
 function fire(p,m,now){const s=mine(p.uid);if(!s||s.inv!==p.uid||s.st!=='charge')return 'No eres el invocador';
  if(s.P<ES.minP)return 'La esfera aún está demasiado débil';
  let tx=+m.x,ty=+m.y;if(!(Number.isFinite(tx)&&Number.isFinite(ty))){tx=p.x;ty=p.y}
  const d=Math.hypot(tx-p.x,ty-p.y),mx=ES.fall;if(d>mx){tx=p.x+(tx-p.x)*mx/d;ty=p.y+(ty-p.y)*mx/d}
  if(inCity(tx,ty)){const dd=Math.hypot(tx-p.x,ty-p.y)||1;tx=p.x+(tx-p.x)*(dd>400?(dd-300)/dd:0);ty=p.y+(ty-p.y)*(dd>400?(dd-300)/dd:0);if(inCity(tx,ty))return 'No puedes lanzarla contra una ciudad'}
  release(s,now,tx,ty);return '';}
 function release(s,now,tx,ty){
  const act=active(s,now),W=weights(act),P=Math.min(ES.pcap,s.P);
  const R=Math.round(140+380*P),dur=Math.round(20000+100000*P);
  const sh=[...s.share.entries()].filter(a=>a[1]>0);let tot=0;for(const a of sh)tot+=a[1];
  s.st='fly';s.tx=tx;s.ty=ty;s.R=R;s.dur=dur;s.Pf=P;s.hitAt=now+ES.flight;s.sh=tot>0?sh.map(a=>[a[0],a[1]/tot]):[...s.c.keys()].map(u=>[u,1/s.c.size]);
  const pd=s.pd;CDP.set(pd,now+ES.cd);CDU.set(s.inv,now+ES.cd);
  const cl=[...new Set([...s.c.values()].map(c=>c.cls))];
  sendNear(s.x,s.y,{t:'wes',a:'f',id:s.id,x0:Math.round(s.x),y0:Math.round(s.y),x1:Math.round(tx),y1:Math.round(ty),P:+P.toFixed(3),R,dur,cl,ft:ES.flight,d:W.d});
  if(Math.hypot(tx-s.x,ty-s.y)>ES.viewR)sendNear(tx,ty,{t:'wes',a:'f',id:s.id,x0:Math.round(s.x),y0:Math.round(s.y),x1:Math.round(tx),y1:Math.round(ty),P:+P.toFixed(3),R,dur,cl,ft:ES.flight,d:W.d});}
 /* daño: fracción de la vida máxima del monstruo; falloff 100 % hasta el 60 % del radio, 50 % en el borde */
 const isBoss=m=>m.k==='mj'||m.mx>=20000;
 function mobsIn(x,y,r){const out=[],seen=new Set();for(const m of C.near(x,y,r+80)){if(!seen.has(m.id)){seen.add(m.id);out.push(m)}}if(C.dyn)for(const m of C.dyn())if(!seen.has(m.id)){seen.add(m.id);out.push(m)}
  return out.filter(m=>!m.dead&&Math.hypot(m.x-x,m.y-y)<=r&&!inCity(m.x,m.y))}
 function hurt(s,m,frac,x,y,R,now){
  const dd=Math.hypot(m.x-x,m.y-y)/R,fo=dd<=.6?1:1-.5*(dd-.6)/.4,boss=isBoss(m);
  const f=Math.min(boss?ES.bossCap:1,frac)*fo,dm=Math.max(1,Math.round(m.mx*f));
  m.hp-=dm;if(C.ev)C.ev([m.id,dm,s.inv,Math.round(m.x),Math.round(m.y)]);
  for(const [u,w] of s.sh){const v=dm*w;m.dmg[u]=(m.dmg[u]||0)+v;const q=PL.get(u);if(q&&q.ct)q.ct.dm+=v}
  if(!m.tg){const q=PL.get(s.inv);if(q)m.tg=q.uid}
  if(m.hp<=0){C.kill(m);return 1}return 0}
 function impact(s,now){
  const P=s.Pf,f=Math.min(1,.04+.96*Math.min(1,P)),mobs=mobsIn(s.tx,s.ty,s.R);let k=0;
  for(const m of mobs){const boss=isBoss(m);const fr=boss?Math.min(ES.bossCap,.01+.24*Math.min(1,P)):f;k+=hurt(s,m,fr,s.tx,s.ty,s.R,now)}
  sendNear(s.tx,s.ty,{t:'wes',a:'h',id:s.id,x:Math.round(s.tx),y:Math.round(s.ty),R:s.R,P:+P.toFixed(3),k,n:mobs.length,dur:s.dur});
  if(ZS.length<ES.zoneMax)ZS.push({id:s.id,x:s.tx,y:s.ty,R:s.R,P,end:now+s.dur,nx:now+1000,sh:s.sh,inv:s.inv,pd:s.pd,sz:0});
  s.st='done';SS.delete(s.id);}
 function zoneTick(z,now){
  const s={inv:z.inv,sh:z.sh},d=.004+.012*Math.min(1.5,z.P),Rd=z.R*.85;
  for(const m of mobsIn(z.x,z.y,Rd)){const boss=isBoss(m);hurt(s,m,boss?.0015+.003*Math.min(1,z.P):d,z.x,z.y,Rd,now)}}
 function end(s,why,now){sendNear(s.x,s.y,{t:'wes',a:'e',id:s.id,why},()=>true);for(const u of s.c.keys()){const q=PL.get(u);if(q&&q.ws&&Math.hypot(q.x-s.x,q.y-s.y)>ES.viewR)send(q.ws,{t:'wes',a:'e',id:s.id,why})}
  if(s.st==='charge'){const a=now+ES.cdFail;if((CDP.get(s.pd)||0)<a&&!(CDP.get(s.pd)>now))CDP.set(s.pd,a);if((CDU.get(s.inv)||0)<a&&!(CDU.get(s.inv)>now))CDU.set(s.inv,a)}
  SS.delete(s.id);}
 function tick(now){now=now||Date.now();
  for(const s of [...SS.values()]){
   if(s.st==='fly'){if(now>=s.hitAt)impact(s,now);continue}
   const inv=PL.get(s.inv);
   /* el invocador murió / se fue: pasa al activo con más aporte */
   if(!inv||!hpOk(inv)||now-(s.c.get(s.inv)||{hb:0}).hb>8000){let best=null,b=-1;for(const q of active(s,now)){const e=s.share.get(q.uid)||0;if(q.uid!==s.inv&&e>=b){b=e;best=q}}
    if(best){s.inv=best.uid;send(best.ws,{t:'wes',a:'inv',id:s.id});sendNear(s.x,s.y,{t:'wes',a:'iv',id:s.id,inv:best.uid,nm:best.nm},()=>true)}else{if(!s.deadT)s.deadT=now;if(now-s.deadT>20000)end(s,'sin invocador',now);continue}}
   else{s.deadT=0;s.x=inv.x;s.y=inv.y}
   const dt=Math.min(.6,(now-s.last)/1000);s.last=now;
   const el=now-s.t0;
   if(el>ES.maxT+ES.hold){const q=PL.get(s.inv);if(q&&s.P>=ES.minP){release(s,now,q.x+80,q.y);continue}else{end(s,'agotada',now);continue}}
   const act=active(s,now);
   if(act.length>=2&&el<=ES.maxT){const W=weights(act);let sum=0;for(const q of act){const w=(W.w.get(q.uid)||0)*lvF(q.lv);sum+=w;s.share.set(q.uid,(s.share.get(q.uid)||0)+w*dt)}
    s.P=Math.min(ES.pcap,s.P+sum*W.mult*dt*ES.k/ES.full)}
   if(!act.length){if(!s.idle)s.idle=now;if(now-s.idle>40000){end(s,'sin aportantes',now);continue}}else s.idle=0;
   if(now-s.sT>=500){s.sT=now;const m=snap(s,now);for(const q of PL.values()){if(!q.ws||q.dg)continue;const pm=pid(q.uid)===s.pd;if(pm||Math.hypot(q.x-s.x,q.y-s.y)<=1800)send(q.ws,pm?Object.assign({pm:1},m):m)}}
  }
  for(let i=ZS.length-1;i>=0;i--){const z=ZS[i];if(now>=z.end){ZS.splice(i,1);continue}if(now>=z.nx){z.nx+=1000;if(z.nx<now)z.nx=now+1000;try{zoneTick(z,now)}catch(e){log('estrella zona '+e.message)}}
   if(now-(z.sz||0)>=2000){z.sz=now;const m={t:'wes',a:'z',z:[[z.id,Math.round(z.x),Math.round(z.y),z.R,z.end-now,+z.P.toFixed(3)]]};sendNear(z.x,z.y,m)}}}
 function msg(p,m,now){now=now||Date.now();let e='';const a=String(m.a||'');
  if(a==='go')e=start(p,now);else if(a==='join')e=join(p,now);
  else if(a==='hb'){const s=mine(p.uid);if(s){const c=s.c.get(p.uid);if(c){c.hb=now;c.cls=p.c;c.lv=p.lv}}return}
  else if(a==='fire')e=fire(p,m,now);
  else if(a==='q'){const pd=pid(p.uid),cd=Math.max(0,Math.max(CDP.get(pd)||0,CDU.get(p.uid)||0)-now);return send(p.ws,{t:'wes',a:'c',cd})}
  else if(a==='leave'){const s=mine(p.uid);if(s&&s.st==='charge'&&s.inv!==p.uid)s.c.delete(p.uid);return}
  else if(a==='cancel'){const s=mine(p.uid);if(s&&s.st==='charge'&&s.inv===p.uid)end(s,'cancelada',now);return}
  if(e)send(p.ws,{t:'wes',a:'no',e});}
 const iv=setInterval(()=>{try{tick(Date.now())}catch(e){log('estrella tick '+e.stack)}},ES.tick);if(iv.unref)iv.unref();
 return{msg,tick,ES,weights,lvF,mcOf,sessions:()=>SS,zones:()=>ZS,cdP:CDP,cdU:CDU,leave:u=>{const s=mine(u);if(s&&s.st==='charge'&&s.inv!==u)s.c.delete(u)},stats:()=>({s:SS.size,z:ZS.length}),reset:()=>{SS.clear();ZS.length=0;CDP.clear();CDU.clear()}};
};
