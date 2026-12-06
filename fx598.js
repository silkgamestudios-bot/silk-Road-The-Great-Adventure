/* fx598.js · v598 · EFECTOS Y MAGIA
   · Bastón flotante de los héroes mágicos (Mago, Sanador, Druida), pintado por código (pixel art, sin imágenes).
   · Elementos (fuego, hielo, rayo, viento, tierra, agua, luz, sombra, naturaleza, veneno, arcano) con su paleta y su arte de suelo.
   · ZONAS PERSISTENTES: lo que lanzas se queda en el piso (arde, congela, electrifica, atrae…) varios segundos y hace daño por pulsos.
   · TORNADO: un embudo que avanza, atrae y daña.
   · MARCAS EN EL PISO: quemaduras, escarcha, grietas… que tardan en desaparecer.
   · Habilidades nuevas (zona) y la API que usa el resto del juego. Los demás jugadores ven tus zonas y tu bastón.
   Todo el juego (g, P, E, hitE, dmg, vf, VP…) se resuelve al llamar: este archivo se carga ANTES del script principal. */
(function(){'use strict';
const TAU=6.283185307179586,PI=Math.PI;
const clk=()=>performance.now()/1000;
const rng=s=>{let a=(s>>>0)||1;return()=>{a=(a*1664525+1013904223)>>>0;return a/4294967296}};
const hsh=s=>{s=String(s);let h=2166136261>>>0;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h>>>0};
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const ANG={right:0,down:PI/2,left:PI,up:-PI/2};
function mkc(w,h){const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);const x=c.getContext('2d');x.imageSmoothingEnabled=false;return[c,x]}

/* ───────── paletas nuevas (las de siempre viven en VP del juego) ───────── */
const PAL={
 wind:['#ffffff','#e8fbff','#a6e3de','#5aaaa6'],
 water:['#ffffff','#c4f1ff','#4db3ff','#1b66cc'],
 shadow:['#f0d2ff','#a560e8','#52208a','#190a2b'],
 poison:['#f4ffb8','#c6f03c','#7ca81e','#4c2a74']
};
/* nombre, icono y color base de cada elemento (para textos y combos futuros) */
const ELM={
 fire:{n:'Fuego',ic:'🔥',c:'#ff8a1e'},ice:{n:'Hielo',ic:'❄️',c:'#6ec6ff'},bolt:{n:'Rayo',ic:'⚡',c:'#7fd6ff'},
 wind:{n:'Viento',ic:'🌪️',c:'#a6e3de'},stone:{n:'Tierra',ic:'🪨',c:'#b39368'},water:{n:'Agua',ic:'💧',c:'#4db3ff'},
 holy:{n:'Luz',ic:'☀️',c:'#ffd23a'},shadow:{n:'Sombra',ic:'🌑',c:'#a560e8'},nat:{n:'Naturaleza',ic:'🌿',c:'#4fd16a'},
 poison:{n:'Veneno',ic:'☠️',c:'#c6f03c'},arc:{n:'Arcano',ic:'🔮',c:'#b46bff'},steel:{n:'Acero',ic:'⚔️',c:'#9fb3c8'},
 chi:{n:'Chi',ic:'🧘',c:'#6fb4ff'},coin:{n:'Oro',ic:'🪙',c:'#ffe14a'}
};
function pal(el){if(PAL[el])return PAL[el];try{return VP[el]||VP.steel}catch(e){return PAL.wind}}
function injectPal(){try{for(const k in PAL)if(!VP[k])VP[k]=PAL[k]}catch(e){}}

/* ───────── utilidades de dibujo ───────── */
const glowC={};
function c0(col){const m=/^#([0-9a-f]{6})$/i.exec(col);if(m){const n=parseInt(m[1],16);return'rgba('+(n>>16)+','+(n>>8&255)+','+(n&255)+',0)'}return String(col).replace(/[\d.]+\)$/,'0)')}
function glowSpr(col){let c=glowC[col];if(c)return c;const[cv,x]=mkc(64,64);const gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,col);gr.addColorStop(.3,col);gr.addColorStop(1,c0(col));x.globalAlpha=1;x.fillStyle=gr;x.fillRect(0,0,64,64);glowC[col]=cv;return cv}
function glow(x,y,r,col,a){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=a;g.drawImage(glowSpr(col),x-r,y-r,r*2,r*2);g.restore()}
function sq(x,y,s,c){g.fillStyle=c;g.fillRect(Math.round(x-s/2),Math.round(y-s/2),s,s)}
function ring(x,y,R,yk,c,n,sz,ph,al){const m=n||Math.max(10,Math.floor(TAU*R/6));g.fillStyle=c;if(al!=null)g.globalAlpha=al;for(let i=0;i<m;i++){const a=i/m*TAU+(ph||0);g.fillRect(Math.round(x+Math.cos(a)*R-(sz||3)/2),Math.round(y+Math.sin(a)*R*yk-(sz||3)/2),sz||3,sz||3)}}
function disc(x,y,R,yk,c,a){g.save();g.globalAlpha=a;g.fillStyle=c;g.beginPath();g.ellipse(x,y,R,R*yk,0,0,TAU);g.fill();g.restore()}

/* ───────── partículas sueltas (en el mundo) ───────── */
const PAR=[];
function spark(x,y,col,n,spd,up,life,sz,gr){for(let i=0;i<n;i++){if(PAR.length>240)PAR.shift();const a=Math.random()*TAU,v=(.4+Math.random()*.9)*(spd||50);PAR.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7-(up||0)*Math.random(),l:(life||.6)*(.6+Math.random()*.7),t:0,c:Array.isArray(col)?col[(Math.random()*col.length)|0]:col,s:(sz||3)*(Math.random()<.35?2:1),gv:gr==null?60:gr})}}
function parTick(dt){for(let i=PAR.length-1;i>=0;i--){const p=PAR[i];p.t+=dt;if(p.t>=p.l){PAR.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.gv*dt;p.vx*=.985}}
function parDraw(cx,cy){if(!PAR.length)return;const ga=g.globalAlpha;for(const p of PAR){const k=1-p.t/p.l,x=p.x-cx,y=p.y-cy;if(x<-40||x>VW+40||y<-40||y>VH+40)continue;g.globalAlpha=Math.min(1,k*1.6);sq(x,y,p.s,p.c)}g.globalAlpha=ga}

/* ───────── un efecto de un solo disparo para el motor vf() del juego (kind 'fxm') ───────── */
function vone(f,p,x,y,cx,cy,r,e,fade){
 const P_=f.pal||pal(f.el||'arc'),el=f.el||'arc',R=f.R||60;
 if(f.t=='rune'){ /* círculo de runas que se abre en el suelo */
  const k=Math.min(1,p*3),yk=.78,rr=R*(.35+.65*(1-Math.pow(1-k,3)));ring(x,y,rr,yk,P_[1],0,3,p*2);ring(x,y,rr*.86,yk,P_[2],0,3,-p*3);
  for(let i=0;i<6;i++){const a=i/6*TAU+p*2.2;sq(x+Math.cos(a)*rr*.93,y+Math.sin(a)*rr*.93*yk,6,P_[0])}
  for(let i=0;i<3;i++){const a=i/3*TAU-p*1.6,b=a+TAU/3*1.0;g.strokeStyle=P_[1];g.lineWidth=2;g.beginPath();g.moveTo(x+Math.cos(a)*rr*.86,y+Math.sin(a)*rr*.86*yk);g.lineTo(x+Math.cos(b)*rr*.86,y+Math.sin(b)*rr*.86*yk);g.stroke()}
 }
 else if(f.t=='burst'){ /* estallido de un elemento: anillo + chispas que suben */
  ring(x,y,R*e,.8,P_[1],0,3,0);ring(x,y,R*e*.7,.8,P_[0],0,3,p*3);
  const rr=rng(f.s);for(let i=0;i<18;i++){const a=rr()*TAU,d=Math.sqrt(rr())*R*e,rise=p*(26+rr()*40);sq(x+Math.cos(a)*d,y+Math.sin(a)*d*.7-rise,rr()<.4?5:3,P_[Math.min(3,Math.floor(rr()*4))])}
 }
}

/* ═════════ BASTÓN FLOTANTE · arte (pixel art por código) ═════════ */
const OUT='#140a06';
function px(x,col,a,b){x.fillStyle=col;x.fillRect(a,b,1,1)}
function spans(x,rows,f){for(const[y,a,b]of rows)for(let i=a;i<=b;i++)px(x,f(i,y),i,y)}
function mirror(list,W){return list.map(([a,b])=>[W-1-a,b])}
/* madera/hueso del cuerpo del bastón: 2 columnas (7 y 8), luz a la izquierda, sombra a la derecha */
function shaft(x,y0,y1,cLight,cDark,bands,twist){for(let y=y0;y<=y1;y++){let o=0;if(twist)o=((Math.floor((y-y0)/4)%2)?1:0);px(x,cLight,7+o,y);px(x,cDark,8+o,y);if(twist&&((y-y0)%4==0)){px(x,cDark,7+o,y)}}
 if(bands)for(const[by,cA,cB]of bands){px(x,cA,6,by);px(x,cA,7,by);px(x,cB,8,by);px(x,cB,9,by);px(x,cB,6,by+1);px(x,cB,7,by+1);px(x,cB,8,by+1);px(x,cB,9,by+1)}}
function outlineOf(src){const w=src.width+2,h=src.height+2;const[c,x]=mkc(w,h),[t,tx]=mkc(src.width,src.height);tx.drawImage(src,0,0);tx.globalCompositeOperation='source-in';tx.fillStyle=OUT;tx.fillRect(0,0,src.width,src.height);
 for(const[dx,dy]of[[0,1],[2,1],[1,0],[1,2],[0,0],[2,0],[0,2],[2,2]])x.drawImage(t,dx,dy);x.drawImage(src,1,1);return c}
/* gema: se pinta con su degradado propio (luz arriba-izquierda) */
function gem(x,rows,x0,y0,cL,cM,cD,hl){const W=rows.reduce((m,r)=>Math.max(m,r[2]),0)-rows.reduce((m,r)=>Math.min(m,r[1]),99)+1,H=rows[rows.length-1][0]-rows[0][0]+1;
 for(const[y,a,b]of rows)for(let i=a;i<=b;i++){const t=((i-x0)/Math.max(1,W-1))*.55+((y-y0)/Math.max(1,H-1))*.75;px(x,t<.28?cL:t<.7?cM:cD,i,y)}
 if(hl)px(x,'#ffffff',hl[0],hl[1])}
function buildMago(){const[c,x]=mkc(16,38);
 /* prisma: las dos garras de oro abrazan la gema */
 const pr=[[4,3],[4,4],[4,5],[4,6],[5,7],[6,8],[7,9]];
 for(const[a,b]of pr){px(x,b<=4?'#fff0a8':'#e2b340',a,b)}
 for(const[a,b]of mirror(pr,16)){px(x,b<=4?'#c99a2a':'#a8761a',a,b)}
 px(x,'#fff0a8',3,2);px(x,'#c99a2a',12,2);
 shaft(x,13,33,'#9a6a3a','#523318',[[16,'#f2cf62','#b98a22'],[26,'#f2cf62','#b98a22']]);
 for(const[yy,a,b,col]of[[9,7,8,'#e2b340'],[10,6,9,'#f2cf62'],[11,6,9,'#b98a22'],[12,7,8,'#e2b340']])for(let i=a;i<=b;i++)px(x,col,i,yy);
 px(x,'#e2b340',7,34);px(x,'#e2b340',8,34);px(x,'#8a5e14',7,35);px(x,'#8a5e14',8,35);px(x,'#e2b340',7,36);
 gem(x,[[1,7,8],[2,6,9],[3,5,10],[4,5,10],[5,5,10],[6,6,9],[7,7,8]],5,1,'#f2e6ff','#b88cff','#6a3fd0',[7,3]);
 return{c:outlineOf(c),ax:9,ay:20,gx:9,gy:5,col:'#b07dff',pal:['#ffffff','#f0d2ff','#b88cff','#6a3fd0']}}
function buildSanador(){const[c,x]=mkc(16,38);
 /* halo dorado con una orbe de luz dentro */
 const ring=[[0,5,10],[1,4,4],[1,11,11],[2,3,3],[2,12,12],[3,3,3],[3,12,12],[4,3,3],[4,12,12],[5,3,3],[5,12,12],[6,3,3],[6,12,12],[7,4,4],[7,11,11],[8,5,10]];
 for(const[y,a,b]of ring)for(let i=a;i<=b;i++)px(x,(y<4||(i<8&&y<6))?'#fff0a8':(i>=8&&y>=5)?'#b98a22':'#e2b340',i,y+1);
 gem(x,[[3,6,9],[4,6,9],[5,6,9],[6,6,9]],6,3,'#ffffff','#fff1b0','#ffd23a',[7,4]);
 for(const[a,b]of[[5,10],[4,11],[10,10],[11,11]])px(x,'#e2b340',a,b);px(x,'#fff0a8',5,10);px(x,'#c99a2a',10,10);
 shaft(x,11,33,'#f7efd8','#bfae84',[[15,'#f2cf62','#b98a22'],[25,'#f2cf62','#b98a22']]);
 px(x,'#e2b340',7,34);px(x,'#e2b340',8,34);px(x,'#8a5e14',7,35);px(x,'#8a5e14',8,35);px(x,'#e2b340',7,36);
 return{c:outlineOf(c),ax:9,ay:20,gx:9,gy:6,col:'#ffe58a',pal:['#ffffff','#fff2a8','#ffd23a','#e8a81a']}}
function buildDruida(){const[c,x]=mkc(16,38);
 /* rama retorcida con una gema verde sujeta por raíces; brotes de hojas */
 const jaula=[[4,4],[4,5],[4,6],[5,7],[6,8],[7,9],[5,3]];
 for(const[a,b]of jaula){px(x,'#8b5e34',a,b)}for(const[a,b]of mirror(jaula,16)){px(x,'#5a3a1e',a,b)}
 gem(x,[[1,7,8],[2,6,9],[3,6,9],[4,6,9],[5,6,9],[6,7,8]],6,1,'#d9ffc8','#5fd24a','#2a8a2e',[7,3]);
 for(const[a,b,col]of[[3,2,'#58b846'],[2,2,'#3f8f33'],[3,1,'#7be06a'],[12,2,'#58b846'],[13,2,'#3f8f33'],[12,1,'#7be06a'],[6,0,'#7be06a'],[9,0,'#58b846'],[10,10,'#58b846'],[5,12,'#3f8f33']])px(x,col,a,b);
 shaft(x,10,33,'#8b5e34','#4b2f18',null,1);
 for(const[a,b]of[[6,15],[9,21],[6,27],[9,31]])px(x,'#4f8f3a',a,b);
 px(x,'#4b2f18',7,34);px(x,'#4b2f18',8,34);px(x,'#2d1b0e',8,35);
 return{c:outlineOf(c),ax:9,ay:20,gx:9,gy:5,col:'#7fe06a',pal:['#f4ffd9','#9ae35a','#4aa83a','#276b2a']}}
const STD={2:{b:buildMago,rise:1},4:{b:buildSanador,rise:0},6:{b:buildDruida,rise:0}};
const SPRC={};
function staffSpr(cls){return SPRC[cls]||(SPRC[cls]=STD[cls].b())}

/* ═════════ BASTÓN FLOTANTE · comportamiento ═════════ */
const SS=new Map();                       /* estado por héroe ('me' o uid) */
const mageCls=c=>c===2||c===4||c===6;
function mark(id,ang,ev){let st=SS.get(id);if(!st){st={ox:0,oy:0,t:clk(),wx:null,wy:null,cast:-9,ca:0,ph:hsh(id)%628/100,vx:0,vy:0,seen:clk()};SS.set(id,st)}st.cast=clk();st.ca=ang;st.ev=ev|0}
function hero(x,y,cls,dir,now,id,sc,wx,wy){
 if(!mageCls(cls))return;
 sc=sc||1;const d=STD[cls],spr=staffSpr(cls),T0=clk();id=id==null?'me':id;
 let st=SS.get(id);if(!st){st={ox:0,oy:0,t:T0,wx:wx,wy:wy,cast:-9,ca:0,ph:hsh(id)%628/100,vx:0,vy:0,seen:T0};SS.set(id,st)}
 const dt=cl(T0-st.t,0,.1);st.t=T0;st.seen=T0;
 if(wx!=null&&st.wx!=null&&dt>0){st.vx=lerp(st.vx,cl((wx-st.wx)/dt,-240,240),.25);st.vy=lerp(st.vy,cl((wy-st.wy)/dt,-240,240),.25)}
 if(wx!=null){st.wx=wx;st.wy=wy}
 const side=dir=='right'||dir=='up'?-1:1,tx=side*21*sc-st.vx*.06*sc,ty=-4*sc-st.vy*.045*sc,kk=cl(dt*9,0,1);
 if(!st.init){st.ox=tx;st.oy=ty;st.init=1}
 st.ox+=(tx-st.ox)*kk;st.oy+=(ty-st.oy)*kk;
 const age=T0-st.cast,w=age<0||age>.55?0:(age<.16?age/.16:1-(age-.16)/.39),ew=w*w*(3-2*w);
 const by=Math.sin(T0*2.5+st.ph)*2.4*sc,bx=Math.sin(T0*1.3+st.ph*1.7)*1.4*sc;
 let th=side*.13+cl(st.vx*.0016,-.35,.35)+Math.sin(T0*1.9+st.ph)*.05;
 if(ew>0){let aim=st.ca+PI/2;while(aim>PI)aim-=TAU;while(aim<-PI)aim+=TAU;aim=cl(aim,-2.1,2.1);th=lerp(th,aim,ew*.9)}
 const fx=x+st.ox+bx+(ew>0?Math.cos(st.ca)*7*ew*sc:0),fy=y+st.oy+by+(ew>0?Math.sin(st.ca)*5*ew*sc:0);
 /* sombrita en el suelo: da la sensación de que flota */
 g.save();g.globalAlpha=.2;g.fillStyle='#000';g.beginPath();g.ellipse(x+st.ox,y+17*sc,5*sc,1.8*sc,0,0,TAU);g.fill();g.restore();
 const cos=Math.cos(th),sin=Math.sin(th),gxr=(spr.gx-spr.ax)*sc,gyr=(spr.gy-spr.ay)*sc,gx=fx+cos*gxr-sin*gyr,gy=fy+sin*gxr+cos*gyr;
 /* brillo de la gema (en el local, baja con el MP) */
 let gl=1;if(id==='me'){try{gl=.4+.6*cl(P.mp/Math.max(1,P.mmp)*2.2,0,1)}catch(e){}}
 const pul=.5+.5*Math.sin(T0*3.2+st.ph);
 glow(gx,gy,(15+4*pul+13*ew)*sc,spr.col,(.32+.2*pul+.45*ew)*gl);
 g.save();g.translate(fx,fy);g.rotate(th);g.scale(sc,sc);g.imageSmoothingEnabled=false;g.drawImage(spr.c,-spr.ax,-spr.ay);
 if(gl>.05){g.globalCompositeOperation='lighter';g.globalAlpha=(.18+.3*pul+.5*ew)*gl;g.drawImage(spr.c,-spr.ax,-spr.ay)}
 g.restore();
 /* destello de lanzamiento + chispitas que suben del cristal */
 if(ew>0&&!st.fl){st.fl=1;glow(gx,gy,26*sc,spr.pal[1],.9);const wxw=wx!=null?wx-x:0,wyw=wy!=null?wy-y:0;spark(gx+wxw,gy+wyw,spr.pal,12,80,70,.55,3,40)}
 if(w===0)st.fl=0;
 if(Math.random()<dt*7&&wx!=null){const wxw=wx-x,wyw=wy-y;spark(gx+wxw,gy+wyw,spr.pal[cls==6?2:1],1,cls==6?14:10,cls==4?-10:22,cls==6?1.1:.8,3,cls==6?18:-10)}
}
/* lo llaman el juego (jugador local) y world-client (los demás) cuando alguien lanza algo */
function aimAng(){try{let b=null,bd=560;for(const e of NR){if(e.dead>0)continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;b=e}}if(b)return Math.atan2(b.y-P.y,b.x-P.x)}catch(e){}return ANG[(P&&P.dir)||'down']||0}
let lastCd=0,lastSp=0;
function castWatch(){try{if(!P||!P.chosen)return;const sp=(P.tc&&P.tc.sp)|0,cd=P.cd;let ev=0;if(sp>lastSp)ev=2;else if(cd>lastCd+.05)ev=1;lastSp=sp;lastCd=cd;if(ev&&mageCls(P.cls|0))mark('me',aimAng(),ev)}catch(e){}}

/* ═════════ MARCAS EN EL PISO (quemaduras, escarcha, grietas…) · duran y se desvanecen ═════════ */
const DEC=[],DCC={};
function decalSpr(kind,R,v){const rb=Math.max(2,Math.round(R/10)),key=kind+'|'+rb+'|'+v;let c=DCC[key];if(c)return c;const RR=rb*10,W=Math.round(RR*2+14),H=Math.round(RR*1.6+14),[cv,x]=mkc(W,H),r=rng(hsh(key)),mx=W/2,my=H/2;
 const P_=({burn:['#0a0604','#241108','#ff8a1e'],frost:['#ffffff','#bfe8ff','#6ec6ff'],crack:['#1b120a','#4a3826','#b39368'],rune:['#ffffff','#b46bff','#6a2fb8'],scorch:['#120804','#3a1d0c','#ff6a1e'],dust:['#efe0bd','#b39368','#7a5f3d'],void:['#05020a','#2a0e48','#a560e8'],bolt:['#08121c','#1e3e66','#7fd6ff'],tox:['#0c1406','#2e4a10','#c6f03c'],holy:['#ffffff','#fff2a8','#ffd23a'],coins:['#2a1c06','#a8741a','#ffd23a'],spice:['#3a1a08','#a85a1a','#f0b81a'],shard:['#10182a','#4a6a88','#bfe9ff']})[kind]||['#0a0604','#241108','#ff8a1e'];
 for(let i=0;i<22;i++){const a=r()*TAU,d=Math.sqrt(r())*RR*.62,rx=RR*(.22+r()*.34),ry=rx*.78;x.globalAlpha=.16;x.fillStyle=(kind=='frost'||kind=='holy'||kind=='rune')?P_[1]:P_[0];x.beginPath();x.ellipse(mx+Math.cos(a)*d,my+Math.sin(a)*d*.78,rx,ry,r()*3,0,TAU);x.fill()}
 x.globalAlpha=.5;x.fillStyle=P_[1];x.beginPath();x.ellipse(mx,my,RR*.5,RR*.4,0,0,TAU);x.fill();
 x.globalAlpha=1;
 if(kind=='burn'||kind=='scorch'||kind=='crack'||kind=='bolt'){for(let k=0;k<9;k++){let a=r()*TAU,px=mx,py=my;const L=RR*(.5+r()*.5);x.fillStyle=kind=='crack'?P_[0]:P_[2];for(let s=0;s<L;s+=2){a+=(r()-.5)*.55;px+=Math.cos(a)*2;py+=Math.sin(a)*2*.78;x.globalAlpha=kind=='crack'?.8:Math.max(.12,.7-s/L*.6);x.fillRect(Math.round(px),Math.round(py),2,2)}}}
 if(kind=='frost'||kind=='holy'){for(let k=0;k<26;k++){x.globalAlpha=.5+r()*.5;x.fillStyle=r()<.5?P_[0]:P_[1];x.fillRect(Math.round(mx+(r()-.5)*RR*1.7),Math.round(my+(r()-.5)*RR*1.3),r()<.3?3:2,r()<.3?3:2)}}
 if(kind=='rune'||kind=='void'){x.strokeStyle=P_[2];x.globalAlpha=.7;x.lineWidth=2;x.beginPath();x.ellipse(mx,my,RR*.8,RR*.62,0,0,TAU);x.stroke();x.globalAlpha=.5;x.beginPath();x.ellipse(mx,my,RR*.55,RR*.43,0,0,TAU);x.stroke();for(let i=0;i<6;i++){const a=i/6*TAU;x.fillStyle=P_[0];x.fillRect(Math.round(mx+Math.cos(a)*RR*.8),Math.round(my+Math.sin(a)*RR*.62),3,3)}}
 if(kind=='tox'){for(let k=0;k<12;k++){x.globalAlpha=.5;x.fillStyle=P_[2];x.beginPath();x.arc(mx+(r()-.5)*RR*1.3,my+(r()-.5)*RR,2+r()*3,0,TAU);x.fill()}}
 if(kind=='coins'){for(let k=0;k<17;k++){const px=mx+(r()-.5)*RR*1.5,py=my+(r()-.5)*RR*1.1,w=2.4+r()*2;x.globalAlpha=.95;x.fillStyle='#6a4604';x.beginPath();x.ellipse(px,py+.8,w+1,w*.7+1,0,0,TAU);x.fill();x.fillStyle=P_[1];x.beginPath();x.ellipse(px,py,w,w*.68,0,0,TAU);x.fill();x.fillStyle=P_[2];x.beginPath();x.ellipse(px-.4,py-.6,w*.65,w*.42,0,0,TAU);x.fill()}for(let k=0;k<6;k++){x.globalAlpha=.8;x.fillStyle='#fff7c0';x.fillRect(Math.round(mx+(r()-.5)*RR*1.5),Math.round(my+(r()-.5)*RR*1.1),2,2)}}
 if(kind=='spice'){const SC=['#d6361e','#f0b81a','#e8761a','#96602c','#6aa83a','#c83c6e'];for(let k=0;k<46;k++){x.globalAlpha=.35+r()*.5;x.fillStyle=SC[k%6];x.fillRect(Math.round(mx+(r()-.5)*RR*1.7),Math.round(my+(r()-.5)*RR*1.3),r()<.3?3:2,2)}}
 if(kind=='shard'){const GC=['#5adcd2','#f078aa','#facd5a','#aa82f0','#82c8ff'];for(let k=0;k<20;k++){const px=mx+(r()-.5)*RR*1.6,py=my+(r()-.5)*RR*1.2,L=3+r()*4,rot=r()*TAU;x.globalAlpha=.7+r()*.3;x.fillStyle=GC[k%5];x.beginPath();x.moveTo(px+Math.cos(rot)*L,py+Math.sin(rot)*L);x.lineTo(px+Math.cos(rot+2.2)*L*.6,py+Math.sin(rot+2.2)*L*.6);x.lineTo(px+Math.cos(rot-2.2)*L*.5,py+Math.sin(rot-2.2)*L*.5);x.closePath();x.fill();if(k%3==0){x.globalAlpha=.9;x.fillStyle='#fff';x.fillRect(Math.round(px),Math.round(py),1,1)}}}
 x.globalAlpha=1;DCC[key]=cv;return cv}
function decal(kind,x,y,R,life,a0){if(DEC.length>=36)DEC.shift();DEC.push({k:kind,x,y,R,t0:clk(),life:life||24,a0:a0==null?.8:a0,v:(Math.random()*3)|0})}
function decDraw(cx,cy){if(!DEC.length)return;const T0=clk();for(let i=DEC.length-1;i>=0;i--){const d=DEC[i],age=T0-d.t0;if(age>=d.life){DEC.splice(i,1);continue}const x=d.x-cx,y=d.y-cy;if(x<-d.R*2||x>VW+d.R*2||y<-d.R*2||y>VH+d.R*2)continue;const sp=decalSpr(d.k,d.R,d.v),sc=d.R/(Math.max(2,Math.round(d.R/10))*10),f=age<1.2?age/1.2:1,fo=1-Math.max(0,(age-d.life*.55)/(d.life*.45));g.globalAlpha=d.a0*Math.min(f,fo);g.drawImage(sp,Math.round(x-sp.width*sc/2),Math.round(y-sp.height*sc/2),Math.round(sp.width*sc),Math.round(sp.height*sc))}g.globalAlpha=1}

/* ═════════ ZONAS PERSISTENTES (GZ) ═════════
   z: {id,own,u,cls,si,el,x,y,x0,y0,a,v,R,dur,t0,tk,nt,m,sl,pl,seed,kind}
   own=1: la zona es mía (hace daño); own=0: copia visual de la de otro jugador (el daño lo pone su dueño). */
const GZ=[];let zid=0;
function zAlpha(z,T0){const age=T0-z.t0;return Math.max(0,Math.min(cl(age/.4,0,1),cl((z.dur-age)/.9,0,1)))}
function zonePos(z,T0){const age=T0-z.t0;if(z.v){const d=z.v*age,w=Math.sin(age*2.1+z.seed%7)*14*(z.kind=='tornado'?1:0);z.x=z.x0+Math.cos(z.a)*d+Math.cos(z.a+PI/2)*w;z.y=z.y0+Math.sin(z.a)*d+Math.sin(z.a+PI/2)*w}}
function zAdd(o){injectPal();const T0=clk();const z=Object.assign({id:++zid,own:1,x0:o.x,y0:o.y,a:0,v:0,R:90,dur:6,tk:.8,m:.5,sl:0,pl:0,kind:'zone',el:'fire'},o);z.t0=T0;z.nt=T0+(z.pl<0&&!(z.v>0)?.06:Math.min(.5,z.tk));/* v600: un hechizo que EMPUJA estando quieto (Alas de luz, Onda de chi) golpea al instante: si no, el enemigo salía de la zona antes del primer pulso y nunca recibía daño */z.seed=z.seed||((Math.random()*1e9)|0);
 if(z.own){let mine=0;for(let i=0;i<GZ.length;i++)if(GZ[i].own)mine++;if(mine>=3){for(let i=0;i<GZ.length;i++)if(GZ[i].own){GZ.splice(i,1);break}}}
 else if(!z.dbg){let rem=0;for(const q of GZ)if(!q.own&&!q.dbg)rem++;if(rem>=10){for(let i=0;i<GZ.length;i++)if(!GZ[i].own&&!GZ[i].dbg){GZ.splice(i,1);break}}}
 GZ.push(z);return z}
const DKK={spices:'spice',glass:'shard',chesttrap:'coins',goldslide:'coins',wagon:'coins'};/* marca propia de algunos hechizos (por tipo) */
function zEnd(z){/* al terminar deja su marca en el piso */
 if(z.nd)return;
 const R=z.R,k=DKK[z.kind]||{fire:'scorch',ice:'frost',bolt:'bolt',wind:'dust',stone:'crack',water:'dust',holy:'holy',shadow:'void',nat:'tox',poison:'tox',arc:'rune',chi:'rune',steel:'crack',coin:'coins'}[z.el];if(!k)return;
 decal(k,z.x,z.y,Math.max(40,R*(z.kind=='tornado'?.8:1)),z.el=='fire'?34:z.el=='ice'?16:22,z.kind=='tornado'?.35:.75)}
function zTickHit(z,mul){
 let n=0;const list=[];const R2=z.R+8;
 for(const e of NR){if(e.dead>0||e.hide||e.pvg)continue;const d=Math.hypot(e.x-z.x,e.y-z.y);if(d<R2)list.push([d,e])}
 list.sort((a,b)=>a[0]-b[0]);
 const old=HK;HK='s'+z.si;
 try{for(const[d,e]of list){if(n>=8)break;hitE(e,Math.round(dmg()*z.m*(mul||1)));n++;if(z.el=='fire'&&Math.random()<.5)spark(e.x+(Math.random()-.5)*10,e.y-8,pal('fire'),2,40,60,.5,3,-30);if(z.kind=='meteors'&&n<=3&&!mul)zMeteor(z,e.x,e.y)}}finally{HK=old}
 return n}
function zPull(z,dt){
 /* enemigos locales (cuevas, sin servidor): atraerlos al centro. En el mundo abierto lo hace el servidor. */
 if(!z.pl)return;const rr=z.R*1.5;for(const e of NR){if(e.dead>0||e.sync||e.boss||e.guard||e.drg||e.pred||e.zb||e.ubs||e.pvg)continue;const dx=z.x-e.x,dy=z.y-e.y,d=Math.hypot(dx,dy);if(d>rr||d<8)continue;if(z.pl>0){const s=Math.min(d,z.pl*dt);try{mv(e,dx/d*s,dy/d*s,9)}catch(x){}}else{const s=-z.pl*dt;try{mv(e,-dx/d*s,-dy/d*s,9)}catch(x){}}}}
/* golpe FINAL de una zona (implosión, explosión de hongos…): un último pulso ×fin y un estallido que todos ven */
function zFin(z){
 try{const P_=pal(z.el);vf({k:'fxm',t:'burst',el:z.el,x:z.x,y:z.y,R:Math.min(160,z.R*1.15),L:.85,pal:P_,add:0});spark(z.x,z.y,P_,24,120,80,.7,3,40);if(typeof SHK!='undefined')SHK=Math.max(SHK,6)}catch(e){}
 if(z.own){try{zTickHit(z,z.fin)}catch(e){console.log('zona fin',e)}}}
/* CURACIÓN de una zona: la recibe quien esté dentro, si la zona es suya o de un miembro de su party (cada cliente se cura a sí mismo) */
function zHeal(z){
 try{if(!(P.hp>0)||!z.heal)return;
  if(!z.own){let ok=0;try{ok=!!(PP&&PP.pid&&ppMembers().some(o=>o.u===z.u))}catch(e){}if(!ok)return}
  if(Math.hypot(P.x-z.x,P.y-z.y)>z.R)return;
  P.hp=Math.min(P.mhp,P.hp+Math.max(1,Math.round(P.mhp*z.heal)));
  spark(P.x+(Math.random()-.5)*16,P.y-10,pal(z.el=='water'?'water':z.el=='holy'?'holy':z.el=='chi'?'chi':'nat'),5,26,70,.7,3,-30);
  try{FX.push({x:P.x,y:P.y,r:34,t:.35,k:'heal'})}catch(e){}
 }catch(e){}}
/* meteoros que caen (visual): cada uno se dibuja en vuelo y al llegar estalla, deja un cráter y sacude la pantalla */
function zMeteor(z,tx,ty){const L=z.mt||(z.mt=[]);L.push({tx,ty,t0:clk(),d:.5+Math.random()*.16,big:Math.random()<.22});if(L.length>24)L.shift()}
function zMeteorTick(z,T0){if(!z.mt)return;const P_=pal('fire');for(let i=z.mt.length-1;i>=0;i--){const m=z.mt[i];if(T0<m.t0+m.d)continue;z.mt.splice(i,1);
 try{vf({k:'fxm',t:'burst',el:'fire',x:m.tx,y:m.ty,R:m.big?74:48,L:.55,pal:P_,add:0});spark(m.tx,m.ty,P_,m.big?14:9,100,80,.5,3,40);decal('burn',m.tx,m.ty,m.big?34:22,14,.7);if(m.big&&typeof SHK!='undefined')SHK=Math.max(SHK,3)}catch(e){}}}
function zonesTick(dt){
 const T0=clk();
 for(let i=GZ.length-1;i>=0;i--){const z=GZ[i],age=T0-z.t0;
  if(age>=z.dur){if(z.fin)zFin(z);zEnd(z);GZ.splice(i,1);continue}
  zonePos(z,T0);
  if(z.kind=='meteors'){if(T0>=(z.mn||0)){z.mn=T0+.1+Math.random()*.1;zMeteor(z,z.x+(Math.random()*2-1)*z.R*.9,z.y+(Math.random()*2-1)*z.R*.7)}zMeteorTick(z,T0)}
  if(z.heal){if(!z.hn)z.hn=z.t0+Math.min(.5,z.tk);if(T0>=z.hn){z.hn+=z.tk;if(T0>z.hn)z.hn=T0+z.tk;zHeal(z)}}
  if(z.own){if(T0>=z.nt){z.nt+=z.tk;if(T0>z.nt)z.nt=T0+z.tk;try{if(z.m>0)zTickHit(z)}catch(e){console.log('zona',e)}}zPull(z,dt);
   if(z.kind=='tornado'&&Math.random()<dt*3)spark(z.x+(Math.random()-.5)*z.R,z.y+8,pal('wind'),1,20,40,.6,3,-20)}}}

/* ═════════ ARTE DE LAS ZONAS (suelo: va debajo de los personajes; frente: encima) ═════════ */
const YK=.78;
function zFire(z,x,y,T0,a,part){const P_=pal('fire'),R=z.R,rr=rng(z.seed),age=T0-z.t0;
 if(part=='g'){disc(x,y,R*.98,YK,'#1a0a05',.55*a);disc(x,y,R*.72,YK,'#3a1306',.4*a);glow(x,y,R*1.25,'rgba(255,110,25,1)',.42*a*(.85+.15*Math.sin(T0*7)));
  g.save();g.globalAlpha=.95*a;for(let k=0;k<9;k++){let ang=k/9*TAU+rr()*.5,px=0,py=0;const L=R*(.55+rr()*.42),pts=[];for(let s=0;s<L;s+=6){ang+=(rr()-.5)*.8;px+=Math.cos(ang)*6;py+=Math.sin(ang)*6*YK;pts.push([x+px,y+py])}
   g.lineWidth=4;g.strokeStyle='rgba(255,90,20,.55)';g.beginPath();g.moveTo(x,y);for(const p of pts)g.lineTo(p[0],p[1]);g.stroke();g.lineWidth=2;g.strokeStyle=(k&1)?'#ff9a2e':'#ffd23a';g.beginPath();g.moveTo(x,y);for(const p of pts)g.lineTo(p[0],p[1]);g.stroke()}g.restore();
  g.globalAlpha=a;ring(x,y,R,YK,P_[2],0,3,T0*.4,a*(.7+.3*Math.sin(T0*9)));ring(x,y,R*.93,YK,P_[1],0,2,-T0*.5,a*.5)}
 else{const nF=Math.max(12,Math.round(R/3.4)),grow=Math.min(1,age/.7+.15),fl=[];
  for(let i=0;i<nF;i++){const an=rr()*TAU,d=Math.sqrt(rr())*R*.9;fl.push({bx:x+Math.cos(an)*d,by:y+Math.sin(an)*d*YK,ph:rr()*9,sz:.75+rr()*.6})}
  fl.sort((p,q)=>p.by-q.by);
  for(const f of fl){const hh=(26+f.sz*34)*(.72+.28*Math.sin(T0*8+f.ph))*grow*a,ww=9+f.sz*7;
   for(let k=0;k<hh;k+=3){const u=k/hh,w1=Math.max(2,Math.round(ww*Math.pow(1-u,.8))),sway=Math.sin(T0*9+f.ph+k*.3)*(1+u*3.6),py=Math.round(f.by-k);g.globalAlpha=Math.min(1,(1.1-u*.55)*a);
    g.fillStyle=u<.55?P_[2]:P_[3];g.fillRect(Math.round(f.bx+sway-w1/2),py,w1,3);
    if(u<.75){const w2=Math.max(2,Math.round(w1*.64));g.fillStyle=P_[1];g.fillRect(Math.round(f.bx+sway-w2/2),py,w2,3)}
    if(u<.42){const w3=Math.max(2,Math.round(w1*.32));g.fillStyle=P_[0];g.fillRect(Math.round(f.bx+sway-w3/2),py,w3,3)}}}
  /* humo oscuro y brasas que suben */
  for(let i=0;i<Math.round(R/9);i++){const ph=rr()*7,u=((T0*.32+ph)%1),sx=x+(rr()-.5)*R*1.5+Math.sin(T0*1.3+ph)*8,sy=y+(rr()-.5)*R*YK-62-u*62;g.globalAlpha=a*Math.sin(u*PI)*.24;sq(sx,sy,8+Math.floor(u*8),'#2a2420')}
  for(let i=0;i<Math.round(R/4);i++){const ph=rr()*10,sp=20+rr()*30,u=((T0*sp/52+ph)%1),ex=x+(rr()-.5)*R*1.8+Math.sin(T0*3+ph)*6,ey=y+(rr()-.5)*R*YK*1.2-u*84;g.globalAlpha=(1-u)*a;sq(ex,ey,rr()<.4?4:3,u<.4?P_[1]:P_[2])}g.globalAlpha=1}}
function zIce(z,x,y,T0,a,part){const P_=pal('ice'),R=z.R,rr=rng(z.seed),age=T0-z.t0;
 if(part=='g'){disc(x,y,R,YK,'#9fd6ff',.45*a);disc(x,y,R*.72,YK,'#e8f8ff',.34*a);glow(x,y,R*1.12,'rgba(120,200,255,1)',.3*a);
  g.save();g.globalAlpha=.9*a;g.strokeStyle='#f5fdff';g.lineWidth=1.5;/* copo de nieve de seis brazos en el centro */
  for(let k=0;k<6;k++){const an=k/6*TAU+.2,L=R*.62;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(an)*L,y+Math.sin(an)*L*YK);g.stroke();for(const f of[.38,.62]){const bx=x+Math.cos(an)*L*f,by=y+Math.sin(an)*L*f*YK;for(const s2 of[-1,1]){const bn=an+s2*.9;g.beginPath();g.moveTo(bx,by);g.lineTo(bx+Math.cos(bn)*L*.22,by+Math.sin(bn)*L*.22*YK);g.stroke()}}}
  g.lineWidth=1;for(let k=0;k<9;k++){let ang=rr()*TAU,px=0,py=0;g.beginPath();g.moveTo(x,y);const L=R*(.55+rr()*.45);for(let s=0;s<L;s+=7){ang+=(rr()-.5)*.5;px+=Math.cos(ang)*7;py+=Math.sin(ang)*7*YK;g.lineTo(x+px,y+py)}g.stroke()}g.restore();
  ring(x,y,R,YK,'#ffffff',0,3,0,a);ring(x,y,R*.96,YK,P_[2],0,2,.3,a*.8);
  for(let i=0;i<12;i++){const gl=((T0*.8+i*.37)%1);g.globalAlpha=Math.sin(gl*PI)*a;sq(x+(rr()-.5)*R*1.7,y+(rr()-.5)*R*1.3*YK,i%3?3:5,'#fff')}g.globalAlpha=1}
 else{/* cristales de hielo en el borde (con filo brillante) y nieve que cae */
  const nS=Math.max(9,Math.round(R/8)),grow=Math.min(1,age/.6+.1);for(let i=0;i<nS;i++){const an=i/nS*TAU+rr()*.3,d=R*(.8+rr()*.2),bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d*YK,hh=(14+rr()*26)*grow*a,ww=5+rr()*4;for(let k=0;k<hh;k+=2){const u=k/hh,w=Math.max(1,Math.round(ww*(1-u*.95)));g.globalAlpha=a*.92;g.fillStyle=u<.3?P_[3]:u<.65?P_[2]:P_[1];g.fillRect(Math.round(bx-w/2),Math.round(by-k),w,2);g.fillStyle='#fff';g.fillRect(Math.round(bx-w/2),Math.round(by-k),1,2)}}
  const nSn=Math.round(R/2.6);for(let i=0;i<nSn;i++){const ph=rr()*20,sp=22+rr()*30,u=((T0*sp/110+ph)%1),sx=x+(rr()-.5)*R*2.1+Math.sin(T0*1.7+ph)*9-u*14,sy=y+(rr()-.5)*R*YK*.8-84+u*122;if(Math.hypot(sx-x,(sy-y)/YK)>R*1.3)continue;g.globalAlpha=a*Math.min(1,(1-u)*2);sq(sx,sy,rr()<.25?4:3,rr()<.5?'#fff':P_[1])}
  for(let i=0;i<7;i++){const an=T0*.5+i/7*TAU,d=R*.8;glow(x+Math.cos(an)*d,y+Math.sin(an)*d*YK-8,R*.32,'rgba(200,235,255,1)',.14*a)}g.globalAlpha=1}}
function zBolt(z,x,y,T0,a,part){const P_=pal('bolt'),R=z.R,rr=rng(z.seed);
 if(part=='g'){disc(x,y,R,YK,'#071626',.55*a);disc(x,y,R*.6,YK,'#0d2a4a',.35*a);glow(x,y,R*1.05,'rgba(80,160,255,1)',.28*a*(.75+.25*Math.sin(T0*13)));ring(x,y,R,YK,P_[2],0,3,T0*.6,a*(.75+.25*Math.sin(T0*14)));ring(x,y,R*.97,YK,P_[0],0,2,-T0*.4,a*.5);
  const f=Math.floor(T0*12);for(let k=0;k<8;k++){const r2=rng(z.seed+k*17+(f+k)%4*29);let px=x,py=y,ang=k/8*TAU+r2()*.6;const pts=[[px,py]];for(let s=0;s<R*.9;s+=8){ang+=(r2()-.5)*1.2;px+=Math.cos(ang)*8;py+=Math.sin(ang)*8*YK;pts.push([px,py])}
   g.globalAlpha=.5*a;g.strokeStyle=P_[3];g.lineWidth=4;g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(const p of pts)g.lineTo(p[0],p[1]);g.stroke();g.globalAlpha=.95*a;g.strokeStyle=P_[0];g.lineWidth=1.5;g.stroke()}
  for(let i=0;i<6;i++){const an=i/6*TAU+T0*.5,d=R*.7;glow(x+Math.cos(an)*d,y+Math.sin(an)*d*YK,9,'rgba(150,210,255,1)',.55*a*(.5+.5*Math.sin(T0*9+i)))}g.globalAlpha=1}
 else{const slot=Math.floor(T0*3),fr=(T0*3)%1;
  for(let q=0;q<2;q++){const sl=slot*2+q,r2=rng(z.seed+sl*131),bx=x+(r2()-.5)*R*1.5,by=y+(r2()-.5)*R*1.1*YK,fq=(fr+q*.5)%1;if(fq>.4)continue;const k=1-fq/.4;g.globalAlpha=k*a;
   const jr=rng(z.seed+sl*7+Math.floor(fq*24));let px=bx,py=by-170;const pts=[[px,py]];for(let yy=by-170;yy<by;yy+=14){px=bx+(jr()-.5)*24;py=yy+14;pts.push([px,py])}pts.push([bx,by]);
   g.strokeStyle=P_[2];g.lineWidth=9;g.globalAlpha=k*a*.35;g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(const p of pts)g.lineTo(p[0],p[1]);g.stroke();g.strokeStyle='#fff';g.lineWidth=3;g.globalAlpha=k*a;g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(const p of pts)g.lineTo(p[0],p[1]);g.stroke();
   g.globalAlpha=1;glow(bx,by,34,'rgba(170,225,255,1)',.8*k*a);if(z['_l'+q]!==sl){z['_l'+q]=sl;spark(bx+wxo(),by+wyo(),P_,7,80,70,.45,3,40)}}
  g.globalAlpha=1}}
function zWind(z,x,y,T0,a,part){const P_=pal('wind'),R=z.R,rr=rng(z.seed);
 if(part=='g'){disc(x,y+2,R*.9,YK,'#a79a7a',.22*a);ring(x,y,R*.85,YK,P_[2],0,3,T0*3,a*.8);ring(x,y,R*.55,YK,P_[1],0,3,-T0*4,a*.7);
  for(let i=0;i<14;i++){const ang=T0*(z.kind=='tornado'?5:2.4)+i/14*TAU,d=R*(.35+((i*37)%10)/16);g.globalAlpha=a*.7;sq(x+Math.cos(ang)*d,y+4+Math.sin(ang)*d*YK,4,i%3?'#d6c9a2':'#a9946a')}g.globalAlpha=1}
 else if(z.kind=='tornado'){/* embudo: cuerpo humeante + anillos de píxeles que giran, más anchos arriba */
  const H=Math.max(100,R*2.3),n=34,r2=R*.98;
  const swx=u=>Math.sin(T0*2.1+u*3.2)*7*u;
  for(let i=0;i<26;i++){const u=i/25,rad=6+Math.pow(u,1.3)*r2*1.04,yy=y+6-u*H;g.globalAlpha=a*(.34-.14*u);g.fillStyle=u<.3?'#3f5056':u<.65?'#667c82':'#8fa6ab';g.beginPath();g.ellipse(x+swx(u),yy,rad,rad*.27,0,0,TAU);g.fill()}
  g.globalAlpha=a*.55;for(let i=0;i<10;i++){const u=i/9,rad=3+Math.pow(u,1.3)*r2*.4;g.fillStyle='#37464b';g.fillRect(Math.round(x+swx(u)-rad/2),Math.round(y+6-u*H-5),Math.round(rad),7)}
  for(let i=0;i<n;i++){const u=i/(n-1),rad=7+Math.pow(u,1.3)*r2,yy=y+6-u*H,sp=(6.4-3.6*u),m=Math.max(10,Math.round(7+u*14)),sx=swx(u);
   for(let k=0;k<m;k++){const ang=T0*sp+i*.55+k/m*TAU,cs=Math.cos(ang),sn=Math.sin(ang),back=sn<0;g.globalAlpha=a*(back?.55:1)*(.55+u*.45);const c=P_[Math.min(3,Math.floor((1-u)*2.7+(back?1:0)*.5+(k%3==0?1:0)))];sq(x+sx+cs*rad,yy+sn*rad*.27,u>.5?5:4,c)}}
  /* escombros y hojas que giran con el viento */
  for(let i=0;i<18;i++){const ph=rr()*TAU,u=((T0*.5+rr())%1),rad=(8+Math.pow(u,1.2)*r2)*(.95+rr()*.5),ang=T0*(5.2-u*2.6)+ph;g.globalAlpha=a;sq(x+swx(u)+Math.cos(ang)*rad,y+6-u*H+Math.sin(ang)*rad*.27,rr()<.4?6:4,i%5==0?'#58b846':i%2?'#4a3826':'#7a5f3d')}
  for(let i=0;i<11;i++){const ang=T0*3.4+i/11*TAU,d=R*(.5+.4*Math.sin(i*1.7+T0));g.globalAlpha=a*.6;sq(x+Math.cos(ang)*d,y+6+Math.sin(ang)*d*.3,8+(i%3)*3,i%2?'#cbbd94':'#a89a72')}
  {const tx=x+swx(1),ty=y+6-H;g.globalAlpha=a*.5;g.fillStyle='#4d5d63';g.beginPath();g.ellipse(tx,ty-4,r2*1.22,r2*.4,0,0,TAU);g.fill();g.globalAlpha=a*.4;g.fillStyle='#7d9298';g.beginPath();g.ellipse(tx+4,ty-9,r2*.9,r2*.28,0,0,TAU);g.fill();g.globalAlpha=a*.32;g.fillStyle='#a9bcc0';g.beginPath();g.ellipse(tx-6,ty-14,r2*.55,r2*.17,0,0,TAU);g.fill()}
  glow(x,y-H*.5,R*1.2,'rgba(190,230,230,1)',.1*a);g.globalAlpha=1}
 else{for(let j=0;j<3;j++)for(let q=0;q<16;q++){const t=q/15,ang=T0*(3.2-t*1.2)+j*TAU/3+t*3.4,d=R*(.12+t*.86),px=x+Math.cos(ang)*d,py=y-t*14+Math.sin(ang)*d*YK;g.globalAlpha=a*(1-t*.55)*(Math.sin(ang)<0?.55:1);sq(px,py,t>.6?5:4,P_[Math.min(3,1+(q%3))])}
  for(let i=0;i<10;i++){const ph=rr()*TAU,u=((T0*.4+rr())%1),ang=T0*2.6+ph,d=R*(.2+u*.75);g.globalAlpha=a*(1-u);sq(x+Math.cos(ang)*d,y-u*26+Math.sin(ang)*d*YK,i%3?4:6,i%4==0?'#58b846':i%2?'#d6c9a2':'#a9946a')}g.globalAlpha=1}}
function zStone(z,x,y,T0,a,part){const P_=pal('stone'),R=z.R,rr=rng(z.seed),age=T0-z.t0,t1=Math.min(.5,z.tk),ph=age<t1?1:((age-t1)/z.tk)%1,jump=Math.max(0,1-ph*3.4);
 if(part=='g'){disc(x,y,R,YK,'#2a1e12',.46*a);disc(x,y,R*.55,YK,'#1a1008',.3*a);
  const cr=[];for(let k=0;k<11;k++){let ang=rr()*TAU,px=0,py=0;const L=R*(.45+rr()*.55),pts=[[x,y]];for(let q=0;q<L;q+=7){ang+=(rr()-.5)*.7;px+=Math.cos(ang)*7;py+=Math.sin(ang)*7*YK;pts.push([x+px,y+py])}cr.push(pts)}
  g.save();g.lineJoin='round';for(const pass of[0,1]){g.strokeStyle=pass?'rgba(255,150,60,'+(.35+.4*jump)+')':'#0e0803';g.lineWidth=pass?1:3;g.globalAlpha=(pass?.9:.9)*a;for(const pts of cr){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(const p of pts)g.lineTo(p[0],p[1]);g.stroke()}}g.restore();
  ring(x,y,R,YK,P_[2],0,3,0,a);if(jump>0)ring(x,y,R*(.25+.75*(1-jump)),YK,'#d8c8a2',0,3,0,a*jump*.8)}
 else{const n=Math.max(9,Math.round(R/9)),L=[];
  for(let i=0;i<n;i++){const an=rr()*TAU,d=Math.sqrt(rr())*R*.88;L.push({bx:x+Math.cos(an)*d,by:y+Math.sin(an)*d*YK,sz:9+rr()*15,ph:rr()*3,h:1.1+rr()*1.3,sk:(rr()-.5)*.5})}
  L.sort((p,q)=>p.by-q.by);
  for(const t of L){const up=cl((age-t.ph*.08)*3,0,1),hh=t.sz*t.h*up*(1+.4*jump)+4,hop=jump*9*(t.ph/3);
   for(let q=0;q<hh;q+=3){const u=q/hh,w=Math.max(3,Math.round(t.sz*(1-u*.78))),lx=Math.round(t.bx-w/2+t.sk*q*.35),yy=Math.round(t.by-q-hop);
    g.globalAlpha=a;g.fillStyle=u>.9?P_[0]:P_[2];g.fillRect(lx,yy,Math.round(w*.55),3);g.fillStyle=u>.9?P_[0]:P_[1];g.fillRect(lx+Math.round(w*.55),yy,Math.round(w*.45),3);g.fillStyle=P_[3];g.fillRect(lx,yy,1,3)}}
  g.globalAlpha=a;for(let i=0;i<9;i++){const ph2=rr()*5,u=((T0*.8+ph2)%1);g.globalAlpha=a*.5*(1-u);sq(x+(rr()-.5)*R*1.6,y+(rr()-.5)*R*YK-u*26,6+Math.floor(u*8),'#c8b89a')}
  if(jump>0){for(let i=0;i<10;i++){const an=i/10*TAU+z.seed%7,d=R*(.2+.7*(1-jump));g.globalAlpha=a*jump*.7;sq(x+Math.cos(an)*d,y+Math.sin(an)*d*YK-8*(1-jump),8+Math.floor((1-jump)*8),'#d8c8a2')}}}
 g.globalAlpha=1}
function zHoly(z,x,y,T0,a,part){const P_=pal('holy'),R=z.R,rr=rng(z.seed);
 if(part=='g'){disc(x,y,R,YK,'#fff2a8',.2*a);glow(x,y,R*1.1,'rgba(255,230,140,1)',.3*a);ring(x,y,R,YK,P_[1],0,3,T0*.5,a);ring(x,y,R*.78,YK,P_[2],0,3,-T0*.7,a*.9);
  for(let i=0;i<6;i++){const a1=i/6*TAU+T0*.35,a2=a1+TAU/3;g.strokeStyle=P_[1];g.globalAlpha=.7*a;g.lineWidth=1.5;g.beginPath();g.moveTo(x+Math.cos(a1)*R*.78,y+Math.sin(a1)*R*.78*YK);g.lineTo(x+Math.cos(a2)*R*.78,y+Math.sin(a2)*R*.78*YK);g.stroke()}g.globalAlpha=1}
 else{for(let i=0;i<6;i++){const an=i/6*TAU+T0*.2,bx=x+Math.cos(an)*R*.8,by=y+Math.sin(an)*R*.8*YK,hh=70+Math.sin(T0*2+i)*12;g.globalAlpha=.4*a;for(let k=0;k<hh;k+=3){g.fillStyle=k<hh*.5?P_[0]:P_[1];g.fillRect(Math.round(bx-2),Math.round(by-k),4,3)}}
  g.globalAlpha=a;for(let i=0;i<14;i++){const ph=rr()*5,u=((T0*.5+ph)%1);sq(x+(rr()-.5)*R*1.6,y+(rr()-.5)*R*YK-u*60,rr()<.3?5:3,rr()<.5?P_[0]:P_[1])}g.globalAlpha=1}}
function zShadow(z,x,y,T0,a,part){const P_=pal('shadow'),R=z.R,rr=rng(z.seed),age=T0-z.t0;
 if(part=='g'){disc(x,y,R,YK,'#08020f',.62*a);disc(x,y,R*.6,YK,'#000',.5*a);ring(x,y,R,YK,P_[1],0,3,-T0*.8,a);ring(x,y,R*.72,YK,P_[2],0,3,T0*1.3,a*.8);
  for(let i=0;i<18;i++){const ang=-T0*2+i/18*TAU,u=1-((T0*.7+i*.1)%1),d=R*u;g.globalAlpha=a*(.4+.6*(1-u));sq(x+Math.cos(ang+u*5)*d,y+Math.sin(ang+u*5)*d*YK,3,i%2?P_[1]:P_[2])}g.globalAlpha=1}
 else{for(let i=0;i<9;i++){const an=i/9*TAU+T0*.3,bx=x+Math.cos(an)*R*.85,by=y+Math.sin(an)*R*.85*YK,hh=26+Math.sin(T0*2+i*2)*10;g.globalAlpha=.55*a;for(let k=0;k<hh;k+=3){const w=Math.max(2,Math.round(5*(1-k/hh)));g.fillStyle=P_[k<hh*.5?2:1];g.fillRect(Math.round(bx+Math.sin(T0*3+i+k*.3)*3-w/2),Math.round(by-k),w,3)}}
  {const gw=cl(age/1.3,0,1),sr=Math.min(54,R*.2),sy=y-Math.min(160,R*.66);glow(x,sy,sr*4,'rgba(150,70,255,1)',.3*a*gw);
   for(let i=0;i<22;i++){const an=i/22*TAU+T0*.2,len=sr*(.9+.9*(.5+.5*Math.sin(T0*2.6+i*2.1)))*gw;g.globalAlpha=a*gw*.75;g.strokeStyle=i%2?P_[1]:P_[0];g.lineWidth=i%3?2:3;g.beginPath();g.moveTo(x+Math.cos(an)*sr,sy+Math.sin(an)*sr);g.lineTo(x+Math.cos(an)*(sr+len),sy+Math.sin(an)*(sr+len));g.stroke()}
   g.globalAlpha=a*gw*.55;g.fillStyle='#04000a';g.beginPath();g.arc(x,sy,sr*gw,0,TAU);g.fill();g.strokeStyle=P_[0];g.lineWidth=2;g.stroke();g.globalAlpha=a*gw*.5;g.strokeStyle=P_[1];g.lineWidth=1;g.beginPath();g.arc(x,sy,sr*gw+4,0,TAU);g.stroke()}
  g.globalAlpha=1}}
function zNat(z,x,y,T0,a,part){const P_=pal('nat'),R=z.R,rr=rng(z.seed),age=T0-z.t0;
 if(part=='g'){disc(x,y,R,YK,'#1f3a16',.42*a);disc(x,y,R*.75,YK,'#2f5a22',.3*a);ring(x,y,R,YK,P_[2],0,3,T0*.2,a);
  for(let i=0;i<12;i++){const an=rr()*TAU,d=Math.sqrt(rr())*R*.9;g.globalAlpha=a*.5;sq(x+Math.cos(an)*d,y+Math.sin(an)*d*YK,6,'#3a2616')}}
 else{const n=Math.max(8,Math.round(R/12)),L=[];
  for(let i=0;i<n;i++){const an=rr()*TAU,d=Math.sqrt(rr())*R*.88;L.push({bx:x+Math.cos(an)*d,by:y+Math.sin(an)*d*YK,ph:rr()*.8,ang:rr()*TAU,len:50+rr()*60,H:30+rr()*44,curl:(rr()-.5)*2.6,i})}
  L.sort((p,q)=>p.by-q.by);
  for(const t of L){const up=cl((age-t.ph*.25)*2.4,0,1);if(up<=0)continue;const N=Math.max(6,Math.round(t.len/4));let lx=0,ly=0;
   for(let q=0;q<=N;q++){const u=q/N*up,wob=Math.sin(T0*1.8+t.ph*6+u*5)*3.5*u,
     px=t.bx+Math.cos(t.ang)*u*t.len*.5+Math.cos(t.ang+1.57)*Math.sin(u*PI*1.2*t.curl)*11+wob,
     py=t.by-Math.sin(Math.min(1,u)*PI*.8)*t.H+Math.sin(t.ang)*u*t.len*.5*YK,w=Math.max(2,Math.round(9*(1-u*.82)));
    g.globalAlpha=a;g.fillStyle=u<.6?'#4a3020':u<.86?'#6b4628':P_[3];g.fillRect(Math.round(px-w/2),Math.round(py-w/2),w,w);
    g.fillStyle=u<.86?'#8a5e36':P_[1];g.fillRect(Math.round(px-w/2),Math.round(py-w/2),Math.max(1,w>>1),Math.max(1,w>>1));
    if(q%4==2&&u>.22&&u<.92){g.fillStyle=P_[2];g.fillRect(Math.round(px+(t.i%2?w/2:-w/2-4)),Math.round(py-1),4,2);g.fillStyle=P_[1];g.fillRect(Math.round(px+(t.i%2?w/2+1:-w/2-3)),Math.round(py-2),2,1)}
    lx=px;ly=py}
   g.globalAlpha=a;g.fillStyle='#ff5a8a';g.fillRect(Math.round(lx-1),Math.round(ly-2),3,3);g.fillStyle='#ffd0e0';g.fillRect(Math.round(lx),Math.round(ly-2),1,1)}
  g.globalAlpha=a;for(let i=0;i<10;i++){const ph=rr()*5,u=((T0*.4+ph)%1);sq(x+(rr()-.5)*R*1.6+Math.sin(T0+ph)*6,y+(rr()-.5)*R*YK-u*50,3,P_[0])}}
 g.globalAlpha=1}
function zPoison(z,x,y,T0,a,part){const P_=pal('poison'),R=z.R,rr=rng(z.seed);
 if(part=='g'){disc(x,y,R,YK,'#2e4a10',.5*a);disc(x,y,R*.7,YK,'#4a7a1a',.35*a);glow(x,y,R,'rgba(160,230,60,1)',.18*a);ring(x,y,R,YK,P_[1],0,3,T0*.3,a*.8)}
 else{for(let i=0;i<Math.round(R/6);i++){const ph=rr()*6,u=((T0*.45+ph)%1),bx=x+(rr()-.5)*R*1.6,by=y+(rr()-.5)*R*YK*1.2-u*46,s=3+Math.floor(u*8);g.globalAlpha=a*(1-u)*.8;g.strokeStyle=P_[1];g.lineWidth=1;g.beginPath();g.arc(bx,by,s/2,0,TAU);g.stroke();if(s>5){g.fillStyle=P_[0];g.fillRect(Math.round(bx-s/4),Math.round(by-s/4),2,2)}}
  g.globalAlpha=a*.3;for(let i=0;i<6;i++){const ph=rr()*6,u=((T0*.25+ph)%1);glow(x+(rr()-.5)*R*1.2,y+(rr()-.5)*R*.8-u*30,R*.38,'rgba(130,190,40,1)',.35)}g.globalAlpha=1}}
function zArc(z,x,y,T0,a,part){const P_=pal('arc'),R=z.R,rr=rng(z.seed);
 if(part=='g'){disc(x,y,R,YK,'#2a0e48',.28*a);glow(x,y,R,'rgba(180,110,255,1)',.22*a);ring(x,y,R,YK,P_[1],0,3,T0*.5,a);ring(x,y,R*.8,YK,P_[2],0,3,-T0*.9,a);ring(x,y,R*.5,YK,P_[1],0,3,T0*1.4,a*.8);
  for(let i=0;i<8;i++){const an=i/8*TAU+T0*.45;sq(x+Math.cos(an)*R*.8,y+Math.sin(an)*R*.8*YK,6,P_[0])}}
 else{for(let i=0;i<7;i++){const an=T0*1.1+i/7*TAU,d=R*.55,rise=Math.sin(T0*2+i)*6;g.globalAlpha=a;glow(x+Math.cos(an)*d,y+Math.sin(an)*d*YK-18+rise,10,'rgba(190,120,255,1)',.6);sq(x+Math.cos(an)*d,y+Math.sin(an)*d*YK-18+rise,5,P_[0])}g.globalAlpha=1}}
function zWater(z,x,y,T0,a,part){const P_=pal('water'),R=z.R,rr=rng(z.seed);
 if(part=='g'){disc(x,y,R,YK,'#1b66cc',.34*a);disc(x,y,R*.8,YK,'#4db3ff',.22*a);for(let i=0;i<3;i++){const u=((T0*.55+i/3)%1);ring(x,y,R*u,YK,P_[0],0,3,0,a*(1-u)*.9)}ring(x,y,R,YK,P_[2],0,3,T0*.3,a);g.fillStyle=P_[1];for(let w=0;w<2;w++){g.globalAlpha=a*.7;const rw=R*(.5+.2*w);for(let k=0;k<44;k++){const an=k/44*TAU,rd=rw*(1+.07*Math.sin(an*6+T0*3.2*(w?-1:1)));g.fillRect(Math.round(x+Math.cos(an)*rd),Math.round(y+Math.sin(an)*rd*YK),3,3)}}g.globalAlpha=1}
 else{for(let i=0;i<16;i++){const ph=rr()*6,u=((T0*.9+ph)%1),bx=x+(rr()-.5)*R*1.6,by=y+(rr()-.5)*R*YK*1.2;g.globalAlpha=a*(u<.5?u*2:(1-u)*2);sq(bx,by-Math.sin(u*PI)*22,3,u<.5?P_[0]:P_[1])}g.globalAlpha=1}}
const ZK={};/* v599: dibujos por clase de zona (vortex, ola, meteoros…): los registra fx_e_kinds */
const ZR={fire:zFire,ice:zIce,bolt:zBolt,wind:zWind,stone:zStone,holy:zHoly,shadow:zShadow,nat:zNat,poison:zPoison,arc:zArc,water:zWater};
let _wxo=0,_wyo=0;function wxo(){return _wxo}function wyo(){return _wyo}
function zonesDraw(cx,cy,part){
 if(!GZ.length)return;const T0=clk();_wxo=cx;_wyo=cy;
 for(const z of GZ){const x=z.x-cx,y=z.y-cy,R=z.R*(z.kind=='tornado'?1.1:1.15);if(x<-R-40||x>VW+R+40||y<-R-160||y>VH+R+60)continue;const a=zAlpha(z,T0);if(a<=.01)continue;const f=ZK[z.kind]||ZR[z.el]||zArc;g.save();try{f(z,x,y,T0,a,part)}catch(e){if(!window.__fxz){window.__fxz=1;console.log('fx zona',e)}}g.restore()}
 g.globalAlpha=1}

/* ═════════ v599 · NUEVAS CLASES DE ZONA (cada una con su propio dibujo) ═════════
   vortex (agujero negro) · wave (maremoto) · meteors (lluvia de meteoros) · rain (lluvia sanadora) · moon (claro de luna) · tree (árbol de la vida)
   spores (hongos) · swarm (enjambre) · leaves (tormenta de hojas) · wrath (cólera del bosque) · wisps (fuego fatuo)
   Cada función recibe (zona, x, y de pantalla, tiempo, opacidad, parte): 'g' = suelo (debajo de los personajes), 'f' = frente (encima). */
function zVortex(z,x,y,T0,a,part){const P_=pal('arc'),R=z.R,rr=rng(z.seed),age=T0-z.t0,rem=z.dur-age,k=rem<.8?1+(.8-rem)*1.6:1;
 if(part=='g'){disc(x,y,R,YK,'#12041f',.5*a);disc(x,y,R*.55,YK,'#07010d',.55*a);glow(x,y,R*1.1,'rgba(150,80,255,1)',.2*a);
  for(let arm=0;arm<4;arm++)for(let q=0;q<28;q++){const u=q/27,ang=arm*PI/2+T0*(2.4+(1-u)*3.4)+u*5.4,d=R*(1-u*.88)*(rem<.8?1-(.8-rem)*.5:1);g.globalAlpha=a*(.25+.75*u);sq(x+Math.cos(ang)*d,y+Math.sin(ang)*d*YK,u>.6?4:3,P_[Math.min(3,Math.floor(u*3.6))])}
  ring(x,y,R,YK,P_[1],0,3,T0*.5,a*.9);const w=((T0*1.3)%1);ring(x,y,R*(1-w),YK,P_[0],0,3,0,a*(1-w)*.7);
  disc(x,y,R*.2*k,YK,'#000',.95*a);ring(x,y,R*.22*k,YK,P_[0],0,2,T0*3,a*.8)}
 else{glow(x,y-8,R*.55,'rgba(190,120,255,1)',.26*a*(.7+.3*Math.sin(T0*9)));
  for(let i=0;i<30;i++){const ph=rr(),u=((T0*(.65+ph*.55)+ph)%1),d=R*1.15*(1-u),ang=ph*TAU+u*7+T0*1.3;g.globalAlpha=a*Math.min(1,u*3)*(1-u*.35);sq(x+Math.cos(ang)*d,y-10*(1-u)+Math.sin(ang)*d*YK,u>.7?2:3,P_[i%3==0?0:i%2?1:2])}
  g.globalAlpha=a*.85;g.fillStyle='#000';g.beginPath();g.ellipse(x,y-8,R*.15*k,R*.15*k*YK*1.5,0,0,TAU);g.fill();g.strokeStyle=P_[0];g.lineWidth=2;g.stroke()}
 g.globalAlpha=1}
function zWave(z,x,y,T0,a,part){const P_=pal('water'),R=z.R,rr=rng(z.seed),an=z.a,fx=Math.cos(an),fy=Math.sin(an),px=-fy,py=fx,age=T0-z.t0;
 if(part=='g'){
  for(let q=0;q<8;q++){const d=-6-q*R*.3,w=R*(1-q*.06);disc(x+fx*d,y+fy*d*YK,w,YK,q<3?'#3a9ae8':'#2a7fd8',.24*a*(1-q*.1))}
  ring(x,y,R,YK,P_[1],0,3,T0*.6,a*.35);
  g.fillStyle='#e8fbff';for(let q=0;q<46;q++){const s=rr()*2-1,d=-(10+rr()*R*1.05),f=((T0*.8+rr())%1);g.globalAlpha=a*.6*(1-f)*(1+d/(R*1.3));g.fillRect(Math.round(x+px*s*R*.92+fx*d),Math.round(y+(py*s*R*.92+fy*d)*YK),rr()<.3?4:3,2)}}
 else{const n=Math.max(18,Math.round(R/2.8));
  for(let i=0;i<n;i++){const s=i/(n-1)*2-1,bulge=(1-s*s)*30,sw=Math.sin(T0*5+i*.8),hh=(58+sw*8)*(1-.4*s*s),bx=x+px*s*R+fx*bulge,by=y+(py*s*R+fy*bulge)*YK;
   for(let k=-3;k<=1;k++){const lx=bx+fx*k*6,ly=by+fy*k*6*YK,lh=hh*(1+k*.15);
    for(let q=0;q<lh;q+=3){const u=q/lh;g.globalAlpha=a*(.97-.2*u);g.fillStyle=u>.9?'#ffffff':u>.66?P_[0]:u>.4?P_[1]:u>.18?P_[2]:P_[3];g.fillRect(Math.round(lx-3),Math.round(ly-q),6,3)}}
   /* cresta de espuma y rocío que vuela hacia delante */
   g.globalAlpha=a;sq(bx+fx*8,by-hh-2+sw*2,i%2?5:4,'#ffffff');
   if(i%3==0){const u=((T0*1.7+i*.37)%1);g.globalAlpha=a*(1-u);sq(bx+fx*(10+u*26)+px*Math.sin(i+T0*4)*4,by+fy*u*10-hh-4-Math.sin(u*PI)*20,3,u<.5?'#ffffff':P_[0])}}
  glow(x+fx*10,y-24,R*.62,'rgba(150,215,255,1)',.14*a)}
 g.globalAlpha=1}
function zMeteors(z,x,y,T0,a,part){const P_=pal('fire'),R=z.R,rr=rng(z.seed);
 if(part=='g'){disc(x,y,R,YK,'#2a0e06',.36*a);glow(x,y,R*1.2,'rgba(255,100,20,1)',.3*a*(.85+.15*Math.sin(T0*6)));ring(x,y,R,YK,P_[2],0,3,T0*.4,a*.85);ring(x,y,R*.93,YK,P_[1],0,2,-T0*.5,a*.5);
  g.save();g.globalAlpha=.8*a;g.strokeStyle='#ff6a1e';g.lineWidth=2;for(let q=0;q<7;q++){let ang=rr()*TAU,px=0,py=0;g.beginPath();g.moveTo(x,y);const L=R*(.4+rr()*.55);for(let s=0;s<L;s+=7){ang+=(rr()-.5)*.8;px+=Math.cos(ang)*7;py+=Math.sin(ang)*7*YK;g.lineTo(x+px,y+py)}g.stroke()}g.restore();
  if(z.mt){const cx=wxo(),cy=wyo();for(const m of z.mt){const k=(T0-m.t0)/m.d;if(k<0||k>=1)continue;const tx=m.tx-cx,ty=m.ty-cy;   /* aviso en el suelo: el círculo rojo se cierra hasta el impacto */
   ring(tx,ty,(m.big?46:30)*(1.35-.6*k),YK,'#ff4a14',0,2,0,a*(.25+.6*k));disc(tx,ty,(m.big?34:22)*(.5+k*.5),YK,'#1a0602',a*(.1+.22*k))}}}
 else if(z.mt){const cx=wxo(),cy=wyo();
  for(const m of z.mt){const k=(T0-m.t0)/m.d;if(k<0||k>=1)continue;const tx=m.tx-cx,ty=m.ty-cy,hs=m.big?16:10;
   for(let q=13;q>=0;q--){const kk=k-q*.03;if(kk<0)continue;const f=1-kk,hx=tx+120*f,hy=ty-330*f;g.globalAlpha=a*(1-q/14)*.95;sq(hx,hy,Math.max(3,hs-q*.62),q==0?'#fff7c2':q<3?P_[1]:q<7?P_[2]:P_[3]);
    if(q>3&&q%2==0){g.globalAlpha=a*(1-q/14)*.35;sq(hx+(q%4?4:-4),hy-q*.6,Math.max(3,hs*.5),'#3a2a22')}}   /* humo oscuro detrás */
   const hx=tx+120*(1-k),hy=ty-330*(1-k);glow(hx,hy,hs*4.4,'rgba(255,140,40,1)',.85*a);glow(hx,hy,hs*2,'rgba(255,240,170,1)',.7*a)}}
 g.globalAlpha=1}
function zRain(z,x,y,T0,a,part){const P_=pal('water'),N_=pal('nat'),R=z.R,rr=rng(z.seed);
 if(part=='g'){disc(x,y,R,YK,'#1b66cc',.22*a);disc(x,y,R*.75,YK,'#4db3ff',.14*a);ring(x,y,R,YK,P_[2],0,3,T0*.3,a*.9);ring(x,y,R*.92,YK,N_[2],0,2,-T0*.4,a*.6);
  for(let i=0;i<8;i++){const u=((T0*.8+i*.37)%1),bx=x+(rr()-.5)*R*1.5,by=y+(rr()-.5)*R*1.1*YK;ring(bx,by,6+u*16,YK,P_[1],0,2,0,a*(1-u)*.8)}}
 else{for(let i=0;i<Math.round(R/2.6);i++){const ph=rr()*3,sp=.9+rr()*.6,u=((T0*sp+ph)%1),bx=x+(rr()-.5)*R*1.9,by=y+(rr()-.5)*R*1.2*YK;g.globalAlpha=a*.85;g.fillStyle=P_[1];g.fillRect(Math.round(bx),Math.round(by-120+u*120),2,Math.round(8+u*4))}
  for(let i=0;i<12;i++){const ph=rr()*6,u=((T0*.5+ph)%1),bx=x+(rr()-.5)*R*1.5,by=y+(rr()-.5)*R*YK-u*44;g.globalAlpha=a*Math.sin(u*PI);sq(bx,by,i%3?3:5,i%2?'#aaffc4':'#fff');if(i%4==0){g.fillStyle='#7dff9c';g.fillRect(Math.round(bx-1),Math.round(by-4),2,8);g.fillRect(Math.round(bx-4),Math.round(by-1),8,2)}}}   /* cruces «+» de vida que suben */
 g.globalAlpha=1}
function zMoon(z,x,y,T0,a,part){const P_=pal('holy'),R=z.R,rr=rng(z.seed);
 if(part=='g'){disc(x,y,R,YK,'#9fb8ff',.2*a);disc(x,y,R*.7,YK,'#dfe8ff',.16*a);glow(x,y,R*1.15,'rgba(190,210,255,1)',.22*a);ring(x,y,R,YK,'#dfe8ff',0,3,T0*.35,a);ring(x,y,R*.62,YK,'#9fb8ff',0,3,-T0*.5,a*.8);
  g.save();g.translate(x,y);g.scale(1,YK);g.globalAlpha=.4*a;g.fillStyle='#f2f6ff';g.beginPath();g.arc(0,0,R*.4,PI*.5,PI*1.5,true);g.arc(-R*.13,0,R*.32,PI*1.5,PI*.5,false);g.closePath();g.fill();g.restore()}
 else{const H=230,wt=R*.34,wb=R*.82;
  g.save();g.globalCompositeOperation='lighter';
  for(let L=0;L<5;L++){const k=1-L*.19,gr=g.createLinearGradient(0,y-H,0,y+6);gr.addColorStop(0,'rgba(200,218,255,0)');gr.addColorStop(.5,'rgba(200,218,255,'+(.03+L*.006)+')');gr.addColorStop(.88,'rgba(220,232,255,'+(.04+L*.008)+')');gr.addColorStop(1,'rgba(235,242,255,0)');g.fillStyle=gr;g.globalAlpha=a;
   g.beginPath();g.moveTo(x-wt*k,y-H);g.lineTo(x+wt*k,y-H);g.lineTo(x+wb*k,y);g.ellipse(x,y,wb*k,wb*k*YK,0,0,PI);g.closePath();g.fill()}
  for(let i=0;i<6;i++){const o=(i-2.5)/2.5,sw=Math.sin(T0*.9+i*1.7)*.5+.5,gr=g.createLinearGradient(0,y-H,0,y);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.6,'rgba(255,255,255,'+(.05+.06*sw)+')');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.globalAlpha=a;const xt=x+o*wt*.8,xb=x+o*wb*.85;g.beginPath();g.moveTo(xt-4,y-H);g.lineTo(xt+4,y-H);g.lineTo(xb+9,y);g.lineTo(xb-9,y);g.closePath();g.fill()}
  g.restore();
  g.globalAlpha=a;for(let i=0;i<22;i++){const ph=rr()*6,u=((T0*.32+ph)%1),bx=x+(rr()-.5)*R*1.5+Math.sin(T0+ph)*6,by=y+(rr()-.5)*R*YK-u*90;g.globalAlpha=a*Math.sin(u*PI);sq(bx,by,i%4?3:5,i%2?'#ffffff':'#bcd0ff');if(i%5==0){g.fillStyle='#fff';g.fillRect(Math.round(bx-1),Math.round(by-4),2,8);g.fillRect(Math.round(bx-4),Math.round(by-1),8,2)}}}
 g.globalAlpha=1}
function zTree(z,x,y,T0,a,part){const P_=pal('nat'),R=z.R,rr=rng(z.seed),age=T0-z.t0,gr=Math.min(1,age/1.4);
 if(part=='g'){disc(x,y,R,YK,'#1f3a16',.38*a);disc(x,y,R*.75,YK,'#2f5a22',.3*a);glow(x,y,R*1.1,'rgba(120,255,150,1)',.2*a);ring(x,y,R,YK,P_[2],0,3,T0*.25,a);
  g.save();g.globalAlpha=.9*a;g.strokeStyle='#4a3020';g.lineWidth=3;for(let q=0;q<7;q++){let ang=q/7*TAU+.3,px=0,py=0;g.beginPath();g.moveTo(x,y);const L=R*.55*gr;for(let s=0;s<L;s+=6){ang+=(rr()-.5)*.5;px+=Math.cos(ang)*6;py+=Math.sin(ang)*6*YK;g.lineTo(x+px,y+py)}g.stroke()}g.restore()}
 else{const H=96*gr;
  for(let q=0;q<H;q+=3){const u=q/H,w=Math.round(13*(1-u*.45)+(u<.12?6:0));g.globalAlpha=a;g.fillStyle=q%6?'#5a3b22':'#6b4628';g.fillRect(Math.round(x-w/2+Math.sin(u*3+T0*.5)*1.5),Math.round(y-q),w,3)}
  const cx=x,cy=y-H-6;
  for(let i=0;i<54;i++){const an=rr()*TAU,d=Math.sqrt(rr())*R*.66*gr,bx=cx+Math.cos(an)*d+Math.sin(T0*1.2+i)*2,by=cy+Math.sin(an)*d*.6-Math.abs(Math.cos(an))*6,s=9+rr()*9;g.globalAlpha=a*.88;g.fillStyle=i%3==0?P_[1]:i%3==1?P_[2]:P_[3];g.fillRect(Math.round(bx-s/2),Math.round(by-s/2),Math.round(s),Math.round(s*.8))}
  for(let i=0;i<10;i++){const ph=rr()*TAU;glow(cx+Math.cos(ph)*R*.45*gr,cy+Math.sin(ph)*R*.26,9,'rgba(255,240,150,1)',.55*a*(.5+.5*Math.sin(T0*3+i)))}
  for(let i=0;i<16;i++){const ph=rr()*5,u=((T0*.45+ph)%1),bx=cx+(rr()-.5)*R*1.3+Math.sin(T0+ph)*8,by=cy+u*(H+10);g.globalAlpha=a*(1-u*.7);sq(bx,by,i%3==0?5:3,i%2?'#8be36a':'#e9f7a0')}
  for(let i=0;i<10;i++){const ph=rr()*6,u=((T0*.5+ph)%1),bx=x+(rr()-.5)*R*1.4,by=y+(rr()-.5)*R*YK-u*50;g.globalAlpha=a*Math.sin(u*PI);sq(bx,by,3,'#aaffc4')}}
 g.globalAlpha=1}
function zSpores(z,x,y,T0,a,part){const P_=pal('poison'),R=z.R,rr=rng(z.seed),age=T0-z.t0,rem=z.dur-age,sw=rem<1.1?1+(1.1-rem)*.7:1;
 if(part=='g'){disc(x,y,R,YK,'#2e4a10',.44*a);disc(x,y,R*.6,YK,'#4a7a1a',.32*a);ring(x,y,R,YK,P_[1],0,3,T0*.3,a*.85);ring(x,y,R*.62,YK,P_[0],0,3,-T0*.4,a*.45);if(rem<1.1)glow(x,y,R*1.05,'rgba(214,92,255,1)',.26*a*(.5+.5*Math.sin(T0*30)))}
 else{const n=Math.max(9,Math.round(R/9)),L=[];
  for(let i=0;i<n;i++){const an=rr()*TAU,d=Math.sqrt(rr())*R*.82;L.push({bx:x+Math.cos(an)*d,by:y+Math.sin(an)*d*YK,ph:rr()*.7,sz:15+rr()*15,i})}
  L.sort((p,q)=>p.by-q.by);
  for(const t of L){const up=cl((age-t.ph)*2.2,0,1),sz=t.sz*up*sw*(rem<1.1?1+Math.sin(T0*34)*.07:1),bx=t.bx,by=t.by,i=t.i;if(sz<1)continue;
   g.globalAlpha=a*.4*up;g.fillStyle='#10200a';g.beginPath();g.ellipse(bx,by+1,sz*.7,sz*.22,0,0,TAU);g.fill();
   glow(bx,by-sz*.85,sz*1.9,i%2?'rgba(160,255,60,1)':'rgba(214,92,255,1)',(.3+(rem<1.1?.25:0))*a*up);
   g.globalAlpha=a;g.fillStyle='#e9e2c4';g.fillRect(Math.round(bx-sz*.17),Math.round(by-sz*.8),Math.max(3,Math.round(sz*.34)),Math.round(sz*.8));g.fillStyle='#bdb494';g.fillRect(Math.round(bx+sz*.04),Math.round(by-sz*.8),Math.max(1,Math.round(sz*.13)),Math.round(sz*.8));
   g.fillStyle=i%2?'#a2ff3c':'#d65cff';g.beginPath();g.ellipse(bx,by-sz*.85,sz*.68,sz*.44,0,PI,TAU);g.fill();g.fillStyle=i%2?'#6fc21e':'#9a2fc4';g.beginPath();g.ellipse(bx,by-sz*.85,sz*.68,sz*.1,0,0,PI);g.fill();
   g.fillStyle='#fff';g.fillRect(Math.round(bx-sz*.3),Math.round(by-sz*1.1),3,3);g.fillRect(Math.round(bx+sz*.14),Math.round(by-sz*1.0),3,3);g.fillRect(Math.round(bx-sz*.02),Math.round(by-sz*1.22),2,2)}
  for(let i=0;i<Math.round(R/4);i++){const ph=rr()*6,u=((T0*.4+ph)%1),bx=x+(rr()-.5)*R*1.6,by=y+(rr()-.5)*R*YK*1.1-u*58;g.globalAlpha=a*(1-u)*.85;sq(bx,by,i%3?3:5,i%2?P_[0]:P_[1])}}
 g.globalAlpha=1}
function zSwarm(z,x,y,T0,a,part){const P_=pal('poison'),R=z.R,rr=rng(z.seed);
 if(part=='g'){disc(x,y,R,YK,'#2a3a0c',.3*a);disc(x,y,R*.7,YK,'#3a4a10',.2*a);ring(x,y,R,YK,P_[1],0,3,T0*.2,a*.6);
  for(let i=0;i<14;i++){const ph=rr()*TAU,an=ph+T0*(.5+rr()*.6),d=R*(.2+.6*rr());g.globalAlpha=a*.3;sq(x+Math.cos(an)*d,y+Math.sin(an)*d*YK+2,5,'#000')}}
 else{glow(x,y-14,R*.95,'rgba(210,225,80,1)',.13*a);
  const n=Math.max(40,Math.round(R*.9));
  for(let i=0;i<n;i++){const ph=rr()*TAU,sp=2.2+rr()*3.4,an=ph+T0*sp+Math.sin(T0*1.9+i)*1.4,d=R*(.12+.82*Math.abs(Math.sin(T0*.75+ph*3.1))),bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d*YK-12-Math.sin(T0*5.5+i)*7-Math.abs(Math.sin(ph))*18,fl=(Math.floor(T0*34+i)&1);
   g.globalAlpha=a*.35;g.fillStyle='#f3e56a';g.fillRect(Math.round(bx-Math.cos(an)*5),Math.round(by+Math.sin(an)*2),2,2);
   g.globalAlpha=a;g.fillStyle='#17110a';g.fillRect(Math.round(bx-2),Math.round(by-1),5,3);g.fillStyle='#f3d23a';g.fillRect(Math.round(bx-1),Math.round(by-1),1,3);g.fillRect(Math.round(bx+1),Math.round(by-1),1,3);
   g.fillStyle=fl?'#ffffff':'#cfd8e8';g.fillRect(Math.round(bx-1),Math.round(by-3-fl),2,2);g.fillRect(Math.round(bx+1),Math.round(by-3-fl),2,2)}}
 g.globalAlpha=1}
function zLeaves(z,x,y,T0,a,part){const P_=pal('wind'),R=z.R,rr=rng(z.seed),cols=['#58b846','#8be36a','#d4b13a','#a8742c','#3f8a34','#e07a2a'];
 if(part=='g'){disc(x,y,R*.9,YK,'#2f5a22',.24*a);ring(x,y,R*.85,YK,'#8be36a',0,3,T0*2.6,a*.8);ring(x,y,R*.55,YK,'#d4b13a',0,3,-T0*3.2,a*.6);
  for(let i=0;i<20;i++){const an=T0*4+i/20*TAU;g.globalAlpha=a*.6;sq(x+Math.cos(an)*R*.7,y+Math.sin(an)*R*.7*YK,5,i%2?'#a8742c':'#58b846')}}
 else{const H=118,n=Math.max(150,Math.round(R*2.4));
  g.save();g.lineWidth=2;for(let b=0;b<4;b++){const u=.2+b*.24,rad=R*(.16+.84*Math.pow(u,.8))*1.02;g.globalAlpha=a*.3;g.strokeStyle=b%2?'#d9ffc4':'#9ee08a';g.beginPath();g.ellipse(x,y+2-u*H,rad,rad*YK*.9,0,T0*(3-b*.4)%TAU,T0*(3-b*.4)%TAU+PI*1.3);g.stroke()}g.restore();
  for(let j=0;j<n;j++){const ph=rr(),u=((j/n)+T0*.3)%1,ang=T0*(3.4-u*1.4)+j*2.3999,rad=R*(.16+.84*Math.pow(u,.8)),bx=x+Math.cos(ang)*rad,by=y+2-u*H+Math.sin(ang)*rad*YK*.9,sz=(j%5==0)?11:(j%2)?8:6,back=Math.sin(ang)<0,w=Math.max(3,sz-3);
   g.globalAlpha=a*(back?.6:1);g.fillStyle=cols[j%6];g.fillRect(Math.round(bx),Math.round(by),sz,w);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(Math.round(bx),Math.round(by+w-1),sz,1);
   g.fillStyle='#fff';g.globalAlpha=a*.4*(back?.5:1);g.fillRect(Math.round(bx+1),Math.round(by),Math.max(2,sz>>1),1)}
  for(let i=0;i<12;i++){const an=T0*2.6+i/12*TAU;g.globalAlpha=a*.45;sq(x+Math.cos(an)*R*.92,y+Math.sin(an)*R*.92*YK-3,7,P_[1])}}
 g.globalAlpha=1}
function zWrath(z,x,y,T0,a,part){const P_=pal('nat'),R=z.R,rr=rng(z.seed),age=T0-z.t0;
 if(part=='g'){disc(x,y,R,YK,'#2a1e12',.42*a);disc(x,y,R*.7,YK,'#1f3a16',.28*a);ring(x,y,R,YK,'#7a5a30',0,3,0,a);ring(x,y,R*.88,YK,P_[2],0,2,T0*.4,a*.6);
  g.save();g.globalAlpha=.8*a;g.strokeStyle='#120a04';g.lineWidth=2;for(let q=0;q<9;q++){let ang=rr()*TAU,px=0,py=0;g.beginPath();g.moveTo(x,y);const L=R*(.45+rr()*.5);for(let s=0;s<L;s+=7){ang+=(rr()-.5)*.7;px+=Math.cos(ang)*7;py+=Math.sin(ang)*7*YK;g.lineTo(x+px,y+py)}g.stroke()}g.restore()}
 else{const n=Math.max(10,Math.round(R/6.5)),L=[];
  for(let i=0;i<n;i++){const an=rr()*TAU,d=Math.sqrt(rr())*R*.9;L.push({bx:x+Math.cos(an)*d,by:y+Math.sin(an)*d*YK,ph:rr()*.9,hh0:56+rr()*74,lean:(rr()-.5)*34,wb:11+rr()*6,i})}
  L.sort((p,q)=>p.by-q.by);
  for(const t of L){const up=cl((age-t.ph*.3)*2.4,0,1),hh=t.hh0*up*(1+.05*Math.sin(T0*3+t.ph*7)),wob=Math.sin(T0*1.8+t.ph*5)*2.5;
   g.globalAlpha=a*.5;g.fillStyle='#2a1e12';g.fillRect(Math.round(t.bx-t.wb*.8),Math.round(t.by-3),Math.round(t.wb*1.6),5);
   for(let q=0;q<hh;q+=3){const u=q/hh,w=Math.max(2,Math.round(t.wb*(1-u*.92))),ox=t.lean*u*u+wob*u,wx=Math.round(t.bx+ox-w/2),wy=Math.round(t.by-q);g.globalAlpha=a;
    g.fillStyle=u<.5?'#4a3020':u<.82?'#6b4628':'#c9b48a';g.fillRect(wx,wy,w,3);g.fillStyle=u<.8?'#8a5e36':'#efe3c0';g.fillRect(wx,wy,Math.max(1,Math.round(w*.3)),3);
    if(q%12==0&&u>.12&&u<.8){g.fillStyle=P_[2];g.fillRect(Math.round(t.bx+ox+(t.i%2?w/2:-w/2-5)),wy,5,3);g.fillStyle=P_[1];g.fillRect(Math.round(t.bx+ox+(t.i%2?w/2+2:-w/2-3)),wy-2,2,2)}}}
  g.globalAlpha=a*.5;for(let i=0;i<10;i++){const ph=rr()*5,u=((T0*.7+ph)%1);sq(x+(rr()-.5)*R*1.6,y+(rr()-.5)*R*YK-u*22,6,'#c8b89a')}}
 g.globalAlpha=1}
/* Cólera del bosque: un círculo de árboles que se alza, con raíces que azotan en el centro y hojas que caen */
function zGrove(z,x,y,T0,a,part){const P_=pal('nat'),R=z.R,rr=rng(z.seed),age=T0-z.t0,gr=cl(age/.9,0,1);
 if(part=='g'){disc(x,y,R,YK,'#1f3a16',.42*a);disc(x,y,R*.72,YK,'#2f5a22',.3*a);glow(x,y,R*1.05,'rgba(120,255,150,1)',.14*a);ring(x,y,R,YK,P_[2],0,3,T0*.25,a);ring(x,y,R*.9,YK,'#7a5a30',0,2,-T0*.2,a*.6);
  g.save();g.globalAlpha=.9*a;g.strokeStyle='#3a2616';g.lineWidth=4;for(let q=0;q<7;q++){let ang=q/7*TAU+T0*.15,px=0,py=0;g.beginPath();g.moveTo(x,y);const L=R*.6*gr;for(let s=0;s<L;s+=6){ang+=Math.sin(s*.08+q+T0*1.5)*.18;px+=Math.cos(ang)*6;py+=Math.sin(ang)*6*YK;g.lineTo(x+px,y+py)}g.stroke()}g.restore()}
 else{const n=Math.max(6,Math.round(R/26)),L=[];
  for(let i=0;i<n;i++){const an=i/n*TAU+.4,d=R*.86;L.push({bx:x+Math.cos(an)*d,by:y+Math.sin(an)*d*YK,h:(86+rr()*34)*gr,s:i})}
  L.sort((p,q)=>p.by-q.by);
  for(const t of L){for(let q=0;q<t.h;q+=3){const w=Math.round(12-q/t.h*3);g.globalAlpha=a;g.fillStyle=q%6?'#4a3020':'#5a3b22';g.fillRect(Math.round(t.bx-w/2+Math.sin(q*.04+t.s)*1.5),Math.round(t.by-q),w,3);g.fillStyle='#7a5a38';g.fillRect(Math.round(t.bx-w/2+Math.sin(q*.04+t.s)*1.5),Math.round(t.by-q),2,3)}
   const cx_=t.bx,cy_=t.by-t.h-6;for(let k=0;k<26;k++){const an=(k*2.4+t.s)%TAU,d=14+((k*53)%17)*1.6,bx=cx_+Math.cos(an)*d+Math.sin(T0*1.3+k)*1.5,by=cy_+Math.sin(an)*d*.55,sz=8+((k*7)%7);g.globalAlpha=a*.92;g.fillStyle=k%3==0?P_[1]:k%3==1?P_[2]:P_[3];g.fillRect(Math.round(bx-sz/2),Math.round(by-sz/2),sz,Math.round(sz*.8))}}
  for(let i=0;i<22;i++){const ph=rr()*5,u=((T0*.4+ph)%1),bx=x+(rr()-.5)*R*1.5+Math.sin(T0*1.1+ph)*10,by=y-110+u*110+Math.sin(T0*2+ph)*4;g.globalAlpha=a*(1-u*.6);sq(bx,by,i%3==0?5:4,['#58b846','#8be36a','#d4b13a'][i%3])}}
 g.globalAlpha=1}
function zWisps(z,x,y,T0,a,part){const R=z.R;
 if(part=='g'){disc(x,y,R,YK,'#08201c',.3*a);glow(x,y,R,'rgba(90,255,200,1)',.2*a);ring(x,y,R,YK,'#7dffd8',0,3,T0*.4,a*.8);ring(x,y,R*.7,YK,'#2fd0a8',0,3,-T0*.6,a*.6)}
 else{const n=7;for(let i=0;i<n;i++){const an=T0*(.9+i*.05)+i/n*TAU,d=R*(.45+.3*Math.sin(T0*.7+i*2)),bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d*YK-16+Math.sin(T0*3+i)*6;
   glow(bx,by,26,'rgba(80,255,200,1)',.55*a);glow(bx,by,12,'rgba(220,255,240,1)',.7*a);
   for(let q=0;q<6;q++){g.globalAlpha=a*(1-q/6)*.8;sq(bx-Math.cos(an+PI/2)*q*3,by+q*3+Math.sin(an)*q,5-Math.min(3,q*.6),q<2?'#eafff7':'#5fffd0')}}}
 g.globalAlpha=1}
Object.assign(ZK,{vortex:zVortex,wave:zWave,meteors:zMeteors,rain:zRain,moon:zMoon,tree:zTree,spores:zSpores,swarm:zSwarm,leaves:zLeaves,wrath:zWrath,grove:zGrove,wisps:zWisps});

/* ═════════ v600 · DIBUJOS NUEVOS DE ZONA: Sanador (luz) y Monje (chi) ═════════ */
const qpl=(x,y,s,c)=>{g.fillStyle=c;const t=Math.max(2,(s/3)|0);g.fillRect(Math.round(x-s/2),Math.round(y-t/2),s,t);g.fillRect(Math.round(x-t/2),Math.round(y-s/2),t,s)};   /* cruz «+» de curación */
function qBeam(x,y,H,w,al,rgb){g.save();g.globalCompositeOperation='lighter';
 for(let L=0;L<3;L++){const k=1-L*.28,gr=g.createLinearGradient(0,y-H,0,y);gr.addColorStop(0,'rgba('+rgb+',0)');gr.addColorStop(.45,'rgba('+rgb+','+(.05+L*.035)+')');gr.addColorStop(1,'rgba('+rgb+','+(.16+L*.09)+')');g.fillStyle=gr;g.globalAlpha=al;
  g.beginPath();g.moveTo(x-w*k,y-H);g.lineTo(x+w*k,y-H);g.lineTo(x+w*k,y);g.ellipse(x,y,w*k,w*k*YK,0,0,PI);g.closePath();g.fill()}
 g.restore()}
const qph=(z,T0)=>{const f=Math.min(.5,z.tk),p=((T0-z.t0-f)/Math.max(.1,z.tk))%1;return p<0?p+1:p};   /* fase (0→1) del pulso de la zona */
function qStar(R,rot,sc,col,lw,al){g.save();g.rotate(rot);g.strokeStyle=col;g.lineWidth=lw;g.globalAlpha=al;for(let t=0;t<2;t++){g.beginPath();for(let k=0;k<3;k++){const an=(k/3+t/6)*TAU-PI/2,px=Math.cos(an)*R*sc,py=Math.sin(an)*R*sc;k?g.lineTo(px,py):g.moveTo(px,py)}g.closePath();g.stroke()}g.restore()}

/* ——— SANADOR ——— */
function zCircle(z,x,y,T0,a,part){const P_=pal('holy'),R=z.R,rr=rng(z.seed),age=T0-z.t0,ph=qph(z,T0),pu=.5+.5*Math.sin(T0*3),op=cl(age/.7,0,1);
 if(part=='g'){disc(x,y,R,YK,'#fff6c0',.24*a);disc(x,y,R*.62,YK,'#ffe27a',.16*a);glow(x,y,R*1.15,'rgba(255,225,130,1)',(.28+.12*pu)*a);
  ring(x,y,R,YK,P_[1],0,3,T0*.4,a);ring(x,y,R*.9,YK,P_[2],0,2,-T0*.3,a*.8);
  g.save();g.translate(x,y);g.scale(1,YK);qStar(R,T0*.3,.84*op,P_[1],2,.9*a);g.strokeStyle=P_[2];g.lineWidth=1.5;g.globalAlpha=.8*a;g.beginPath();g.arc(0,0,R*.5*op,0,TAU);g.stroke();
  g.rotate(-T0*.65);g.fillStyle=P_[0];g.globalAlpha=.8*a;for(let k=0;k<12;k++){const an=k/12*TAU;g.fillRect(Math.round(Math.cos(an)*R*.66-2),Math.round(Math.sin(an)*R*.66-2),4,4)}g.restore();
  ring(x,y,R*(.15+.85*ph),YK,'#ffffff',0,3,0,a*(1-ph)*.85)}
 else{const n=Math.max(8,Math.round(R/9));
  for(let i=0;i<n;i++){const an=rr()*TAU,d=Math.sqrt(rr())*R*.85,u=((T0*.45+rr()*5)%1),bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d*YK-u*70;g.globalAlpha=a*Math.sin(u*PI)*.95;if(i%3==0)qpl(bx,by,7,i%2?P_[0]:'#d8ffd0');else sq(bx,by,i%2?3:4,i%2?P_[0]:P_[1])}
  for(let i=0;i<6;i++){const an=i/6*TAU+T0*.15,bx=x+Math.cos(an)*R*.84,by=y+Math.sin(an)*R*.84*YK,hh=(46+Math.sin(T0*2+i)*10)*op;g.globalAlpha=.35*a;for(let k=0;k<hh;k+=3){g.fillStyle=k<hh*.5?P_[0]:P_[1];g.fillRect(Math.round(bx-2),Math.round(by-k),4,3)}}}
 g.globalAlpha=1}
function zPillar(z,x,y,T0,a,part){const P_=pal('holy'),R=z.R,rr=rng(z.seed),age=T0-z.t0,ph=qph(z,T0),fl=Math.pow(1-ph,2.2),gw=cl(age/.25,0,1);
 if(part=='g'){disc(x,y,R,YK,'#fff2a8',.2*a);glow(x,y,R*1.5,'rgba(255,236,150,1)',(.3+.4*fl)*a*gw);ring(x,y,R,YK,P_[2],0,3,T0*.8,a);ring(x,y,R*(.25+.75*ph),YK,'#ffffff',0,3,0,a*(1-ph));
  g.save();g.translate(x,y);g.scale(1,YK);qStar(R,-T0*.5,.75,P_[1],2,.7*a);g.restore()}
 else{const H=330,w=R*.34*(1+.35*fl);
  qBeam(x,y,H,w,a*gw*.75,'255,236,150');qBeam(x,y,H,w*.4,a*gw*(.5+.3*fl),'255,255,235');
  for(let i=0;i<16;i++){const u=((T0*.9+rr()*3)%1),side=rr()*2-1;g.globalAlpha=a*(1-u)*.9;sq(x+side*w*(1.1-u*.3),y-u*H*.8,i%3?3:5,i%2?P_[0]:P_[1])}
  glow(x,y-6,R*.8,'rgba(255,245,200,1)',(.16+.26*fl)*a)}
 g.globalAlpha=1}
function zChains(z,x,y,T0,a,part){const P_=pal('holy'),R=z.R,age=T0-z.t0,gr=cl(age/.6,0,1),N=7,kx=x,ky=y-4;
 /* enemigos dentro de la zona (hasta 8): las cadenas se les enroscan de verdad y llevan un anillo de eslabones en los pies */
 const en=[];try{for(const e of NR){if(e.dead>0)continue;const dx=e.x-z.x,dy=e.y-z.y;if(dx*dx+dy*dy<R*R*1.05){en.push([x+dx,y+dy]);if(en.length>=8)break}}}catch(e){}
 const link=(px,py,an,face)=>{g.save();g.translate(Math.round(px),Math.round(py));g.rotate(an);
  if(face){g.lineWidth=3.6;g.strokeStyle='#4a3006';g.beginPath();g.ellipse(0,0,5.8,3.5,0,0,TAU);g.stroke();g.lineWidth=1.9;g.strokeStyle=P_[2];g.beginPath();g.ellipse(0,0,5.8,3.5,0,0,TAU);g.stroke();g.fillStyle='rgba(255,255,255,.85)';g.fillRect(-3.6,-2.6,2.2,1)}
  else{g.fillStyle='#4a3006';g.fillRect(-4.4,-2.1,8.8,4.2);g.fillStyle=P_[1];g.fillRect(-3.6,-1.3,7.2,2.6);g.fillStyle=P_[0];g.fillRect(-3.2,-1.3,3,1.1)}
  g.restore()};
 if(part=='g'){disc(x,y,R,YK,'#ffe9a0',.16*a);glow(x,y,R*1.1,'rgba(255,214,110,1)',.24*a);ring(x,y,R,YK,P_[2],0,3,T0*.35,a);ring(x,y,R*.7,YK,P_[1],0,2,-T0*.5,a*.7);
  for(let i=0;i<N;i++){const an=i/N*TAU+.3,bx=x+Math.cos(an)*R*.86,by=y+Math.sin(an)*R*.86*YK;glow(bx,by,14,'rgba(255,230,140,1)',.6*a);sq(bx,by,7,'#4a3006');sq(bx,by,5,P_[1]);sq(bx,by,2,'#ffffff')}
  for(const e of en){const ex=e[0],fy=e[1]+8,rad=15+Math.sin(T0*3)*1.5;glow(ex,fy,24,'rgba(255,230,140,1)',.4*a*gr);
   for(let k=0;k<9;k++){const an=k/9*TAU+T0*.9;g.globalAlpha=a*gr;link(ex+Math.cos(an)*rad,fy+Math.sin(an)*rad*.5,an+PI/2,k%2)}}}
 else{const L=[];for(let i=0;i<N;i++){const an=i/N*TAU+.3;L.push({an,by:y+Math.sin(an)*R*.86*YK})}L.sort((p,q)=>p.by-q.by);
  for(const c of L){const bx=x+Math.cos(c.an)*R*.86,by=c.by;let tx=kx,ty=ky;
   if(en.length){let bd=1e9;for(const e of en){const d=(e[0]-bx)*(e[0]-bx)+(e[1]-by)*(e[1]-by);if(d<bd){bd=d;tx=e[0];ty=e[1]-8}}}
   const n=13,Hh=R*.2;let pxp=bx,pyp=by;
   for(let k=1;k<=n;k++){const u=k/n*gr,px=bx+(tx-bx)*u+Math.sin(T0*2+c.an*3+k*.6)*1.3,py=by+(ty-by)*u-Math.sin(u*PI)*Hh+Math.sin(T0*2.3+k*.7)*.9,an=Math.atan2(py-pyp,px-pxp);g.globalAlpha=a;link((px+pxp)/2,(py+pyp)/2,an,k%2);pxp=px;pyp=py}}
  if(!en.length){const pu=.6+.4*Math.sin(T0*4);glow(kx,ky,R*.3,'rgba(255,230,140,1)',.5*a*gr*pu);g.globalAlpha=a*gr;qpl(kx,ky,12+Math.round(pu*6),'#fff7c8');sq(kx,ky,6,'#ffffff')}}
 g.globalAlpha=1}
function zFountain(z,x,y,T0,a,part){const P_=pal('water'),R=z.R,rr=rng(z.seed),age=T0-z.t0,gr=cl(age/.6,0,1);
 if(part=='g'){disc(x,y,R*.95,YK,'#2a7fd0',.3*a);disc(x,y,R*.7,YK,'#6ad0ff',.22*a);glow(x,y,R*1.1,'rgba(120,210,255,1)',.26*a);ring(x,y,R*.95,YK,P_[1],0,3,T0*.3,a);
  for(let k=0;k<3;k++){const u=((T0*.45+k/3)%1);ring(x,y,R*.9*u,YK,P_[0],0,2,0,a*(1-u)*.8)}
  disc(x,y+3,R*.2,YK,'#7a7f88',.9*a);disc(x,y,R*.17,YK,'#3fa6e8',.95*a)}
 else{const n=Math.max(26,Math.round(R*.55)),top=18*gr;
  g.globalAlpha=a;g.fillStyle='#9aa0aa';g.fillRect(Math.round(x-5),Math.round(y-top),10,Math.round(top));g.fillStyle='#c8ced8';g.fillRect(Math.round(x-5),Math.round(y-top),3,Math.round(top));
  for(let i=0;i<n;i++){const an=rr()*TAU,sp=.45+rr()*.55,ph2=rr(),u=((T0*.8+ph2)%1)*gr,hh=44+60*sp,d=R*.82*sp,bx=x+Math.cos(an)*d*u,by=y-top*(1-u)+Math.sin(an)*d*u*YK*.9-4*u*(1-u)*hh;
   g.globalAlpha=a*(u>.02?1:0);sq(bx,by,i%4?3:4,i%3==0?P_[0]:i%2?P_[1]:P_[2])}
  for(let i=0;i<5;i++){const u=((T0*.38+rr()*4)%1),bx=x+(rr()-.5)*R*1.3,by=y+(rr()-.5)*R*YK*1.1-u*60;g.globalAlpha=a*Math.sin(u*PI);qpl(bx,by,7,i%2?'#d8ffd0':'#ffffff')}}
 g.globalAlpha=1}
function zWings(z,x,y,T0,a,part){const P_=pal('holy'),R=z.R,rr=rng(z.seed),age=T0-z.t0,ph=qph(z,T0),ph2=(ph+.5)%1,op=cl(age/.5,0,1),fl=Math.sin(T0*2.4)*.16,S=Math.min(1.3,.55+R/170);
 if(part=='g'){disc(x,y,R,YK,'#fff6c0',.16*a);glow(x,y,R,'rgba(255,240,180,1)',.22*a);ring(x,y,R*(.2+.8*ph),YK,'#ffffff',0,3,0,a*(1-ph)*.9);ring(x,y,R*(.2+.8*ph2),YK,P_[1],0,2,0,a*(1-ph2)*.7);ring(x,y,R,YK,P_[2],0,3,T0*.6,a*.8)}
 else{const sy=y-34*S;glow(x,sy,90*S,'rgba(255,240,180,1)',.4*a*op);
  for(let s=-1;s<=1;s+=2){const sx=x+s*8*S,cx=sx+s*38*S,cy=sy-54*S-fl*70*S,wx=sx+s*(70+22*op)*S,wy=sy-26*S-fl*110*S,A=u=>[(1-u)*(1-u)*sx+2*u*(1-u)*cx+u*u*wx,(1-u)*(1-u)*sy+2*u*(1-u)*cy+u*u*wy];
   for(let row=0;row<2;row++){const k=row?.55:1;
    for(let j=0;j<10;j++){const u=j/9,p=A(u),phi=-.15+u*.85+fl*.6,dx=s*Math.sin(phi),dy=Math.cos(phi),len=(30+42*Math.sin(u*PI*.8+.25))*S*op*k,tx=p[0]+dx*len,ty=p[1]+dy*len,px=-dy*(row?3:4.6),py=dx*(row?3:4.6);
     g.globalAlpha=a*.97;g.fillStyle=row?(j%2?'#fff4d0':'#ffffff'):(j%2?'#ffffff':'#fdf3d2');g.beginPath();g.moveTo(p[0]+px,p[1]+py);g.lineTo(tx,ty);g.lineTo(p[0]-px,p[1]-py);g.closePath();g.fill();
     g.strokeStyle=P_[2];g.lineWidth=1;g.globalAlpha=a*.65;g.stroke()}}
   g.lineCap='round';g.strokeStyle=P_[3];g.lineWidth=6;g.globalAlpha=a;g.beginPath();g.moveTo(sx,sy);g.quadraticCurveTo(cx,cy,wx,wy);g.stroke();g.strokeStyle=P_[1];g.lineWidth=3;g.stroke();g.strokeStyle='#ffffff';g.lineWidth=1;g.stroke()}
  glow(x,sy+10*S,20*S,'rgba(255,250,220,1)',.9*a*op);g.globalAlpha=a*op;sq(x,sy+10*S,8,'#ffffff');
  g.strokeStyle=P_[1];g.lineWidth=2;g.globalAlpha=a*op*.9;g.beginPath();g.ellipse(x,sy-12*S,13*S,4*S,0,0,TAU);g.stroke();   /* aureola */
  for(let i=0;i<12;i++){const u=((T0*.4+rr()*3)%1),bx=x+(rr()*2-1)*R*.9+Math.sin(T0*2+i)*8,by=y-70*S+u*(70*S+14);g.globalAlpha=a*Math.sin(u*PI)*.9;sq(bx,by,i%3?3:4,i%2?'#ffffff':P_[1])}}
 g.globalAlpha=1}
function zSun(z,x,y,T0,a,part){const P_=pal('holy'),R=z.R,rr=rng(z.seed),age=T0-z.t0,ph=qph(z,T0),gr=cl(age/.7,0,1),fl=Math.pow(1-ph,2);
 if(part=='g'){disc(x,y,R,YK,'#3a2406',.22*a);disc(x,y,R,YK,'#ffd23a',.1*a);glow(x,y,R*1.2,'rgba(255,200,70,1)',(.2+.2*fl)*a);ring(x,y,R,YK,P_[2],0,3,T0*.5,a);
  g.save();g.translate(x,y);g.scale(1,YK);g.strokeStyle=P_[1];g.lineWidth=2;g.globalAlpha=.55*a;for(let i=0;i<20;i++){const an=i/20*TAU+T0*.2,r0=R*.25,r1=R*(.6+.38*(i%2));g.beginPath();g.moveTo(Math.cos(an)*r0,Math.sin(an)*r0);g.lineTo(Math.cos(an)*r1,Math.sin(an)*r1);g.stroke()}g.restore()}
 else{const sr=Math.min(34,R*.2),hh=Math.min(150,R*.9)*gr,sy=y-hh;
  qBeam(x,y,hh,sr*.7,a*.9,'255,214,90');glow(x,sy,sr*4.2,'rgba(255,200,60,1)',.5*a);glow(x,sy,sr*2.2,'rgba(255,245,190,1)',.7*a);
  g.save();g.translate(x,sy);g.lineCap='round';for(let i=0;i<18;i++){const an=i/18*TAU+T0*.35,len=sr*(.9+.8*(.5+.5*Math.sin(T0*3+i*1.7)));g.globalAlpha=a*.85;g.strokeStyle=i%2?P_[1]:P_[2];g.lineWidth=i%3?2:3;g.beginPath();g.moveTo(Math.cos(an)*sr*.95,Math.sin(an)*sr*.95);g.lineTo(Math.cos(an)*(sr+len),Math.sin(an)*(sr+len));g.stroke()}
  g.globalAlpha=a;g.fillStyle='#fff6c8';g.beginPath();g.arc(0,0,sr,0,TAU);g.fill();g.fillStyle='#ffd23a';g.beginPath();g.arc(0,0,sr*.78,0,TAU);g.fill();g.fillStyle='#fffbe0';g.beginPath();g.arc(-sr*.12,-sr*.12,sr*.5,0,TAU);g.fill();g.restore();
  for(let i=0;i<14;i++){const u=((T0*.55+rr()*3)%1),bx=x+(rr()-.5)*R*1.5,by=y+(rr()-.5)*R*YK*1.2-u*90;g.globalAlpha=a*(1-u);sq(bx,by,i%3?3:4,i%2?P_[0]:'#ff9a2a')}}
 g.globalAlpha=1}
function zDove(z,x,y,T0,a,part){const P_=pal('holy'),R=z.R,rr=rng(z.seed),age=T0-z.t0,ph=qph(z,T0),op=cl(age/.5,0,1),N=7;
 if(part=='g'){disc(x,y,R,YK,'#fff6c0',.2*a);glow(x,y,R*1.2,'rgba(255,240,180,1)',.3*a);ring(x,y,R,YK,P_[1],0,3,T0*.45,a);ring(x,y,R*(.15+.85*ph),YK,'#ffffff',0,3,0,a*(1-ph)*.9)}
 else{qBeam(x,y,130*op,R*.16,a*.55,'255,240,190');
  const L=[];for(let i=0;i<N;i++){const an=T0*1.1+i/N*TAU,rad=R*(.62+.12*Math.sin(i*2.3));L.push({an,i,bx:x+Math.cos(an)*rad,by:y+Math.sin(an)*rad*YK-34-8*Math.sin(T0*2+i)})}
  L.sort((p,q)=>p.by-q.by);
  for(const d of L){const fl=.5+.5*Math.sin(T0*11+d.i*1.7),dir=-Math.sin(d.an)>=0?1:-1,wy=3+10*fl;
   glow(d.bx,d.by,16,'rgba(255,245,200,1)',.45*a*op);g.save();g.translate(d.bx,d.by);g.scale(dir*op,op);g.globalAlpha=a;
   g.fillStyle='#e8eef8';g.beginPath();g.moveTo(-5,-1);g.lineTo(-wy*.5-9,-wy-2);g.lineTo(5,-wy*.8-2);g.lineTo(3,-1);g.closePath();g.fill();   /* ala de atrás */
   g.fillStyle='#ffffff';g.beginPath();g.ellipse(0,0,8,4,0,0,TAU);g.fill();g.beginPath();g.arc(8,-2,3.2,0,TAU);g.fill();g.beginPath();g.moveTo(-6,0);g.lineTo(-14,-3);g.lineTo(-13,3);g.closePath();g.fill();
   g.fillStyle='#ffb347';g.fillRect(10,-3,3,1.5);g.fillStyle='#223';g.fillRect(8,-3,1.5,1.5);
   g.fillStyle='#ffffff';g.beginPath();g.moveTo(-4,-1);g.lineTo(-wy*.5-12,-wy-4);g.lineTo(6,-wy*.9-3);g.lineTo(4,-1);g.closePath();g.fill();g.strokeStyle='#cdd6e6';g.lineWidth=1;g.stroke();   /* ala de delante */
   g.restore()}
  for(let i=0;i<9;i++){const u=((T0*.35+rr()*3)%1),bx=x+(rr()-.5)*R*1.6+Math.sin(T0*2+i)*6,by=y-90+u*95;g.globalAlpha=a*Math.sin(u*PI)*.9;if(i%3==0)qpl(bx,by,7,'#d8ffd0');else sq(bx,by,i%2?3:4,'#ffffff')}}
 g.globalAlpha=1}
function qJB(z,x,y,T0,a,part){const R=z.R,P=.5,N=7;
 for(let i=0;i<N;i++){const t=T0+i*P/N,c=Math.floor(t/P),k=(t-c*P)/P,r2=rng(hsh(z.seed+':'+i+':'+c)),an=r2()*TAU,d=Math.sqrt(r2())*R*.86,bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d*YK;
  if(part=='g'){if(k>.05&&k<.75){const u=(k-.05)/.7;ring(bx,by,34*(.2+u*1.1),YK,'#fff6c8',0,3,0,a*(1-u)*.9);disc(bx,by,18*(1-u*.6),YK,'#ffffff',a*(1-u)*.55)}}
  else if(k<.55){const w=11*(1-k/.55*.5),al=Math.sin(Math.min(1,k/.08)*PI/2)*(1-k/.55);qBeam(bx,by,340,w,a*al,'255,240,170');qBeam(bx,by,340,w*.4,a*al,'255,255,240')}}}
function zJudgment(z,x,y,T0,a,part){const P_=pal('holy'),R=z.R,age=T0-z.t0,gr=cl(age/.9,0,1);
 if(part=='g'){disc(x,y,R,YK,'#2a1c04',.32*a);disc(x,y,R,YK,'#ffd23a',.14*a);glow(x,y,R*1.25,'rgba(255,214,90,1)',(.28+.1*Math.sin(T0*5))*a);ring(x,y,R,YK,P_[2],0,3,T0*.4,a);ring(x,y,R*.93,YK,P_[1],0,2,-T0*.5,a*.7);
  g.save();g.translate(x,y);g.scale(1,YK);qStar(R,T0*.25,.78*gr,P_[1],2,.8*a);g.strokeStyle=P_[2];g.lineWidth=2;g.globalAlpha=.7*a*gr;g.beginPath();g.arc(0,0,R*.42*gr,0,TAU);g.stroke();g.restore();qJB(z,x,y,T0,a,'g')}
 else{qBeam(x,y,260*gr,R*.1,a*.6,'255,236,150');qJB(z,x,y,T0,a,'f')}
 g.globalAlpha=1}

/* ——— MONJE ——— */
function qYin(r0,a){g.fillStyle='#e6f6ff';g.beginPath();g.arc(0,0,r0,0,TAU);g.fill();g.fillStyle='#2a58c0';g.beginPath();g.arc(0,0,r0,-PI/2,PI/2,false);g.closePath();g.fill();g.beginPath();g.arc(0,-r0/2,r0/2,0,TAU);g.fill();g.fillStyle='#e6f6ff';g.beginPath();g.arc(0,r0/2,r0/2,0,TAU);g.fill();g.beginPath();g.arc(0,-r0/2,r0*.15,0,TAU);g.fill();g.fillStyle='#2a58c0';g.beginPath();g.arc(0,r0/2,r0*.15,0,TAU);g.fill();g.strokeStyle='#6fb4ff';g.lineWidth=1.5;g.beginPath();g.arc(0,0,r0,0,TAU);g.stroke()}
function zShock(z,x,y,T0,a,part){const P_=pal('chi'),R=z.R,rr=rng(z.seed),age=T0-z.t0,op=cl(age/.25,0,1);
 if(part=='g'){disc(x,y,R,YK,'#bfe8ff',.2*a);glow(x,y,R*1.15,'rgba(120,190,255,1)',.4*a);ring(x,y,R,YK,P_[2],0,4,T0*.5,a);
  for(let k=0;k<3;k++){const u=((age/Math.max(.1,z.tk)+k/3)%1);ring(x,y,R*(.12+.88*u),YK,k?P_[1]:'#ffffff',0,k?4:5,0,a*(1-u)*(k?.8:1));
   if(k==0){g.save();g.translate(x,y);g.scale(1,YK);g.globalAlpha=a*(1-u)*.7;g.strokeStyle='#ffffff';g.lineWidth=2;const rr0=R*(.12+.88*u);for(let m=0;m<18;m++){const an=m/18*TAU+T0*.3;g.beginPath();g.moveTo(Math.cos(an)*rr0*.88,Math.sin(an)*rr0*.88);g.lineTo(Math.cos(an)*rr0*1.02,Math.sin(an)*rr0*1.02);g.stroke()}g.restore()}}
  g.save();g.translate(x,y);g.scale(1,YK);g.rotate(T0*.9);g.globalAlpha=.92*a*op;qYin(R*.24,a);g.restore()}
 else{for(let i=0;i<20;i++){const an=rr()*TAU,u=((age/Math.max(.1,z.tk)+rr())%1),r0=R*(.2+.8*u),bx=x+Math.cos(an)*r0,by=y+Math.sin(an)*r0*YK-8;g.globalAlpha=a*(1-u)*.9;g.fillStyle=i%2?P_[0]:P_[1];g.fillRect(Math.round(bx),Math.round(by),Math.round(3+Math.abs(Math.cos(an))*7),3)}}
 g.globalAlpha=1}
function zLotus(z,x,y,T0,a,part){const P_=pal('holy'),R=z.R,rr=rng(z.seed),age=T0-z.t0,ph=qph(z,T0),op=cl(age/.9,0,1),br=1+.03*Math.sin(T0*2.4);
 if(part=='g'){disc(x,y,R,YK,'#ffe3f4',.2*a);glow(x,y,R*1.15,'rgba(255,190,230,1)',.28*a);ring(x,y,R,YK,'#ffc2e8',0,3,T0*.35,a*.9);ring(x,y,R*(.15+.85*ph),YK,'#ffffff',0,3,0,a*(1-ph)*.8);
  const RG=[[16,.92,'#ffb6e0','#ff8fcf'],[12,.68,'#ffd2ee','#ffb0dc'],[8,.44,'#fff0fa','#ffd0ec']];
  g.save();g.translate(x,y);g.scale(1,YK);RG.forEach((rg,ri)=>{const n=rg[0],L=R*rg[1]*op*br,w=Math.max(6,L*.2);g.rotate(ri*.2+T0*(ri%2?.08:-.08)*.3);for(let k=0;k<n;k++){g.save();g.rotate(k/n*TAU);g.fillStyle=rg[2];g.globalAlpha=.9*a;g.beginPath();g.ellipse(L*.55,0,L*.45,w,0,0,TAU);g.fill();g.fillStyle=rg[3];g.globalAlpha=.55*a;g.beginPath();g.ellipse(L*.5,0,L*.3,w*.4,0,0,TAU);g.fill();g.restore()}});g.restore();
  glow(x,y,R*.25,'rgba(255,240,170,1)',.75*a)}
 else{qBeam(x,y,100*op,R*.13,a*.45,'255,220,240');
  for(let i=0;i<16;i++){const an=rr()*TAU,u=((T0*.4+rr()*4)%1),rad=R*(.15+.7*rr()),bx=x+Math.cos(an+T0*.6)*rad,by=y+Math.sin(an+T0*.6)*rad*YK-u*80;g.globalAlpha=a*Math.sin(u*PI)*.95;if(i%4==0)qpl(bx,by,7,'#d8ffd0');else{g.fillStyle=i%2?'#ffd2ee':'#fff0fa';g.fillRect(Math.round(bx),Math.round(by),5,3)}}
  for(let i=0;i<8;i++){const u=((T0*.5+rr()*3)%1),bx=x+(rr()-.5)*R*1.2,by=y+(rr()-.5)*R*YK-u*60;g.globalAlpha=a*Math.sin(u*PI);sq(bx,by,3,P_[0])}}
 g.globalAlpha=1}
function zDragon(z,x,y,T0,a,part){const P_=pal('fire'),R=z.R,rr=rng(z.seed),an=z.a||0,dx=Math.cos(an),dy=Math.sin(an),N=22,seg=Math.max(9,R*.2);
 if(part=='g'){glow(x,y,R*1.1,'rgba(255,120,30,1)',.32*a);disc(x,y,R*.8,YK,'#2a0d04',.26*a);
  for(let k=1;k<10;k++){const bx=x-dx*seg*k*1.6+(rr()-.5)*8,by=y-dy*seg*k*1.6*YK+(rr()-.5)*6;g.globalAlpha=a*(1-k/10)*.8;sq(bx,by,Math.max(2,6-k*.4),k%2?P_[2]:P_[3])}}
 else{
  for(let k=N-1;k>=1;k--){const s=k*seg*.62,off=Math.sin(T0*7-k*.55)*(7+k*.5)*(1-k/N*.3),px=-dy,py=dx,bx=x-dx*s+px*off,by=y-dy*s*YK+py*off*YK-18,sz=Math.max(6,R*.62*(1-k/N*.74));
   g.globalAlpha=a;g.fillStyle=k%3==2?P_[3]:P_[2];g.beginPath();g.arc(bx,by,sz*.55,0,TAU);g.fill();g.fillStyle=P_[1];g.beginPath();g.arc(bx-1,by-sz*.2,sz*.3,0,TAU);g.fill();
   if(k%2==0){g.fillStyle=P_[0];g.fillRect(Math.round(bx-1),Math.round(by-sz*.62),2,Math.max(2,Math.round(sz*.3)))}}
  const hs=Math.max(.95,R/48);g.save();g.translate(x,y-18);g.scale(1,1);g.rotate(an);if(dx<0)g.scale(1,-1);g.scale(hs,hs);g.globalAlpha=a;
  g.fillStyle=P_[3];g.beginPath();g.moveTo(-8,-9);g.lineTo(-18,-19);g.lineTo(-4,-12);g.closePath();g.fill();g.beginPath();g.moveTo(-8,9);g.lineTo(-18,19);g.lineTo(-4,12);g.closePath();g.fill();   /* cuernos */
  g.fillStyle=P_[2];g.beginPath();g.moveTo(-10,-9);g.lineTo(18,-6);g.lineTo(28,-1);g.lineTo(-10,0);g.closePath();g.fill();g.fillStyle=P_[3];g.beginPath();g.moveTo(-10,0);g.lineTo(26,2);g.lineTo(16,9);g.lineTo(-10,9);g.closePath();g.fill();   /* mandíbulas */
  g.fillStyle='#ffffff';g.fillRect(14,-1,3,3);g.fillRect(20,-1,3,3);g.fillStyle=P_[0];g.fillRect(0,-6,5,4);g.fillStyle='#220';g.fillRect(2,-5,2,2);g.restore();   /* colmillos y ojo */
  glow(x+dx*30*hs,y-18+dy*30*hs*YK,34*hs,'rgba(255,170,50,1)',.8*a);glow(x+dx*30*hs,y-18+dy*30*hs*YK,16*hs,'rgba(255,245,200,1)',.8*a);
  for(let i=0;i<10;i++){const u=((T0*1.6+rr())%1),bx=x+dx*(26+u*40)*hs+(rr()-.5)*14,by=y-18+dy*(26+u*40)*hs*YK+(rr()-.5)*10-u*10;g.globalAlpha=a*(1-u);sq(bx,by,i%3?4:6,i%2?P_[0]:P_[1])}}
 g.globalAlpha=1}
function qTigerShape(T0,P_){const gl=Math.sin(T0*16),b=Math.abs(gl)*2;
 g.fillStyle='#bfe3ff';for(const lx of[-15,-10]){const o=Math.sin(T0*16+(lx==-15?0:PI))*6;g.fillRect(lx+o-2,4,4,10)}
 g.fillStyle='#dff3ff';g.beginPath();g.ellipse(0,-b*.5,22,9,0,0,TAU);g.fill();
 g.fillStyle='#17407e';for(let k=-3;k<=3;k++){g.beginPath();g.moveTo(k*6-2,-9-b*.5);g.lineTo(k*6+3,-9-b*.5);g.lineTo(k*6+1,0-b*.5);g.lineTo(k*6-3,0-b*.5);g.closePath();g.fill()}
 g.fillStyle='#bfe3ff';for(const lx of[13,18]){const o=Math.sin(T0*16+(lx==13?PI:0))*6;g.fillRect(lx+o-2,4,4,10)}
 g.strokeStyle='#dff3ff';g.lineWidth=4;g.beginPath();g.moveTo(-21,-3-b*.5);g.quadraticCurveTo(-34,-10+Math.sin(T0*9)*3,-40,-20+Math.sin(T0*9)*4);g.stroke();g.strokeStyle='#17407e';g.lineWidth=2;g.setLineDash([3,4]);g.stroke();g.setLineDash([]);
 g.fillStyle='#dff3ff';g.beginPath();g.arc(24,-5-b*.5,8.5,0,TAU);g.fill();g.beginPath();g.moveTo(19,-12-b*.5);g.lineTo(21,-19-b*.5);g.lineTo(25,-12-b*.5);g.closePath();g.fill();g.beginPath();g.moveTo(26,-12-b*.5);g.lineTo(30,-19-b*.5);g.lineTo(31,-11-b*.5);g.closePath();g.fill();
 g.fillStyle='#17407e';g.fillRect(21,-10-b*.5,2,4);g.fillRect(27,-10-b*.5,2,4);g.fillStyle='#7fe8ff';g.fillRect(27,-7-b*.5,4,3);g.fillStyle='#ffffff';g.fillRect(29,-7-b*.5,2,2);g.fillStyle='#17407e';g.fillRect(31,-4-b*.5,3,3);g.fillStyle='#ff9ab0';g.fillRect(29,-1-b*.5,4,2)}
function zTiger(z,x,y,T0,a,part){const P_=pal('ghost'),R=z.R,age=T0-z.t0,an=z.a||0,fx=Math.cos(an)<0?-1:1,S=Math.max(1,R/42);
 if(part=='g'){glow(x,y,R*1.2,'rgba(120,190,255,1)',.34*a);disc(x,y,R*.7,YK,'#0b1a38',.3*a);
  for(let k=1;k<7;k++){const bx=x-Math.cos(an)*k*R*.38,by=y-Math.sin(an)*k*R*.38*YK;g.globalAlpha=a*(1-k/7)*.7;sq(bx,by,Math.max(2,8-k),P_[2])}}
 else{for(let gh=3;gh>=0;gh--){const bx=x-Math.cos(an)*gh*R*.45,by=y-Math.sin(an)*gh*R*.45*YK-16*S,al=gh?(.34-.08*gh):1;
   g.save();g.translate(bx,by);g.scale(fx*S,S);g.globalAlpha=a*al;qTigerShape(T0-gh*.04,P_);g.restore()}
  glow(x,y-16*S,R*1.3,'rgba(130,200,255,1)',.28*a);
  for(let i=0;i<5;i++){const u=((age*3+i/5)%1);g.globalAlpha=a*(1-u)*.8;g.fillStyle=P_[0];g.fillRect(Math.round(x-fx*(30+u*60)*S*.6),Math.round(y-30*S+i*7*S),Math.round(14+u*14),2)}}
 g.globalAlpha=1}
function qFist(x,y,s,P_){g.fillStyle=P_[3];g.fillRect(Math.round(x-s/2-1),Math.round(y-s*.4-1),Math.round(s+2),Math.round(s*.8+2));g.fillStyle=P_[1];g.fillRect(Math.round(x-s/2),Math.round(y-s*.4),Math.round(s),Math.round(s*.8));g.fillStyle=P_[0];for(let k=0;k<4;k++)g.fillRect(Math.round(x-s/2+1+k*(s/4)),Math.round(y-s*.4+1),Math.max(2,Math.round(s/4-2)),Math.max(2,Math.round(s*.28)));g.fillStyle=P_[2];g.fillRect(Math.round(x-s/2),Math.round(y+s*.1),Math.round(s*.2),Math.round(s*.34))}
function zFists(z,x,y,T0,a,part){const P_=pal('chi'),R=z.R,N=15,PER=.55;
 if(part=='g'){disc(x,y,R,YK,'#bfe8ff',.14*a);glow(x,y,R*1.1,'rgba(120,190,255,1)',.28*a);ring(x,y,R,YK,P_[2],0,3,T0*.5,a);ring(x,y,R*.82,YK,P_[1],0,2,-T0*.6,a*.6)}
 for(let i=0;i<N;i++){const t=T0+i*PER/N,c=Math.floor(t/PER),k=(t-c*PER)/PER,r2=rng(hsh(z.seed+':f'+i+':'+c)),an=r2()*TAU,d=(.25+.75*Math.sqrt(r2()))*R*.82,bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d*YK,dir=r2()<.5?-1:1,sz=17+Math.round(r2()*11);
  /* el puño sale del aire en diagonal, golpea (k≈.34) y se desvanece; deja estela y una onda en el piso */
  if(part=='g'){if(k>.32){const u=(k-.32)/.68;ring(bx,by,34*u+4,YK,P_[0],0,3,0,a*(1-u)*.9);if(u<.5)glow(bx,by,18+u*26,'rgba(200,235,255,1)',.5*a*(1-u*2))}}
  else if(k<.78){const u=Math.min(1,k/.34),e=1-Math.pow(1-u,3),fx0=bx+dir*46*(1-e),py=by-12-70*(1-e),al=k<.5?1:1-(k-.5)/.28;
   if(u<1){g.globalAlpha=a*.5;g.strokeStyle=P_[1];g.lineWidth=3;g.beginPath();g.moveTo(Math.round(fx0+dir*30),Math.round(py-34));g.lineTo(Math.round(fx0),Math.round(py));g.stroke()}
   for(let q=3;q>=1;q--){g.globalAlpha=a*al*.16*(4-q);qFist(fx0+dir*q*7*(1-e),py-q*7*(1-e),sz,P_)}
   g.globalAlpha=a*al;qFist(fx0,py,sz,P_);
   if(k>.3&&k<.55){g.globalAlpha=a*(1-(k-.3)/.25);qpl(bx,by-10,16+Math.round((k-.3)*90),'#ffffff')}}}
 g.globalAlpha=1}
function zAscend(z,x,y,T0,a,part){const P_=pal('holy'),C_=pal('chi'),R=z.R,rr=rng(z.seed),age=T0-z.t0,ph=qph(z,T0),gr=cl(age/.8,0,1);
 if(part=='g'){disc(x,y,R,YK,'#e8f4ff',.18*a);disc(x,y,R*.6,YK,'#fff2a8',.14*a);glow(x,y,R*1.25,'rgba(190,225,255,1)',.2*a);ring(x,y,R,YK,C_[1],0,3,T0*.4,a);ring(x,y,R*.82,YK,P_[2],0,3,-T0*.6,a*.8);ring(x,y,R*(.15+.85*ph),YK,'#ffffff',0,3,0,a*(1-ph)*.9);
  g.save();g.translate(x,y);g.scale(1,YK);g.rotate(T0*.4);g.strokeStyle=C_[2];g.lineWidth=2;g.globalAlpha=.8*a*gr;for(let k=0;k<8;k++){g.save();g.rotate(k/8*TAU);g.beginPath();g.moveTo(R*.3,0);g.quadraticCurveTo(R*.6,R*.12,R*.8,0);g.quadraticCurveTo(R*.6,-R*.12,R*.3,0);g.stroke();g.restore()}g.restore()}
 else{const H=300;qBeam(x,y,H*gr,R*.2,a*.3,'200,228,255');qBeam(x,y,H*gr,R*.08,a*.26,'255,246,200');
  for(let i=0;i<22;i++){const u=((T0*.32+i/22)%1),an=T0*2.2+i*1.9,rad=R*.34*(1-u*.55),bx=x+Math.cos(an)*rad,by=y+Math.sin(an)*rad*YK-u*H*.85,back=Math.sin(an)<0;g.globalAlpha=a*(back?.55:1)*Math.sin(u*PI);sq(bx,by,i%3?4:6,i%2?P_[0]:C_[1])}
  for(let i=0;i<12;i++){const an=rr()*TAU,u=((T0*.4+rr()*4)%1),bx=x+Math.cos(an)*R*.8,by=y+Math.sin(an)*R*.8*YK-u*140;g.globalAlpha=a*Math.sin(u*PI)*.9;qpl(bx,by,i%2?7:5,i%2?'#ffffff':C_[1])}
  glow(x,y-10,R*.6,'rgba(230,240,255,1)',.08*a)}
 g.globalAlpha=1}
Object.assign(ZK,{circle:zCircle,pillar:zPillar,chains:zChains,fountain:zFountain,wings:zWings,sun:zSun,dove:zDove,judgment:zJudgment,shock:zShock,lotus:zLotus,dragon:zDragon,tiger:zTiger,fists:zFists,ascend:zAscend});
/* ═════════ v601 · DIBUJOS NUEVOS DE ZONA: Arquero (red, flechas, trampa, halcón, aguacero, flecha celestial) ═════════ */
const aph=(z,T0)=>{const f=Math.min(.5,z.tk),p=((T0-z.t0-f)/Math.max(.1,z.tk))%1;return p<0?p+1:p};   /* fase (0→1) del pulso de la zona */
/* flecha clavada en el piso: base (x,y), altura h, inclinación lean, color del asta y de las plumas */
function aStuck(x,y,h,lean,shaft,fea,al){const tx=x+lean*h,ty=y-h;g.globalAlpha=al;g.strokeStyle='#1c1208';g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(tx,ty);g.stroke();g.strokeStyle=shaft;g.lineWidth=1.5;g.stroke();
 for(let k=0;k<3;k++){const u=1-k*.075,px=x+lean*h*u,py=y-h*u;g.fillStyle=fea;g.fillRect(Math.round(px-4),Math.round(py-1),3,3);g.fillRect(Math.round(px+2),Math.round(py-1),3,3)}}
/* flecha que cae: la punta está en (x,y), largo L, la cola queda arriba y desplazada lean·L */
function aFall(x,y,L,lean,shaft,head,al){const tx=x-lean*L,ty=y-L;g.globalAlpha=al;g.strokeStyle='#120a04';g.lineWidth=3;g.beginPath();g.moveTo(tx,ty);g.lineTo(x,y);g.stroke();g.strokeStyle=shaft;g.lineWidth=1.5;g.stroke();
 g.fillStyle=head;g.beginPath();g.moveTo(x,y+2);g.lineTo(x-3,y-5);g.lineTo(x+3,y-5);g.closePath();g.fill();g.fillStyle='#fff';g.fillRect(Math.round(tx-2),Math.round(ty),2,3);g.fillRect(Math.round(tx+1),Math.round(ty),2,3)}

/* ——— RED DE CAZADOR: malla de cuerda tendida sobre el piso, atada a cuatro estacas ——— */
function zNet(z,x,y,T0,a,part){const R=z.R,age=T0-z.t0,ph=aph(z,T0),fl=Math.pow(1-ph,3),op=cl(age/.35,0,1),sc=1-.05*fl,S=15,N=Math.ceil(R/S)+1,CS=.7071,rope=fl>.45?'#fff4d6':'#d6b377';
 if(part=='g'){disc(x,y,R,YK,'#2a2008',.3*a*op);disc(x,y,R*.92,YK,'#6a8a30',.12*a*op);
  g.save();g.beginPath();g.ellipse(x,y,R*1.03,R*1.03*YK,0,0,TAU);g.clip();g.lineCap='round';
  const P2=(gx,gy)=>{const wx=(gx-gy)*CS*sc,wy=(gx+gy)*CS*sc,d=Math.hypot(wx,wy)/R,lift=13*Math.max(0,1-d*d)*op;return[x+wx,y+wy*YK-lift]};
  for(let dir=0;dir<2;dir++){for(let i=-N;i<=N;i++){g.beginPath();for(let j=-N*2;j<=N*2;j++){const q=dir?P2(i*S,j*S/2):P2(j*S/2,i*S);j==-N*2?g.moveTo(q[0],q[1]):g.lineTo(q[0],q[1])}
    g.globalAlpha=a*op;g.strokeStyle='#3a2610';g.lineWidth=3;g.stroke();g.strokeStyle=rope;g.lineWidth=1.5;g.stroke()}}
  g.fillStyle='#8a6a38';for(let i=-N;i<=N;i++)for(let j=-N;j<=N;j++){const q=P2(i*S,j*S);if(Math.hypot(q[0]-x,(q[1]-y)/YK)<R*.97){g.globalAlpha=a*op;g.fillRect(Math.round(q[0]-2),Math.round(q[1]-2),4,4);g.fillStyle=fl>.45?'#ffffff':'#ecd096';g.fillRect(Math.round(q[0]-1),Math.round(q[1]-1),2,2);g.fillStyle='#8a6a38'}}
  g.restore();ring(x,y,R,YK,'#a88848',0,3,0,a*.8*op)}
 else{for(let k=0;k<4;k++){const an=k*PI/2+PI/4,bx=x+Math.cos(an)*R*.99,by=y+Math.sin(an)*R*.99*YK;g.globalAlpha=a*op;
   g.strokeStyle='#3a2610';g.lineWidth=3;g.beginPath();g.moveTo(bx,by-22);g.lineTo(x+(bx-x)*.82,y+(by-y)*.82-6);g.stroke();g.strokeStyle=rope;g.lineWidth=1.5;g.stroke();
   g.fillStyle='#1c1208';g.fillRect(Math.round(bx-3),Math.round(by-27),6,29);g.fillStyle='#8a5a2c';g.fillRect(Math.round(bx-2),Math.round(by-26),4,27);g.fillStyle='#c48a4c';g.fillRect(Math.round(bx-2),Math.round(by-26),1,27);g.fillStyle='#e8e0c8';g.fillRect(Math.round(bx-3),Math.round(by-24),6,2)}
  for(let i=0;i<8;i++){const u=((T0*.5+i*.13)%1),an=i*2.4,d=R*.7*Math.sqrt(u);g.globalAlpha=a*(1-u)*op;sq(x+Math.cos(an)*d,y+Math.sin(an)*d*YK-4-u*18,2,'#fff')}}
 g.globalAlpha=1}

/* ——— FLECHAS ENVENENADAS: carcaj de flechas clavadas que gotean veneno sobre un charco ——— */
function zPoisonArrows(z,x,y,T0,a,part){const P_=pal('poison'),R=z.R,rr=rng(z.seed),age=T0-z.t0,op=cl(age/.3,0,1);
 if(part=='g'){disc(x,y,R,YK,'#1a2a08',.34*a*op);disc(x,y,R*.7,YK,'#7fb21c',.2*a*op);glow(x,y,R*1.05,'rgba(160,230,40,1)',.2*a*op);ring(x,y,R,YK,P_[1],0,3,T0*.4,a);ring(x,y,R*.62,YK,P_[2],0,2,-T0*.6,a*.7);
  for(let i=0;i<14;i++){const an=rr()*TAU,d=Math.sqrt(rr())*R*.9,u=((T0*.6+rr()*5)%1),bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d*YK;ring(bx,by,2+u*5,YK,P_[0],8,2,0,a*(1-u)*.9)}}
 else{const n=10;
  for(let i=0;i<n;i++){const an=i/n*TAU+.4,d=R*(.18+.5*((i*37%10)/10)),bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d*YK,h=(38+((i*53)%14))*op,lean=((i*7)%5-2)*.07;
   g.globalAlpha=a*.85;sq(bx,by,8,'#0f1d05');sq(bx,by,5,P_[2]);aStuck(bx,by,h,lean,'#7a5a2c','#9fd82a',a);
   for(let k=0;k<2;k++){const u=((T0*.8+i*.31+k*.5)%1);g.globalAlpha=a*(1-u*.6);sq(bx+lean*h*(1-u)+(k?1:-1),by-h*(1-u),3,k?P_[0]:P_[1])}}
  for(let i=0;i<6;i++){const u=((T0*.3+i/6)%1),an=i*2.4+T0*.2,d=R*.55*Math.sqrt(((i*37)%10)/10+.15),vx=x+Math.cos(an)*d,vy=y+Math.sin(an)*d*YK-8-u*54;glow(vx,vy,12+u*18,'rgba(150,230,50,1)',.2*(1-u)*a)}
  for(let i=0;i<10;i++){const an=rr()*TAU,d=Math.sqrt(rr())*R*.8,u=((T0*.35+rr()*3)%1),bx=x+Math.cos(an)*d+Math.sin(T0*1.5+i)*4,by=y+Math.sin(an)*d*YK-u*60;g.globalAlpha=a*Math.sin(u*PI)*.6;sq(bx,by,i%2?6:8,i%3==0?P_[1]:P_[2])}}
 g.globalAlpha=1}

/* ——— TRAMPA EXPLOSIVA: dientes de acero, plato central que se enciende y tiembla antes de estallar ——— */
function zTrap(z,x,y,T0,a,part){const R=z.R,age=T0-z.t0,rem=Math.max(0,z.dur-age),arm=cl(age/.5,0,1),fast=rem<1.2?(1.2-rem)/1.2:0,fl=.5+.5*Math.sin(T0*(5+fast*22)),warn=rem<1.2?fl:0,P_=pal('fire');
 if(part=='g'){disc(x,y,R,YK,'#24100a',.32*a*arm);disc(x,y,R*.5,YK,'#ff6a1e',(.1+.3*warn+.1*fl)*a*arm);glow(x,y,R,'rgba(255,120,40,1)',(.14+.4*warn)*a*arm);ring(x,y,R,YK,P_[2],0,3,T0*.5,a*.9*arm);
  const nT=16;for(let i=0;i<nT;i++){const an=i/nT*TAU,tx=x+Math.cos(an)*R*.8,ty=y+Math.sin(an)*R*.8*YK;g.globalAlpha=a*arm;g.fillStyle='#1c1c24';g.beginPath();g.moveTo(tx,ty-9);g.lineTo(tx-4,ty+1);g.lineTo(tx+4,ty+1);g.closePath();g.fill();g.fillStyle='#b8c2d0';g.beginPath();g.moveTo(tx,ty-8);g.lineTo(tx-2,ty);g.lineTo(tx+1,ty);g.closePath();g.fill()}
  g.save();g.translate(x,y);g.scale(1,YK);g.strokeStyle=P_[1];g.globalAlpha=a*arm*.9;g.lineWidth=2;g.beginPath();g.arc(0,0,R*.45,0,TAU);g.stroke();for(let k=0;k<6;k++){const an=k/6*TAU+T0*.4;g.fillStyle=P_[0];g.fillRect(Math.round(Math.cos(an)*R*.45-2),Math.round(Math.sin(an)*R*.45-2),4,4)}g.restore()}
 else{const s=1+warn*.06;g.globalAlpha=a*arm;g.fillStyle='#14141a';g.beginPath();g.ellipse(x,y-4,R*.2*s,R*.2*YK*s,0,0,TAU);g.fill();g.fillStyle='#4b5262';g.beginPath();g.ellipse(x,y-6,R*.17*s,R*.17*YK*s,0,0,TAU);g.fill();
  g.fillStyle=warn>.5?'#ffffff':P_[1];g.beginPath();g.ellipse(x,y-7,R*.1*s,R*.1*YK*s,0,0,TAU);g.fill();glow(x,y-6,R*(.5+.5*warn),'rgba(255,170,60,1)',(.25+.5*warn)*a*arm);
  for(let i=0;i<6;i++){const u=((T0*(1.5+fast*3)+i/6)%1),an=i*1.7+T0;g.globalAlpha=a*(1-u);sq(x+Math.cos(an)*R*.45*u,y-8-u*28,i%2?2:3,i%2?P_[0]:P_[1])}}
 g.globalAlpha=1}

/* ——— FLECHA DEL RAYO: una flecha cargada de electricidad clavada en el piso; arcos y rayos del cielo ——— */
function zBoltArrow(z,x,y,T0,a,part){const P_=pal('bolt'),R=z.R,age=T0-z.t0,ph=aph(z,T0),fl=Math.pow(1-ph,2.6),op=cl(age/.2,0,1),H=74;
 if(part=='g'){disc(x,y,R,YK,'#0a1840',.34*a);disc(x,y,R*.6,YK,'#3a8cff',.14*a);glow(x,y,R*1.1,'rgba(120,200,255,1)',(.2+.3*fl)*a);ring(x,y,R,YK,P_[2],0,3,T0*.7,a);ring(x,y,R*(.2+.8*ph),YK,'#ffffff',0,3,0,a*(1-ph));
  g.save();g.translate(x,y);g.scale(1,YK);g.lineCap='round';
  for(let b=0;b<7;b++){const r2=rng(z.seed+b*13);let px=0,py=0,an=b/7*TAU+r2()*.5;g.beginPath();g.moveTo(0,0);for(let s=0;s<6;s++){an+=(r2()-.5)*.9;const L=R*.17;px+=Math.cos(an)*L;py+=Math.sin(an)*L;g.lineTo(px,py)}g.globalAlpha=a*(.35+.65*fl);g.lineWidth=3;g.strokeStyle=P_[2];g.stroke();g.lineWidth=1;g.strokeStyle='#fff';g.stroke()}g.restore()}
 else{aStuck(x,y,H*op,0,'#c8d8f0','#e8f4ff',a);const hy=y-H*op;glow(x,hy,34,'rgba(150,215,255,1)',(.5+.4*fl)*a);g.globalAlpha=a;sq(x,hy,8,'#ffffff');
  for(let i=0;i<5;i++){const r3=rng(z.seed+((T0*9)|0)*7+i*31);let px=x,py=y-4;g.beginPath();g.moveTo(px,py);for(let s=0;s<5;s++){px=x+(r3()-.5)*26+(i-2)*s*2;py-=H*op/5;g.lineTo(px,py)}g.globalAlpha=a*(.45+.45*r3());g.strokeStyle=i%2?'#ffffff':P_[2];g.lineWidth=i%2?1:2;g.stroke()}
  const tb=Math.floor(T0*3);if((hsh(tb+z.seed)%3)==0){const r4=rng(hsh(tb+z.seed)),bx=x+(r4()-.5)*R*1.2,by=y+(r4()-.5)*R*YK;let px=bx+(r4()-.5)*30,py=by-260;g.beginPath();g.moveTo(px,py);while(py<by){py+=24+r4()*18;px+=(r4()-.5)*34;g.lineTo(px,Math.min(py,by))}g.globalAlpha=a*.9;g.strokeStyle=P_[2];g.lineWidth=4;g.stroke();g.strokeStyle='#fff';g.lineWidth=2;g.stroke()}}
 g.globalAlpha=1}

/* ——— FLECHA HURACÁN: un embudo de viento con flechas que giran y avanzan arrastrando a los enemigos ——— */
function zGale(z,x,y,T0,a,part){const P_=pal('wind'),R=z.R,rr=rng(z.seed),age=T0-z.t0,H=Math.min(R*1.7,150),op=cl(age/.25,0,1),rem=Math.max(0,z.dur-age),fade=cl(rem/.4,0,1),al=a*op*fade,NRG=10;
 if(part=='g'){disc(x,y,R*.9,YK,'#cfeef0',.14*al);disc(x,y,R*.45,YK,'#ffffff',.1*al);ring(x,y,R*.8,YK,P_[2],0,3,T0*3,al*.8);ring(x,y,R*.55,YK,P_[1],0,2,-T0*4,al*.6);
  for(let i=0;i<22;i++){const u=((T0*.7+i/22)%1),an=T0*(3.2+(i%3)*.8)+i*1.9,d=R*(.2+.7*u);g.globalAlpha=al*(1-u)*.85;sq(x+Math.cos(an)*d,y+Math.sin(an)*d*YK,i%3?3:4,i%2?P_[1]:'#e7efe0')}
  for(let i=0;i<14;i++){const u=((T0*1.8+i/14)%1),an=(z.a||0)+PI+(rr()-.5)*.5,d=R*.6+u*R*2.2;g.globalAlpha=al*(1-u)*.6;sq(x+Math.cos(an)*d,y+Math.sin(an)*d*YK,3,P_[1])}}
 else{
  /* mitad de atrás (más tenue) → flechas de atrás → mitad de adelante (más fuerte) → flechas de adelante */
  const ring_=(k,front)=>{const u=k/(NRG-1),hgt=u*H,rad=R*(.16+.66*u)*op,cy=y-hgt,rot=T0*(6.5-u*2.8)+k*1.3;
    g.save();g.beginPath();front?g.rect(x-rad-8,cy,rad*2+16,rad*YK+8):g.rect(x-rad-8,cy-rad*YK-8,rad*2+16,rad*YK+8);g.clip();
    for(let s=0;s<3;s++){const a0=rot+s*TAU/3,len=1.25+u*.35;if(front){g.globalAlpha=al*.3*(1-u*.3);g.strokeStyle='#2a5a86';g.lineWidth=5.2-u;g.beginPath();g.ellipse(x,cy,rad,rad*YK,0,a0,a0+len);g.stroke()}g.globalAlpha=al*(front?.9:.38)*(1-u*.3);g.strokeStyle=front?'#ffffff':P_[2];g.lineWidth=front?(3.2-u):(2.4-u*.6);g.beginPath();g.ellipse(x,cy,rad,rad*YK,0,a0,a0+len);g.stroke();
     g.globalAlpha*=.55;g.strokeStyle=P_[1];g.lineWidth=front?1.4:1;g.beginPath();g.ellipse(x,cy,rad*1.08,rad*1.08*YK,0,a0+.25,a0+len*.8);g.stroke()}
    g.restore()};
  const arrow=(i,front)=>{const u=((i*.37+.05)%1),k=u*H,rad=R*(.16+.66*u)*op,an=T0*(5.2-u*2.2)+i*2.4;if((Math.sin(an)>0)!==front)return;
   const px=x+Math.cos(an)*rad,py=y+Math.sin(an)*rad*YK-k,tx=-Math.sin(an),ty=Math.cos(an)*YK,L=11+u*3;
   g.globalAlpha=al*(front?1:.6);g.strokeStyle='#241606';g.lineWidth=3.4;g.beginPath();g.moveTo(px-tx*L,py-ty*L);g.lineTo(px+tx*L,py+ty*L);g.stroke();g.strokeStyle=front?'#f1f5fa':'#b8c4d2';g.lineWidth=1.8;g.stroke();
   g.fillStyle='#ffffff';g.beginPath();g.moveTo(px+tx*(L+5),py+ty*(L+5));g.lineTo(px+tx*(L-2)-ty*3,py+ty*(L-2)+tx*3);g.lineTo(px+tx*(L-2)+ty*3,py+ty*(L-2)-tx*3);g.closePath();g.fill();
   g.fillStyle=front?P_[2]:'#7a96ad';g.fillRect(Math.round(px-tx*L-1.5),Math.round(py-ty*L-1.5),3,3)};
  for(let k=0;k<NRG;k++)ring_(k,false);for(let i=0;i<14;i++)arrow(i,false);
  glow(x,y-H*.5,R*.5,'rgba(220,245,255,1)',.12*al);
  for(let k=0;k<NRG;k++)ring_(k,true);for(let i=0;i<14;i++)arrow(i,true);
  /* ojo del huracán arriba y chispas de viento */
  g.globalAlpha=al*.7;ring(x,y-H,R*.82*op,YK,P_[1],0,2,T0*2,al*.5);
  for(let i=0;i<10;i++){const u=((T0*1.1+i/10)%1),an=T0*5+i*2.2,rad=R*(.2+.7*u);g.globalAlpha=al*(1-u);sq(x+Math.cos(an)*rad,y+Math.sin(an)*rad*YK-u*H,i%3?2:3,i%2?'#fff':P_[2])}}
 g.globalAlpha=1}

/* ——— HALCÓN FANTASMA: un halcón espectral (visto desde arriba) que cruza el campo dejando plumas ——— */
function zHawk(z,x,y,T0,a,part){const P_=pal('wind'),R=z.R,age=T0-z.t0,op=cl(age/.2,0,1),flap=Math.sin(T0*18),an=z.a||0;
 if(part=='g'){g.save();g.translate(x,y+4);g.rotate(an);g.scale(1,YK);g.globalAlpha=.22*a;g.fillStyle='#000';g.beginPath();g.ellipse(0,0,R*.7,R*.55,0,0,TAU);g.fill();g.restore();
  for(let i=0;i<10;i++){const u=((T0*2+i/10)%1),d=R*.6+u*R*2.4,sd=(i%3-1)*R*.35;g.globalAlpha=a*(1-u)*.55;sq(x-Math.cos(an)*d-Math.sin(an)*sd,y-Math.sin(an)*d*YK+Math.cos(an)*sd*YK,i%2?3:4,P_[1])}}
 else{g.save();g.translate(x,y-34);g.rotate(an);g.scale(1.1*op,1.1*op);g.globalAlpha=a*.93;
  const body='#e9f6ff',edge='#2a82b8',dark='#1f5f8a',wy=14+flap*7;
  for(let s=-1;s<=1;s+=2){g.fillStyle=body;g.strokeStyle=edge;g.lineWidth=1.5;g.beginPath();g.moveTo(6,s*3);g.lineTo(-4,s*(wy+10));g.lineTo(-20,s*(wy+22));g.lineTo(-26,s*(wy+16));g.lineTo(-18,s*(wy+6));g.lineTo(-24,s*(wy-1));g.lineTo(-14,s*3);g.closePath();g.fill();g.stroke();
   g.strokeStyle=dark;g.lineWidth=1;for(let f=0;f<4;f++){g.beginPath();g.moveTo(-6-f*3,s*(6+f*2));g.lineTo(-17-f*2,s*(wy+6+f*4));g.stroke()}}
  g.fillStyle=body;g.strokeStyle=edge;g.lineWidth=1.5;g.beginPath();g.ellipse(0,0,13,5.5,0,0,TAU);g.fill();g.stroke();g.beginPath();g.moveTo(-12,-3);g.lineTo(-28,-6);g.lineTo(-30,0);g.lineTo(-28,6);g.lineTo(-12,3);g.closePath();g.fill();g.stroke();
  g.beginPath();g.ellipse(12,0,5,4,0,0,TAU);g.fill();g.stroke();g.fillStyle='#ffd84a';g.beginPath();g.moveTo(16,-1.5);g.lineTo(22,0);g.lineTo(16,1.5);g.closePath();g.fill();g.fillStyle='#14283c';g.fillRect(12,-2.5,2,1.5);g.fillRect(12,1,2,1.5);g.restore();
  glow(x,y-34,R*.9,'rgba(170,225,255,1)',.28*a);
  for(let i=0;i<8;i++){const u=((T0*2.6+i/8)%1),d=14+u*R*1.9;g.globalAlpha=a*(1-u);sq(x-Math.cos(an)*d+(i%3-1)*8,y-34-Math.sin(an)*d*.9+(i%2?5:-5),i%3?3:5,i%2?'#ffffff':P_[2])}}
 g.globalAlpha=1}

/* ——— AGUACERO DE FLECHAS: una lluvia densa de flechas que cae sin parar y deja el piso sembrado ——— */
function zVolley(z,x,y,T0,a,part){const R=z.R,rr=rng(z.seed),age=T0-z.t0,op=cl(age/.3,0,1),N=Math.max(26,Math.round(R*.42));
 if(part=='g'){disc(x,y,R,YK,'#10200c',.22*a*op);ring(x,y,R,YK,'#d6c28a',0,3,T0*.5,a*.9);ring(x,y,R*.97,YK,'#5a4a28',0,3,T0*.5+.05,a*.6);
  for(let i=0;i<N;i++){const an=rr()*TAU,d=Math.sqrt(rr())*R*.92,t0=rr()*z.dur*.8,ai=age-t0;if(ai<0)continue;g.globalAlpha=a*Math.max(0,1-ai/2.5)*.7;const bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d*YK;g.fillStyle='#1a1008';g.fillRect(Math.round(bx-3),Math.round(by),6,2);g.fillRect(Math.round(bx),Math.round(by-1),2,4)}}
 else{for(let i=0;i<N;i++){const an=rr()*TAU,d=Math.sqrt(rr())*R*.92,per=.45+rr()*.5,off=rr()*per,u=((T0+off)%per)/per,bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d*YK;
   if(u<.42){const f=u/.42,hy=by-300*(1-f);aFall(bx+(1-f)*60,hy,26,-.2,'#e9e2c8','#cfd8e4',a*op*Math.min(1,f*3))}
   else if(u<.9){const k=(u-.42)/.48;aStuck(bx,by,26*(1-k*.2),.12,'#e9e2c8',((i*7)%3)?'#e0483a':'#ffffff',a*op*(1-k*k));if(k<.12){g.globalAlpha=a*(1-k/.12);sq(bx,by,8,'#fff')}}}}
 g.globalAlpha=1}

/* ——— FLECHA CELESTIAL: una flecha de luz gigante cae del cielo, se clava y estalla en ondas de luz ——— */
function skyArrow(x,tipY,L,al){g.globalAlpha=al;g.fillStyle='rgba(255,250,215,.45)';g.fillRect(Math.round(x-3),Math.round(tipY-L-90),6,Math.round(L+90));
 g.fillStyle='rgba(110,80,14,.8)';g.fillRect(Math.round(x-3.5),Math.round(tipY-L-1),7,Math.round(L-9));g.fillStyle='#fff3b0';g.fillRect(Math.round(x-2),Math.round(tipY-L),4,Math.round(L-12));g.fillStyle='#ffffff';g.fillRect(Math.round(x-1),Math.round(tipY-L),2,Math.round(L-12));
 g.fillStyle='#ffd23a';g.beginPath();g.moveTo(x,tipY);g.lineTo(x-9,tipY-18);g.lineTo(x,tipY-13);g.lineTo(x+9,tipY-18);g.closePath();g.fill();g.strokeStyle='#7a5410';g.lineWidth=1.6;g.lineJoin='round';g.stroke();g.fillStyle='#fff';g.beginPath();g.moveTo(x,tipY-2);g.lineTo(x-4,tipY-13);g.lineTo(x+4,tipY-13);g.closePath();g.fill();
 for(let k=0;k<3;k++){const fy=tipY-L+k*9;g.fillStyle=k%2?'#ffe27a':'#ffffff';g.beginPath();g.moveTo(x,fy);g.lineTo(x-11,fy-10);g.lineTo(x-4,fy+4);g.closePath();g.fill();g.beginPath();g.moveTo(x,fy);g.lineTo(x+11,fy-10);g.lineTo(x+4,fy+4);g.closePath();g.fill()}}
function zSkyArrow(z,x,y,T0,a,part){const P_=pal('holy'),R=z.R,rr=rng(z.seed),age=T0-z.t0,HIT=.42,fall=cl(age/HIT,0,1),after=Math.max(0,age-HIT),sh=Math.exp(-after*3);
 if(part=='g'){disc(x,y,R,YK,'#fff6c8',.18*a*fall);glow(x,y,R*1.2,'rgba(255,236,150,1)',(.22+.5*sh)*a*fall);ring(x,y,R,YK,P_[2],0,3,T0*.7,a);ring(x,y,R*.62,YK,P_[1],0,2,-T0*.9,a*.8);
  if(age>HIT)for(let k=0;k<3;k++){const u=cl((after-k*.12)/.7,0,1);if(u>0&&u<1)ring(x,y,R*u,YK,k?P_[1]:'#ffffff',0,k?3:4,0,a*(1-u))}
  if(age>HIT){g.save();g.translate(x,y);g.scale(1,YK);g.strokeStyle='#fff';g.lineWidth=2;g.globalAlpha=a*.6*Math.min(1,after*4);for(let k=0;k<10;k++){const an=k/10*TAU+T0*.2;g.beginPath();g.moveTo(Math.cos(an)*R*.1,Math.sin(an)*R*.1);g.lineTo(Math.cos(an)*R*(.5+.35*Math.sin(T0*3+k)),Math.sin(an)*R*(.5+.35*Math.sin(T0*3+k)));g.stroke()}g.restore()}}
 else{if(age<HIT){const f=fall,ay=y-440*(1-f*f);glow(x,ay,50,'rgba(255,245,200,1)',.7*a);skyArrow(x,ay,150,a)}
  else{const col=Math.min(1,after*5);g.save();g.globalCompositeOperation='lighter';for(let L2=0;L2<3;L2++){const w=R*(.22-L2*.05)*(.6+.4*sh)+4;const gr=g.createLinearGradient(0,y-380,0,y);gr.addColorStop(0,'rgba(255,240,170,0)');gr.addColorStop(.6,'rgba(255,240,170,'+(.03+L2*.018)+')');gr.addColorStop(1,'rgba(255,255,230,'+(.06+L2*.035)+')');g.fillStyle=gr;g.globalAlpha=a*col;g.fillRect(Math.round(x-w),Math.round(y-380),Math.round(w*2),380)}g.restore();
   skyArrow(x,y-2,52,a);glow(x,y-6,R*.42,'rgba(255,250,215,1)',(.16+.42*sh)*a);
   for(let i=0;i<18;i++){const u=((T0*.8+rr()*3)%1),an=rr()*TAU,d=Math.sqrt(rr())*R*.7;g.globalAlpha=a*(1-u)*.9;sq(x+Math.cos(an)*d,y+Math.sin(an)*d*YK-u*130,i%3?3:5,i%2?'#ffffff':P_[1])}}}
 g.globalAlpha=1}
Object.assign(ZK,{net:zNet,poisonarrows:zPoisonArrows,trap:zTrap,boltarrow:zBoltArrow,gale:zGale,hawk:zHawk,volley:zVolley,skyarrow:zSkyArrow});
/* ═════════ v601 · DIBUJOS NUEVOS DE ZONA: Caballero (espadas giratorias, muro de escudos, caballería, espada de fuego, lanzas, fortaleza, espada del rey) ═════════ */
/* espada en perspectiva plana: punta hacia +x; (x,y) = empuñadura; len = largo; ang = dirección */
function swordAt(x,y,len,ang,blade,edge,grip,al,glowc){g.save();g.translate(x,y);g.rotate(ang);g.globalAlpha=al;
 g.fillStyle=grip||'#6a3c1c';g.fillRect(-9,-1.6,9,3.2);g.fillStyle='#e0b040';g.fillRect(-1,-5.5,3,11);g.fillRect(-10,-2.4,2,4.8);
 g.fillStyle=edge;g.beginPath();g.moveTo(2,-3);g.lineTo(len-7,-3);g.lineTo(len,0);g.lineTo(len-7,3);g.lineTo(2,3);g.closePath();g.fill();
 g.fillStyle=blade;g.beginPath();g.moveTo(3,-1.7);g.lineTo(len-8,-1.7);g.lineTo(len-3,0);g.lineTo(len-8,1.7);g.lineTo(3,1.7);g.closePath();g.fill();
 g.fillStyle='#ffffff';g.fillRect(4,-.6,Math.max(2,len-14),1.2);
 if(glowc){g.globalCompositeOperation='lighter';g.globalAlpha=al*.45;g.fillStyle=glowc;g.beginPath();g.ellipse(len*.55,0,len*.5,5.5,0,0,TAU);g.fill()}
 g.restore()}

/* ——— FILO GIRATORIO: seis espadas orbitan a tu alrededor cortando todo lo que se acerque ——— */
function zBlades(z,x,y,T0,a,part){const P_=pal('steel'),R=z.R,age=T0-z.t0,op=cl(age/.25,0,1),N=6,spin=T0*7.5,ph=aph(z,T0),fl=Math.pow(1-ph,3);
 if(part=='g'){disc(x,y,R,YK,'#0e131b',.3*a*op);glow(x,y,R,'rgba(190,215,240,1)',.1*a*op);ring(x,y,R,YK,P_[1],0,3,spin*.12,a*.75*op);ring(x,y,R*.55,YK,P_[2],0,2,-spin*.2,a*.45*op);
  g.save();g.translate(x,y);g.scale(1,YK);g.lineCap='round';for(let k=0;k<N;k++){const an=spin+k/N*TAU;g.globalAlpha=a*.5*op;g.strokeStyle=P_[2];g.lineWidth=4;g.beginPath();g.arc(0,0,R*.78,an-.9,an);g.stroke();g.globalAlpha=a*.7*op;g.strokeStyle='#fff';g.lineWidth=1.4;g.beginPath();g.arc(0,0,R*.78,an-.5,an);g.stroke()}g.restore()}
 for(let k=0;k<N;k++){const an=spin+k/N*TAU,front=Math.sin(an)>0;if((part=='f')!==front)continue;
  const sx=x+Math.cos(an)*R*.78,sy=y+Math.sin(an)*R*.78*YK-15,ta=Math.atan2(Math.cos(an)*YK,-Math.sin(an));
  swordAt(sx,sy,30*op+4,ta,'#eef4fb',P_[1],'#6a3c1c',a*(front?1:.7),'rgba(150,200,255,1)');
  glow(sx,sy,16,'rgba(190,225,255,1)',(.18+.35*fl)*a*op)}
 if(part=='f'&&fl>.3)for(let k=0;k<5;k++){const an=T0*3+k*1.26;g.globalAlpha=a*fl;sq(x+Math.cos(an)*R*.78,y+Math.sin(an)*R*.78*YK-10+(k%2)*5,3,'#fff')}
 g.globalAlpha=1}

/* ——— MURO DE ESCUDOS: una fila de escudos brota del piso delante de ti ——— */
function shieldAt(x,y,H,W,rim,body,emb,al,fl){g.save();g.translate(x,y);g.globalAlpha=al;
 g.fillStyle='#07090d';g.beginPath();g.moveTo(-W/2-2,-H-2);g.lineTo(W/2+2,-H-2);g.lineTo(W/2+2,-H*.36);g.lineTo(0,3);g.lineTo(-W/2-2,-H*.36);g.closePath();g.fill();
 g.fillStyle=fl>.4?'#ffffff':rim;g.beginPath();g.moveTo(-W/2,-H);g.lineTo(W/2,-H);g.lineTo(W/2,-H*.38);g.lineTo(0,0);g.lineTo(-W/2,-H*.38);g.closePath();g.fill();
 g.fillStyle=body;g.beginPath();g.moveTo(-W/2+3,-H+3);g.lineTo(W/2-3,-H+3);g.lineTo(W/2-3,-H*.4);g.lineTo(0,-5);g.lineTo(-W/2+3,-H*.4);g.closePath();g.fill();
 g.fillStyle=emb;g.fillRect(-1.6,-H+6,3.2,H*.58);g.fillRect(-W/2+7,-H*.74,W-14,3.2);
 g.fillStyle=rim;g.beginPath();g.arc(0,-H*.62,3.4,0,TAU);g.fill();g.restore()}
/* escudo visto de canto (pared que corre de norte a sur en pantalla): placa angosta con filo y emblema */
function shieldSide(x,y,H,rim,body,emb,al,fl){g.save();g.translate(x,y);g.globalAlpha=al;const W=7;
 g.fillStyle='#07090d';g.beginPath();g.moveTo(-W-2,-H-2);g.lineTo(W+2,-H+1);g.lineTo(W+2,-H*.34);g.lineTo(0,3);g.lineTo(-W-2,-H*.4);g.closePath();g.fill();
 g.fillStyle=fl>.4?'#ffffff':rim;g.beginPath();g.moveTo(-W,-H);g.lineTo(W,-H+3);g.lineTo(W,-H*.36);g.lineTo(0,0);g.lineTo(-W,-H*.42);g.closePath();g.fill();
 g.fillStyle=body;g.beginPath();g.moveTo(-W+2.5,-H+3);g.lineTo(W-2.5,-H+5);g.lineTo(W-2.5,-H*.4);g.lineTo(0,-4);g.lineTo(-W+2.5,-H*.45);g.closePath();g.fill();
 g.fillStyle=emb;g.fillRect(-1.2,-H+7,2.4,H*.55);g.fillStyle=rim;g.beginPath();g.arc(0,-H*.6,2.6,0,TAU);g.fill();g.restore()}
function zShieldWall(z,x,y,T0,a,part){const P_=pal('steel'),R=z.R,age=T0-z.t0,rise=cl(age/.4,0,1),es=1-Math.pow(1-rise,3),ang=z.a||0,px=-Math.sin(ang),py=Math.cos(ang),ph=aph(z,T0),fl=Math.pow(1-ph,4),rem=Math.max(0,z.dur-age),fade=cl(rem/.5,0,1);
 const side=Math.abs(px)<.5,N=side?9:7,HH=36*es,pts=[];for(let i=0;i<N;i++){const u=(i/(N-1)-.5)*2;pts.push([x+px*u*R*.95,y+py*u*R*.95*YK])}
 const A=pts[0],B=pts[N-1];
 if(part=='g'){g.save();g.lineCap='round';g.globalAlpha=.3*a*es*fade;g.strokeStyle='#05070a';g.lineWidth=18;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]+2):g.moveTo(p[0],p[1]+2));g.stroke();g.restore();
  disc(x,y,R*.8,YK,'#1a2230',.18*a*es);ring(x,y,R,YK,P_[1],0,3,T0*.2,a*.35*es*fade);
  /* la FRANJA de energía en el piso: marca la línea exacta donde el muro frena a los enemigos (se ve igual de claro en pared norte-sur que este-oeste) */
  g.save();g.lineCap='round';for(let L2=0;L2<3;L2++){g.globalAlpha=a*es*fade*(.16+.1*L2+.12*fl);g.strokeStyle=L2<2?'#7fb4ff':'#e8f4ff';g.lineWidth=[34,24,10][L2];g.beginPath();g.moveTo(A[0],A[1]+3);g.lineTo(B[0],B[1]+3);g.stroke()}
  g.setLineDash([10,14]);g.lineDashOffset=-T0*40;g.globalAlpha=a*es*fade*.7;g.strokeStyle='#ffffff';g.lineWidth=2;g.beginPath();g.moveTo(A[0],A[1]+3);g.lineTo(B[0],B[1]+3);g.stroke();g.setLineDash([]);g.restore();
  /* el PANEL de energía que une los escudos: una pared azulada que se ve desde la base hasta arriba */
  g.save();const gr=g.createLinearGradient(0,Math.min(A[1],B[1])-HH-10,0,Math.max(A[1],B[1])+4);gr.addColorStop(0,'rgba(200,230,255,0)');gr.addColorStop(.4,'rgba(150,205,255,.26)');gr.addColorStop(1,'rgba(110,175,255,.46)');
  g.fillStyle=gr;g.globalAlpha=a*es*fade*(.85+.15*fl);g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.lineTo(B[0],B[1]-HH-6);g.lineTo(A[0],A[1]-HH-6);g.closePath();g.fill();
  g.globalAlpha=a*es*fade*(.5+.4*fl);g.strokeStyle='#eaf5ff';g.lineWidth=2;g.beginPath();g.moveTo(A[0],A[1]-HH-6);g.lineTo(B[0],B[1]-HH-6);g.stroke();
  g.globalAlpha=a*es*fade*.28;g.lineWidth=1;g.strokeStyle='#cfe6ff';for(let k=0;k<8;k++){const u=((T0*.35+k/8)%1);g.beginPath();g.moveTo(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u);g.lineTo(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u-HH-6);g.stroke()}
  g.restore()}
 const bk=part=='g';
 pts.forEach((p,i)=>{const back=p[1]<y-1;if(bk!==back)return;const hh=(34+((i*5)%4))*es,sh=(1-es)*4*Math.sin(i*3.1),fF=fl*(.5+.5*Math.sin(i*1.7+T0*20));
  if(side)shieldSide(p[0],p[1]+2+sh,hh,P_[2],'#7388a3',i%2?'#e0b040':'#d94a3a',a*fade,fF);else shieldAt(p[0],p[1]+2+sh,hh,23,P_[2],'#7388a3',i%2?'#e0b040':'#d94a3a',a*fade,fF)});
 if(part=='f'&&es>.8)for(let i=0;i<9;i++){const u=((T0*.9+i*.173)%1),p=pts[i%N];g.globalAlpha=a*(1-u)*.85*fade;sq(p[0]+(((i*37)%9)-4),p[1]-30-u*34,i%2?2:3,i%3?P_[2]:'#fff')}
 g.globalAlpha=1}

/* ——— CARGA DE CABALLERÍA: tres jinetes de acero con lanza y pendón arrasan el campo ——— */
function horseAt(x,y,s,ph,col,dk,al,flip,tr){g.save();g.translate(x,y);g.scale(flip?-s:s,s);g.globalAlpha=al;const L=Math.sin(ph),L2=Math.sin(ph+PI),OL='#0a101c';
 g.lineCap='round';g.lineJoin='round';
 const legs=[[-10,L],[-6,L2],[8,L2],[11,L]];
 g.strokeStyle=OL;g.lineWidth=4.8;g.beginPath();legs.forEach(q=>{g.moveTo(q[0],-12);g.lineTo(q[0]+q[1]*8,-1)});g.stroke();g.strokeStyle=dk;g.lineWidth=2.8;g.stroke();
 g.fillStyle='#e3c46a';legs.forEach(q=>g.fillRect(Math.round(q[0]+q[1]*8-1.5),-3,3,3));
 g.fillStyle=col;g.strokeStyle=OL;g.lineWidth=1.8;
 g.beginPath();g.ellipse(0,-16,15,7.2,0,0,TAU);g.fill();g.stroke();
 g.beginPath();g.moveTo(9,-19);g.lineTo(17,-30);g.lineTo(25,-28);g.lineTo(26,-22);g.lineTo(16,-20);g.lineTo(12,-12);g.closePath();g.fill();g.stroke();
 g.fillStyle=tr;g.beginPath();g.moveTo(-12,-21);g.lineTo(11,-21);g.lineTo(10,-8);g.lineTo(7,-10);g.lineTo(4,-7);g.lineTo(0,-10);g.lineTo(-4,-7);g.lineTo(-8,-10);g.lineTo(-12,-8);g.closePath();g.fill();g.strokeStyle=OL;g.lineWidth=1;g.stroke();
 g.fillStyle='#ffffff';g.fillRect(-1,-19,2.4,9);g.fillRect(-4.5,-15,9.4,2.4);
 g.strokeStyle='#f2f6ff';g.lineWidth=2.4;g.beginPath();g.moveTo(11,-22);g.quadraticCurveTo(14,-29,17,-31);g.moveTo(-14,-18);g.quadraticCurveTo(-21,-15+L*3,-26,-8+L2*3);g.stroke();
 g.fillStyle='#e3c46a';g.fillRect(19,-29,5,3);g.fillStyle='#10141c';g.fillRect(22,-26.5,1.8,1.8);
 g.fillStyle='#b9c8de';g.strokeStyle=OL;g.lineWidth=1.4;g.fillRect(-3.5,-32,9,15);g.strokeRect(-3.5,-32,9,15);g.fillStyle='#e3c46a';g.fillRect(-3.5,-25,9,2.2);
 g.fillStyle='#e8f0fa';g.beginPath();g.arc(1,-36,5,0,TAU);g.fill();g.stroke();g.fillStyle='#10161f';g.fillRect(1,-37,5.5,1.8);
 g.fillStyle=tr;g.beginPath();g.moveTo(-2,-41);g.lineTo(-9,-45+L*2);g.lineTo(-7,-39);g.lineTo(0,-40);g.closePath();g.fill();
 g.fillStyle=tr;g.strokeStyle=OL;g.beginPath();g.moveTo(-8,-31);g.lineTo(-2,-31);g.lineTo(-2,-21);g.lineTo(-5,-17);g.lineTo(-8,-21);g.closePath();g.fill();g.stroke();
 g.strokeStyle=OL;g.lineWidth=3.2;g.beginPath();g.moveTo(-8,-23);g.lineTo(46,-33);g.stroke();g.strokeStyle='#efe2bc';g.lineWidth=1.8;g.stroke();
 g.fillStyle='#ffffff';g.strokeStyle=OL;g.lineWidth=1;g.beginPath();g.moveTo(53,-34.5);g.lineTo(41,-38);g.lineTo(42,-30.5);g.closePath();g.fill();g.stroke();
 g.fillStyle=tr;g.beginPath();g.moveTo(35,-32);g.lineTo(26,-29+L*2.5);g.lineTo(35,-27.5);g.closePath();g.fill();g.restore()}
function zCharge(z,x,y,T0,a,part){const P_=pal('steel'),R=z.R,age=T0-z.t0,op=cl(age/.2,0,1),ang=z.a||0,cx=Math.cos(ang),sx=Math.sin(ang),flip=cx<-.15,gal=T0*15,rem=Math.max(0,z.dur-age),fade=cl(rem/.4,0,1);
 if(part=='g'){disc(x,y,R*.85,YK,'#1a2230',.2*a*op*fade);
  for(let i=0;i<24;i++){const u=((T0*1.7+i/24)%1),d=R*.5+u*R*2.4,sd=((i*53)%11-5)*R*.13;g.globalAlpha=a*(1-u)*.6*fade;const bx=x-cx*d-sx*sd,by=y-sx*d*YK+cx*sd*YK,s=7+u*16;g.fillStyle=i%3?'#a89c88':'#cfc4ae';g.beginPath();g.ellipse(bx,by,s,s*YK*.8,0,0,TAU);g.fill()}
  for(let i=0;i<12;i++){const u=((T0*2.2+i/12)%1),d=R*.1+u*R*1.9,sd=((i%6)-2.5)*R*.2;g.globalAlpha=a*(1-u)*.55*fade;g.fillStyle='#2a2014';g.fillRect(Math.round(x-cx*d-sx*sd-3),Math.round(y-sx*d*YK+cx*sd*YK),6,2)}
  g.globalAlpha=a*.7*fade;g.strokeStyle='#e9f1fb';g.lineWidth=2;for(let i=0;i<8;i++){const sd=(i-3.5)*R*.22,l=R*(.9+.5*((i*29)%5)/5),u=((T0*3+i*.37)%1);g.beginPath();g.moveTo(x-cx*(R*.6+u*l)-sx*sd,y-sx*(R*.6+u*l)*YK+cx*sd*YK);g.lineTo(x-cx*(R*.6+u*l+34)-sx*sd,y-sx*(R*.6+u*l+34)*YK+cx*sd*YK);g.stroke()}}
 else{const fo=[[36,0],[-2,-50],[-2,50]],tm=['#d94a3a','#3a7ad9','#3a7ad9'],FS=1.35;
  fo.map((o,i)=>({o,i,y:y+(sx*o[0]+cx*o[1])*YK})).sort((p,q)=>p.y-q.y).forEach(q=>{const o=q.o,i=q.i,px=x+cx*o[0]-sx*o[1]-cx*18,py=y+(sx*o[0]+cx*o[1])*YK+4;
   glow(px,py-20,42,'rgba(160,200,255,1)',.2*a*op*fade);glow(px+cx*58,py-32,18,'rgba(255,255,255,1)',.3*a*op*fade*(.6+.4*Math.sin(gal*.5+i)));
   for(let k=2;k>=1;k--)horseAt(px-cx*17*k,py-sx*17*k*YK+Math.sin(gal+i*1.3-k*.5)*2.2,FS*op,gal+i*1.1-k*.9,'#dfe8f6','#7d8ea8',a*op*fade*(k==1?.22:.1),flip,tm[i]);
   horseAt(px,py+Math.sin(gal+i*1.3)*2.2,FS*op,gal+i*1.1,'#eef2f8','#7d8ea8',a*op*fade,flip,tm[i])});
  for(let i=0;i<8;i++){const u=((T0*2.4+i/8)%1),sd=((i*37)%9-4)*R*.2;g.globalAlpha=a*(1-u)*.9*fade;sq(x+cx*(60+u*50)-sx*sd,y+(sx*(60+u*50)+cx*sd)*YK-34,i%3?2:3,i%2?'#ffffff':P_[2])}
  g.globalAlpha=1}
 g.globalAlpha=1}

/* ——— ESPADA DE FUEGO: una espada gigante clavada que prende el suelo en llamas ——— */
function zFlameBlade(z,x,y,T0,a,part){const P_=pal('fire'),R=z.R,age=T0-z.t0,op=cl(age/.3,0,1),rr=rng(z.seed),H=92*op,rem=Math.max(0,z.dur-age),fade=cl(rem/.5,0,1),fl=.5+.5*Math.sin(T0*9);
 if(part=='g'){zFire(z,x,y,T0,a*fade,'g');disc(x,y,R*.28,YK,'#1c0a04',.55*a*op*fade);glow(x,y,R*.6,'rgba(255,170,60,1)',(.3+.25*fl)*a*op*fade);ring(x,y,R*.28,YK,P_[2],0,3,T0*1.4,a*.9*op*fade)}
 else{g.globalAlpha=a*fade;
  g.fillStyle='#0b0b10';g.beginPath();g.moveTo(x-8,y-H*.22);g.lineTo(x-5,y-H);g.lineTo(x,y-H-12);g.lineTo(x+5,y-H);g.lineTo(x+8,y-H*.22);g.lineTo(x+13,y-H*.2);g.lineTo(x+13,y-H*.14);g.lineTo(x-13,y-H*.14);g.lineTo(x-13,y-H*.2);g.closePath();g.fill();
  g.fillStyle='#c8ccd6';g.beginPath();g.moveTo(x-6,y-H*.2);g.lineTo(x-3.4,y-H);g.lineTo(x,y-H-9);g.lineTo(x+3.4,y-H);g.lineTo(x+6,y-H*.2);g.closePath();g.fill();
  g.fillStyle=P_[1];g.fillRect(Math.round(x-1.6),Math.round(y-H),3,Math.round(H*.8));g.fillStyle='#fff7c8';g.fillRect(Math.round(x-.8),Math.round(y-H+4),2,Math.round(H*.7));
  g.fillStyle='#e0b040';g.fillRect(Math.round(x-14),Math.round(y-H*.22),28,4);g.fillStyle='#7a2a10';g.fillRect(Math.round(x-3),Math.round(y-H*.18),6,H*.18);
  g.save();g.globalCompositeOperation='lighter';
  for(let i=0;i<26;i++){const u=((T0*(1.2+rr()*.8)+rr()*3)%1),sd=(rr()-.5)*2,fy=H*(.15+.85*(1-u)),w=(7-4*u)*(.6+.5*rr());const fx=x+sd*(6+u*22);g.globalAlpha=a*(1-u*u)*.7*op*fade;g.fillStyle=i%3?P_[1]:P_[0];g.beginPath();g.moveTo(fx-w,y-fy*.3);g.quadraticCurveTo(fx+Math.sin(T0*6+i)*4,y-fy*.8,fx+Math.sin(T0*4+i)*3,y-fy-12*(1-u));g.quadraticCurveTo(fx+Math.sin(T0*6+i)*4,y-fy*.8,fx+w,y-fy*.3);g.closePath();g.fill()}
  g.restore();glow(x,y-H*.55,H*.7,'rgba(255,140,40,1)',(.3+.2*fl)*a*op*fade);
  for(let i=0;i<12;i++){const u=((T0*.8+rr()*3)%1),an=rr()*TAU;g.globalAlpha=a*(1-u)*fade;sq(x+Math.cos(an)*R*.6*u,y-H*.3-u*110+Math.sin(an)*10,i%2?2:3,i%3?P_[2]:'#fff')}}
 g.globalAlpha=1}

/* ——— LLUVIA DE LANZAS: lanzas pesadas caen del cielo y se quedan clavadas ——— */
function spearFall(x,y,L,lean,al){g.save();g.globalAlpha=al;g.strokeStyle='#150d06';g.lineWidth=4;g.beginPath();g.moveTo(x-lean*L,y-L);g.lineTo(x,y-8);g.stroke();g.strokeStyle='#b88a52';g.lineWidth=2.4;g.stroke();
 g.fillStyle='#d3dbe6';g.beginPath();g.moveTo(x,y+2);g.lineTo(x-4.5,y-9);g.lineTo(x-.6,y-13);g.lineTo(x+4.5,y-9);g.closePath();g.fill();g.fillStyle='#fff';g.fillRect(Math.round(x-.6),Math.round(y-9),1.4,7);
 g.fillStyle='#d94a3a';g.beginPath();g.moveTo(x-lean*L*.78,y-L*.78);g.lineTo(x-lean*L*.78-11,y-L*.7+3);g.lineTo(x-lean*L*.7,y-L*.66);g.closePath();g.fill();g.restore()}
function zSpears(z,x,y,T0,a,part){const P_=pal('steel'),R=z.R,rr=rng(z.seed),age=T0-z.t0,op=cl(age/.3,0,1),N=Math.max(12,Math.round(R*.2));
 if(part=='g'){disc(x,y,R,YK,'#1a1e26',.25*a*op);ring(x,y,R,YK,'#c8d2e0',0,3,T0*.4,a*.85);ring(x,y,R*.62,YK,P_[1],0,2,-T0*.5,a*.55);
  for(let i=0;i<N;i++){const an=rr()*TAU,d=Math.sqrt(rr())*R*.9,t0=rr()*z.dur*.85,ai=age-t0;if(ai<0)continue;const bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d*YK,f=Math.max(0,1-ai/1.6);g.globalAlpha=a*f*.55;g.strokeStyle='#e8eef8';g.lineWidth=2;g.beginPath();g.ellipse(bx,by,5+ai*20,(5+ai*20)*YK,0,0,TAU);g.stroke();g.globalAlpha=a*.6;g.fillStyle='#07090c';g.fillRect(Math.round(bx-4),Math.round(by),8,2)}}
 else{for(let i=0;i<N;i++){const an=rr()*TAU,d=Math.sqrt(rr())*R*.9,per=.8+rr()*.6,off=rr()*per,u=((T0+off)%per)/per,bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d*YK;
   if(u<.36){const f=u/.36;spearFall(bx+(1-f)*30,by-330*(1-f*f),52,-.1,a*op*Math.min(1,f*4))}
   else if(u<.92){const k=(u-.36)/.56,L=50*(1-.08*k);g.save();g.globalAlpha=a*op*(1-k*k*k);g.strokeStyle='#150d06';g.lineWidth=4;g.beginPath();g.moveTo(bx,by);g.lineTo(bx,by-L);g.stroke();g.strokeStyle='#b88a52';g.lineWidth=2.4;g.stroke();g.fillStyle='#d3dbe6';g.beginPath();g.moveTo(bx,by-L-12);g.lineTo(bx-4.5,by-L);g.lineTo(bx+4.5,by-L);g.closePath();g.fill();g.fillStyle='#d94a3a';g.beginPath();g.moveTo(bx,by-L*.8);g.lineTo(bx+11+Math.sin(T0*8+i)*2,by-L*.76);g.lineTo(bx,by-L*.68);g.closePath();g.fill();g.restore();
     if(k<.14){g.globalAlpha=a*(1-k/.14);sq(bx,by-2,9,'#fff')}}}}
 g.globalAlpha=1}

/* ——— FORTALEZA: un anillo de muros de piedra con cuatro torres brota a tu alrededor ——— */
function zFortress(z,x,y,T0,a,part){const P_=pal('stone'),R=z.R,age=T0-z.t0,rise=cl(age/.6,0,1),es=1-Math.pow(1-rise,3),rem=Math.max(0,z.dur-age),sink=cl(rem/.7,0,1),k=es*sink,ph=aph(z,T0),pulse=Math.pow(1-ph,2.5);
 if(part=='g'){disc(x,y,R,YK,'#2a2620',.38*a*es);disc(x,y,R*.9,YK,'#58503f',.22*a*es);glow(x,y,R*.9,'rgba(255,225,140,1)',(.08+.1*pulse)*a*es*sink);
  for(let i=0;i<22;i++){const an=i/22*TAU+.3;g.fillStyle='#463f33';g.globalAlpha=.4*a*es;g.fillRect(Math.round(x+Math.cos(an)*R*.55-5),Math.round(y+Math.sin(an)*R*.55*YK-2),10,4)}}
 const NB=26;
 for(let i=0;i<NB;i++){const an=i/NB*TAU,sn=Math.sin(an),front=sn>0;if((part=='f')!==front)continue;if(i%13==0||i%13==1)continue;/* huecos para entrar y salir */
  const bx=x+Math.cos(an)*R*.94,by=y+sn*R*.94*YK,h=(front?9:15)*k,w=Math.max(8,TAU*R*.94/NB*.95);
  g.globalAlpha=a*sink;g.fillStyle='#16130f';g.fillRect(Math.round(bx-w/2-1),Math.round(by-h-1),Math.round(w+2),Math.round(h+4));g.fillStyle=front?'#8d846f':'#9b927c';g.fillRect(Math.round(bx-w/2),Math.round(by-h),Math.round(w),Math.round(h+2));g.fillStyle=front?'#6b6352':'#766d5b';g.fillRect(Math.round(bx-w/2),Math.round(by-3),Math.round(w),3);g.fillStyle='#b8b09a';g.fillRect(Math.round(bx-w/2),Math.round(by-h),Math.round(w),2);
  if(i%2==0){g.fillStyle='#b8b09a';g.fillRect(Math.round(bx-w/2),Math.round(by-h-3),4,3)}}
 for(let t=0;t<4;t++){const an=t*PI/2+PI/4,sn=Math.sin(an),front=sn>0;if((part=='f')!==front)continue;const bx=x+Math.cos(an)*R*.94,by=y+sn*R*.94*YK,h=(front?30:38)*k;
  g.globalAlpha=a*sink;g.fillStyle='#16130f';g.fillRect(Math.round(bx-11),Math.round(by-h-2),22,Math.round(h+5));g.fillStyle='#8d846f';g.fillRect(Math.round(bx-10),Math.round(by-h),20,Math.round(h+2));g.fillStyle='#6b6352';g.fillRect(Math.round(bx-10),Math.round(by-h*.55),20,3);g.fillRect(Math.round(bx-10),Math.round(by-h*.25),20,3);
  g.fillStyle='#b8b09a';for(let c=0;c<3;c++)g.fillRect(Math.round(bx-10+c*8),Math.round(by-h-5),5,5);g.fillStyle='#16130f';g.fillRect(Math.round(bx-2),Math.round(by-h*.8),4,8);
  if(es>.85){g.strokeStyle='#e8e0c8';g.lineWidth=1.6;g.beginPath();g.moveTo(bx,by-h-5);g.lineTo(bx,by-h-24);g.stroke();g.fillStyle=t%2?'#d94a3a':'#2f6fd4';g.beginPath();g.moveTo(bx,by-h-24);g.lineTo(bx+15+Math.sin(T0*5+t)*2,by-h-19);g.lineTo(bx,by-h-14);g.closePath();g.fill()}}
 if(part=='f'&&es>.9)for(let i=0;i<10;i++){const u=((T0*.5+i*.1)%1),an=i*2.4;g.globalAlpha=a*Math.sin(u*PI)*.8*sink;g.fillStyle='#ffe9a8';const px=x+Math.cos(an)*R*.55*Math.sqrt(u),py=y+Math.sin(an)*R*.5*Math.sqrt(u)-u*40;g.fillRect(Math.round(px-1),Math.round(py-3),2,6);g.fillRect(Math.round(px-3),Math.round(py-1),6,2)}
 g.globalAlpha=1}

/* ——— JUICIO DEL REY: una espada de luz gigante cae del cielo, se clava y la corona se enciende en el piso ——— */
function crownAt(x,y,s,al){g.save();g.translate(x,y);g.scale(s,s*YK);g.globalAlpha=al;g.fillStyle='#ffd23a';g.beginPath();g.moveTo(-34,12);g.lineTo(-38,-14);g.lineTo(-20,0);g.lineTo(-10,-22);g.lineTo(0,-2);g.lineTo(10,-22);g.lineTo(20,0);g.lineTo(38,-14);g.lineTo(34,12);g.closePath();g.fill();g.strokeStyle='#7a5410';g.lineWidth=2.6;g.lineJoin='round';g.stroke();
 g.fillStyle='#fff3b0';g.fillRect(-32,6,64,6);g.fillStyle='#d94a3a';g.beginPath();g.arc(0,2,4,0,TAU);g.fill();g.fillStyle='#2f6fd4';g.beginPath();g.arc(-18,6,3,0,TAU);g.arc(18,6,3,0,TAU);g.fill();g.restore()}
function kingSword(x,tipY,L,al,ph2){g.save();g.globalAlpha=al;g.fillStyle='rgba(255,247,200,.4)';g.fillRect(Math.round(x-9),Math.round(tipY-L-120),18,Math.round(L+120));
 g.fillStyle='#e0b040';g.fillRect(Math.round(x-24),Math.round(tipY-L-10),48,10);g.fillStyle='#fff3b0';g.fillRect(Math.round(x-22),Math.round(tipY-L-9),44,3);g.fillStyle='#6a3c1c';g.fillRect(Math.round(x-4),Math.round(tipY-L-44),8,36);g.fillStyle='#e0b040';g.beginPath();g.arc(x,tipY-L-46,7,0,TAU);g.fill();
 g.fillStyle='#bcc9dc';g.beginPath();g.moveTo(x-11,tipY-L);g.lineTo(x-11,tipY-26);g.lineTo(x,tipY);g.lineTo(x+11,tipY-26);g.lineTo(x+11,tipY-L);g.closePath();g.fill();
 g.fillStyle='#fff';g.beginPath();g.moveTo(x-5,tipY-L);g.lineTo(x-5,tipY-28);g.lineTo(x,tipY-6);g.lineTo(x+5,tipY-28);g.lineTo(x+5,tipY-L);g.closePath();g.fill();
 g.fillStyle='rgba(255,230,140,.9)';g.fillRect(Math.round(x-1),Math.round(tipY-L+4),2,Math.round(L-30));g.restore()}
function zKingSword(z,x,y,T0,a,part){const P_=pal('holy'),R=z.R,rr=rng(z.seed),age=T0-z.t0,HIT=.5,fall=cl(age/HIT,0,1),after=Math.max(0,age-HIT),sh=Math.exp(-after*2.6),rem=Math.max(0,z.dur-age),fade=cl(rem/.5,0,1);
 if(part=='g'){disc(x,y,R,YK,'#fff3c0',.16*a*fall*fade);glow(x,y,R*1.2,'rgba(255,232,140,1)',(.2+.5*sh)*a*fall*fade);ring(x,y,R,YK,P_[2],0,3,T0*.6,a*fade);ring(x,y,R*.66,YK,P_[1],0,2,-T0*.8,a*.85*fade);
  if(age>HIT){crownAt(x,y,R*.0085*(1+.05*Math.sin(T0*4)),a*.85*Math.min(1,after*3)*fade);for(let k=0;k<3;k++){const u=cl((after-k*.14)/.8,0,1);if(u>0&&u<1)ring(x,y,R*1.1*u,YK,k?P_[1]:'#ffffff',0,k?3:4,0,a*(1-u))}
   g.save();g.translate(x,y);g.scale(1,YK);g.strokeStyle='#fff3b0';g.lineWidth=2;g.globalAlpha=a*.55*Math.min(1,after*4)*fade;for(let k=0;k<12;k++){const an=k/12*TAU+T0*.15;g.beginPath();g.moveTo(Math.cos(an)*R*.12,Math.sin(an)*R*.12);g.lineTo(Math.cos(an)*R*(.55+.4*Math.sin(T0*2.5+k)),Math.sin(an)*R*(.55+.4*Math.sin(T0*2.5+k)));g.stroke()}g.restore()}}
 else{if(age<HIT){const f=fall,ay=y-520*(1-f*f);glow(x,ay,60,'rgba(255,245,200,1)',.7*a);kingSword(x,ay,170,a)}
  else{const col=Math.min(1,after*5);g.save();g.globalCompositeOperation='lighter';for(let L2=0;L2<3;L2++){const w=R*(.2-L2*.045)*(.6+.4*sh)+4,gr=g.createLinearGradient(0,y-420,0,y);gr.addColorStop(0,'rgba(255,240,170,0)');gr.addColorStop(.6,'rgba(255,240,170,'+(.025+L2*.015)+')');gr.addColorStop(1,'rgba(255,255,230,'+(.05+L2*.03)+')');g.fillStyle=gr;g.globalAlpha=a*col*fade;g.fillRect(Math.round(x-w),Math.round(y-420),Math.round(w*2),420)}g.restore();
   kingSword(x,y-2,86,a*fade);glow(x,y-6,R*.45,'rgba(255,250,215,1)',(.14+.4*sh)*a*fade);
   for(let i=0;i<20;i++){const u=((T0*.7+rr()*3)%1),an=rr()*TAU,d=Math.sqrt(rr())*R*.75;g.globalAlpha=a*(1-u)*.9*fade;sq(x+Math.cos(an)*d,y+Math.sin(an)*d*YK-u*140,i%3?3:5,i%2?'#ffffff':P_[1])}}}
 g.globalAlpha=1}
Object.assign(ZK,{blades:zBlades,shieldwall:zShieldWall,charge:zCharge,flameblade:zFlameBlade,spears:zSpears,fortress:zFortress,kingsword:zKingSword});
/* ═════════ v602 · DIBUJOS NUEVOS DE ZONA: la Enana (yunque, muralla de runas, brindis del clan, martillo del trueno, mortero, magma y gólem) ═════════ */

/* ——— YUNQUE ARDIENTE: cae un yunque de herrero, se pone al rojo vivo, escupe llamas y chispas y revienta al final ——— */
function anvilAt(x,y,s,heat,al){g.save();g.translate(x,y);g.scale(s,s);g.globalAlpha=al;const OL='#0a0a10';g.lineJoin='round';
 g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(2,1,26,6,0,0,TAU);g.fill();g.lineWidth=1.8;g.strokeStyle=OL;
 g.fillStyle='#2b2f38';g.beginPath();g.moveTo(-19,0);g.lineTo(19,0);g.lineTo(15,-8);g.lineTo(-15,-8);g.closePath();g.fill();g.stroke();
 g.fillStyle='#454b57';g.beginPath();g.moveTo(-10,-8);g.lineTo(10,-8);g.lineTo(14,-20);g.lineTo(-14,-20);g.closePath();g.fill();g.stroke();
 g.fillStyle='#6a7381';g.beginPath();g.moveTo(-26,-20);g.lineTo(21,-20);g.lineTo(23,-33);g.lineTo(-26,-33);g.closePath();g.fill();g.stroke();
 g.beginPath();g.moveTo(21,-33);g.lineTo(45,-28);g.lineTo(41,-23);g.lineTo(21,-20);g.closePath();g.fill();g.stroke();
 g.fillStyle='#8f9aab';g.fillRect(-25,-32,47,4);g.fillStyle='#b4bfce';g.fillRect(-25,-32,47,1.5);
 if(heat>0){const gr=g.createLinearGradient(0,-34,0,-18);gr.addColorStop(0,'rgba(255,205,95,'+(.95*heat)+')');gr.addColorStop(1,'rgba(255,70,20,'+(.62*heat)+')');g.fillStyle=gr;g.fillRect(-26,-34,48,14);g.beginPath();g.moveTo(21,-33);g.lineTo(45,-28);g.lineTo(41,-23);g.lineTo(21,-20);g.closePath();g.fill()}
 g.restore()}
function zAnvil(z,x,y,T0,a,part){a=cl((T0-z.t0)/.4,0,1);const P_=pal('fire'),R=z.R,age=T0-z.t0,HIT=.4,fall=cl(age/HIT,0,1),after=Math.max(0,age-HIT),ph=aph(z,T0),fl=Math.pow(1-ph,2.4),rem=Math.max(0,z.dur-age),fade=cl(rem/.5,0,1),heat=cl(after/.7,0,1),pre=rem<.7?(.7-rem)/.7:0,al=a*fade;
 if(part=='g'){
  if(age<HIT){disc(x,y,R*(.25+.2*fall),YK,'#000',(.1+.3*fall)*a)}
  else{disc(x,y,R,YK,'#2a1208',.32*al);disc(x,y,R*.62,YK,'#ff6a1e',(.1+.16*heat+.16*fl)*al);glow(x,y,R*1.05,'rgba(255,120,40,1)',(.14+.22*heat+.26*fl+.5*pre)*al);
   ring(x,y,R,YK,P_[2],0,3,T0*.5,al*.9);ring(x,y,R*.6,YK,P_[1],0,2,-T0*.8,al*.7);
   g.save();g.translate(x,y);g.scale(1,YK);g.lineCap='round';
   for(let k=0;k<9;k++){const r2=rng(z.seed+k*7);let an=k/9*TAU+r2()*.5,px=0,py=0;g.beginPath();g.moveTo(0,0);for(let s=0;s<5;s++){an+=(r2()-.5)*.8;const L=R*.17;px+=Math.cos(an)*L;py+=Math.sin(an)*L;g.lineTo(px,py)}g.globalAlpha=al*Math.min(1,after*3)*(.5+.4*fl);g.lineWidth=4;g.strokeStyle='#3a0e04';g.stroke();g.lineWidth=2;g.strokeStyle=P_[2];g.stroke()}
   g.restore();
   for(let k=0;k<2;k++){const u=cl((after-k*.1)/.5,0,1);if(u>0&&u<1)ring(x,y,R*1.05*u,YK,k?P_[1]:'#ffffff',0,k?3:4,0,a*(1-u))}
   ring(x,y,R*(.35+.65*ph),YK,P_[1],0,3,0,al*(1-ph)*.8)}}
 else{
  if(age<HIT){const ay=y-380*(1-fall*fall);glow(x,ay-22,44,'rgba(255,170,70,1)',.4*a);g.globalAlpha=a*.4;g.fillStyle='#ffd9a0';g.fillRect(Math.round(x-2),Math.round(ay-170),4,150);anvilAt(x,ay,1.3,0,a)}
  else{const k=age-HIT,bounce=k<.25?Math.sin(k/.25*PI)*7:0,shk=pre>0?Math.sin(T0*70)*2*pre:0;
   anvilAt(x+shk,y+2-bounce,1.3,heat,al);glow(x,y-34,40+10*fl,'rgba(255,140,50,1)',(.3*heat+.4*fl+.6*pre)*al);
   for(let i=0;i<10;i++){const u=((T0*1.7+i/10)%1),fx=x+(((i*53)%40)-22)*1.1,fy=y-42-u*38;g.globalAlpha=al*(1-u)*heat;sq(fx,fy,Math.max(2,Math.round(7*(1-u))),i%3?P_[2]:P_[1])}
   if(k<.7)for(let i=0;i<18;i++){const r3=rng(z.seed+i*11),an=r3()*PI+PI,sp=60+r3()*110;g.globalAlpha=a*(1-k/.7);sq(x+Math.cos(an)*sp*k,y-8+Math.sin(an)*sp*k*.8+260*k*k*.45,i%3?2:3,i%2?'#ffe9a0':P_[2])}}
  if(rem<.3){const u=1-rem/.3;glow(x,y-20,R*(.4+.9*u),'rgba(255,230,160,1)',.6*(1-u)*a);ring(x,y,R*u,YK,'#fff',0,4,0,a*(1-u))}}
 g.globalAlpha=1}

/* ——— MURALLA DE RUNAS: siete menhires tallados brotan del piso y se unen con un cable de runas encendidas ——— */
function runeGlyph(k,s){g.beginPath();
 if(k==0){g.moveTo(0,-s);g.lineTo(0,s);g.moveTo(0,-s*.1);g.lineTo(s*.7,-s*.7);g.moveTo(0,s*.35);g.lineTo(s*.7,-s*.25)}
 else if(k==1){g.moveTo(0,-s);g.lineTo(s*.6,0);g.lineTo(0,s);g.lineTo(-s*.6,0);g.closePath();g.moveTo(0,-s*.3);g.lineTo(0,s*.3)}
 else{g.moveTo(-s*.6,-s);g.lineTo(s*.6,s);g.moveTo(s*.6,-s);g.lineTo(-s*.6,s);g.moveTo(-s*.7,0);g.lineTo(s*.7,0)}
 g.stroke()}
function runeStone(x,y,H,W,gl,al,fl,seed){g.save();g.translate(x,y);g.globalAlpha=al;
 g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(0,1,W*.75,3.5,0,0,TAU);g.fill();
 const body=o=>{g.beginPath();g.moveTo(-W/2-o,0);g.lineTo(-W/2-o,-H*.8);g.lineTo(-W*.12,-H-o);g.lineTo(W*.38,-H*.93);g.lineTo(W/2+o,-H*.76);g.lineTo(W/2+o,0);g.closePath()};
 g.fillStyle='#0b0907';body(2);g.fill();g.fillStyle='#74695a';body(0);g.fill();
 g.fillStyle='#928775';g.beginPath();g.moveTo(-W/2,0);g.lineTo(-W/2,-H*.8);g.lineTo(-W*.12,-H);g.lineTo(-W*.12,0);g.closePath();g.fill();
 g.fillStyle='#4e463b';g.fillRect(W*.24,-H*.72,W*.26,H*.72);
 g.strokeStyle=gl;g.lineWidth=2;g.lineCap='round';g.globalAlpha=al*(.55+.45*fl);
 for(let k=0;k<3;k++){g.save();g.translate(W*.04,-H*(.25+k*.24));runeGlyph((seed+k)%3,W*.2);g.restore()}
 g.restore()}
function zRuneWall(z,x,y,T0,a,part){a=cl((T0-z.t0)/.4,0,1);const P_=pal('stone'),R=z.R,age=T0-z.t0,rise=cl(age/.5,0,1),es=1-Math.pow(1-rise,3),ang=z.a||0,px=-Math.sin(ang),py=Math.cos(ang),ph=aph(z,T0),fl=Math.pow(1-ph,3),rem=Math.max(0,z.dur-age),fade=cl(rem/.6,0,1),N=7,gl='#ffb347';
 const pts=[];for(let i=0;i<N;i++){const u=(i/(N-1)-.5)*2;pts.push([x+px*u*R*.95,y+py*u*R*.95*YK])}const A=pts[0],B=pts[N-1];
 if(part=='g'){disc(x,y,R*.8,YK,'#1c140a',.2*a*es*fade);ring(x,y,R,YK,P_[1],0,3,T0*.2,a*.35*es*fade);
  g.save();g.lineCap='round';for(let L2=0;L2<3;L2++){g.globalAlpha=a*es*fade*(.14+.1*L2+.14*fl);g.strokeStyle=L2<2?'#ff9a2e':'#ffe0a0';g.lineWidth=[32,22,9][L2];g.beginPath();g.moveTo(A[0],A[1]+3);g.lineTo(B[0],B[1]+3);g.stroke()}
  g.setLineDash([8,12]);g.lineDashOffset=-T0*36;g.globalAlpha=a*es*fade*.75;g.strokeStyle='#fff0c8';g.lineWidth=2;g.beginPath();g.moveTo(A[0],A[1]+3);g.lineTo(B[0],B[1]+3);g.stroke();g.setLineDash([]);g.restore();
  if(age<.7)for(let i=0;i<N;i++){const u=age/.7,p=pts[i];g.globalAlpha=a*(1-u)*.7;g.fillStyle='#b39368';g.beginPath();g.ellipse(p[0],p[1],10+u*16,(10+u*16)*YK,0,0,TAU);g.fill()}}
 const bk=part=='g';
 const side=Math.abs(px)<.5;pts.forEach((p,i)=>{const back=p[1]<y-1;if(bk!==back)return;const pr=side?.82+.36*i/(N-1):1,hh=((side?28:40)+((i*7)%6))*pr*es,ww=(side?14+((i*5)%3)*2:17)*pr;runeStone(p[0]+(side?(i%2?5:-5):0),p[1]+2+(1-es)*10,hh,ww,gl,a*fade,fl*(.6+.4*Math.sin(i*1.9+T0*8)),i)});
 if(part=='f'&&es>.7){g.save();g.lineCap='round';g.globalAlpha=a*es*fade*(.4+.5*fl);g.strokeStyle='#ffd27a';g.lineWidth=2;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]-22):g.moveTo(p[0],p[1]-22));g.stroke();g.restore();
  for(let i=0;i<8;i++){const u=((T0*.8+i*.13)%1),q=pts[i%N];g.globalAlpha=a*(1-u)*.9*fade;sq(q[0]+(((i*37)%9)-4),q[1]-24-u*32,i%2?2:3,i%3?'#ffb347':'#fff')}}
 g.globalAlpha=1}

/* ——— BRINDIS DEL CLAN: un barril enorme, jarras que chocan y espuma dorada que cura a todo el clan ——— */
function barrelAt(x,y,s,al){g.save();g.translate(x,y);g.scale(s,s);g.globalAlpha=al;const OL='#1a0e04';g.lineJoin='round';
 g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(0,2,26,7,0,0,TAU);g.fill();
 g.fillStyle='#6d4020';g.beginPath();g.moveTo(-20,0);g.quadraticCurveTo(-27,-24,-20,-48);g.lineTo(20,-48);g.quadraticCurveTo(27,-24,20,0);g.closePath();g.fill();g.strokeStyle=OL;g.lineWidth=2;g.stroke();
 g.strokeStyle='#4a2a12';g.lineWidth=1.4;for(let k=-2;k<=2;k++){g.beginPath();g.moveTo(k*7,-48);g.quadraticCurveTo(k*9.5,-24,k*7,0);g.stroke()}
 g.fillStyle='#8a5a30';g.beginPath();g.moveTo(-20,0);g.quadraticCurveTo(-27,-24,-20,-48);g.lineTo(-12,-48);g.quadraticCurveTo(-19,-24,-12,0);g.closePath();g.fill();
 g.fillStyle='#3a3f48';for(const yy of [-40,-24,-8]){const w=yy==-24?25:22;g.fillRect(-w,yy-3,w*2,5)}
 g.fillStyle='#5a3416';g.beginPath();g.ellipse(0,-48,20,6.5,0,0,TAU);g.fill();g.stroke();
 g.fillStyle='#ffd870';g.beginPath();g.ellipse(0,-50,17,5.2,0,0,TAU);g.fill();
 g.fillStyle='#fffdf0';g.beginPath();for(let k=0;k<6;k++){g.moveTo(-14+k*5.6+4.6,-52-(k%2)*1.5);g.arc(-14+k*5.6,-52-(k%2)*1.5,4.6,0,TAU)}g.fill();
 g.fillStyle='#d8b04a';g.fillRect(14,-22,12,4);g.fillRect(22,-22,4,10);
 g.restore()}
function mugAt(x,y,s,al){g.save();g.translate(x,y);g.scale(s,s);g.globalAlpha=al;g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(0,1,9,3,0,0,TAU);g.fill();
 g.fillStyle='#caa24a';g.fillRect(-7,-16,14,16);g.strokeStyle='#1a0e04';g.lineWidth=1.4;g.strokeRect(-7,-16,14,16);g.fillStyle='#e8c870';g.fillRect(-7,-16,4,16);
 g.strokeStyle='#caa24a';g.lineWidth=3;g.beginPath();g.arc(9,-8,5,-PI/2,PI/2);g.stroke();
 g.fillStyle='#fffdf0';g.beginPath();g.arc(-4,-17,4,0,TAU);g.arc(1,-18,4.4,0,TAU);g.arc(6,-17,3.8,0,TAU);g.fill();g.restore()}
function zBrew(z,x,y,T0,a,part){a=cl((T0-z.t0)/.4,0,1);const P_=pal('coin'),R=z.R,age=T0-z.t0,ph=aph(z,T0),fl=Math.pow(1-ph,3),op=cl(age/.5,0,1),rem=Math.max(0,z.dur-age),fade=cl(rem/.6,0,1),al=a*op*fade;
 if(part=='g'){disc(x,y,R,YK,'#3a2406',.24*al);disc(x,y,R*.7,YK,'#e0a812',(.1+.08*fl)*al);glow(x,y,R*1.1,'rgba(255,200,70,1)',(.14+.2*fl)*al);ring(x,y,R,YK,P_[2],0,3,T0*.5,al*.9);ring(x,y,R*.62,YK,P_[1],0,2,-T0*.7,al*.7);
  const r2=rng(z.seed);for(let i=0;i<12;i++){const an=r2()*TAU,d=Math.sqrt(r2())*R*.85,u=((T0*.4+r2()*3)%1);g.globalAlpha=al*Math.sin(u*PI)*.5;g.fillStyle='#fffdf0';g.beginPath();g.ellipse(x+Math.cos(an)*d,y+Math.sin(an)*d*YK,3+u*5,(3+u*5)*YK,0,0,TAU);g.fill()}
  ring(x,y,R*(.3+.7*ph),YK,P_[1],0,3,0,al*(1-ph)*.8)}
 else{const hop=Math.max(0,Math.sin(cl(1-ph*2.2,0,1)*PI))*9;
  const mugs=[];for(let i=0;i<6;i++){const an=i/6*TAU+.5;mugs.push({i,mx:x+Math.cos(an)*R*.6,my:y+Math.sin(an)*R*.6*YK})}
  mugs.filter(m=>m.my<y).forEach(m=>mugAt(m.mx,m.my-hop*(m.i%2?1:.6),1.05*op,al));
  barrelAt(x,y+6,1.15*op,al);
  mugs.filter(m=>m.my>=y).forEach(m=>mugAt(m.mx,m.my-hop*(m.i%2?1:.6),1.05*op,al));
  const n=Math.round(R*.12);for(let i=0;i<n;i++){const an=(i*2.399)%TAU,d=Math.sqrt(((i*37)%100)/100)*R*.8,u=((T0*.5+i*.137)%1),bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d*YK-u*72;g.globalAlpha=al*Math.sin(u*PI)*.95;
   if(i%3==0)qpl(bx,by,8,i%2?P_[1]:'#fff3b0');else{g.strokeStyle='#fff3c0';g.lineWidth=1.4;g.beginPath();g.arc(bx,by,2+(i%3),0,TAU);g.stroke()}}
  if(fl>.25)glow(x,y-30,R*.5,'rgba(255,230,130,1)',.3*fl*al)}
 g.globalAlpha=1}

/* ——— MARTILLO DEL TRUENO: un martillo de guerra rúnico cae del cielo, se clava y suelta rayos por todo el piso ——— */
function hammerAt(x,y,s,al,rot){g.save();g.translate(x,y);g.rotate(rot||0);g.scale(s,s);g.globalAlpha=al;g.lineJoin='round';const OL='#0a0c12';g.strokeStyle=OL;g.lineWidth=1.8;
 g.fillStyle=OL;g.fillRect(-6,-124,12,126);g.fillStyle='#7a4624';g.fillRect(-4,-122,8,122);g.fillStyle='#a0642f';g.fillRect(-4,-122,2.5,122);
 g.fillStyle='#2a1a0c';for(let k=0;k<6;k++)g.fillRect(-5,-112+k*9,10,3);
 g.fillStyle='#d8b04a';g.beginPath();g.arc(0,-126,6,0,TAU);g.fill();g.stroke();
 g.fillStyle='#8a97aa';g.fillRect(-30,-52,60,34);g.strokeRect(-30,-52,60,34);
 g.fillStyle='#c7d2e0';g.beginPath();g.moveTo(-30,-52);g.lineTo(-22,-60);g.lineTo(38,-60);g.lineTo(30,-52);g.closePath();g.fill();g.stroke();
 g.fillStyle='#566478';g.beginPath();g.moveTo(30,-52);g.lineTo(38,-60);g.lineTo(38,-26);g.lineTo(30,-18);g.closePath();g.fill();g.stroke();
 g.fillStyle='#d8b04a';g.fillRect(-30,-52,6,34);g.fillRect(24,-52,6,34);
 g.restore()}
function zThHammer(z,x,y,T0,a,part){a=cl((T0-z.t0)/.4,0,1);const P_=pal('bolt'),R=z.R,age=T0-z.t0,HIT=.45,fall=cl(age/HIT,0,1),after=Math.max(0,age-HIT),ph=aph(z,T0),fl=Math.pow(1-ph,2.4),rem=Math.max(0,z.dur-age),fade=cl(rem/.5,0,1),al=a*fade;
 if(part=='g'){
  if(age<HIT){disc(x,y,R*(.2+.2*fall),YK,'#000',(.1+.3*fall)*a)}
  else{disc(x,y,R,YK,'#0a1840',.34*al);disc(x,y,R*.6,YK,'#3a8cff',.14*al);glow(x,y,R*1.1,'rgba(120,200,255,1)',(.2+.3*fl+.4*Math.exp(-after*4))*al);ring(x,y,R,YK,P_[2],0,3,T0*.7,al);ring(x,y,R*(.2+.8*ph),YK,'#ffffff',0,3,0,al*(1-ph));
   for(let k=0;k<2;k++){const u=cl((after-k*.1)/.5,0,1);if(u>0&&u<1)ring(x,y,R*1.05*u,YK,k?P_[1]:'#ffffff',0,k?3:4,0,a*(1-u))}
   g.save();g.translate(x,y);g.scale(1,YK);g.lineCap='round';const tb=Math.floor(T0*7);
   for(let b=0;b<8;b++){const r2=rng(z.seed+b*13+tb*3);let px=0,py=0,an=b/8*TAU+r2()*.5;g.beginPath();g.moveTo(0,0);for(let s=0;s<6;s++){an+=(r2()-.5)*.9;const L=R*.16;px+=Math.cos(an)*L;py+=Math.sin(an)*L;g.lineTo(px,py)}g.globalAlpha=al*(.4+.6*fl);g.lineWidth=3;g.strokeStyle=P_[2];g.stroke();g.lineWidth=1;g.strokeStyle='#fff';g.stroke()}
   g.restore()}}
 else{
  if(age<HIT){const ay=y-420*(1-fall*fall);glow(x,ay-30,56,'rgba(150,215,255,1)',.5*a);g.globalAlpha=a*.4;g.fillStyle='#bfe6ff';g.fillRect(Math.round(x-2),Math.round(ay-200),4,170);hammerAt(x,ay+18,.95,a,.2*(1-fall))}
  else{hammerAt(x,y+18,.95,al,.12);const hy=y-34;glow(x,hy,38,'rgba(150,215,255,1)',(.4+.4*fl)*al);
   g.strokeStyle='#bff0ff';g.lineWidth=2;g.globalAlpha=al*(.6+.4*fl);g.save();g.translate(x+1,hy);runeGlyph(1,10);g.restore();
   for(let i=0;i<5;i++){const r3=rng(z.seed+((T0*10)|0)*7+i*31);let px=x,py=hy;g.beginPath();g.moveTo(px,py);for(let s=0;s<4;s++){px+=(r3()-.5)*34;py-=10+r3()*10;g.lineTo(px,py)}g.globalAlpha=al*(.4+.5*r3());g.strokeStyle=i%2?'#ffffff':P_[2];g.lineWidth=i%2?1:2;g.stroke()}
   const tb=Math.floor(T0*3);if((hsh(tb+z.seed)%3)==0){const r4=rng(hsh(tb+z.seed)),bx=x+(r4()-.5)*R*1.3,by=y+(r4()-.5)*R*YK*1.1;let px=bx+(r4()-.5)*30,py=by-260;g.beginPath();g.moveTo(px,py);while(py<by){py+=24+r4()*18;px+=(r4()-.5)*34;g.lineTo(px,Math.min(py,by))}g.globalAlpha=al*.9;g.strokeStyle=P_[2];g.lineWidth=4;g.stroke();g.strokeStyle='#fff';g.lineWidth=2;g.stroke();glow(bx,by,26,'rgba(190,230,255,1)',.5*al)}}
  if(rem<.35){const u=1-rem/.35;glow(x,y-20,R*(.5+.9*u),'rgba(200,235,255,1)',.6*(1-u)*a);ring(x,y,R*u,YK,'#fff',0,4,0,a*(1-u))}}
 g.globalAlpha=1}

/* ——— MORTERO ENANO: una andanada de bombas de hierro con mecha cae sobre la zona; la última es enorme ——— */
function zMortar(z,x,y,T0,a,part){a=cl((T0-z.t0)/.4,0,1);const P_=pal('fire'),R=z.R,age=T0-z.t0,rem=Math.max(0,z.dur-age),fade=cl(rem/.15,0,1),NS=5,FALL=.5,al=a*fade;
 const shells=[];for(let k=0;k<=NS;k++){const r2=rng(z.seed+k*17),fin=k==NS,tL=fin?Math.max(1.1,z.dur-.45):.5+k*((z.dur-1.3)/NS),d=fin?0:Math.sqrt(r2())*R*.75,an=r2()*TAU;shells.push({tL,fin,sx:x+Math.cos(an)*d,sy:y+Math.sin(an)*d*YK,s:fin?2.1:1.15})}
 if(part=='g'){disc(x,y,R,YK,'#1a0e08',.14*al);ring(x,y,R,YK,P_[2],0,3,T0*.4,al*.7);
  shells.forEach(sh=>{const t=age-sh.tL;
   if(t<0&&t>-FALL){const u=1+t/FALL;disc(sh.sx,sh.sy,(10+18*u)*sh.s,YK,'#000',.12+.3*u)}
   else if(t>=0){disc(sh.sx,sh.sy,28*sh.s,YK,'#1c0f08',.55*al);disc(sh.sx,sh.sy,18*sh.s,YK,'#ff5a14',Math.max(0,.6-t*.35)*al);const u=cl(t/.45,0,1);if(u<1){ring(sh.sx,sh.sy,(14+70*u)*sh.s,YK,'#ffe0a0',0,3,0,a*(1-u));ring(sh.sx,sh.sy,(8+44*u)*sh.s,YK,'#ffffff',0,2,0,a*(1-u)*.8)}}})}
 else{shells.forEach(sh=>{const t=age-sh.tL;
   if(t<0&&t>-FALL){const u=1+t/FALL,hy=sh.sy-300*(1-u*u),hx=sh.sx-80*(1-u);glow(hx,hy,20,'rgba(255,170,60,1)',.55*a);g.globalAlpha=a;g.fillStyle='#14161c';g.beginPath();g.arc(hx,hy,10*sh.s,0,TAU);g.fill();g.fillStyle='#3a404c';g.beginPath();g.arc(hx-2,hy-2,6*sh.s,0,TAU);g.fill();g.fillStyle='#8a94a6';g.beginPath();g.arc(hx-3,hy-4,2.4*sh.s,0,TAU);g.fill();
    g.strokeStyle='#c9a45a';g.lineWidth=2;g.beginPath();g.moveTo(hx+3,hy-9*sh.s);g.lineTo(hx+8,hy-16*sh.s);g.stroke();sq(hx+8,hy-17*sh.s,5,'#fff3b0');glow(hx+8,hy-17*sh.s,12,'rgba(255,200,80,1)',.8*a);
    for(let k=1;k<=7;k++){const uu=Math.max(0,u-k*.03),tx=sh.sx-80*(1-uu),ty=sh.sy-300*(1-uu*uu);g.globalAlpha=a*(1-k/8)*.4;sq(tx,ty,7-k*.7,'#9a9a9a')}}
   else if(t>=0&&t<1.5){const u=t/1.5,fr=(30+58*Math.sqrt(u))*sh.s;
    if(t<.14){const f=1-t/.14;glow(sh.sx,sh.sy-14,fr*2.1,'rgba(255,248,215,1)',.75*f*al)}
    glow(sh.sx,sh.sy-14,fr*1.7,'rgba(255,150,50,1)',(1-u)*.75*al);
    g.globalAlpha=al*(1-u*u);g.fillStyle=u<.2?'#fff3c0':u<.45?'#ffc24a':'#ff7a1e';g.beginPath();g.ellipse(sh.sx,sh.sy-12-u*16,fr*.58,fr*.44,0,0,TAU);g.fill();
    g.fillStyle='#fff3c0';g.globalAlpha=al*(1-u)*.8;g.beginPath();g.ellipse(sh.sx,sh.sy-12-u*16,fr*.3,fr*.22,0,0,TAU);g.fill();
    for(let i=0;i<7;i++){const hh=((i*13)%7),ox=(((i*37)%11)-5)*5*sh.s;g.globalAlpha=al*Math.max(0,(1-u)*.65);g.fillStyle=i%2?'#2a2622':'#3e3832';g.beginPath();g.ellipse(sh.sx+ox,sh.sy-16-u*(34+hh*9)*sh.s,(11+u*14)*sh.s,(8+u*9)*sh.s,0,0,TAU);g.fill()}
    for(let i=0;i<14;i++){const r4=rng(Math.round(sh.tL*100)+i),an=r4()*TAU,sp=(60+r4()*90)*sh.s;g.globalAlpha=al*(1-u);sq(sh.sx+Math.cos(an)*sp*t,sh.sy-6+Math.sin(an)*sp*t*.6-70*t+170*t*t,i%3?2:3,i%2?'#ffd27a':'#ff7a1e')}}})}
 g.globalAlpha=1}

/* ——— COLADAS DE MAGMA: un río de lava avanza quemándolo todo y deja una costra negra con brasas ——— */
function zLava(z,x,y,T0,a,part){a=cl((T0-z.t0)/.4,0,1);const P_=pal('fire'),R=z.R,age=T0-z.t0,ang=z.a||0,cx=Math.cos(ang),sx=Math.sin(ang),rem=Math.max(0,z.dur-age),fade=cl(rem/.6,0,1),op=cl(age/.2,0,1),al=a*fade*op,Ltr=Math.min(R*2.3,34+(z.v||150)*age);
 const N=24,blobs=[];for(let i=0;i<N;i++){const u=i/(N-1),d=u*Ltr,w=R*(.6-.28*u)*(.88+.18*Math.sin(i*2.1+T0*2)),off=Math.sin(i*1.7+T0*1.5)*R*.1;blobs.push({bx:x-cx*d-sx*off,by:y-sx*d*YK+cx*off*YK,w,u})}
 if(part=='g'){glow(x,y,R*1.15,'rgba(255,110,30,1)',.18*al);
  blobs.forEach(b=>{g.globalAlpha=al*.55;g.fillStyle='#1a0905';g.beginPath();g.ellipse(b.bx,b.by+2,b.w*1.1,b.w*1.1*YK,0,0,TAU);g.fill()});
  blobs.forEach(b=>{g.globalAlpha=al*(.95-.2*b.u);g.fillStyle=b.u<.12?'#ff8a22':b.u<.45?'#ff5a14':b.u<.75?'#c0300c':'#7a1808';g.beginPath();g.ellipse(b.bx,b.by,b.w,b.w*YK,0,0,TAU);g.fill()});
  for(let k=0;k<5;k++){const o=(k-2)*R*.3,l=R*(.2+.14*Math.sin(T0*3+k*2.3)+((k*37)%5)*.03),fx=x+cx*l-sx*o,fy=y+sx*l*YK+cx*o*YK;g.globalAlpha=al*.95;g.fillStyle='#ff7a1e';g.beginPath();g.ellipse(fx,fy,R*.24,R*.24*YK,0,0,TAU);g.fill()}
  const r2=rng(z.seed);for(let i=0;i<30;i++){const u=.12+r2()*.88,d=u*Ltr,off=(r2()-.5)*R*.8*(1-u*.4),rw=(5+r2()*12)*(.5+u),cr=cl((u-.18)/.5,0,1),ro=r2()*3;if(cr<=0)continue;g.globalAlpha=al*.85*cr;g.fillStyle=u>.6?'#1c0b06':'#3a1408';g.beginPath();g.ellipse(x-cx*d-sx*off,y-sx*d*YK+cx*off*YK,rw,rw*YK*.8,ro,0,TAU);g.fill()}
  g.save();g.lineCap='round';for(let k=0;k<9;k++){const u=.1+((k*53)%80)/100,d=u*Ltr,off=(((k*29)%9)-4)*R*.09;let px=x-cx*d-sx*off,py=y-sx*d*YK+cx*off*YK;g.beginPath();g.moveTo(px,py);for(let s=0;s<4;s++){px+=Math.sin(k*3+s*1.7)*9;py+=Math.cos(k*2+s*2.1)*5;g.lineTo(px,py)}g.globalAlpha=al*(.55+.35*Math.sin(T0*5+k));g.strokeStyle='#ffd23a';g.lineWidth=2;g.stroke()}g.restore()}
 else{glow(x,y-8,R*.85,'rgba(255,160,50,1)',.3*al);
  for(let i=0;i<12;i++){const u=((T0*1.2+i/12)%1),d=u*Ltr*.9,off=(((i*53)%11)-5)*R*.08,bx=x-cx*d-sx*off,by=y-sx*d*YK+cx*off*YK-6-Math.sin(u*PI)*14;g.globalAlpha=al*Math.sin(u*PI);g.strokeStyle=P_[1];g.lineWidth=1.6;g.beginPath();g.arc(bx,by,2+((i*7)%4),0,TAU);g.stroke()}
  for(let i=0;i<20;i++){const u=((T0*1.4+i*.11)%1),d=((i*29)%10)/10*Ltr*.9,off=(((i*17)%9)-4)*R*.12,bx=x-cx*d-sx*off,by=y-sx*d*YK+cx*off*YK-4-u*44;g.globalAlpha=al*(1-u);sq(bx,by,i%3?2:3,i%2?'#ffe9a0':P_[2])}
  for(let i=0;i<8;i++){const u=((T0*.7+i*.125)%1),d=(.35+.6*((i*29)%10)/10)*Ltr,off=(((i*13)%7)-3)*R*.12,bx=x-cx*d-sx*off,by=y-sx*d*YK+cx*off*YK-14-u*50;puff(bx,by,12+u*20,[70,60,56],.34*(1-u)*al)}}
 g.globalAlpha=1}

/* ——— GÓLEM DE LA MONTAÑA: un coloso de roca emerge, golpea el suelo con los dos puños y al final se desmorona ——— */
function boulder(x,y,rx,ry,col,hl,al){g.globalAlpha=al;g.fillStyle='#0d0a07';g.beginPath();g.ellipse(x,y,rx+2,ry+2,0,0,TAU);g.fill();g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill();g.fillStyle=hl;g.beginPath();g.ellipse(x-rx*.25,y-ry*.3,rx*.55,ry*.5,0,0,TAU);g.fill()}
function golemAt(x,y,s,up,al,eye){g.save();g.translate(x,y);g.scale(s,s);const C='#7d6e5c',H='#9a8b77',D='#5a4d3e',OL='#0d0a07';
 g.globalAlpha=al*.42;g.fillStyle='#000';g.beginPath();g.ellipse(0,2,64,13,0,0,TAU);g.fill();g.globalAlpha=al;
 /* piernas: dos columnas de roca con pies anchos */
 for(const sd of [-1,1]){const lx=sd*24;g.fillStyle=OL;g.fillRect(lx-19,-46,38,48);g.fillStyle=D;g.fillRect(lx-17,-44,34,42);g.fillStyle=C;g.fillRect(lx-17,-44,13,42);g.fillStyle=H;g.fillRect(lx-17,-44,4,42);g.fillStyle=OL;g.fillRect(lx-23,-9,46,11);g.fillStyle=D;g.fillRect(lx-21,-9,42,9);g.fillStyle=C;g.fillRect(lx-21,-9,14,9)}
 /* torso: capas de roca, grietas con magma y núcleo */
 g.fillStyle=OL;g.beginPath();g.moveTo(-44,-38);g.lineTo(44,-38);g.lineTo(54,-104);g.lineTo(-54,-104);g.closePath();g.fill();
 g.fillStyle=C;g.beginPath();g.moveTo(-41,-41);g.lineTo(41,-41);g.lineTo(50,-101);g.lineTo(-50,-101);g.closePath();g.fill();
 g.fillStyle=H;g.beginPath();g.moveTo(-41,-41);g.lineTo(-13,-41);g.lineTo(-16,-101);g.lineTo(-50,-101);g.closePath();g.fill();
 g.fillStyle=D;g.beginPath();g.moveTo(17,-41);g.lineTo(41,-41);g.lineTo(50,-101);g.lineTo(25,-101);g.closePath();g.fill();
 g.strokeStyle='#3a3026';g.lineWidth=2;g.beginPath();g.moveTo(-43,-58);g.lineTo(43,-62);g.moveTo(-47,-80);g.lineTo(48,-78);g.stroke();
 g.fillStyle='#4a6a2a';g.globalAlpha=al*.8;g.fillRect(-48,-103,16,4);g.fillRect(28,-103,18,4);g.fillRect(-30,-62,10,3);g.globalAlpha=al;
 g.strokeStyle='#ff8a1e';g.lineWidth=2.4;g.lineCap='round';g.globalAlpha=al*(.6+.4*eye);g.beginPath();g.moveTo(-32,-50);g.lineTo(-24,-60);g.lineTo(-27,-76);g.lineTo(-20,-88);g.moveTo(30,-54);g.lineTo(22,-66);g.lineTo(30,-82);g.moveTo(3,-46);g.lineTo(-3,-54);g.lineTo(2,-60);g.stroke();
 g.globalAlpha=al;g.fillStyle='#ffcb5a';g.beginPath();g.moveTo(0,-84);g.lineTo(9,-70);g.lineTo(0,-56);g.lineTo(-9,-70);g.closePath();g.fill();g.fillStyle='#ff6a1e';g.beginPath();g.moveTo(0,-79);g.lineTo(5,-70);g.lineTo(0,-61);g.lineTo(-5,-70);g.closePath();g.fill();glow(0,-70,34,'rgba(255,140,40,1)',(.35+.4*eye)*al);
 /* brazos: suben despacio y bajan de golpe */
 for(const sd of [-1,1]){const sx_=sd*56,sy=-94,fx=sd*(64+12*up),fy=-48-92*up;g.globalAlpha=al;g.lineCap='round';g.strokeStyle=OL;g.lineWidth=29;g.beginPath();g.moveTo(sx_,sy);g.lineTo(fx,fy);g.stroke();g.strokeStyle=C;g.lineWidth=23;g.stroke();g.strokeStyle=H;g.lineWidth=8;g.beginPath();g.moveTo(sx_-sd*4,sy-2);g.lineTo(fx-sd*4,fy-2);g.stroke();
  boulder(sx_,sy,24,21,C,H,al);boulder((sx_+fx)/2,(sy+fy)/2,12,11,D,C,al);boulder(fx,fy,26,23,D,C,al);boulder(fx-sd*7,fy+16,8,6,C,H,al);boulder(fx+sd*9,fy+14,7,6,C,H,al)}
 /* cabeza */
 boulder(0,-120,19,17,C,H,al);g.globalAlpha=al;g.fillStyle='#2a2218';g.fillRect(-15,-127,30,5);g.fillStyle=D;g.beginPath();g.ellipse(0,-106,11,6,0,0,TAU);g.fill();g.fillStyle='#4a6a2a';g.fillRect(-10,-136,7,3);g.fillRect(2,-137,9,3);
 const ea=al*(.75+.25*eye);g.fillStyle='#ffb22e';g.globalAlpha=ea;g.fillRect(-11,-123,7,5);g.fillRect(4,-123,7,5);glow(-7,-121,16,'rgba(255,170,50,1)',.7*ea);glow(7,-121,16,'rgba(255,170,50,1)',.7*ea);
 g.restore()}
function zGolem(z,x,y,T0,a,part){a=cl((T0-z.t0)/.4,0,1);const P_=pal('stone'),R=z.R,age=T0-z.t0,ph=aph(z,T0),fl=Math.pow(1-ph,2.2),rem=Math.max(0,z.dur-age),RISE=.9,rise=cl(age/RISE,0,1),er=1-Math.pow(1-rise,3),col=rem<.9?cl(rem/.9,0,1):1,fade=cl(rem/.4,0,1),al=a*fade;
 /* brazos: suben despacio y bajan de golpe justo en el pulso (el golpe cae cuando ph vuelve a 0) */
 const up=age<RISE?0:(ph<.15?0:ph<.8?Math.pow((ph-.15)/.65,1.3):1-cl((ph-.8)/.2,0,1));
 if(part=='g'){disc(x,y,R,YK,'#1e160d',.3*al*Math.min(1,age*2));disc(x,y,R*.6,YK,'#4a3a28',.2*al);ring(x,y,R,YK,P_[2],0,3,T0*.3,al*.85);
  if(age>RISE)glow(x,y,R*.9,'rgba(255,130,40,1)',.34*fl*al);
  g.save();g.translate(x,y);g.scale(1,YK);g.lineCap='round';for(let k=0;k<10;k++){const r2=rng(z.seed+k*5);let an=k/10*TAU+r2()*.4,px=0,py=0;g.beginPath();g.moveTo(0,0);for(let s=0;s<5;s++){an+=(r2()-.5)*.7;const L=R*.2;px+=Math.cos(an)*L;py+=Math.sin(an)*L;g.lineTo(px,py)}g.globalAlpha=al*Math.min(1,age*2)*.8;g.lineWidth=4;g.strokeStyle='#0d0805';g.stroke();g.lineWidth=1.6;g.strokeStyle=k%3?'#7a5f3d':'#ff8a1e';g.stroke()}g.restore();
  if(age>RISE){const u=cl(1-ph*3,0,1);if(u>0){ring(x,y,R*(1-u)*1.02,YK,'#efe0bd',0,4,0,al*u);ring(x,y,R*(1-u)*.7,YK,'#ffb36a',0,3,0,al*u*.8)}ring(x,y,R*(.3+.7*(1-fl)),YK,P_[1],0,3,0,al*fl*.8)}
  if(age<RISE+.4){for(let i=0;i<12;i++){const u=cl(age/(RISE+.4),0,1),an=i/12*TAU;g.globalAlpha=a*(1-u)*.7;g.fillStyle='#b39368';g.beginPath();g.ellipse(x+Math.cos(an)*R*.3*(.4+u),y+Math.sin(an)*R*.3*YK*(.4+u)-4,10+u*14,(10+u*14)*YK,0,0,TAU);g.fill()}}}
 else{const s=1.2,sink=(1-er)*110+(1-col)*80;
  g.save();g.beginPath();g.rect(x-210,y-320,420,320+8);g.clip();
  golemAt(x,y+sink,s*(.82+.18*col),up,al*Math.min(1,.3+er),.6+.4*fl);g.restore();
  /* polvo y rocas que saltan con cada golpe */
  if(age>RISE&&ph<.55){const t=ph;
   for(let i=0;i<9;i++){const an=i/9*TAU+.3,d=(18+t*120)*(.7+.3*((i*7)%3)/2);g.globalAlpha=al*(1-t/.55)*.5;g.fillStyle=i%2?'#b39368':'#8a7458';g.beginPath();g.ellipse(x+Math.cos(an)*d,y+Math.sin(an)*d*YK*.8-8-t*20,16+t*46,(16+t*46)*YK,0,0,TAU);g.fill()}
   for(let i=0;i<18;i++){const r4=rng(z.seed+i*9),an=r4()*TAU,sp=(80+r4()*110);g.globalAlpha=al*(1-t/.55);const bx=x+Math.cos(an)*sp*t*1.5,by=y-6+Math.sin(an)*sp*t*.5-130*t+330*t*t;boulder(bx,by,2+(i%3)*1.5,2+(i%3)*1,i%2?'#9a8b77':'#5a4d3e',i%2?'#b3a48f':'#7d6e5c',al*(1-t/.55))}}
  if(age>RISE&&ph<.4){const u=ph/.4;glow(x,y-6,R*.8,'rgba(255,230,180,1)',(1-u)*.4*al)}
  if(rem<.9){for(let i=0;i<20;i++){const r4=rng(z.seed+i*21),an=r4()*TAU,d=r4()*R*.5,u=1-col;boulder(x+Math.cos(an)*d*u*1.4,y+Math.sin(an)*d*u*YK*1.4-4,5+r4()*7,4+r4()*5,'#7d6e5c','#9a8b77',al*(1-u*.6))}}}
 g.globalAlpha=1}
Object.assign(ZK,{anvil:zAnvil,runewall:zRuneWall,brew:zBrew,thhammer:zThHammer,mortar:zMortar,lava:zLava,golem:zGolem});
/* ═════════ v602 · DIBUJOS NUEVOS DE ZONA: el Mercader (especias, red de seda, cofre trampa, granizo de vidrio, carreta desbocada, casa de té y avalancha de oro) ═════════ */

/* ——— NUBE DE ESPECIAS: un saco revienta y suelta una nube de polvos de colores que arde en la nariz y los ojos ——— */
const SPC=[[214,54,30],[240,184,26],[232,118,26],[176,112,52],[92,196,70],[200,60,110]];
function sackAt(x,y,s,al){g.save();g.translate(x,y);g.scale(s,s);g.globalAlpha=al;g.lineJoin='round';const OL='#1a1208';
 g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(0,1,22,5.5,0,0,TAU);g.fill();
 g.fillStyle='#b79a64';g.beginPath();g.moveTo(-17,0);g.quadraticCurveTo(-24,-18,-12,-32);g.lineTo(-7,-39);g.lineTo(7,-39);g.lineTo(12,-32);g.quadraticCurveTo(24,-18,17,0);g.closePath();g.fill();g.strokeStyle=OL;g.lineWidth=1.8;g.stroke();
 g.fillStyle='#cfb67e';g.beginPath();g.moveTo(-17,0);g.quadraticCurveTo(-24,-18,-12,-32);g.lineTo(-7,-39);g.lineTo(-3,-39);g.quadraticCurveTo(-12,-20,-8,0);g.closePath();g.fill();
 g.strokeStyle='#8a7242';g.lineWidth=1.2;g.beginPath();g.moveTo(-6,-6);g.lineTo(-3,-24);g.moveTo(4,-4);g.lineTo(8,-22);g.stroke();
 g.fillStyle='#8a2a1a';g.fillRect(-9,-37,18,4);g.strokeStyle=OL;g.lineWidth=1;g.strokeRect(-9,-37,18,4);
 g.fillStyle='#d6361e';g.beginPath();g.moveTo(-22,0);g.lineTo(-12,-9);g.lineTo(-3,0);g.closePath();g.fill();g.fillStyle='#f0b81a';g.beginPath();g.moveTo(-4,0);g.lineTo(6,-8);g.lineTo(16,0);g.closePath();g.fill();g.fillStyle='#6aa83a';g.beginPath();g.moveTo(10,0);g.lineTo(18,-6);g.lineTo(26,0);g.closePath();g.fill();
 g.restore()}
function puff(x,y,r,c,a){g.globalAlpha=a;g.drawImage(glowSpr('rgba('+c[0]+','+c[1]+','+c[2]+',1)'),x-r,y-r,r*2,r*2)}
function puffG(x,y,r,c,a){g.globalAlpha=a;g.drawImage(glowSpr('rgba('+c[0]+','+c[1]+','+c[2]+',1)'),x-r,y-r*YK,r*2,r*2*YK)}
function zSpices(z,x,y,T0,a,part){a=cl((T0-z.t0)/.4,0,1);const R=z.R,age=T0-z.t0,ph=aph(z,T0),fl=Math.pow(1-ph,3),op=cl(age/.4,0,1),rem=Math.max(0,z.dur-age),fade=cl(rem/.6,0,1),al=a*op*fade;
 if(part=='g'){disc(x,y,R,YK,'#2a1608',.2*al);
  const r2=rng(z.seed);for(let i=0;i<10;i++){const an=r2()*TAU,d=Math.sqrt(r2())*R*.7;puffG(x+Math.cos(an)*d,y+Math.sin(an)*d*YK,R*(.3+r2()*.25),SPC[i%6],.36*al)}
  ring(x,y,R,YK,'#f0b81a',0,3,T0*.5,al*.85);ring(x,y,R*.62,YK,'#d6361e',0,2,-T0*.7,al*.6);ring(x,y,R*(.3+.7*ph),YK,'#fff3c0',0,2,0,al*(1-ph)*.6);
  for(let i=0;i<30;i++){const an=r2()*TAU,d=Math.sqrt(r2())*R*.92,c=SPC[i%6];g.globalAlpha=al*.75;g.fillStyle='rgb('+c[0]+','+c[1]+','+c[2]+')';g.fillRect(Math.round(x+Math.cos(an)*d-2),Math.round(y+Math.sin(an)*d*YK-1),4,2)}}
 else{const N=32,pts=[];
  for(let i=0;i<N;i++){const c=SPC[i%6],u=((T0*.26+i*.03125)%1),an=i*2.39+T0*(.3+(i%4)*.1),fr=.25+.75*Math.sqrt(((i*47)%100)/100),d=R*.8*fr*(.25+.75*u),bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d*YK-4-u*(46+(i%5)*10),rad=(18+(i%6)*5)*(.55+.95*u);pts.push({bx,by,rad,c,al:Math.sin(u*PI)*.52,back:Math.sin(an)<0})}
  pts.filter(q=>q.back).forEach(q=>puff(q.bx,q.by,q.rad,q.c,q.al*al));
  sackAt(x,y+5,1.15*op,al);
  pts.filter(q=>!q.back).forEach(q=>puff(q.bx,q.by,q.rad,q.c,q.al*al));
  for(let i=0;i<22;i++){const c=SPC[i%6],u=((T0*.9+i*.137)%1),an=i*1.7+T0*1.2,d=R*.75*Math.sqrt(u),bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d*YK-10-u*58;g.globalAlpha=al*(1-u);sq(bx,by,i%3?2:3,'rgb('+c[0]+','+c[1]+','+c[2]+')')}
  if(fl>.3)for(let i=0;i<10;i++){const an=i/10*TAU+.4,u=1-fl;g.globalAlpha=al*fl*.9;sq(x+Math.cos(an)*R*(.2+.65*u),y+Math.sin(an)*R*YK*(.2+.65*u)-14,3,'rgb('+SPC[i%6].join(',')+')')}}
 g.globalAlpha=1}

/* ——— RED DE SEDA: una telaraña de hilo brillante, con rollos de tela en las puntas, que enreda a los enemigos ——— */
function clothRoll(x,y,col,al){g.save();g.translate(x,y);g.globalAlpha=al;g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(0,2,14,4,0,0,TAU);g.fill();
 g.fillStyle=col;g.fillRect(-12,-11,24,11);g.fillStyle='rgba(255,255,255,.22)';g.fillRect(-12,-11,24,3);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(-12,-3,24,3);
 g.fillStyle=col;g.beginPath();g.ellipse(-12,-5.5,3.4,5.5,0,0,TAU);g.fill();g.strokeStyle='#14100c';g.lineWidth=1.4;g.stroke();g.fillStyle='#efe6d2';g.beginPath();g.ellipse(12,-5.5,3.4,5.5,0,0,TAU);g.fill();g.stroke();
 g.strokeStyle='#14100c';g.strokeRect(-12,-11,24,11);g.restore()}
function zSilk(z,x,y,T0,a,part){a=cl((T0-z.t0)/.4,0,1);const R=z.R,age=T0-z.t0,ph=aph(z,T0),op=cl(age/.4,0,1),rem=Math.max(0,z.dur-age),fade=cl(rem/.5,0,1),al=a*op*fade,NSP=12,NRG=5;
 if(part=='g'){disc(x,y,R,YK,'#1c1030',.2*al);glow(x,y,R*1.05,'rgba(200,170,255,1)',.14*al);
  g.save();g.translate(x,y);g.scale(1,YK);g.lineCap='round';
  for(let k=0;k<NSP;k++){const an=k/NSP*TAU+.2;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(an)*R,Math.sin(an)*R);g.globalAlpha=al*.9;g.strokeStyle='#3e2f5c';g.lineWidth=3.2;g.stroke();g.strokeStyle='#f3edff';g.lineWidth=1.3;g.stroke()}
  for(let r=1;r<=NRG;r++){const rr=R*r/NRG*(1+.035*Math.sin(T0*3-r*1.3+ph*TAU));g.beginPath();for(let k=0;k<NSP;k++){const a0=k/NSP*TAU+.2,a1=(k+1)/NSP*TAU+.2,am=(a0+a1)/2;if(k==0)g.moveTo(Math.cos(a0)*rr,Math.sin(a0)*rr);g.quadraticCurveTo(Math.cos(am)*rr*.9,Math.sin(am)*rr*.9,Math.cos(a1)*rr,Math.sin(a1)*rr)}
   g.globalAlpha=al*.9;g.strokeStyle='#3e2f5c';g.lineWidth=2.8;g.stroke();g.strokeStyle='#f3edff';g.lineWidth=1.1;g.stroke()}
  g.restore();ring(x,y,R*ph,YK,'#ffffff',0,3,0,al*(1-ph)*.9)}
 else{const cols=['#d94a3a','#3a7ad9','#e0b040','#9a4ad9'],rr=[];for(let i=0;i<4;i++){const an=i/4*TAU+.8;rr.push({bx:x+Math.cos(an)*R*1.02,by:y+Math.sin(an)*R*1.02*YK,c:cols[i]})}
  rr.forEach(q=>clothRoll(q.bx,q.by,q.c,al));
  for(let i=0;i<16;i++){const k=(i*5)%NSP,r=1+(i%NRG),an=k/NSP*TAU+.2,d=R*r/NRG*.93,tw=.5+.5*Math.sin(T0*5+i*1.9);g.globalAlpha=al*tw;const bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d*YK;sq(bx,by,3,'#ffffff');if(tw>.8){sq(bx-3,by,2,'#d9ccff');sq(bx+3,by,2,'#d9ccff')}}
  for(let i=0;i<8;i++){const u=((T0*.4+i*.125)%1),an=i*.79+.4,d=R*.8*u;g.globalAlpha=al*(1-u)*.8;sq(x+Math.cos(an)*d,y+Math.sin(an)*d*YK-6-u*30,i%2?2:3,i%3?'#e8dcff':'#fff')}}
 g.globalAlpha=1}

/* ——— COFRE TRAMPA: un cofre entreabierto lleno de oro con una mecha encendida; tiembla cada vez más y revienta en monedas ——— */
function chestAt(x,y,s,open,al,hot){g.save();g.translate(x,y);g.scale(s,s);g.globalAlpha=al;g.lineJoin='round';const OL='#140c04';
 g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(0,2,28,7,0,0,TAU);g.fill();
 g.fillStyle='#7a4a22';g.fillRect(-22,-20,44,20);g.strokeStyle=OL;g.lineWidth=2;g.strokeRect(-22,-20,44,20);
 g.fillStyle='#93602d';g.fillRect(-22,-20,10,20);g.strokeStyle='#4a2c12';g.lineWidth=1.2;g.beginPath();g.moveTo(-22,-13);g.lineTo(22,-13);g.moveTo(-22,-6);g.lineTo(22,-6);g.stroke();
 g.fillStyle='#3a3f48';g.fillRect(-15,-20,5,20);g.fillRect(10,-20,5,20);
 /* interior iluminado de oro */
 const gp=open*9;if(open>0){g.fillStyle='#ffd23a';g.fillRect(-20,-22-gp*.2,40,3+gp*.4);glow(0,-22,34,'rgba(255,215,90,1)',.55*al)}
 /* monedas asomando */
 if(open>0){g.fillStyle='#e0a812';for(let k=-3;k<=3;k++){g.beginPath();g.ellipse(k*5.4,-21,3.4,2,0,0,TAU);g.fill()}g.fillStyle='#fff3b0';g.fillRect(-9,-23,2,1.5);g.fillRect(6,-22,2,1.5)}
 /* tapa (curva) levantada */
 g.save();g.translate(0,-20-gp);g.fillStyle='#8a5428';g.beginPath();g.moveTo(-22,0);g.lineTo(-22,-8);g.quadraticCurveTo(0,-24,22,-8);g.lineTo(22,0);g.closePath();g.fill();g.strokeStyle=OL;g.lineWidth=2;g.stroke();
 g.fillStyle='#3a3f48';g.fillRect(-15,-13,5,13);g.fillRect(10,-13,5,13);g.fillStyle='#a8742f';g.beginPath();g.moveTo(-22,0);g.lineTo(-22,-8);g.quadraticCurveTo(-14,-17,-8,-15);g.lineTo(-8,0);g.closePath();g.fill();g.restore();
 g.fillStyle='#e0b040';g.fillRect(-4,-23,8,8);g.strokeStyle=OL;g.lineWidth=1.4;g.strokeRect(-4,-23,8,8);g.fillStyle=OL;g.fillRect(-1,-20,2,3);
 if(hot>0){g.globalAlpha=al*hot*.5;g.fillStyle='#ffffff';g.fillRect(-22,-34,44,34)}
 g.restore()}
function zChest(z,x,y,T0,a,part){a=cl((T0-z.t0)/.4,0,1);const P_=pal('coin'),R=z.R,age=T0-z.t0,ph=aph(z,T0),fl=Math.pow(1-ph,3),op=cl(age/.3,0,1),rem=Math.max(0,z.dur-age),fade=cl(rem/.25,0,1),pre=rem<1.4?(1.4-rem)/1.4:0,fa=.5+.5*Math.sin(T0*(6+pre*26)),warn=pre>0?fa:0,al=a*op;
 if(part=='g'){disc(x,y,R,YK,'#2a1c06',.26*al);disc(x,y,R*.5,YK,'#ffd23a',(.08+.1*fl+.22*warn)*al);glow(x,y,R,'rgba(255,200,70,1)',(.16+.3*warn+.2*fl)*al);ring(x,y,R,YK,P_[2],0,3,T0*.5,al*.9);ring(x,y,R*(.3+.7*ph),YK,P_[1],0,2,0,al*(1-ph)*.7);
  const r2=rng(z.seed);for(let i=0;i<14;i++){const an=r2()*TAU,d=R*(.3+.6*r2());g.globalAlpha=al*.9;g.fillStyle='#a8690a';g.beginPath();g.ellipse(x+Math.cos(an)*d,y+Math.sin(an)*d*YK,4,2.6,0,0,TAU);g.fill();g.fillStyle='#ffd23a';g.beginPath();g.ellipse(x+Math.cos(an)*d,y+Math.sin(an)*d*YK-1,3.4,2,0,0,TAU);g.fill()}}
 else{const shk=pre>0?Math.sin(T0*80)*(1+3*pre):0,jump=pre>0?Math.max(0,Math.sin(T0*18))*3*pre:0,open=.5+.5*Math.sin(T0*2)*(1-pre*.6);
  /* mecha: una cuerda que sale del cofre; la chispa corre hacia él */
  const fu=1-cl(age/Math.max(.6,z.dur-.1),0,1),fx0=x+66,fy0=y-2,fx1=x+22,fy1=y-8;
  g.globalAlpha=al*fade;g.strokeStyle='#14100c';g.lineWidth=3.4;g.lineCap='round';g.beginPath();g.moveTo(fx1,fy1);g.quadraticCurveTo((fx0+fx1)/2,y+8,fx0,fy0);g.stroke();g.strokeStyle='#d6c08a';g.lineWidth=1.6;g.stroke();
  const sx=fx1+(fx0-fx1)*fu,sy=fy1+(fy0-fy1)*fu+Math.sin(fu*PI)*8;glow(sx,sy,18,'rgba(255,170,60,1)',.7*al*fade);sq(sx,sy,4,'#fff3b0');for(let i=0;i<4;i++){const u=((T0*7+i*.25)%1);g.globalAlpha=al*(1-u)*fade;sq(sx+Math.cos(i*2.1+T0*9)*6*u,sy-u*14,2,i%2?'#ffd23a':'#ff7a1e')}
  chestAt(x+shk,y+4-jump,1.35,open,al*fade,warn*.35);
  for(let i=0;i<8;i++){const u=((T0*.8+i*.125)%1),an=i*2.1+T0,bx=x+Math.cos(an)*14,by=y-30-u*40;g.globalAlpha=al*(1-u)*fade;sq(bx,by,i%3?2:3,i%2?'#fff3b0':P_[1])}
  if(rem<.45){const u=1-rem/.45;glow(x,y-22,R*(.5+.9*u),'rgba(255,230,140,1)',.6*(1-u)*a);ring(x,y,R*u,YK,'#fff',0,4,0,a*(1-u));
   for(let i=0;i<26;i++){const r3=rng(z.seed+i*7),an=r3()*TAU,sp=(70+r3()*150),t=u*.55;g.globalAlpha=a*(1-u*.8);const bx=x+Math.cos(an)*sp*t*1.5,by=y-12+Math.sin(an)*sp*t*.6-110*t+330*t*t;g.fillStyle='#a8690a';g.beginPath();g.ellipse(bx,by,4.6,3.4,t*10,0,TAU);g.fill();g.fillStyle='#ffd23a';g.beginPath();g.ellipse(bx,by-.6,3.8,2.8,t*10,0,TAU);g.fill()}
   for(let i=0;i<8;i++){const r3=rng(z.seed+i*19),an=r3()*TAU,sp=60+r3()*80,t=u*.5;g.globalAlpha=a*(1-u);g.fillStyle='#7a4a22';g.fillRect(Math.round(x+Math.cos(an)*sp*t*1.4),Math.round(y-12+Math.sin(an)*sp*t*.5-70*t+250*t*t),6,3)}}}
 g.globalAlpha=1}

/* ——— GRANIZO DE VIDRIO: una lluvia de esquirlas de botellas de colores que cae, estalla en el piso y queda brillando ——— */
const GLC=[[90,220,210],[240,120,170],[250,205,90],[170,130,240],[130,200,255]];
function shardAt(x,y,L,rot,c,al){g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha=al;g.fillStyle='rgba('+c[0]+','+c[1]+','+c[2]+',.82)';g.beginPath();g.moveTo(0,-L);g.lineTo(L*.3,-L*.1);g.lineTo(L*.08,L*.5);g.lineTo(-L*.26,L*.12);g.closePath();g.fill();
 g.strokeStyle='#ffffff';g.lineWidth=1.2;g.stroke();g.globalAlpha=al*.9;g.beginPath();g.moveTo(-L*.05,-L*.75);g.lineTo(L*.1,-L*.15);g.stroke();g.restore()}
function zGlass(z,x,y,T0,a,part){a=cl((T0-z.t0)/.4,0,1);const R=z.R,rr=rng(z.seed),age=T0-z.t0,op=cl(age/.3,0,1),rem=Math.max(0,z.dur-age),fade=cl(rem/.5,0,1),N=Math.max(34,Math.round(R*.42)),al=a*op*fade;
 if(part=='g'){disc(x,y,R,YK,'#10182a',.22*al);disc(x,y,R*.9,YK,'#9fd8ff',.07*al);ring(x,y,R,YK,'#bfe9ff',0,3,T0*.5,al*.9);ring(x,y,R*.96,YK,'#4a6a88',0,3,T0*.5+.05,al*.55);
  for(let i=0;i<N;i++){const an=rr()*TAU,d=Math.sqrt(rr())*R*.92,per=.5+rr()*.5,off=rr()*per,t0=rr()*z.dur*.8,ai=age-t0;if(ai<0)continue;const c=GLC[i%5],bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d*YK;
   g.globalAlpha=al*Math.max(0,1-ai/3.2)*.88;g.fillStyle='rgb('+c[0]+','+c[1]+','+c[2]+')';g.fillRect(Math.round(bx-4),Math.round(by),8,3);g.fillRect(Math.round(bx-1),Math.round(by-2),3,7);
   if((i+Math.floor(T0*3))%7==0){g.fillStyle='#fff';g.fillRect(Math.round(bx+1),Math.round(by-1),2,2)}}}
 else{for(let i=0;i<N;i++){const an=rr()*TAU,d=Math.sqrt(rr())*R*.92,per=.5+rr()*.5,off=rr()*per;rr();const u=((T0+off)%per)/per,bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d*YK,c=GLC[i%5],rgb='rgb('+c[0]+','+c[1]+','+c[2]+')';
   if(u<.45){const f=u/.45,hy=by-340*(1-f),sp=f*9+i;shardAt(bx+(1-f)*50,hy,17+(i%3)*5,sp,c,al*Math.min(1,f*3))}
   else if(u<.95){const k=(u-.45)/.5;
    if(k<.3){const e=k/.3;g.globalAlpha=al*(1-e);for(let s=0;s<8;s++){const sa=s*.785+i;sq(bx+Math.cos(sa)*e*22,by-6+Math.sin(sa)*e*11-e*14,s%2?2:3,rgb)}ring(bx,by,6+e*30,YK,'#ffffff',12,2,0,al*(1-e)*.9);glow(bx,by-6,24*(1-e*.4),'rgba('+c[0]+','+c[1]+','+c[2]+',1)',.5*(1-e)*al)}
    g.save();g.translate(bx,by);g.globalAlpha=al*(1-k*k);g.fillStyle='rgba('+c[0]+','+c[1]+','+c[2]+',.92)';g.beginPath();g.moveTo(0,-19);g.lineTo(6,-1);g.lineTo(-4,0);g.closePath();g.fill();g.strokeStyle='#fff';g.lineWidth=1.2;g.stroke();if(((T0*5+i)%1)<.2){sq(1,-13,5,'#fff')}g.restore()}}}
 g.globalAlpha=1}

/* ——— CARRETA DESBOCADA: la carreta del mercader (con sus minotauros) arrasa a toda velocidad soltando monedas ——— */
function zWagon(z,x,y,T0,a,part){a=cl((T0-z.t0)/.4,0,1);const P_=pal('coin'),R=z.R,age=T0-z.t0,ang=z.a||0,cx=Math.cos(ang),sx=Math.sin(ang),rem=Math.max(0,z.dur-age),fade=cl(rem/.4,0,1),op=cl(age/.15,0,1),al=a*fade*op,fl=cx>0?1:0,d=Math.abs(cx)>=Math.abs(sx)?(cx>0?'right':'left'):(sx>0?'down':'up');
 if(part=='g'){disc(x,y,R*.85,YK,'#1a1608',.2*al);
  for(let i=0;i<24;i++){const u=((T0*1.8+i/24)%1),dd=R*.4+u*R*2.5,sd=((i*53)%11-5)*R*.12;g.globalAlpha=al*(1-u)*.6;const bx=x-cx*dd-sx*sd,by=y-sx*dd*YK+cx*sd*YK,s=7+u*16;g.fillStyle=i%3?'#a89c88':'#cfc4ae';g.beginPath();g.ellipse(bx,by,s,s*YK*.8,0,0,TAU);g.fill()}
  for(let i=0;i<14;i++){const u=((T0*1.6+i/14)%1),dd=R*.2+u*R*2,sd=((i%7)-3)*R*.16;g.globalAlpha=al*(1-u)*.9;const bx=x-cx*dd-sx*sd,by=y-sx*dd*YK+cx*sd*YK;g.fillStyle='#a8690a';g.beginPath();g.ellipse(bx,by,4,2.4,0,0,TAU);g.fill();g.fillStyle=P_[1];g.beginPath();g.ellipse(bx,by-.8,3.2,1.8,0,0,TAU);g.fill()}}
 else{const mx=x+cx*30,my=y+sx*30*YK,wx=x-cx*34,wy=y-sx*34*YK;
  g.save();g.globalAlpha=al;
  if(typeof wgRoadDraw=='function'){try{wgRoadDraw(g,mx,my,wx,wy,d,fl,1,T0,'g')}catch(e){}}
  else{g.fillStyle='#6a4a2a';g.fillRect(wx-40,wy-38,80,46);g.fillStyle='#2a1a0c';g.fillRect(mx-12,my-30,24,30)}
  g.restore();
  for(let i=0;i<10;i++){const u=((T0*2.2+i/10)%1),dd=14+u*70,sd=((i*37)%9-4)*7;g.globalAlpha=al*(1-u);const bx=wx-cx*dd-sx*sd,by=wy-sx*dd*YK+cx*sd*YK-10-Math.sin(u*PI)*20;g.fillStyle='#a8690a';g.beginPath();g.ellipse(bx,by,4.4,3,u*8,0,TAU);g.fill();g.fillStyle=P_[1];g.beginPath();g.ellipse(bx,by-.6,3.6,2.4,u*8,0,TAU);g.fill()}
  for(let i=0;i<8;i++){const u=((T0*2.6+i/8)%1),dd=u*R*1.4;g.globalAlpha=al*(1-u);sq(mx+cx*(20+dd)+(i%3-1)*8,my+sx*(20+dd)*YK-24+(i%2?4:-4),i%3?2:3,i%2?'#ffffff':P_[2])}}
 g.globalAlpha=1}

/* ——— CASA DE TÉ: una sombrilla, una mesita con tetera y tacitas que humean; curan al clan con hojas de té ——— */
function teaSet(x,y,s,al,T0){g.save();g.translate(x,y);g.scale(s,s);g.globalAlpha=al;g.lineJoin='round';const OL='#1a1208';
 g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(0,2,34,8,0,0,TAU);g.fill();
 g.fillStyle='#6d4020';g.fillRect(-4,-18,8,18);g.fillStyle='#8a5a30';g.beginPath();g.ellipse(0,-20,28,8,0,0,TAU);g.fill();g.strokeStyle=OL;g.lineWidth=1.8;g.stroke();g.fillStyle='#d9c08a';g.beginPath();g.ellipse(0,-21,24,6.4,0,0,TAU);g.fill();
 g.fillStyle='#e8e0d0';g.beginPath();g.ellipse(-4,-30,10,9,0,0,TAU);g.fill();g.stroke();g.fillStyle='#4a8ad9';g.fillRect(-12,-33,16,2.5);g.fillStyle='#e8e0d0';g.fillRect(-7,-41,6,4);g.strokeRect(-7,-41,6,4);g.fillStyle='#4a8ad9';g.beginPath();g.arc(-4,-42,2.2,0,TAU);g.fill();
 g.strokeStyle='#e8e0d0';g.lineWidth=3;g.beginPath();g.moveTo(5,-34);g.quadraticCurveTo(15,-35,13,-27);g.stroke();g.beginPath();g.moveTo(-13,-30);g.lineTo(-20,-37);g.stroke();
 for(const cxp of [14,-22]){g.fillStyle='#f4efe4';g.beginPath();g.ellipse(cxp,-23,5,3.2,0,0,TAU);g.fill();g.strokeStyle=OL;g.lineWidth=1.2;g.stroke();g.fillStyle='#8aa83a';g.beginPath();g.ellipse(cxp,-24,3.6,1.8,0,0,TAU);g.fill()}
 g.restore()}
function zTea(z,x,y,T0,a,part){a=cl((T0-z.t0)/.4,0,1);const P_=pal('nat'),R=z.R,age=T0-z.t0,ph=aph(z,T0),fl=Math.pow(1-ph,3),op=cl(age/.5,0,1),rem=Math.max(0,z.dur-age),fade=cl(rem/.6,0,1),al=a*op*fade;
 if(part=='g'){disc(x,y,R,YK,'#10200a',.22*al);disc(x,y,R*.7,YK,'#9ae35a',(.08+.08*fl)*al);glow(x,y,R*1.1,'rgba(150,230,110,1)',(.14+.2*fl)*al);ring(x,y,R,YK,P_[2],0,3,T0*.5,al*.9);ring(x,y,R*.62,YK,P_[1],0,2,-T0*.7,al*.7);ring(x,y,R*(.3+.7*ph),YK,P_[0],0,3,0,al*(1-ph)*.8)}
 else{
  /* sombrilla de rayas (arriba) */
  g.save();g.globalAlpha=al;const px=x,py=y-62*op;g.strokeStyle='#3a2410';g.lineWidth=3;g.beginPath();g.moveTo(px,py);g.lineTo(px,y-24);g.stroke();
  for(let k=0;k<8;k++){const a0=PI+k/8*PI,a1=PI+(k+1)/8*PI;g.fillStyle=k%2?'#f4efe4':'#d94a3a';g.beginPath();g.moveTo(px,py-10);g.ellipse(px,py,46,17,0,a0,a1);g.closePath();g.fill()}
  g.strokeStyle='#1a1208';g.lineWidth=1.4;g.beginPath();g.ellipse(px,py,46,17,0,PI,TAU);g.stroke();g.fillStyle='#e0b040';g.fillRect(px-2,py-30,4,5);g.restore();
  teaSet(x,y+6,1.15*op,al,T0);
  for(let c=0;c<2;c++){const bx=x+(c?-25:16),by=y-24;for(let i=0;i<5;i++){const u=((T0*.6+i*.2+c*.4)%1);g.globalAlpha=al*Math.sin(u*PI)*.65;g.fillStyle='#f4fff0';g.beginPath();g.ellipse(bx+Math.sin(u*7+i)*5,by-u*34,3+u*5,3+u*5,0,0,TAU);g.fill()}}
  const n=Math.round(R*.14);for(let i=0;i<n;i++){const an=(i*2.399)%TAU,d=Math.sqrt(((i*37)%100)/100)*R*.8,u=((T0*.5+i*.137)%1),bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d*YK-u*70;g.globalAlpha=al*Math.sin(u*PI)*.95;if(i%3==0)qpl(bx,by,8,i%2?P_[1]:'#eaffc0');else{g.fillStyle=i%2?'#6aa83a':'#9ae35a';g.beginPath();g.ellipse(bx,by,4,2,u*6+i,0,TAU);g.fill()}}}
 g.globalAlpha=1}

/* ——— AVALANCHA DE ORO: una montaña de monedas, barras y gemas se derrumba del cielo y entierra el campo; al final revienta ——— */
function coinAt(x,y,w,rot,al){g.save();g.translate(x,y);g.rotate(rot*.15);g.globalAlpha=al;g.fillStyle='#8a5a08';g.beginPath();g.ellipse(0,0,w+1.2,w*.72+1.2,0,0,TAU);g.fill();g.fillStyle='#e0a812';g.beginPath();g.ellipse(0,-.8,w,w*.7,0,0,TAU);g.fill();g.fillStyle='#ffe14a';g.beginPath();g.ellipse(-w*.15,-1.2,w*.62,w*.42,0,0,TAU);g.fill();g.restore()}
function zGoldSlide(z,x,y,T0,a,part){a=cl((T0-z.t0)/.4,0,1);const P_=pal('coin'),R=z.R,age=T0-z.t0,ph=aph(z,T0),fl=Math.pow(1-ph,3),op=cl(age/.3,0,1),rem=Math.max(0,z.dur-age),fade=cl(rem/.5,0,1),al=a*op*fade,grow=cl(age/(z.dur*.55),0,1),pre=rem<.5?(.5-rem)/.5:0;
 if(part=='g'){disc(x,y,R,YK,'#2a1c06',.3*al);disc(x,y,R*.65,YK,'#ffd23a',(.1+.1*fl)*al);glow(x,y,R*1.1,'rgba(255,200,70,1)',(.18+.26*fl+.4*pre)*al);ring(x,y,R,YK,P_[2],0,3,T0*.4,al*.9);ring(x,y,R*.62,YK,P_[1],0,2,-T0*.6,al*.7);ring(x,y,R*(.3+.7*ph),YK,'#ffffff',0,3,0,al*(1-ph)*.8);
  const r2=rng(z.seed);for(let i=0;i<46;i++){const an=r2()*TAU,d=Math.sqrt(r2())*R*.95,t0=r2()*z.dur*.6;if(age<t0)continue;const bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d*YK;coinAt(bx,by,4+r2()*2,i,al*.95)}}
 else{
  /* la lluvia de monedas que cae */
  for(let i=0;i<48;i++){const r3=rng(z.seed+i*5),an=r3()*TAU,d=Math.sqrt(r3())*R*.9,per=.55+r3()*.4,u=((T0+r3()*per)%per)/per;if(u>.7)continue;const f=u/.7,bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d*YK;coinAt(bx+(1-f)*40,by-340*(1-f*f),4.4,T0*9+i,al*Math.min(1,f*3))}
  /* el montón central, cada vez más alto */
  const H=64*grow,W=R*.5*(.35+.65*grow);
  if(H>2){g.save();g.globalAlpha=al;const lay=9;for(let k=0;k<lay;k++){const t=k/(lay-1),hh=H*t,ww=W*(1-t*.85);g.fillStyle=k%2?'#c98a0c':'#e0a812';g.strokeStyle='#5a3a04';g.lineWidth=1.4;g.beginPath();g.ellipse(x,y-hh+2,ww,ww*.38,0,0,TAU);g.fill();g.stroke()}
   const r4=rng(z.seed);for(let i=0;i<34;i++){const t=r4()*.95,an=r4()*TAU,ww=W*(1-t*.85)*.9,cxp=x+Math.cos(an)*ww*.75,cyp=y-H*t+Math.sin(an)*ww*.3;if(Math.sin(an)<-.3&&t<.5)continue;coinAt(cxp,cyp,4+r4()*2.4,i+T0*.4,al)}
   /* barras de oro y gemas */
   for(let i=0;i<4;i++){const bx=x+(i-1.5)*W*.32,by=y-H*(.1+.18*i%.4)+(i%2?3:-1);g.fillStyle='#8a5a08';g.fillRect(bx-9,by-6,18,9);g.fillStyle='#ffe14a';g.fillRect(bx-8,by-6,16,6);g.fillStyle='#fffbd0';g.fillRect(bx-7,by-5,9,2)}
   const gm=['#e0443a','#3a8cff','#3ad17a'];for(let i=0;i<3;i++){const bx=x+(i-1)*W*.42,by=y-H*(.16+.12*i)-3;g.fillStyle=gm[i];g.beginPath();g.moveTo(bx,by-6);g.lineTo(bx+5,by);g.lineTo(bx,by+5);g.lineTo(bx-5,by);g.closePath();g.fill();g.strokeStyle='#fff';g.lineWidth=1;g.stroke()}
   g.restore();glow(x,y-H*.5,W*1.2,'rgba(255,215,90,1)',(.3+.3*fl+.5*pre)*al);
   for(let i=0;i<10;i++){const tw=.5+.5*Math.sin(T0*6+i*2.3);if(tw<.7)continue;const an=i*1.9,d=W*(.2+.6*((i*29)%10)/10);g.globalAlpha=al*tw;const gx=x+Math.cos(an)*d,gy=y-H*(.15+.7*((i*17)%10)/10);sq(gx,gy,3,'#fff');sq(gx-4,gy,2,'#fff3b0');sq(gx+4,gy,2,'#fff3b0');sq(gx,gy-4,2,'#fff3b0')}}
  /* monedas que rebotan hacia fuera con cada golpe */
  for(let i=0;i<14;i++){const r5=rng(z.seed+i*13),an=r5()*TAU,sp=(60+r5()*100);const t=ph;if(ph>.6)continue;g.globalAlpha=al*(1-t/.6);const bx=x+Math.cos(an)*sp*t*1.5,by=y-8+Math.sin(an)*sp*t*.6-80*t+260*t*t;coinAt(bx,by,3.6,i*3+T0*8,al*(1-t/.6))}
  if(rem<.5){const u=1-rem/.5;glow(x,y-30,R*(.5+.9*u),'rgba(255,235,150,1)',.6*(1-u)*a);ring(x,y,R*u,YK,'#fff',0,4,0,a*(1-u));
   for(let i=0;i<34;i++){const r3=rng(z.seed+i*7),an=r3()*TAU,sp=(80+r3()*170),t=u*.6;const bx=x+Math.cos(an)*sp*t*1.5,by=y-14+Math.sin(an)*sp*t*.6-120*t+340*t*t;coinAt(bx,by,4.4,i+T0*10,a*(1-u*.8))}}}
 g.globalAlpha=1}
Object.assign(ZK,{spices:zSpices,silknet:zSilk,chesttrap:zChest,glass:zGlass,wagon:zWagon,tea:zTea,goldslide:zGoldSlide});

/* ═════════ HABILIDADES NUEVAS (tipo 'zona') ═════════
   sp.z = {el, R (radio base en px; crece con el nivel hasta R×rx, por omisión ×2), dur, tk (pulso), at: 'near'|'front'|'nearOrFront'|'self', fd (distancia al frente), v (avance px/s), pl (atracción px/s), sl (freno 0..1), kind}
   sp.m = daño por pulso (× el daño base), sp.r = radio base (px), sp.ul = nivel en que se desbloquea. */
const SPN={
 1:[
  {n:'Filo giratorio',ic:'🗡️',mp:55,cd:20,t:'zone',ul:26,m:.4,z:{el:'steel',R:90,dur:5,tk:.4,at:'self',kind:'blades',nd:1}},
  {n:'Muro de escudos',ic:'🧱',mp:60,cd:26,t:'zone',ul:48,rg:300,m:.3,z:{el:'steel',R:95,dur:7,tk:.8,at:'front',fd:95,sl:.6,kind:'shieldwall',nd:1}},
  {n:'Carga de caballería',ic:'🐎',mp:75,cd:30,t:'zone',ul:75,m:.7,z:{el:'steel',R:85,dur:2.6,tk:.25,at:'front',fd:40,v:170,kind:'charge',nd:1}},
  {n:'Espada de fuego',ic:'🔥',mp:90,cd:28,t:'zone',ul:110,rg:300,m:.6,z:{el:'fire',R:100,dur:6,tk:.5,at:'near',fin:3,kind:'flameblade'}},
  {n:'Lluvia de lanzas',ic:'🔱',mp:110,cd:34,t:'zone',ul:170,rg:420,m:.5,z:{el:'steel',R:150,rx:1.4,dur:5,tk:.4,at:'near',kind:'spears'}},
  {n:'Fortaleza',ic:'🏛️',mp:140,cd:48,t:'zone',ul:260,m:.3,z:{el:'stone',R:140,rx:1.3,dur:8,tk:.8,at:'self',sl:.5,heal:.02,kind:'fortress',nd:1}},
  {n:'Juicio del rey',ic:'👑',mp:220,cd:70,t:'zone',ul:500,rg:420,m:1.2,z:{el:'holy',R:160,rx:1.4,dur:3.2,tk:.5,at:'near',fin:6,kind:'kingsword'}}
 ],
 3:[
  {n:'Red de cazador',ic:'🕸️',mp:40,cd:20,t:'zone',ul:22,rg:420,m:.3,z:{el:'nat',R:105,dur:6,tk:.8,at:'nearOrFront',fd:140,sl:.7,kind:'net',nd:1}},
  {n:'Flechas envenenadas',ic:'☠️',mp:55,cd:22,t:'zone',ul:38,rg:420,m:.45,z:{el:'poison',R:100,dur:8,tk:.7,at:'nearOrFront',fd:140,sl:.25,kind:'poisonarrows'}},
  {n:'Trampa explosiva',ic:'🧨',mp:60,cd:24,t:'zone',ul:55,rg:380,m:.15,z:{el:'fire',R:95,dur:4.5,tk:1,at:'nearOrFront',fd:110,fin:7,kind:'trap',nd:1}},
  {n:'Flecha del rayo',ic:'🌩️',mp:70,cd:26,t:'zone',ul:80,rg:440,m:.7,z:{el:'bolt',R:100,dur:6,tk:.6,at:'near',kind:'boltarrow'}},
  {n:'Flecha huracán',ic:'🌀',mp:85,cd:30,t:'zone',ul:115,rg:440,m:.5,z:{el:'wind',R:100,dur:5,tk:.45,at:'front',fd:60,v:110,pl:150,kind:'gale'}},
  {n:'Halcón fantasma',ic:'🪶',mp:95,cd:32,t:'zone',ul:165,rg:480,m:.6,z:{el:'wind',R:95,dur:3,tk:.3,at:'front',fd:50,v:150,kind:'hawk',nd:1}},
  {n:'Aguacero de flechas',ic:'☔',mp:150,cd:45,t:'zone',ul:250,rg:460,m:.55,z:{el:'steel',R:150,rx:1.5,dur:6,tk:.35,at:'near',kind:'volley'}},
  {n:'Flecha celestial',ic:'☀️',mp:220,cd:70,t:'zone',ul:420,rg:480,m:1.1,z:{el:'holy',R:150,rx:1.4,dur:3,tk:.45,at:'near',fin:6,kind:'skyarrow'}}
 ],
 2:[
  {n:'Llamarada',ic:'🔥',mp:45,cd:18,t:'zone',ul:28,rg:420,m:.55,z:{el:'fire',R:95,dur:8,tk:.8,at:'near'}},
  {n:'Tornado',ic:'🌪️',mp:60,cd:24,t:'zone',ul:45,rg:460,m:.45,z:{el:'wind',R:62,dur:6,tk:.5,at:'front',fd:80,v:88,pl:150,kind:'tornado'}},
  {n:'Ventisca',ic:'❄️',mp:55,cd:20,t:'zone',ul:65,rg:380,m:.5,z:{el:'ice',R:120,dur:7,tk:1,at:'nearOrFront',fd:150,sl:.5}},
  {n:'Tormenta eléctrica',ic:'⛈️',mp:70,cd:22,t:'zone',ul:90,rg:420,m:.55,z:{el:'bolt',R:115,dur:7,tk:.6,at:'nearOrFront',fd:150}},
  {n:'Grieta sísmica',ic:'🌋',mp:80,cd:26,t:'zone',ul:125,rg:400,m:.8,z:{el:'stone',R:130,dur:6,tk:.9,at:'nearOrFront',fd:160,sl:.7}},
  {n:'Nube tóxica',ic:'☣️',mp:75,cd:24,t:'zone',ul:175,rg:400,m:.4,z:{el:'poison',R:125,dur:9,tk:.8,at:'nearOrFront',fd:150,sl:.25}},
  {n:'Singularidad',ic:'🕳️',mp:110,cd:40,t:'zone',ul:250,rg:440,m:.5,z:{el:'arc',R:130,dur:5,tk:.5,at:'front',fd:140,pl:190,fin:4,kind:'vortex'}},
  {n:'Maremoto',ic:'🌊',mp:100,cd:30,t:'zone',ul:350,rg:440,m:.5,z:{el:'water',R:100,dur:4.2,tk:.35,at:'front',fd:60,v:150,pl:-170,kind:'wave'}},
  {n:'Noche eterna',ic:'🌘',mp:150,cd:55,t:'zone',ul:450,rg:420,m:1,z:{el:'shadow',R:210,rx:1.35,dur:8,tk:1,at:'nearOrFront',fd:120,sl:.55}},
  {n:'Lluvia de meteoros',ic:'☄️',mp:200,cd:60,t:'zone',ul:600,rg:440,m:1.3,z:{el:'fire',R:200,rx:1.4,dur:7,tk:.7,at:'near',kind:'meteors'}}
 ],
 4:[
  {n:'Círculo sagrado',ic:'🔯',mp:50,cd:24,t:'zone',ul:25,m:.25,z:{el:'holy',R:100,dur:10,tk:1,at:'self',heal:.03,kind:'circle',nd:1}},
  {n:'Pilar de luz',ic:'🏛️',mp:55,cd:16,t:'zone',ul:40,rg:420,m:1.1,z:{el:'holy',R:62,dur:4.2,tk:.6,at:'near',fin:2.5,kind:'pillar'}},
  {n:'Cadenas de luz',ic:'⛓️',mp:60,cd:26,t:'zone',ul:60,rg:400,m:.4,z:{el:'holy',R:105,dur:6,tk:.8,at:'nearOrFront',fd:130,sl:.7,kind:'chains'}},
  {n:'Fuente de vida',ic:'⛲',mp:75,cd:32,t:'zone',ul:85,m:0,z:{el:'water',R:95,dur:10,tk:1,at:'self',heal:.04,kind:'fountain',nd:1}},
  {n:'Alas de luz',ic:'👼',mp:70,cd:30,t:'zone',ul:120,m:.5,z:{el:'holy',R:115,dur:4,tk:.5,at:'self',pl:-160,kind:'wings',nd:1}},
  {n:'Sol sagrado',ic:'🌞',mp:110,cd:40,t:'zone',ul:170,rg:420,m:1,z:{el:'holy',R:140,rx:1.4,dur:7,tk:.7,at:'near',heal:.02,kind:'sun'}},
  {n:'Gracia divina',ic:'💛',mp:120,cd:50,t:'zone',ul:260,m:.3,z:{el:'holy',R:135,rx:1.4,dur:6,tk:1,at:'self',heal:.06,kind:'dove',nd:1}},
  {n:'Juicio final',ic:'⚜️',mp:210,cd:70,t:'zone',ul:400,rg:440,m:1.5,z:{el:'holy',R:190,rx:1.4,dur:6,tk:.6,at:'near',fin:5,heal:.02,sl:.4,kind:'judgment'}}
 ],
 5:[
  {n:'Onda de chi',ic:'🔵',mp:40,cd:20,t:'zone',ul:20,m:.5,z:{el:'chi',R:95,dur:3.2,tk:.4,at:'self',pl:-110,kind:'shock',nd:1}},
  {n:'Palma de trueno',ic:'⚡',mp:45,cd:14,t:'zone',ul:35,rg:300,m:.9,z:{el:'bolt',R:80,dur:4,tk:.5,at:'near',sl:.3}},
  {n:'Loto de luz',ic:'🌸',mp:60,cd:30,t:'zone',ul:55,m:.35,z:{el:'holy',R:105,dur:9,tk:1,at:'self',heal:.025,kind:'lotus',nd:1}},
  {n:'Dragón de fuego',ic:'🔥',mp:70,cd:26,t:'zone',ul:80,rg:380,m:.5,z:{el:'fire',R:75,dur:2.8,tk:.3,at:'front',fd:50,v:170,kind:'dragon'}},
  {n:'Tigre espectral',ic:'🐅',mp:75,cd:30,t:'zone',ul:115,rg:360,m:.7,z:{el:'chi',R:70,dur:2,tk:.25,at:'front',fd:40,v:240,kind:'tiger'}},
  {n:'Postura de la montaña',ic:'🏔️',mp:85,cd:34,t:'zone',ul:160,m:.6,z:{el:'stone',R:120,dur:7,tk:.8,at:'self',sl:.7}},
  {n:'Mil manos',ic:'🖐️',mp:100,cd:36,t:'zone',ul:250,rg:380,m:.55,z:{el:'chi',R:120,dur:5,tk:.5,at:'near',kind:'fists'}},
  {n:'Ascensión',ic:'🌠',mp:200,cd:75,t:'zone',ul:450,m:.8,z:{el:'chi',R:170,rx:1.4,dur:9,tk:.8,at:'self',heal:.03,kind:'ascend',nd:1}}
 ],
 6:[
  {n:'Raíces enredadas',ic:'🌿',mp:45,cd:20,t:'zone',ul:30,rg:400,m:.35,z:{el:'nat',R:105,dur:6,tk:.75,at:'nearOrFront',fd:130,sl:.7}},
  {n:'Lluvia sanadora',ic:'🌧️',mp:60,cd:30,t:'zone',ul:50,m:0,z:{el:'water',R:130,dur:8,tk:1,at:'self',heal:.03,kind:'rain',nd:1}},
  {n:'Enjambre',ic:'🐝',mp:55,cd:22,t:'zone',ul:70,rg:380,m:.22,z:{el:'poison',R:85,dur:8,tk:.4,at:'front',fd:70,v:55,sl:.2,kind:'swarm'}},
  {n:'Espinas gigantes',ic:'🌵',mp:70,cd:24,t:'zone',ul:95,rg:400,m:.6,z:{el:'nat',R:110,dur:7,tk:.7,at:'near',kind:'wrath'}},
  {n:'Tormenta de hojas',ic:'🍃',mp:80,cd:26,t:'zone',ul:130,rg:400,m:.5,z:{el:'wind',R:80,dur:5,tk:.45,at:'front',fd:70,v:110,pl:60,kind:'leaves'}},
  {n:'Claro de luna',ic:'🌙',mp:110,cd:45,t:'zone',ul:180,m:.5,z:{el:'holy',R:140,dur:9,tk:1,at:'self',heal:.03,kind:'moon',nd:1}},
  {n:'Hongos explosivos',ic:'🍄',mp:90,cd:28,t:'zone',ul:240,rg:400,m:.4,z:{el:'poison',R:125,dur:5,tk:1,at:'near',sl:.3,fin:8,kind:'spores'}},
  {n:'Cólera del bosque',ic:'🌳',mp:160,cd:50,t:'zone',ul:330,rg:420,m:.9,z:{el:'nat',R:190,rx:1.4,dur:8,tk:.8,at:'nearOrFront',fd:140,sl:.5,kind:'grove'}},
  {n:'Fuego fatuo',ic:'👻',mp:140,cd:40,t:'zone',ul:450,rg:420,m:.5,z:{el:'fire',R:120,dur:10,tk:.5,at:'nearOrFront',fd:130,kind:'wisps'}},
  {n:'Árbol de la vida',ic:'🌲',mp:220,cd:120,t:'zone',ul:600,m:.4,z:{el:'nat',R:170,rx:1.5,dur:12,tk:1,at:'self',heal:.05,kind:'tree',nd:1}}
 ],
 7:[
  {n:'Yunque ardiente',ic:'⚒️',mp:55,cd:22,t:'zone',ul:24,rg:380,m:.5,z:{el:'fire',R:92,dur:4.2,tk:.5,at:'near',fin:3,kind:'anvil'}},
  {n:'Muralla de runas',ic:'🪨',mp:60,cd:26,t:'zone',ul:46,rg:300,m:.3,z:{el:'stone',R:110,dur:7,tk:.8,at:'front',fd:100,sl:.6,kind:'runewall',nd:1}},
  {n:'Brindis del clan',ic:'🍺',mp:75,cd:40,t:'zone',ul:70,m:0,z:{el:'coin',R:125,rx:1.4,dur:10,tk:1,at:'self',heal:.035,kind:'brew',nd:1}},
  {n:'Martillo del trueno',ic:'🔨',mp:85,cd:30,t:'zone',ul:105,rg:420,m:.7,z:{el:'bolt',R:105,dur:6,tk:.6,at:'near',fin:4,kind:'thhammer'}},
  {n:'Mortero enano',ic:'💣',mp:110,cd:36,t:'zone',ul:160,rg:440,m:.5,z:{el:'fire',R:140,rx:1.4,dur:6,tk:.5,at:'near',fin:6,kind:'mortar'}},
  {n:'Coladas de magma',ic:'♨️',mp:120,cd:38,t:'zone',ul:250,rg:420,m:.55,z:{el:'fire',R:90,dur:4.5,tk:.35,at:'front',fd:50,v:130,kind:'lava'}},
  {n:'Gólem de la montaña',ic:'🗿',mp:200,cd:80,t:'zone',ul:500,rg:420,m:.9,z:{el:'stone',R:150,rx:1.4,dur:9,tk:1,at:'nearOrFront',fd:110,sl:.4,fin:5,kind:'golem'}}
 ],
 0:[
  {n:'Nube de especias',ic:'🌶️',mp:40,cd:20,t:'zone',ul:22,rg:380,m:.35,z:{el:'poison',R:100,dur:7,tk:.7,at:'nearOrFront',fd:110,sl:.35,kind:'spices'}},
  {n:'Red de seda',ic:'🧵',mp:45,cd:24,t:'zone',ul:40,rg:400,m:.2,z:{el:'arc',R:105,dur:6,tk:.8,at:'nearOrFront',fd:130,sl:.75,kind:'silknet',nd:1}},
  {n:'Cofre trampa',ic:'🧰',mp:55,cd:24,t:'zone',ul:58,rg:380,m:.2,z:{el:'coin',R:95,dur:4.5,tk:1,at:'nearOrFront',fd:110,fin:7,kind:'chesttrap'}},
  {n:'Granizo de vidrio',ic:'🍾',mp:80,cd:28,t:'zone',ul:85,rg:420,m:.5,z:{el:'steel',R:140,rx:1.4,dur:6,tk:.4,at:'near',kind:'glass'}},
  {n:'Carreta desbocada',ic:'🐂',mp:90,cd:34,t:'zone',ul:130,rg:440,m:.75,z:{el:'coin',R:90,dur:3,tk:.25,at:'front',fd:40,v:180,pl:-140,kind:'wagon'}},
  {n:'Casa de té',ic:'🍵',mp:100,cd:45,t:'zone',ul:190,m:0,z:{el:'nat',R:125,rx:1.4,dur:10,tk:1,at:'self',heal:.04,kind:'tea',nd:1}},
  {n:'Avalancha de oro',ic:'💰',mp:200,cd:70,t:'zone',ul:450,rg:440,m:1.1,z:{el:'coin',R:160,rx:1.4,dur:4.5,tk:.45,at:'near',fin:6,kind:'goldslide'}}
 ]
};
const fnum=v=>String(+(+v).toFixed(2));
const OLD3=new Set(['Llamarada','Tornado','Ventisca']);
function zdesc2(sp){const z=sp.z,rad=fnum(Math.round(z.R/32*10)/10),per='cada '+fnum(z.tk)+' s',el=ELM[z.el]?ELM[z.el].ic+' '+ELM[z.el].n+' · ':'';
 const where=z.at=='self'?'a tus pies':z.at=='front'?'delante de ti':z.at=='near'?'bajo el enemigo más cercano':'sobre el enemigo más cercano (o delante de ti)';
 const parts=[];
 if(sp.m>0)parts.push('daña ×'+fnum(sp.m)+' '+per+' a hasta 8 enemigos');
 if(z.heal)parts.push('cura el '+fnum(Math.round(z.heal*1000)/10)+'% de la vida '+per+' a ti y a tu party que estén dentro');
 if(z.pl>0)parts.push('atrae a los enemigos');else if(z.pl<0)parts.push('empuja a los enemigos hacia atrás');
 if(z.sl)parts.push('frena un '+Math.round(z.sl*100)+'% a los de dentro');
 if(z.fin)parts.push('al terminar estalla con ×'+fnum(Math.round(sp.m*z.fin*100)/100));
 return el+'una zona '+where+(z.v?' que avanza':'')+' de '+rad+' casillas durante '+z.dur+' s: '+parts.join(', ')+(z.nd?'':' y deja su marca en el piso')+'.'}
function zdesc(sp){if(!OLD3.has(sp.n))return zdesc2(sp);const z=sp.z,rad=fnum(Math.round(z.R/32*10)/10),per='cada '+fnum(z.tk)+' s',up='a hasta 8 enemigos',el=ELM[z.el]?ELM[z.el].ic+' '+ELM[z.el].n+' · ':'';
 if(z.kind=='tornado')return el+'lanza un tornado de '+rad+' casillas que avanza hacia delante durante '+z.dur+' s: atrae a los enemigos que pasan cerca, daña ×'+fnum(sp.m)+' '+per+' '+up+' y deja su marca en el piso.';
 if(z.at=='near')return el+'el suelo bajo el enemigo más cercano arde '+z.dur+' s (radio '+rad+' casillas): daña ×'+fnum(sp.m)+' '+per+' '+up+' de dentro y deja el piso chamuscado.';
 return el+'una zona de '+rad+' casillas durante '+z.dur+' s: daña ×'+fnum(sp.m)+' '+per+' '+up+(z.sl?' y frena un '+Math.round(z.sl*100)+'% a los de dentro':'')+'.'}
function install(){
 injectPal();let n=0;
 for(const c in SPN){const arr=SP[c],ax=SPX[c];if(!arr)continue;
  for(const def of SPN[c]){if(arr.some(x=>x.n===def.n))continue;const sp=JSON.parse(JSON.stringify(def));sp.r=sp.z.R;
   const pl=CLS[c|0].mp;sp.mp=Math.max(1,Math.round(pl*Math.min(.65,Math.max(.1,sp.mp/pl*.55))));sp._m=1;
   sp.dd=zdesc(sp);arr.push(sp);if(ax)ax.push(sp);n++}}
 return n}
/* —— lanzar una zona (lo llama skill() del juego). Devuelve 1 si se lanzó, 0 si no. —— */
function dirAng(){return ANG[(P&&P.dir)||'down']||0}
function cast(sp,i,RR,RGn){
 const z=sp.z;let x=P.x,y=P.y,a=dirAng(),tg=null;const reach=sp.rg||450;
 const nl=alive().filter(e=>Math.hypot(e.x-P.x,e.y-P.y)<reach).sort((p,q)=>Math.hypot(p.x-P.x,p.y-P.y)-Math.hypot(q.x-P.x,q.y-P.y));
 if(nl.length){tg=nl[0];a=Math.atan2(tg.y-P.y,tg.x-P.x)}
 if(z.at=='self'){x=P.x;y=P.y}
 else if(z.at=='near'){if(!tg){toast('Sin objetivos cerca');return 0}x=tg.x;y=tg.y}
 else if(z.at=='front'){x=P.x+Math.cos(a)*(z.fd||70);y=P.y+Math.sin(a)*(z.fd||70)}
 else if(z.at=='nearOrFront'){if(tg){x=tg.x;y=tg.y}else{x=P.x+Math.cos(a)*(z.fd||120);y=P.y+Math.sin(a)*(z.fd||120)}}
 const R=Math.min((sp.r||z.R)*(z.rx||2),Math.max(30,RR||sp.r||z.R)),sec=window.__trSec?.3:1;
 const zz=zAdd({own:1,u:'me',cls:P.cls|0,si:i,el:z.el,x,y,a,v:z.v||0,R,dur:z.dur,tk:z.tk,m:sp.m*sec,sl:z.sl||0,pl:z.pl||0,kind:z.kind||'zone',heal:(z.heal||0)*sec,fin:z.fin||0,nd:z.nd||0});
 /* datos para el mundo compartido (world-client los manda al servidor y a los demás) */
 FXM.lastZ={t:Date.now(),x:Math.round(x),y:Math.round(y),a:Math.round(a*100)/100,R:Math.round(R),dur:z.dur,pl:z.pl||0,sl:z.sl||0,vx:Math.round(Math.cos(a)*(z.v||0)),vy:Math.round(Math.sin(a)*(z.v||0)),si:i,tk:z.tk};
 return 1}
/* destello y runa al lanzar una zona */
function castFx(sp,i){
 try{const z=sp.z,el=z.el,pl_=pal(el),zz=GZ.length?GZ[GZ.length-1]:null,zx=zz?zz.x:P.x,zy=zz?zz.y:P.y;
  vf({k:'fxm',t:'rune',el,x:P.x,y:P.y+8,R:36,L:.55,pal:pl_,add:0});
  vf({k:'fxm',t:'burst',el,x:zx,y:zy,R:Math.min(120,(zz?zz.R:60)*.85),L:.7,pal:pl_,add:0});
  spark(zx,zy,pl_,16,90,70,.6,3,40);
  if(typeof SHK!='undefined')SHK=Math.max(SHK,el=='wind'||el=='stone'?4:2);
  decal(DKK[z.kind]||({fire:'burn',ice:'frost',bolt:'bolt',wind:'dust',stone:'crack',holy:'holy',shadow:'void',nat:'tox',poison:'tox',arc:'rune',water:'dust',chi:'rune',steel:'crack',coin:'coins'})[el]||'burn',zx,zy,Math.max(36,(zz?zz.R:60)*.8),6,.5)}catch(e){console.log('castFx',e)}}
function snd(sp){try{const el=sp.z&&sp.z.el,m={fire:'s_fire',ice:'s_ice',wind:'s_wind',bolt:'s_zap',stone:'s_quake',holy:'s_holy',shadow:'s_pull',nat:'s_heal',poison:'s_buf',arc:'s_pull',water:'s_rain',chi:'s_holy',steel:'s_slash',coin:'coin'};sfx(m[el]||'s_buf');if(el=='wind')sfx('s_pull',.12)}catch(e){}}
/* —— lo que llega de otros jugadores (world-client) —— */
function remote(a){
 try{const u=String(a[0]),k=a[1]|0,ang=+a[2]||0,ty=a[6]||'';
  if(mageCls(k))mark(u,ang,1);
  if(ty=='zone'&&a[9]!=null&&a[10]!=null){const sp=(SP[k]||[])[a[9]|0];if(sp&&sp.z){const z=sp.z,R=Math.max(30,a[7]||sp.r||z.R);
    zAdd({own:0,u,cls:k,si:a[9]|0,el:z.el,x:a[10],y:a[11],a:ang,v:z.v||0,R,dur:z.dur,tk:z.tk,m:0,sl:0,pl:0,kind:z.kind||'zone',heal:z.heal||0,fin:z.fin||0,nd:z.nd||0});
    const pl_=pal(z.el);vf({k:'fxm',t:'burst',el:z.el,x:a[10],y:a[11],R:Math.min(120,R*.85),L:.7,pal:pl_,add:0});spark(a[10],a[11],pl_,10,80,60,.6,3,40)}}
 }catch(e){}}
/* —— frenos de zona sobre enemigos locales (sin servidor) —— */
const SLW=new Set();
function zSlow(T0){
 for(const z of GZ){if(!z.own||!z.sl)continue;for(const e of NR){if(e.dead>0||e.sync||e.boss||e.guard||e.drg||e.pred||e.zb||e.ubs||e.pvg)continue;if(Math.hypot(e.x-z.x,e.y-z.y)<z.R){if(!e._zs){e._zs=e.sp||0}e.sp=e._zs*(1-z.sl);e._zt=T0+.5;SLW.add(e)}}}
 for(const e of SLW){if(T0>e._zt){e.sp=e._zs;e._zs=0;SLW.delete(e)}}}
/* —— ciclo del juego —— */
function ctx(){try{return(LZ()||'')+(UW.on?'|u':'')+(UG.on?'|g':'')+(INT.on?'|i':'')}catch(e){return''}}
let _ctx=null;
function tick(dt){
 try{const cc=ctx();if(_ctx===null)_ctx=cc;else if(cc!==_ctx){_ctx=cc;clear()}
  castWatch();parTick(dt);zonesTick(dt);zSlow(clk());
  const T0=clk();if(SS.size>12)for(const[k,s]of SS)if(T0-s.seen>40)SS.delete(k)}catch(e){if(!window.__fxt){window.__fxt=1;console.log('fx tick',e)}}}
function ground(cx,cy,now){try{decDraw(cx,cy);zonesDraw(cx,cy,'g')}catch(e){if(!window.__fxg){window.__fxg=1;console.log('fx ground',e)}}}
function front(cx,cy,now){try{zonesDraw(cx,cy,'f');parDraw(cx,cy)}catch(e){if(!window.__fxf){window.__fxf=1;console.log('fx front',e)}}}
function clear(){GZ.length=0;PAR.length=0;DEC.length=0;for(const e of SLW){e.sp=e._zs;e._zs=0}SLW.clear()}
/* —— para pruebas: pone una zona de cada elemento, o una sola, junto al jugador —— */
function dbg(el,dx,dy,o){const z=zAdd(Object.assign({own:0,dbg:1,u:'dbg',cls:2,si:0,el,x:P.x+(dx||0),y:P.y+(dy||0),R:95,dur:30,tk:1,m:0},o||{}));return z.id}
window.FXM={ELM,PAL,pal,GZ,DEC,PAR,SS,SPN,install,cast,castFx,snd,remote,tick,ground,front,hero,mark,clear,dbg,decal,spark,glow,zAdd,vone,injectPal,zdesc,lastZ:null,mageCls,staffSpr};
})();
