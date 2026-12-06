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
 const P_=({burn:['#0a0604','#241108','#ff8a1e'],frost:['#ffffff','#bfe8ff','#6ec6ff'],crack:['#1b120a','#4a3826','#b39368'],rune:['#ffffff','#b46bff','#6a2fb8'],scorch:['#120804','#3a1d0c','#ff6a1e'],dust:['#efe0bd','#b39368','#7a5f3d'],void:['#05020a','#2a0e48','#a560e8'],bolt:['#08121c','#1e3e66','#7fd6ff'],tox:['#0c1406','#2e4a10','#c6f03c'],holy:['#ffffff','#fff2a8','#ffd23a']})[kind]||['#0a0604','#241108','#ff8a1e'];
 for(let i=0;i<22;i++){const a=r()*TAU,d=Math.sqrt(r())*RR*.62,rx=RR*(.22+r()*.34),ry=rx*.78;x.globalAlpha=.16;x.fillStyle=(kind=='frost'||kind=='holy'||kind=='rune')?P_[1]:P_[0];x.beginPath();x.ellipse(mx+Math.cos(a)*d,my+Math.sin(a)*d*.78,rx,ry,r()*3,0,TAU);x.fill()}
 x.globalAlpha=.5;x.fillStyle=P_[1];x.beginPath();x.ellipse(mx,my,RR*.5,RR*.4,0,0,TAU);x.fill();
 x.globalAlpha=1;
 if(kind=='burn'||kind=='scorch'||kind=='crack'||kind=='bolt'){for(let k=0;k<9;k++){let a=r()*TAU,px=mx,py=my;const L=RR*(.5+r()*.5);x.fillStyle=kind=='crack'?P_[0]:P_[2];for(let s=0;s<L;s+=2){a+=(r()-.5)*.55;px+=Math.cos(a)*2;py+=Math.sin(a)*2*.78;x.globalAlpha=kind=='crack'?.8:Math.max(.12,.7-s/L*.6);x.fillRect(Math.round(px),Math.round(py),2,2)}}}
 if(kind=='frost'||kind=='holy'){for(let k=0;k<26;k++){x.globalAlpha=.5+r()*.5;x.fillStyle=r()<.5?P_[0]:P_[1];x.fillRect(Math.round(mx+(r()-.5)*RR*1.7),Math.round(my+(r()-.5)*RR*1.3),r()<.3?3:2,r()<.3?3:2)}}
 if(kind=='rune'||kind=='void'){x.strokeStyle=P_[2];x.globalAlpha=.7;x.lineWidth=2;x.beginPath();x.ellipse(mx,my,RR*.8,RR*.62,0,0,TAU);x.stroke();x.globalAlpha=.5;x.beginPath();x.ellipse(mx,my,RR*.55,RR*.43,0,0,TAU);x.stroke();for(let i=0;i<6;i++){const a=i/6*TAU;x.fillStyle=P_[0];x.fillRect(Math.round(mx+Math.cos(a)*RR*.8),Math.round(my+Math.sin(a)*RR*.62),3,3)}}
 if(kind=='tox'){for(let k=0;k<12;k++){x.globalAlpha=.5;x.fillStyle=P_[2];x.beginPath();x.arc(mx+(r()-.5)*RR*1.3,my+(r()-.5)*RR,2+r()*3,0,TAU);x.fill()}}
 x.globalAlpha=1;DCC[key]=cv;return cv}
function decal(kind,x,y,R,life,a0){if(DEC.length>=36)DEC.shift();DEC.push({k:kind,x,y,R,t0:clk(),life:life||24,a0:a0==null?.8:a0,v:(Math.random()*3)|0})}
function decDraw(cx,cy){if(!DEC.length)return;const T0=clk();for(let i=DEC.length-1;i>=0;i--){const d=DEC[i],age=T0-d.t0;if(age>=d.life){DEC.splice(i,1);continue}const x=d.x-cx,y=d.y-cy;if(x<-d.R*2||x>VW+d.R*2||y<-d.R*2||y>VH+d.R*2)continue;const sp=decalSpr(d.k,d.R,d.v),sc=d.R/(Math.max(2,Math.round(d.R/10))*10),f=age<1.2?age/1.2:1,fo=1-Math.max(0,(age-d.life*.55)/(d.life*.45));g.globalAlpha=d.a0*Math.min(f,fo);g.drawImage(sp,Math.round(x-sp.width*sc/2),Math.round(y-sp.height*sc/2),Math.round(sp.width*sc),Math.round(sp.height*sc))}g.globalAlpha=1}

/* ═════════ ZONAS PERSISTENTES (GZ) ═════════
   z: {id,own,u,cls,si,el,x,y,x0,y0,a,v,R,dur,t0,tk,nt,m,sl,pl,seed,kind}
   own=1: la zona es mía (hace daño); own=0: copia visual de la de otro jugador (el daño lo pone su dueño). */
const GZ=[];let zid=0;
function zAlpha(z,T0){const age=T0-z.t0;return Math.max(0,Math.min(cl(age/.4,0,1),cl((z.dur-age)/.9,0,1)))}
function zonePos(z,T0){const age=T0-z.t0;if(z.v){const d=z.v*age,w=Math.sin(age*2.1+z.seed%7)*14*(z.kind=='tornado'?1:0);z.x=z.x0+Math.cos(z.a)*d+Math.cos(z.a+PI/2)*w;z.y=z.y0+Math.sin(z.a)*d+Math.sin(z.a+PI/2)*w}}
function zAdd(o){injectPal();const T0=clk();const z=Object.assign({id:++zid,own:1,x0:o.x,y0:o.y,a:0,v:0,R:90,dur:6,tk:.8,m:.5,sl:0,pl:0,kind:'zone',el:'fire'},o);z.t0=T0;z.nt=T0+Math.min(.5,z.tk);z.seed=z.seed||((Math.random()*1e9)|0);
 if(z.own){let mine=0;for(let i=0;i<GZ.length;i++)if(GZ[i].own)mine++;if(mine>=3){for(let i=0;i<GZ.length;i++)if(GZ[i].own){GZ.splice(i,1);break}}}
 else if(!z.dbg){let rem=0;for(const q of GZ)if(!q.own&&!q.dbg)rem++;if(rem>=10){for(let i=0;i<GZ.length;i++)if(!GZ[i].own&&!GZ[i].dbg){GZ.splice(i,1);break}}}
 GZ.push(z);return z}
function zEnd(z){/* al terminar deja su marca en el piso */
 if(z.nd)return;
 const R=z.R,k={fire:'scorch',ice:'frost',bolt:'bolt',wind:'dust',stone:'crack',water:'dust',holy:'holy',shadow:'void',nat:'tox',poison:'tox',arc:'rune'}[z.el];if(!k)return;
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
  spark(P.x+(Math.random()-.5)*16,P.y-10,pal(z.el=='water'?'water':z.el=='holy'?'holy':'nat'),5,26,70,.7,3,-30);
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

/* ═════════ HABILIDADES NUEVAS (tipo 'zona') ═════════
   sp.z = {el, R (radio base en px; crece con el nivel hasta R×rx, por omisión ×2), dur, tk (pulso), at: 'near'|'front'|'nearOrFront'|'self', fd (distancia al frente), v (avance px/s), pl (atracción px/s), sl (freno 0..1), kind}
   sp.m = daño por pulso (× el daño base), sp.r = radio base (px), sp.ul = nivel en que se desbloquea. */
const SPN={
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
  decal(({fire:'burn',ice:'frost',bolt:'bolt',wind:'dust',stone:'crack',holy:'holy',shadow:'void',nat:'tox',poison:'tox',arc:'rune',water:'dust'})[el]||'burn',zx,zy,Math.max(36,(zz?zz.R:60)*.8),6,.5)}catch(e){console.log('castFx',e)}}
function snd(sp){try{const el=sp.z&&sp.z.el,m={fire:'s_fire',ice:'s_ice',wind:'s_wind',bolt:'s_zap',stone:'s_quake',holy:'s_holy',shadow:'s_pull',nat:'s_heal',poison:'s_buf',arc:'s_pull',water:'s_rain'};sfx(m[el]||'s_buf');if(el=='wind')sfx('s_pull',.12)}catch(e){}}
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
