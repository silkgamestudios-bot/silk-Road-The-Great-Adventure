/* celest.js · v565 · HRÍMLAND: Los Cuatro Centinelas (Zodíaco nórdico), Pactos celestiales y mecánicas de jefe.
   Solo se carga en el continente nórdico (?w=2). Todo cliente: estatuas y altares repartidos, pacto con niveles,
   esquirlas (de jefes, monstruos junto a cada altar y cofres del Zodíaco), sagas con recompensas, auroras y
   mecánicas nuevas para los 7 jefes de área nórdicos. */
(function(){'use strict';
if(typeof W2M==='undefined'||!W2M)return;
const CE=[
 {i:0, k:'ari',ic:'🐏',n:'Aries',   t:'el Carnero de Escarcha',   col:'#ff9a5a',st:'dm',per:.5, un:'% de daño',    anc:[.80,.20],
  lore:'Un carnero de cuernos rúnicos que embistió la primera helada. Sus fieles golpean como el deshielo en primavera.'},
 {i:2, k:'gem',ic:'♊',n:'Géminis', t:'los Gemelos de Hielo',     col:'#9fe6ff',st:'sp',per:.35,un:'% de velocidad',anc:[.22,.20],
  lore:'Dos hermanos congelados mirándose para siempre. Quien jura con ellos nunca camina solo, y corre por los dos.'},
 {i:9, k:'cap',ic:'🐐',n:'Capricornio',t:'la Cabra del Abismo Helado',col:'#c9b5ff',st:'hp',per:9,un:' de vida',  anc:[.80,.82],
  lore:'Sube cada pico a donde no llega el sol y vuelve. Sus fieles aguantan lo que a otros los parte.'},
 {i:10,k:'acu',ic:'🏺',n:'Acuario', t:'el Portador del Deshielo', col:'#6fd0c0',st:'mp',per:6,  un:' de energía',  anc:[.20,.82],
  lore:'Vierte sobre Hrímland el agua que guardó antes del invierno. Sus fieles no se agotan: beben de su jarra.'}];
const BOSSMAP=[3,0,2,0,2,1,3];            /* jefe de área nórdico -> celestial que suelta su esquirla */
const MAXL=10,COST=l=>2*(l+1)+1;          /* nivel l -> l+1 cuesta 3,5,7 … 21 esquirlas */
const MIL={3:{r:1,t:3,tx:'Capítulo II · el Voto'},6:{r:2,t:4,tx:'Capítulo III · la Prueba'},10:{r:3,t:4,tx:'Capítulo IV · la Ascensión'}};
const TITLES=['del Carnero','del Eco Gemelo','del Abismo','del Deshielo'];
const byI=i=>CE.findIndex(c=>c.i===i);
function S(){if(!P.cnz||typeof P.cnz!=='object')P.cnz={p:-1,l:[0,0,0,0],s:[0,0,0,0],t:0,d:[0,0,0,0],m:[0,0,0,0]};const z=P.cnz;for(const k of ['l','s','d','m'])if(!Array.isArray(z[k])||z[k].length!==4)z[k]=[0,0,0,0];if(typeof z.p!=='number')z.p=-1;return z}
const pt=j=>{const q=ZZ.pts&&ZZ.pts[CE[j].i];return q?{x:q[0]*T+16,y:q[1]*T+16,tx:q[0],ty:q[1]}:null};
const alt=j=>{const p=pt(j);return p?{x:p.x+T*3.4,y:p.y+T*1.2}:null};
/* ---------- estatuas y altares repartidos por el continente ---------- */
function sites(){
 if(!ZZ.ok||!ZZ.reach||!ZZ.okT||ZZ.cz)return;const okT=ZZ.okT,used=[[ZZ.cx,ZZ.cy,45]];C.forEach(c=>used.push([c.tx,c.ty,34]));
 CE.forEach((c,j)=>{const ax=Math.round(W*c.anc[0]),ay=Math.round(H*c.anc[1]);let best=null;
  for(let r=0;r<140&&!best;r+=3)for(let a=0;a<16&&!best;a++){const x=Math.round(ax+Math.cos(a/16*6.283)*r),y=Math.round(ay+Math.sin(a/16*6.283)*r);
   if(x<14||y<14||x>W-15||y>H-15||!okT(x,y))continue;if(used.some(u=>Math.hypot(u[0]-x,u[1]-y)<u[2]))continue;
   let good=1;for(let k=0;k<12&&good;k++){const aa=k*.5236,px=Math.round(x+Math.cos(aa)*5),py=Math.round(y+Math.sin(aa)*5);if(M[py][px]==3||M[py][px]==5||M[py][px]==6)good=0}
   if(good)best=[x,y]}
  if(!best)return;used.push([best[0],best[1],60]);ZZ.pts[c.i]=best;
  for(let y=best[1]-8;y<=best[1]+8;y++)for(let x=best[0]-8;x<=best[0]+8;x++){if(x<1||y<1||x>=W-1||y>=H-1)continue;const d=Math.hypot(x-best[0]-1.5,y-best[1]-.5);if(d<=7){if(M[y][x]==2||M[y][x]==3||M[y][x]==5)M[y][x]=0;TREE[y*W+x]=0;if(d<=5.2&&M[y][x]==0)M[y][x]=1}}});
 ZZ.cz=1}
/* ---------- esquirlas, niveles y recompensas ---------- */
function shard(j,n,why){const z=S();z.s[j]+=n;toast('✦ '+(n>1?n+' esquirlas':'Esquirla')+' de '+CE[j].n+(why?' · '+why:'')+'  (tienes '+z.s[j]+')',3200);try{save()}catch(e){}}
function bossKill(i){const j=BOSSMAP[i];if(i===7){CE.forEach((c,k)=>S().s[k]+=3);toast('✦ ¡Ragnarök cae! 3 esquirlas de cada centinela.',6000);try{save()}catch(e){}return}
 if(j==null)return;shard(j,1+(Math.random()<.3?1:0),'jefe de área')}
function mob(e){if(!e||e.boss||e.zb||e.zz||e.pred||e.tmp)return;if(tierAt(e.x,e.y)<4)return;let bj=-1,bd=1e9;for(let j=0;j<4;j++){const a=pt(j);if(!a)continue;const d=Math.hypot(a.x-e.x,a.y-e.y);if(d<bd){bd=d;bj=j}}
 const near=bd<T*70;if(Math.random()<(near?.006:.0015)){if(!near)bj=Math.floor(Math.random()*4);shard(bj,1,near?'cerca de su altar':'')}}
function zz(i){const j=byI(i);if(j>=0)shard(j,4,'cofre del Zodíaco')}
function lvUp(j){const z=S(),l=z.l[j];if(l>=MAXL)return 0;const c=COST(l);if(z.s[j]<c)return 0;z.s[j]-=c;z.l[j]=l+1;const nl=l+1;
 toast('🌟 '+CE[j].n+' · nivel '+nl+' del Pacto',4500);vib([60,40,100]);
 const mi=MIL[nl];if(mi&&!(z.m[j]&(1<<nl))){z.m[j]|=1<<nl;try{const it=genItem(mi.t);it.r=mi.r;it.n='❄ '+it.n+' ('+CE[j].n+')';setSt(it,RM[mi.r]*(1+mi.t*.6)*(nl===10?1.5:1.2));if(P.bag.length<BCAP()){P.bag.push(it);toast('🎁 '+mi.tx+': '+it.n,6000)}else toast('Mochila llena: libera espacio y sube de nuevo para el premio',4000),z.m[j]&=~(1<<nl)}catch(e){}}
 if(nl===10)toast('👑 Saga de '+CE[j].n+' completada: Pactante '+TITLES[j],7000);
 try{save()}catch(e){}return 1}
function stats(){const z=P.cnz;const o={dm:0,hp:0,sp:0,mp:0};if(!z||z.p<0||z.p>3)return o;const c=CE[z.p],l=z.l[z.p]|0;o[c.st]+=c.per*l;return o}
/* ---------- altar: interfaz ---------- */
let el=null;
function ui(){if(el)return el;el=document.createElement('div');el.id='cz';el.hidden=true;const st=document.createElement('style');
 st.textContent='#cz{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,430px);max-height:88%;overflow:auto;box-sizing:border-box;background:var(--panel);border:2px solid var(--ac);border-radius:14px;padding:14px 16px;z-index:66;box-shadow:0 10px 30px rgba(0,0,0,.5)}#cz .czb{height:9px;border-radius:6px;background:#0006;overflow:hidden;margin:4px 0 8px}#cz .czb i{display:block;height:100%}#cz .czs{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0}#cz .czs button{padding:9px 6px}#cz .czm{font-size:12px;opacity:.85;margin:2px 0}';
 document.head.appendChild(st);($('cj')&&$('cj').parentNode||document.body).appendChild(el);
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.z;if(k==='x'){close();return}const j=+b.dataset.j,z=S();
  if(k==='pact'){const cd=12*3600e3-(Date.now()-(z.t||0));if(z.p>=0&&z.p!==j&&cd>0){toast('Tu pacto actual no se rompe tan pronto: espera '+Math.ceil(cd/36e5)+' h',3500);return}z.p=j;z.t=Date.now();toast('✦ Juraste el Pacto de '+CE[j].n+'. Sus bendiciones te acompañan.',4500);vib([40,30,80]);try{save();if(!$('hero').hidden)heroM()}catch(x){}}
  else if(k==='up'){if(!lvUp(j))toast('Faltan esquirlas de '+CE[j].n,2500)}render(j)})
 return el}
function close(){if(el)el.hidden=true;try{unm()}catch(e){}}
function render(j){const c=CE[j],z=S(),l=z.l[j],act=z.p===j,e=ui(),cost=l<MAXL?COST(l):0,cd=12*3600e3-(Date.now()-(z.t||0));
 const cur=c.per*l,nx=c.per*Math.min(MAXL,l+1),fmtv=v=>(Math.round(v*100)/100)+c.un;
 let h='<h2>'+c.ic+' Altar de '+c.n+'</h2><p style="color:'+c.col+';margin:0 0 6px"><b>'+c.n+', '+c.t+'</b></p><p class="czm"><i>'+c.lore+'</i></p>'
  +'<p><b>Pacto nivel '+l+' / '+MAXL+'</b>'+(act?' · <span style="color:#8fe38f">ACTIVO</span>':'')+'</p><div class="czb"><i style="width:'+(l/MAXL*100)+'%;background:'+c.col+'"></i></div>'
  +'<p class="czm">Bendición: +'+fmtv(cur)+(l<MAXL?' → siguiente nivel +'+fmtv(nx):' (máximo)')+(act?'':' · solo cuenta con el pacto activo')+'</p>'
  +'<p class="czm">✦ Esquirlas de '+c.n+': <b>'+z.s[j]+'</b>'+(l<MAXL?' · siguiente nivel cuesta <b>'+cost+'</b>':'')+'</p>'
  +'<p class="czm">Las esquirlas caen de los jefes de área (según su linaje), de monstruos de nivel alto cerca de este altar y de los cofres del Zodíaco.</p>'
  +'<div class="czs"><button data-z="pact" data-j="'+j+'"'+(act?' disabled':'')+'>'+(act?'✔ Pacto activo':(z.p>=0&&cd>0?'Cambiar pacto ('+Math.ceil(cd/36e5)+' h)':'🤝 Jurar pacto'))+'</button><button data-z="up" data-j="'+j+'"'+(l>=MAXL||z.s[j]<cost?' disabled':'')+'>🔥 Ofrendar '+(cost?cost+' ✦':'—')+'</button></div>'
  +'<p class="czm"><b>Saga de '+c.n+'</b></p>'+[[1,'Capítulo I · el Juramento','jura el pacto en este altar'],[3,'Capítulo II · el Voto','Nv 3 · objeto raro'],[6,'Capítulo III · la Prueba','Nv 6 · objeto épico'],[10,'Capítulo IV · la Ascensión','Nv 10 · objeto legendario y título "Pactante '+TITLES[j]+'"']].map(q=>'<div class="czm">'+(l>=q[0]||(q[0]===1&&act)?'✅':'▫️')+' '+q[1]+' — '+q[2]+'</div>').join('')
  +'<div class="row2"><button data-z="x">Cerrar</button></div>';
 e.innerHTML=h;e.hidden=false}
function open(j){if(modal)return;modal=1;render(j);const z=S();if(!z.d[j]){z.d[j]=1}}
/* ---------- interacción ---------- */
const near=(x,y,r)=>{for(let j=0;j<4;j++){const a=alt(j);if(a&&Math.hypot(a.x-x,a.y-y)<r)return j}return -1};
function key(){if(modal||DG.f||INT.on||UG.on||UW.on||!ZZ.ok)return false;const j=near(P.x,P.y,86);if(j<0)return false;open(j);return true}
function tap(o){if(modal||DG.f||INT.on||UG.on||UW.on||!ZZ.ok)return false;const j=near(o.x,o.y,58);if(j<0)return false;const a=alt(j);if(Math.hypot(P.x-a.x,P.y-a.y)<130){open(j)}else{walkTo(Math.floor(a.x/T),Math.floor(a.y/T)+1,'altar de '+CE[j].n);AW.onArrive=()=>{try{open(j)}catch(e){}};toast('🚶 Caminando al altar de '+CE[j].n+' · se abrirá al llegar',2400)}return true}
/* ---------- descubrimiento ---------- */
let tk=0;function tick(dt){if(!ZZ.ok)return;tk-=dt;if(tk>0)return;tk=1;sites();const z=S();for(let j=0;j<4;j++){if(z.d[j])continue;const a=pt(j);if(a&&Math.hypot(P.x-a.x,P.y-a.y)<T*42){z.d[j]=1;toast('✦ ¡Descubriste el santuario de '+CE[j].n+', '+CE[j].t+'! Quedó marcado en tu mapa. Su altar acepta pactos.',7000);vib([40,30,60]);try{save()}catch(e){}}}}
/* ---------- dibujo: altares y aurora boreal ---------- */
function draw(cx,cy,now){if(DG.f||INT.on||UG.on||UW.on)return;aurora(now);if(!ZZ.ok)return;
 for(let j=0;j<4;j++){const a=alt(j);if(!a)continue;const x=a.x-cx,y=a.y-cy;if(x<-160||x>VW+160||y<-160||y>VH+160)continue;const c=CE[j],act=S().p===j,pu=.5+.5*Math.sin(now*2+j);
  g.save();g.translate(x,y);g.scale(1.5,1.5);{const x=0,y=0;g.fillStyle='rgba(0,0,0,.30)';g.beginPath();g.ellipse(x,y+10,58,19,0,0,7);g.fill();
  g.strokeStyle=c.col;g.globalAlpha=.45+.35*pu;g.lineWidth=2;g.beginPath();g.ellipse(x,y+4,54,18,0,0,7);g.stroke();g.beginPath();g.ellipse(x,y+4,36,12,0,0,7);g.stroke();g.globalAlpha=1;
  for(let k=0;k<6;k++){const aa=k/6*6.283+now*.15;const rx=x+Math.cos(aa)*54,ry=y+4+Math.sin(aa)*18;g.fillStyle='#6b7480';g.fillRect(rx-4,ry-14,8,14);g.fillStyle='#8f99a6';g.fillRect(rx-4,ry-14,8,3);g.fillStyle=c.col;g.globalAlpha=.55+.4*pu;g.fillRect(rx-1,ry-10,2,5);g.globalAlpha=1}
  g.fillStyle='#4a525c';g.fillRect(x-18,y-4,36,14);g.fillStyle='#7d8794';g.fillRect(x-18,y-4,36,4);g.fillStyle='#383f47';g.fillRect(x-18,y+7,36,3);
  g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(x,y-12,2,x,y-12,46);gr.addColorStop(0,c.col+(act?'cc':'88'));gr.addColorStop(1,c.col+'00');g.fillStyle=gr;g.beginPath();g.arc(x,y-12,46,0,7);g.fill();
  for(let k=0;k<5;k++){const t=(now*.7+k*.2)%1;g.globalAlpha=(1-t)*.9;g.fillStyle=c.col;g.fillRect(x-8+k*4+Math.sin(now*3+k)*3,y-10-t*34,2,2)}g.globalAlpha=1;g.globalCompositeOperation='source-over';const pg=g.createLinearGradient(x-8,0,x+8,0);pg.addColorStop(0,'#59626d');pg.addColorStop(.5,'#9aa5b2');pg.addColorStop(1,'#48505a');g.fillStyle=pg;g.beginPath();g.moveTo(x-8,y-4);g.lineTo(x-5,y-46);g.lineTo(x+5,y-46);g.lineTo(x+8,y-4);g.closePath();g.fill();g.fillStyle=c.col;g.globalAlpha=.6+.4*pu;g.fillRect(x-1.5,y-40,3,22);g.globalAlpha=1;g.globalCompositeOperation='lighter';const og=g.createRadialGradient(x,y-54,1,x,y-54,15);og.addColorStop(0,'#fff');og.addColorStop(.4,c.col);og.addColorStop(1,c.col+'00');g.fillStyle=og;g.beginPath();g.arc(x,y-54,15+2*pu,0,7);g.fill()}g.restore();
  if(Math.hypot(x-VW/2,y-VH/2)<300){g.save();g.font='bold 10px Georgia,serif';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#000';g.fillStyle=c.col;const lb=c.ic+' Altar de '+c.n+' · Pacto Nv '+(S().l[j]|0)+(act?' ✔':'');g.strokeText(lb,x,y+48);g.fillText(lb,x,y+48);
   if(near(P.x,P.y,86)===j){g.fillStyle='#fff';g.font='bold 10px sans-serif';g.strokeText('Pulsa E o toca el altar',x,y+61);g.fillText('Pulsa E o toca el altar',x,y+61)}g.restore()}}}
function aurora(now){const wx=(typeof WE!=='undefined'&&WE)?WE:null;let k=1;try{if(P.wxo&&typeof WXLIST!=='undefined'){const w=WXLIST[P.wxo];if(w==='storm'||w==='blizzard'||w==='fog')k=.6}}catch(e){}
 const hgt=VH*.34;g.save();g.globalCompositeOperation='lighter';
 for(let b=0;b<3;b++){const base=[ '90,255,170','110,200,255','190,130,255'][b];for(let x=0;x<VW;x+=12){const w=Math.sin(x*.012+now*.35+b*2.1)*.5+Math.sin(x*.031-now*.5+b)*.3,top=hgt*(.08+.16*b)+w*hgt*.35,len=hgt*(.55+.3*Math.sin(x*.02+now*.4+b));
   const gr=g.createLinearGradient(0,top,0,top+len);gr.addColorStop(0,'rgba('+base+',0)');gr.addColorStop(.35,'rgba('+base+','+(.12*k).toFixed(3)+')');gr.addColorStop(1,'rgba('+base+',0)');g.fillStyle=gr;g.fillRect(x,top,13,len)}}
 g.restore()}
function map(m,X,Y,ins,MV){const z=S();for(let j=0;j<4;j++){const a=pt(j);if(!a||!z.d[j]||!ins(a.tx,a.ty))continue;m.fillStyle=CE[j].col;m.fillRect(X(a.tx)-4,Y(a.ty)-4,9,9);m.strokeStyle='#fff';m.strokeRect(X(a.tx)-4,Y(a.ty)-4,9,9);if(MV.z>=2){m.fillStyle='#000';m.fillText(CE[j].ic+' '+CE[j].n,X(a.tx)+1,Y(a.ty)-7);m.fillStyle=CE[j].col;m.fillText(CE[j].ic+' '+CE[j].n,X(a.tx),Y(a.ty)-8)}}}
/* ---------- mecánicas nuevas de los jefes de área nórdicos ---------- */
function mech(e,b,bd,ph,dt){if(e.bst==='z'||e.dead>0)return;const i=e.bi;if(i<0||i>6)return;e.cm=(e.cm==null?4:e.cm)-dt;if(e.cm>0)return;const f=ph>=3?.7:ph===2?.85:1,ex=e.x,ey=e.y,px=P.x,py=P.y,an=Math.atan2(py-ey,px-ex),dm=bd*1.5;
 const nm=m=>{toast(m,2200)};
 if(i===0){e.cm=13*f;nm('❄️ '+b.n+' exhala una ventisca: ¡sal del abanico!');for(let q=-2;q<=2;q++)TG.push({k:'l',x:ex,y:ey,a:an+q*.34,len:540,w:46,t:1.3,l:1.3,dm,e})}
 else if(i===1){e.cm=12*f;nm('🐺 Fenrir te caza a zarpazos: ¡no corras en línea recta!');for(let q=1;q<=5;q++)TG.push({k:'c',x:ex+Math.cos(an)*q*95,y:ey+Math.sin(an)*q*95,r:70,t:.6+q*.22,l:.6+q*.22,dm,e})}
 else if(i===2){e.cm=9*f;nm('💀 El Rey Draugr marca tu alma: ¡muévete antes de que caiga la maldición!');TG.push({k:'c',x:px,y:py,r:125,t:2.2,l:2.2,dm:dm*1.2,e})}
 else if(i===3){e.cm=7*f;nm('🔥 Surt hace llover brasas');for(let q=0;q<5;q++){const a=Math.random()*6.283,r=40+Math.random()*230;TG.push({k:'c',x:px+Math.cos(a)*r,y:py+Math.sin(a)*r,r:72,t:1.3+q*.18,l:1.3+q*.18,dm,e})}}
 else if(i===4){e.cm=11*f;nm('🌿 Raíces de Níðhöggr brotan a tu alrededor: ¡quédate en el centro o sal rápido!');for(let q=0;q<6;q++){const a=q/6*6.283+Math.random()*.4;TG.push({k:'c',x:px+Math.cos(a)*135,y:py+Math.sin(a)*135,r:62,t:1.6,l:1.6,dm,e})}}
 else if(i===5){e.cm=9*f;nm('☠️ Hel parte el mundo en vida y muerte: aléjate de ella y de tu sombra');TG.push({k:'n',x:ex,y:ey,r:210,t:1.5,l:1.5,dm:dm*1.1,e});TG.push({k:'c',x:px,y:py,r:130,t:2.3,l:2.3,dm,e})}
 else if(i===6){e.cm=12*f;e.cr=((e.cr||0)+.5236)%6.283;nm('🐍 El Anillo del Mundo se cierra: busca el hueco entre los colmillos');for(let q=0;q<6;q++)TG.push({k:'l',x:ex,y:ey,a:e.cr+q*1.0472,len:620,w:58,t:1.7,l:1.7,dm,e})}}
window.CZ={CE,S,sites,tick,key,tap,draw,map,mech,stats,bossKill,mob,zz,open};
setTimeout(()=>{try{sites()}catch(e){console.log('celest',e)}},0);
})();
