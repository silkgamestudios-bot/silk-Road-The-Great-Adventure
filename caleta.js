/* caleta.js · v596 · LA CALETA AHOGADA (cliente)
   Un pueblo pesquero abandonado en la costa sur de Sericia, un hoyo bajo la casa del muelle y las Bodegas de 4 plantas (mobs Nv 25/35/45/50),
   500 cofres enterrados y Marenka, la última pescadora, con 6 misiones únicas. La geometría (casas, cuevas, cofres) viene de caleta-geo.js
   (el mismo archivo que usa el servidor); el servidor (caleta-srv.js) decide qué cofres abres, qué botín sale y qué misiones se cumplen.
   Todo el arte es pixel art pintado por código (lienzos pequeños ampliados ×2 sin suavizar), igual que el astillero. */
(function(){'use strict';
const G=window.CLG;
if(!G){try{console.warn('caleta-geo.js no cargó: la Caleta Ahogada queda desactivada')}catch(e){}return}
const T=32,K=2;
const O='#1c0f08';
const C={};                                       /* caché de sprites */
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingEnabled=false;return[c,x]}
const RC=(x,col,a,b,w,h)=>{x.fillStyle=col;x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h))};
const PL=(x,col,p)=>{x.fillStyle=col;x.beginPath();x.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)x.lineTo(p[i][0],p[i][1]);x.closePath();x.fill()};
const EL=(x,col,cx,cy,rx,ry)=>{x.fillStyle=col;x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,7);x.fill()};
const LN=(x,col,a,b,c2,d,w)=>{x.strokeStyle=col;x.lineWidth=w||1;x.beginPath();x.moveTo(a,b);x.lineTo(c2,d);x.stroke()};
const BX=(x,a,b,w,h,c,l,d)=>{RC(x,O,a,b,w,h);RC(x,c,a+1,b+1,w-2,h-2);RC(x,l,a+1,b+1,w-2,1);RC(x,d,a+1,b+h-2,w-2,1)};
const rnd=s=>{let a=s>>>0||1;return()=>{a=(a*1664525+1013904223)>>>0;return a/4294967296}};
function shadow(x,cx,cy,rx,ry){EL(x,'rgba(0,0,0,.30)',cx,cy,rx,ry)}
function S(k,f,a){const key=k+(a===undefined?'':'|'+a);return C[key]||(C[key]=f(a))}
function bob(g,s,x,y,sc){g.drawImage(s.c,Math.round(x-s.ax*(sc||K)),Math.round(y-s.ay*(sc||K)),s.c.width*(sc||K),s.c.height*(sc||K))}
/* ───────── paleta: madera blanqueada por la sal, pizarra con musgo, arena sucia ───────── */
const PA={wd:'#6b6558',wl:'#8c8574',wk:'#413d35',wx:'#a79f8a',rf:'#46525a',rl:'#5f6e74',rd:'#2d363c',mo:'#4f6d49',ml:'#76965f',sa:'#cbbd94',sd:'#a89a72',rs:'#7a4a2a',cl:'#cfc7aa',gl:'#6fb7b0',st:'#59554b',sl:'#7a766a',in:'#14110d'};
/* ═════════ ARTE · edificios ═════════ */
/* fachada de una casa de pescadores: w×h casillas de huella; el lienzo ocupa la fachada completa (techo a dos aguas + pared). Todo envejecido: tablones caídos, musgo, techo hundido. */
function house(o){const w=o.w,h=o.h,r=rnd(o.seed*31+7),WW=w*16+16,HH=h*16+16,[c,x]=cv(WW,HH),bx=8,bw=w*16,base=HH-4,eave=Math.round(HH*.44),top=2,wy=eave-1,wh=base-wy;
 shadow(x,WW/2,base+1,bw/2+5,3);
 /* pared de tablones */
 BX(x,bx,wy,bw,wh,o.wall,o.wl,o.wd);
 for(let i=bx+4;i<bx+bw-2;i+=4)LN(x,o.wd,i+.5,wy+2,i+.5,base-3,1);
 for(let k=0;k<2+(w>>1);k++){const gx=bx+3+Math.floor(r()*(bw-9)),gy=wy+4+Math.floor(r()*(wh-14));RC(x,PA.in,gx,gy,2,4+Math.floor(r()*6));RC(x,o.wl,gx+2,gy+1,1,3)}
 /* zócalo de piedra y manchas de sal */
 RC(x,PA.st,bx,base-3,bw,3);for(let i=bx+1;i<bx+bw-4;i+=7+Math.floor(r()*3))RC(x,PA.sl,i,base-3,4,1);
 for(let k=0;k<5;k++)RC(x,'rgba(220,230,225,.28)',bx+2+Math.floor(r()*(bw-8)),wy+2+Math.floor(r()*(wh-8)),4+Math.floor(r()*5),1);
 /* techo */
 const rl=bx-6,rr=bx+bw+6,mid=WW/2;
 PL(x,O,[[rl-1,eave+3],[mid,top-1],[rr+1,eave+3]]);PL(x,o.rf,[[rl,eave+2],[mid,top],[rr,eave+2]]);
 for(let yy=top+4;yy<eave+1;yy+=4){const t=(yy-top)/(eave-top),a=mid-(mid-rl)*t,b=mid+(rr-mid)*t;LN(x,o.rd,a+1,yy+.5,b-1,yy+.5,1);for(let xx=a+3+((yy>>2)&1)*3;xx<b-3;xx+=6)RC(x,o.rl,xx,yy-3,3,1)}
 LN(x,o.rl,rl+1,eave+1.5,mid,top+.5,1);
 /* agujeros y parches de musgo en el techo */
 for(let k=0;k<2+(w>>1);k++){const t=.35+r()*.5,yy=top+3+(eave-top-6)*t,a=mid-(mid-rl)*t,b=mid+(rr-mid)*t,xx=a+4+r()*(b-a-12);PL(x,PA.in,[[xx,yy],[xx+5,yy],[xx+6,yy+3],[xx+1,yy+4]]);RC(x,o.rl,xx+1,yy-1,3,1)}
 for(let k=0;k<7;k++){const t=.2+r()*.7,yy=top+2+(eave-top-3)*t,a=mid-(mid-rl)*t,b=mid+(rr-mid)*t;RC(x,r()<.5?PA.mo:PA.ml,a+3+r()*(b-a-10),yy,3+Math.floor(r()*3),2)}
 RC(x,'rgba(0,0,0,.38)',bx,wy,bw,2);
 /* extras por tipo */
 if(o.k==='cobertizo'){/* portón de redes: dos hojas abiertas y redes colgadas de una viga */
  BX(x,bx+bw/2-12,wy+6,24,wh-9,PA.in,'#2a2118','#0c0a07');RC(x,o.wd,bx+bw/2-12,wy+6,3,wh-9);RC(x,o.wd,bx+bw/2+9,wy+6,3,wh-9);
  LN(x,O,bx+4,wy+8,bx+bw-4,wy+8,3);LN(x,PA.wx,bx+4,wy+8,bx+bw-4,wy+8,1);
  for(let i=0;i<bw-10;i+=3)for(let j=0;j<8;j+=3)if((i+j)%2==0)RC(x,'#6e7a52',bx+5+i,wy+10+j+((i*7)&1),2,1)}
 else if(o.k==='salazon'){/* chimenea alta y marcos con tiras de pescado seco hechas huesos */
  RC(x,O,bx+bw-14,top+4,9,eave-top-2);RC(x,PA.st,bx+bw-13,top+5,7,eave-top-4);RC(x,PA.sl,bx+bw-13,top+5,7,1);RC(x,O,bx+bw-15,top+3,11,3);
  for(let i=0;i<3;i++){const px=bx+5+i*11;LN(x,PA.wk,px,wy+4,px,base-4,2);LN(x,PA.wx,px+3,wy+4,px+3,base-4,1)}
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){RC(x,PA.cl,bx+6+i*11+(j&1),wy+7+j*5,5,1);RC(x,PA.cl,bx+8+i*11,wy+6+j*5,1,3)}}
 else if(o.k==='taberna'){/* cartel con un ancla, colgado de una cadena rota */
  LN(x,O,bx+bw-6,wy+3,bx+bw-6,wy+8,2);BX(x,bx+bw-18,wy+8,17,11,PA.wd,PA.wl,PA.wk);LN(x,PA.cl,bx+bw-14,wy+14,bx+bw-5,wy+14,1);LN(x,PA.cl,bx+bw-9.5,wy+11,bx+bw-9.5,wy+17,1);RC(x,PA.cl,bx+bw-11,wy+11,3,1);
  for(let i=0;i<2;i++){BX(x,bx+8+i*24,wy+wh-30,14,14,'#1d2a2e','#2c3e44','#10181b');LN(x,'#0c1114',bx+15+i*24,wy+wh-30,bx+15+i*24,wy+wh-16,1);LN(x,'#0c1114',bx+8+i*24,wy+wh-23,bx+22+i*24,wy+wh-23,1);RC(x,PA.gl,bx+10+i*24,wy+wh-28,3,3)}}
 else if(o.k==='astillero'){/* rampa abierta con la quilla de un casco a medio hacer */
  BX(x,bx+bw/2-18,wy+4,36,wh-6,PA.in,'#2a2118','#0c0a07');
  for(let i=0;i<6;i++){LN(x,PA.wd,bx+bw/2-14+i*5.5,wy+8,bx+bw/2-12+i*5.5,base-7,2)}LN(x,PA.wl,bx+bw/2-16,base-8,bx+bw/2+16,base-8,2);
  LN(x,O,bx+4,wy+4,bx+bw-4,wy-2,3);LN(x,PA.wk,bx+4,wy+4,bx+bw-4,wy-2,1)}
 /* puerta y ventanas */
 const dx=o.k==='cobertizo'||o.k==='astillero'?-999:(o.dx!=null?o.dx:bx+bw/2-5);
 if(dx>-900){BX(x,dx,base-23,11,20,'#32261a','#4b3924','#1c140d');for(let k=0;k<2;k++)LN(x,PA.wx,dx-1,base-20+k*9,dx+12,base-14+k*9,2);LN(x,O,dx-1,base-14,dx+12,base-20,1);RC(x,'#b7a35a',dx+8,base-12,1,2)}
 const wins=o.k==='cobertizo'||o.k==='astillero'||o.k==='salazon'?0:(o.k==='taberna'?0:Math.max(1,Math.round(w/3)));
 for(let i=0;i<wins;i++){const wx=i%2?bx+bw-20-(i>>1)*16:bx+6+(i>>1)*16;if(Math.abs(wx-dx)<14)continue;
  BX(x,wx,wy+8,11,11,o.lit?'#e9b95a':'#1d2a2e',o.lit?'#ffe3a0':'#2c3e44',o.lit?'#b3822f':'#10181b');
  LN(x,o.lit?'#7a5a1c':'#0c1114',wx+5.5,wy+9,wx+5.5,wy+18,1);LN(x,o.lit?'#7a5a1c':'#0c1114',wx+1,wy+13.5,wx+10,wy+13.5,1);
  if(!o.lit){RC(x,PA.gl,wx+2,wy+10,2,2);LN(x,PA.wd,wx-2,wy+9,wx+2,wy+19,2)}
  else{RC(x,PA.rs,wx-3,wy+8,3,11);RC(x,PA.wd,wx+12,wy+9,2,9)}}
 if(o.chim){const cx0=o.chim;RC(x,O,cx0,top+9,8,eave-top-3);RC(x,PA.st,cx0+1,top+10,6,eave-top-5);RC(x,PA.sl,cx0+1,top+10,6,1);RC(x,O,cx0-1,top+8,10,3)}
 /* musgo y algas trepando desde el suelo */
 for(let k=0;k<8;k++){const gx=bx+Math.floor(r()*(bw-3)),gh=2+Math.floor(r()*6);RC(x,r()<.5?PA.mo:PA.ml,gx,base-3-gh,2,gh)}
 return{c,ax:WW/2,ay:base+1,w:WW,h:HH}}
/* casa sobre pilotes («palafito»): plataforma elevada, escalera y dos pilotes de madera ennegrecida con el hueco de entrada a las bodegas entre ellos. */
function palafito(o){const r=rnd(o.seed||37),w=o.w,WW=w*16+16,HH=o.h*16+26,[c,x]=cv(WW,HH),bx=8,bw=w*16,base=HH-5,legH=18,deck=base-legH,wy=deck-34,eave=wy-1,top=2;
 /* sombra bajo la casa: oscura entre los pilotes */
 EL(x,'rgba(0,0,0,.45)',WW/2,base-3,bw/2,5);
 RC(x,'rgba(8,10,12,.82)',bx+2,deck+1,bw-4,legH-3);
 /* pilotes: dejan libre el centro, donde está el hoyo */
 const gap=o.gap;const posts=[bx+4,bx+bw*.31,gap[0]-3,gap[1]+1,bx+bw-10];
 for(const px of posts){const pw=4;RC(x,O,px-1,deck,pw+2,legH+1);RC(x,PA.wk,px,deck,pw,legH);RC(x,PA.wd,px,deck,1,legH);for(let k=0;k<4;k++)RC(x,PA.mo,px+(k&1),deck+3+k*4,2,2);RC(x,'rgba(60,110,100,.55)',px-1,base-5,pw+2,5)}
 LN(x,PA.wk,bx+8,deck+9,bx+bw-8,deck+9,1);                       /* travesaño */
 /* plataforma y pared */
 BX(x,bx-2,deck-3,bw+4,5,PA.wd,PA.wl,PA.wk);
 BX(x,bx,wy,bw,deck-3-wy,'#6e6a60',PA.wl,PA.wd);
 for(let i=bx+4;i<bx+bw-2;i+=4)LN(x,PA.wd,i+.5,wy+2,i+.5,deck-5,1);
 for(let k=0;k<4;k++){const gx=bx+3+Math.floor(r()*(bw-9)),gy=wy+3+Math.floor(r()*18);RC(x,PA.in,gx,gy,2,5+Math.floor(r()*5))}
 /* techo a dos aguas con la lona rota */
 const rl=bx-6,rr=bx+bw+6,mid=WW/2;PL(x,O,[[rl-1,eave+3],[mid,top-1],[rr+1,eave+3]]);PL(x,'#4a5760',[[rl,eave+2],[mid,top],[rr,eave+2]]);
 for(let yy=top+4;yy<eave+1;yy+=4){const t=(yy-top)/(eave-top),a=mid-(mid-rl)*t,b=mid+(rr-mid)*t;LN(x,PA.rd,a+1,yy+.5,b-1,yy+.5,1)}
 PL(x,PA.in,[[mid+4,top+8],[mid+13,top+8],[mid+15,top+17],[mid+6,top+19]]);
 for(let k=0;k<6;k++){const t=.2+r()*.7,yy=top+2+(eave-top-3)*t,a=mid-(mid-rl)*t,b=mid+(rr-mid)*t;RC(x,r()<.5?PA.mo:PA.ml,a+3+r()*(b-a-10),yy,3,2)}
 RC(x,O,rl-1,eave+2,(rr-rl)+3,2);
 /* puerta tapiada y ventana rota */
 BX(x,bx+bw-30,deck-25,12,22,'#32261a','#4b3924','#1c140d');LN(x,PA.wx,bx+bw-31,deck-20,bx+bw-17,deck-13,2);LN(x,PA.wx,bx+bw-31,deck-12,bx+bw-17,deck-19,2);
 BX(x,bx+10,wy+8,12,12,'#1d2a2e','#2c3e44','#10181b');LN(x,'#0c1114',bx+16,wy+9,bx+16,wy+19,1);RC(x,PA.gl,bx+12,wy+10,3,2);
 /* barandilla delantera con una soga */
 for(let i=bx;i<bx+bw-1;i+=8)RC(x,PA.wk,i,deck-9,2,7);LN(x,PA.wx,bx,deck-9,bx+bw,deck-9,1);
 LN(x,PA.rs,bx+bw*.55,deck-8,bx+bw*.55-3,deck+10,1);
 return{c,ax:WW/2,ay:base-2,w:WW,h:HH}}
/* ═════════ ARTE · atrezo del pueblo ═════════ */
function bote(a){const r=rnd(5+a*13),[c,x]=cv(66,30);shadow(x,33,26,29,3);
 /* bote volcado: casco boca abajo, tablas separadas, lapas y algas */
 const col=[['#5a4a3a','#7a6650','#3a2e22'],['#4c5a60','#6a7c82','#2e383c'],['#6a4a3a','#8a6652','#43302a']][a%3];
 PL(x,O,[[3,22],[8,10],[22,5],[44,5],[58,11],[63,22],[58,26],[8,26]]);PL(x,col[0],[[4,22],[9,11],[22,6],[44,6],[57,12],[62,22],[57,25],[9,25]]);
 for(let i=0;i<7;i++)LN(x,col[2],8+i*8,8,6+i*8.6,25,1);LN(x,col[1],9,12,56,12,1);LN(x,col[1],7,18,60,18,1);
 RC(x,PA.in,26,13,3,5);RC(x,PA.in,40,17,2,6);
 for(let k=0;k<9;k++)RC(x,r()<.5?'#d8d4c4':PA.mo,6+Math.floor(r()*52),12+Math.floor(r()*12),2,1+Math.floor(r()*2));
 RC(x,PA.ml,50,19,5,2);RC(x,PA.mo,10,21,6,2);
 return{c,ax:33,ay:25}}
function casco(){const r=rnd(77),[c,x]=cv(132,76);shadow(x,66,70,60,4);
 /* casco de un barco varado: costillas, quilla rota, mástil caído */
 PL(x,O,[[4,52],[12,32],[34,18],[66,16],[100,22],[124,40],[128,58],[110,66],[20,66]]);PL(x,'#4c4538',[[5,52],[13,33],[34,19],[66,17],[100,23],[123,41],[127,57],[110,65],[20,65]]);
 for(let i=0;i<13;i++){const px=14+i*8.5;LN(x,PA.wk,px,22+Math.abs(px-66)*.13,px-1,64,2);LN(x,PA.wd,px+1,22+Math.abs(px-66)*.13,px,64,1)}
 for(let j=0;j<4;j++)LN(x,PA.wk,10+j*2,28+j*10,122-j*2,28+j*10,1);
 PL(x,PA.in,[[40,30],[56,26],[62,44],[46,48]]);PL(x,PA.in,[[84,32],[96,34],[92,52],[82,48]]);
 for(let k=0;k<5;k++)LN(x,PA.wk,40+k*2,30+k*3,60,26+k*4,1);
 LN(x,O,66,18,50,-2,5);LN(x,PA.wd,66,18,50,-2,3);LN(x,PA.wl,67,18,51,-2,1);   /* mástil quebrado */
 PL(x,'rgba(207,199,170,.8)',[[51,2],[70,10],[56,22],[50,20]]);LN(x,'rgba(120,110,90,.9)',58,6,66,16,1);
 for(let k=0;k<22;k++)RC(x,r()<.5?PA.mo:PA.ml,8+Math.floor(r()*114),34+Math.floor(r()*30),2,2+Math.floor(r()*3));
 for(let k=0;k<14;k++)RC(x,'#d8d4c4',6+Math.floor(r()*118),44+Math.floor(r()*22),2,1);
 return{c,ax:66,ay:66}}
function ancla(){const[c,x]=cv(26,40);shadow(x,13,37,9,2);
 RC(x,'#33353d',11,4,4,28);RC(x,'#4b4e58',11,4,1,28);RC(x,'#33353d',6,8,14,3);x.strokeStyle='#33353d';x.lineWidth=3;x.beginPath();x.arc(13,26,8,.15,Math.PI-.15);x.stroke();
 x.strokeStyle='#4b4e58';x.lineWidth=1;x.beginPath();x.arc(13,26,8,.3,Math.PI-.5);x.stroke();
 PL(x,'#33353d',[[4,28],[8,31],[5,34]]);PL(x,'#33353d',[[22,28],[18,31],[21,34]]);
 EL(x,'#33353d',13,4,3,3);EL(x,PA.in,13,4,1,1);
 for(let k=0;k<12;k++)RC(x,k%3?PA.mo:PA.ml,8+(k*5)%12,10+k*2,2,2);
 LN(x,PA.in,13,1,13,-1,1);RC(x,'#bfb6a0',5,6,2,12);RC(x,'#8a1f2a',4,12,4,2);          /* cinta de luto */
 return{c,ax:13,ay:36}}
function pozo(){const[c,x]=cv(34,34);shadow(x,17,30,14,3);
 PL(x,O,[[3,22],[6,14],[28,14],[31,22],[28,30],[6,30]]);PL(x,PA.st,[[4,22],[7,15],[27,15],[30,22],[27,29],[7,29]]);
 for(let i=0;i<6;i++){RC(x,PA.sl,8+i*3.6,15+((i&1)?1:0),3,1);RC(x,'#403d35',8+i*3.6,27,3,1)}
 EL(x,PA.in,17,21,9,5);EL(x,'#2b5a4d',17,21,7,3.4);EL(x,'#4c9a82',16,20.6,4,1.8);
 RC(x,O,5,4,2,19);RC(x,O,27,4,2,19);RC(x,PA.wd,5,4,1,19);RC(x,PA.wd,27,4,1,19);RC(x,O,4,2,26,3);RC(x,PA.wl,4,2,26,1);
 LN(x,PA.rs,17,4,17,13,1);RC(x,PA.wk,15,13,4,4);
 for(let k=0;k<6;k++)RC(x,PA.mo,6+k*4,25+(k&1),2,2);
 return{c,ax:17,ay:29}}
function red(){const r=rnd(19),[c,x]=cv(34,26);shadow(x,17,23,15,2);
 LN(x,O,4,4,4,24,3);LN(x,PA.wd,4,4,4,24,1);LN(x,O,30,3,30,24,3);LN(x,PA.wd,30,3,30,24,1);LN(x,O,3,5,31,5,2);
 for(let j=0;j<5;j++)for(let i=0;i<12;i++){if(r()<.18)continue;if((i+j)%2==0)RC(x,j%2?'#4a5a38':'#5e7044',6+i*2,6+j*3,2,1)}
 for(let i=0;i<5;i++)LN(x,'#4a5a38',7+i*5,14,6+i*5+(i&1?2:-2),22,1);
 RC(x,'#d8d4c4',10,9,3,1);RC(x,'#d8d4c4',18,13,1,3);
 return{c,ax:17,ay:24}}
function barril(a){const[c,x]=cv(16,18);shadow(x,8,16,7,2);
 if(a){/* barril tumbado */
  BX(x,1,6,14,10,PA.wd,PA.wl,PA.wk);RC(x,'#44444c',4,6,1,10);RC(x,'#44444c',11,6,1,10);EL(x,PA.wk,2,11,1.4,4.5);return{c,ax:8,ay:15}}
 BX(x,3,3,10,13,PA.wd,PA.wl,PA.wk);RC(x,'#44444c',3,6,10,1);RC(x,'#44444c',3,12,10,1);EL(x,PA.wk,8,4,5,2);EL(x,PA.in,8,4,4,1.4);RC(x,PA.mo,4,13,3,2);
 return{c,ax:8,ay:16}}
function caja(a){const[c,x]=cv(20,18);shadow(x,10,16,9,2);
 BX(x,2,5,16,11,PA.wd,PA.wl,PA.wk);LN(x,PA.wk,3,6,17,15,1);LN(x,PA.wk,17,6,3,15,1);RC(x,PA.wl,2,5,16,1);
 if(a){BX(x,5,1,12,6,PA.wl,PA.wx,PA.wd)}
 RC(x,PA.mo,3,13,4,2);return{c,ax:10,ay:16}}
function tumba(){const[c,x]=cv(20,34);shadow(x,10,31,8,2);
 EL(x,'#6a5a46',10,29,8,3);EL(x,'#85725a',10,28,6,2);
 RC(x,O,8,6,4,24);RC(x,PA.wd,9,6,2,24);RC(x,PA.wl,9,6,1,24);RC(x,O,3,11,14,4);RC(x,PA.wd,4,12,12,2);RC(x,PA.wl,4,12,12,1);
 LN(x,'#8c8e98',5,15,5,21,1);x.strokeStyle='#8c8e98';x.lineWidth=1;x.beginPath();x.arc(5.6,21,1.4,0,Math.PI);x.stroke();   /* anzuelo con nombre */
 RC(x,PA.mo,7,24,3,3);return{c,ax:10,ay:30}}
function farol(){const[c,x]=cv(16,46);shadow(x,8,43,5,1.5);
 RC(x,O,6,12,4,32);RC(x,PA.wk,7,12,2,32);RC(x,PA.wd,7,12,1,32);RC(x,O,3,10,10,3);
 BX(x,3,1,10,11,'#23262c','#3d4350','#14161a');RC(x,'#7a8a96',5,3,6,7);RC(x,'#b9c8d2',5,3,6,1);LN(x,O,8,3,8,10,1);
 PL(x,O,[[2,2],[8,-1],[14,2]]);for(let k=0;k<4;k++)RC(x,PA.mo,6+(k&1),16+k*7,2,2);
 return{c,ax:8,ay:44}}
function campana(){const[c,x]=cv(34,56);shadow(x,17,52,13,2);
 for(const px of[4,28]){RC(x,O,px-2,6,5,46);RC(x,PA.wd,px-1,6,3,46);RC(x,PA.wl,px-1,6,1,46)}
 RC(x,O,2,4,30,5);RC(x,PA.wd,3,5,28,3);RC(x,PA.wl,3,5,28,1);
 LN(x,PA.rs,17,8,17,14,1);
 PL(x,O,[[10,32],[12,17],[22,17],[24,32],[27,36],[7,36]]);PL(x,'#7a6a3a',[[11,32],[13,18],[21,18],[23,32],[25,35],[9,35]]);RC(x,'#b09a52',13,19,2,13);RC(x,'#4a3f1e',20,19,1,14);
 for(let k=0;k<4;k++)RC(x,PA.mo,10+k*4,30+(k&1)*3,2,3);
 EL(x,PA.in,17,36,5,1.5);return{c,ax:17,ay:51}}
function percha(){const r=rnd(33),[c,x]=cv(54,34);shadow(x,27,31,24,2);
 for(const px of[6,48]){RC(x,O,px-2,5,5,26);RC(x,PA.wd,px-1,5,3,26);RC(x,PA.wl,px-1,5,1,26)}
 RC(x,O,3,6,48,4);RC(x,PA.wd,4,7,46,2);RC(x,PA.wl,4,7,46,1);
 for(let i=0;i<8;i++){const fx=9+i*5,l=9+Math.floor(r()*5);LN(x,PA.cl,fx,10,fx,10+l,1);RC(x,PA.cl,fx-1,10+l-3,3,1);if(i%3==1)RC(x,PA.in,fx-1,12,1,3)}
 return{c,ax:27,ay:29}}
function mastil(){const[c,x]=cv(36,68);shadow(x,18,64,9,2);
 RC(x,O,15,6,6,58);RC(x,PA.wd,16,6,4,58);RC(x,PA.wl,16,6,1,58);RC(x,PA.wk,19,6,1,58);
 LN(x,O,6,14,28,10,3);LN(x,PA.wd,6,14,28,10,1);
 PL(x,'rgba(200,192,164,.85)',[[8,15],[18,12],[18,34],[10,28]]);LN(x,'rgba(110,100,80,.9)',10,18,16,32,1);
 PL(x,'#7a2226',[[19,8],[34,12],[28,16],[34,22],[19,20]]);                       /* banderín de luto desgarrado */
 EL(x,PA.sd,18,63,8,3);return{c,ax:18,ay:62}}
function ancla2(){const[c,x]=cv(20,22);shadow(x,10,20,7,1.5);
 RC(x,'#33353d',9,2,3,14);x.strokeStyle='#33353d';x.lineWidth=2.5;x.beginPath();x.arc(10.5,13,6,.2,2.94);x.stroke();RC(x,'#33353d',5,5,11,2);RC(x,PA.mo,8,10,3,3);
 return{c,ax:10,ay:19}}
function cartel(){const[c,x]=cv(34,40);shadow(x,17,37,10,2);
 RC(x,O,15,12,4,26);RC(x,PA.wd,16,12,2,26);RC(x,PA.wl,16,12,1,26);
 BX(x,2,1,30,15,PA.wx,'#c0b8a2',PA.wd);RC(x,PA.wk,5,5,24,1);RC(x,PA.wk,5,8,18,1);RC(x,'#1c1812',7,11,16,2);
 for(let k=0;k<4;k++)RC(x,PA.mo,3+k*7,15,2,2);return{c,ax:17,ay:37}}
function hogueraBase(){const[c,x]=cv(34,22);shadow(x,17,18,15,3);
 for(let i=0;i<9;i++){const a=i/9*Math.PI*2;EL(x,PA.st,17+Math.cos(a)*11,13+Math.sin(a)*5,3.2,2.4);EL(x,PA.sl,17+Math.cos(a)*11,12.4+Math.sin(a)*5,2,1.2)}
 LN(x,O,9,14,25,10,3);LN(x,PA.wd,9,14,25,10,1.5);LN(x,O,10,10,24,15,3);LN(x,PA.wk,10,10,24,15,1.5);EL(x,'#2a1a10',17,12,6,2.4);
 return{c,ax:17,ay:16}}
function crab(f){const[c,x]=cv(14,10);
 RC(x,'#8a3a2a',4,4,6,3);RC(x,'#a64a36',5,3,4,1);RC(x,'#2a1410',5,4,1,1);RC(x,'#2a1410',8,4,1,1);
 RC(x,'#a64a36',1,3-(f&1),3,2);RC(x,'#a64a36',10,3-((f+1)&1),3,2);for(let i=0;i<3;i++){RC(x,'#6a2a1e',3+i*3,7,1,1+((f+i)&1));}
 return{c,ax:7,ay:8}}
/* hoyo de entrada: foso oscuro con marco de tablas, escalera de cuerda y una tapa rota apoyada. La luz verdosa se anima en tiempo real. */
function hoyo(){const r=rnd(61),[c,x]=cv(34,24);
 EL(x,'rgba(0,0,0,.35)',17,13,15,8);
 EL(x,O,17,12,13.5,7.4);EL(x,'#2e2a22',17,11.4,12.4,6.6);for(let k=0;k<12;k++){const a=r()*6.283;EL(x,r()<.5?'#3d382d':'#26231c',17+Math.cos(a)*10.5,11.5+Math.sin(a)*5.4,1.4+r()*1.6,.8+r()*.9)}
 EL(x,'#040806',17,11.5,10,5);EL(x,'#07110e',17,12,8,3.8);EL(x,'#0d2a22',17,12.6,5,2.2);
 /* tablas del marco */
 for(let i=0;i<7;i++){const a=i/7*Math.PI*2+.3,px=17+Math.cos(a)*10.6,py=11.5+Math.sin(a)*5.2;RC(x,O,px-2.5,py-1.5,5,3);RC(x,i%2?PA.wd:PA.wl,px-2,py-1,4,2)}
 /* escalera de cuerda */
 LN(x,PA.rs,13,8,13,17,1);LN(x,PA.rs,21,8,21,17,1);for(let i=0;i<3;i++)LN(x,PA.wl,13,10+i*2.5,21,10+i*2.5,1);
 /* tapa rota */
 PL(x,O,[[25,16],[31,11],[33,14],[27,19]]);PL(x,PA.wd,[[26,16],[30,12],[32,14],[27,18]]);LN(x,PA.wk,27,16.5,31,13,1);
 return{c,ax:17,ay:12}}
/* ═════════ MUNDO · el pueblo abandonado de la costa sur ═════════ */
const V=G.VIL,SH=G.SH;
const FOOT={x0:V.x-27,x1:V.x+27,y0:V.y-16,y1:V.y+SH};
const inFoot=(tx,ty)=>tx>=FOOT.x0&&tx<=FOOT.x1&&ty>=FOOT.y0&&ty<=FOOT.y1;
const REG=G.REG,inReg=(tx,ty)=>tx>=REG.rx&&tx<REG.rx+REG.w&&ty>=REG.ry&&ty<REG.ry+REG.h;
const hsh=(x,y)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
/* calles de tierra (tipo 4) y plaza adoquinada con huecos (tipo 5): [x0,y0,x1,y1,tipo] relativos al centro del pueblo */
const PATHS=[[-23,-4,22,-3,4],[10,-2,11,9,4],[-8,-2,-7,8,4],[-15,-12,-14,-5,4],[14,2,17,5,4],[16,-1,16,1,4]],PLAZA=[-4,-2,4,1];
let CARVED=0;
/* Se llama UNA vez justo después de astCarve()/seaCarve(). Despeja el solar (rocas y árboles), tiende las calles y quita los monstruos del mundo que quedarían dentro del pueblo
   o encima de las cuevas (se marcan «nsp»: el servidor los tiene anulados en world.json, así la firma del mundo coincide). */
const on=()=>{try{return !W2M}catch(e){return true}};   /* la Caleta solo existe en Sericia */
function carve(){if(CARVED||!on())return;CARVED=1;if(typeof M==='undefined'||!M||!M.length)return;
 for(let ty=FOOT.y0;ty<=FOOT.y1;ty++){if(ty<0||ty>=H)continue;for(let tx=FOOT.x0;tx<=FOOT.x1;tx++){if(tx<0||tx>=W)continue;if(M[ty][tx]==2)M[ty][tx]=0;if(M[ty][tx]!=3)TREE[ty*W+tx]=0}}
 for(const [a,b,c,d,t] of PATHS)for(let y=V.y+b;y<=V.y+d;y++)for(let x=V.x+a;x<=V.x+c;x++)if(M[y]&&M[y][x]!==undefined&&M[y][x]!=3)M[y][x]=t;
 for(let y=V.y+PLAZA[1];y<=V.y+PLAZA[3];y++)for(let x=V.x+PLAZA[0];x<=V.x+PLAZA[2];x++)if(M[y]&&M[y][x]!=3&&hsh(x,y)<.8)M[y][x]=5;
 /* los árboles/rocas de la región de las cuevas no importan (la región se talla entera al entrar), pero sus monstruos del mundo sí */
 let n=0;for(const e of E){if(e.boss||e.guard||e.dg||e.nsp)continue;const hx=(e.shx!==undefined?e.shx:(e.hx!=null?e.hx:e.x)),hy=(e.shy!==undefined?e.shy:(e.hy!=null?e.hy:e.y)),tx=hx/T,ty=hy/T;
  if(inReg(tx,ty)||(tx>=FOOT.x0-3&&tx<=FOOT.x1+3&&ty>=FOOT.y0-3&&ty<=FOOT.y1+3)){e.nsp=1;e.dead=1e9;e.wh=1;n++}}
 CARVED=n+1}
/* ───────── edificios: estilo de cada casa ───────── */
const BS={
 cas1:{k:'casa',wall:'#6f6657',wl:'#8e846f',wd:'#463f33',rf:'#475258',rl:'#62717a',rd:'#2d363c',chim:70},
 cob1:{k:'cobertizo',wall:'#625a4a',wl:'#837a64',wd:'#3e382d',rf:'#4a4d46',rl:'#656a60',rd:'#2e312c'},
 cas2:{k:'casa',wall:'#756b5a',wl:'#968b76',wd:'#4a4235',rf:'#4d4a44',rl:'#6b665c',rd:'#302d29',chim:14},
 sal1:{k:'salazon',wall:'#7a7364',wl:'#9a927f',wd:'#4c463b',rf:'#46525a',rl:'#5f6e74',rd:'#2d363c'},
 tav1:{k:'taberna',wall:'#6a5f50',wl:'#8a7c66',wd:'#41382c',rf:'#3f4a52',rl:'#586870',rd:'#283237',chim:112},
 far1:{k:'casa',wall:'#807868',wl:'#a0977f',wd:'#51493b',rf:'#445058',rl:'#5d6d75',rd:'#2b353b'},
 bot1:{k:'casa',wall:'#5f6a5c',wl:'#7f8c78',wd:'#3b443a',rf:'#4a5347',rl:'#656f60',rd:'#2e352c',chim:20},
 mar1:{k:'casa',lit:1,wall:'#8a7656',wl:'#a99472',wd:'#5a4a33',rf:'#5a4c42',rl:'#7a6a5c',rd:'#3a2e28',chim:70},
 ast1:{k:'astillero',wall:'#675d4c',wl:'#877b63',wd:'#3f382b',rf:'#454c4c',rl:'#5e6767',rd:'#2c3131'}};
function bSpr(b){return S('b'+b.id,()=>b.k==='palafito'?palafito({w:b.w,h:b.h,seed:b.seed,gap:[69,91]}):house(Object.assign({w:b.w,h:b.h,seed:b.seed},BS[b.id]||BS.cas1)))}
/* ───────── lista de cosas del pueblo, ordenadas por la fila de sus pies ───────── */
let ITEMS=null;
const PSPR={bote:p=>S('bote'+(p.a|0),bote,p.a|0),casco:()=>S('casco',casco),ancla:()=>S('ancla',ancla),pozo:()=>S('pozo',pozo),red:()=>S('red',red),barril:p=>S('barril'+(((p.x*7+p.y)&1)),()=>barril(((p.x*7+p.y)&1))),caja:p=>S('caja'+(((p.x+p.y)&1)),()=>caja(((p.x+p.y)&1))),
 hoguera:()=>S('hog',hogueraBase),tumba:()=>S('tumba',tumba),farol:()=>S('farol',farol),campana:()=>S('campana',campana),percha:()=>S('percha',percha),mastil:()=>S('mastil',mastil),ancla2:()=>S('ancla2',ancla2),cartel:()=>S('cartel',cartel)};
function items(){if(ITEMS)return ITEMS;ITEMS=[];
 for(const b of G.BLD)ITEMS.push({t:'b',b,x:(V.x+b.x+b.w/2)*T,y:(V.y+b.y+b.h-(b.k==='palafito'?.5:0))*T});
 for(const p of G.PROPS)ITEMS.push({t:'p',p,x:(V.x+p.x+.5)*T,y:(V.y+p.y+1)*T});
 const cl=G.LORE.find(l=>l.id==='cartel');if(cl)ITEMS.push({t:'p',p:{k:'cartel',x:cl.x,y:cl.y},x:(V.x+cl.x+.5)*T,y:(V.y+cl.y+1)*T});
 ITEMS.push({t:'npc',x:(V.x+G.NPC.x+.5)*T,y:(V.y+G.NPC.y+1)*T});
 ITEMS.sort((a,b)=>a.y-b.y);return ITEMS}
/* ───────── suelo: decorado horneado en un solo lienzo (grietas, manchas, algas, conchas, huesos) ───────── */
let GBAKE=null;
function bakeGround(){const w=(FOOT.x1-FOOT.x0+1)*16,h=(FOOT.y1-FOOT.y0+1)*16,[c,x]=cv(w,h),r=rnd(96011),X=dx=>(V.x+dx-FOOT.x0)*16,Y=dy=>(V.y+dy-FOOT.y0)*16;
 /* sombra apisonada bajo cada edificio */
 for(const b of G.BLD){EL(x,'rgba(30,22,14,.34)',X(b.x+b.w/2),Y(b.y+b.h)-3,b.w*8+10,13)}
 /* huellas de carreta en la calle mayor */
 for(const yy of[-3.6,-3.1]){x.fillStyle='rgba(60,44,28,.26)';for(let i=-23;i<22;i+=.5)if(r()>.12)x.fillRect(X(i),Y(yy),9,1)}
 /* grietas en la plaza */
 x.strokeStyle='rgba(30,26,20,.55)';x.lineWidth=1;for(let k=0;k<26;k++){const px=X(-4)+r()*9*16,py=Y(-2)+r()*4*16;x.beginPath();x.moveTo(px,py);let ax=px,ay=py;for(let j=0;j<4;j++){ax+=(r()-.5)*10;ay+=(r()-.3)*8;x.lineTo(ax,ay)}x.stroke()}
 /* hierba seca y matas por todo el solar */
 for(let k=0;k<420;k++){const px=r()*w,py=r()*(Y(SH-1.2)),tx=Math.floor(px/16)+FOOT.x0,ty=Math.floor(py/16)+FOOT.y0;if(M[ty]&&(M[ty][tx]==4||M[ty][tx]==5))continue;const col=r()<.5?'#6b7a45':r()<.5?'#8a8a50':'#556a3c';x.fillStyle=col;x.fillRect(px,py,1,2+Math.floor(r()*2));x.fillRect(px+2,py+1,1,2)}
 /* orilla: arena sucia, algas secas, conchas, maderos y cuerdas */
 for(let k=0;k<260;k++){const px=r()*w,py=Y(SH-2.4)+r()*Y(SH+.8)*.0+r()*22;x.fillStyle=r()<.6?'rgba(232,214,160,.5)':'rgba(176,152,100,.5)';x.fillRect(px,py,2+Math.floor(r()*3),1)}
 for(let k=0;k<70;k++){const px=r()*w,py=Y(SH-1.6)+r()*16;x.fillStyle=r()<.5?'#d8d2c0':'#c8a0a0';x.fillRect(px,py,2,1)}
 for(let k=0;k<22;k++){const px=r()*w,py=Y(SH-1.9)+r()*20;x.strokeStyle=r()<.5?'#3f5a34':'#53452a';x.lineWidth=1;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+4,py-3,px+8,py+(r()-.5)*3);x.stroke()}
 for(let k=0;k<7;k++){const px=r()*w,py=Y(SH-1.8)+r()*18;x.fillStyle='#5a4631';x.fillRect(px,py,10+Math.floor(r()*8),2);x.fillStyle='#7a6244';x.fillRect(px,py,10,1)}
 /* huesos de pescado junto a las perchas y la salazón */
 for(const [bx,by] of[[-12,7],[-9,6.5],[-11,-0.2]]){for(let k=0;k<5;k++){const px=X(bx)+r()*30,py=Y(by)+r()*14;x.strokeStyle='rgba(230,226,208,.8)';x.beginPath();x.moveTo(px,py);x.lineTo(px+6,py);x.moveTo(px+2,py-2);x.lineTo(px+2,py+2);x.moveTo(px+4,py-2);x.lineTo(px+4,py+2);x.stroke()}}
 /* charcos de agua salada y manchas de aceite */
 for(let k=0;k<9;k++){const px=X(-16+r()*30),py=Y(-2+r()*9);EL(x,'rgba(60,96,100,.42)',px,py,6+r()*9,2+r()*3)}
 /* tablones sueltos delante de la taberna */
 for(let k=0;k<6;k++){const px=X(-3+r()*7),py=Y(-3.5+r()*1.6);x.fillStyle='#4a3f30';x.fillRect(px,py,7+Math.floor(r()*6),2);x.fillStyle='#6a5a44';x.fillRect(px,py,7,1)}
 return{c,x0:FOOT.x0*T,y0:FOOT.y0*T}}
/* ───────── muelle: tablones, pilotes y huecos ───────── */
function drawPier(g,cx,cy,now){const PI=G.PIER,x0=(V.x+PI.x)*T-cx,y0=(V.y+PI.y)*T-cy,len=PI.len;if(x0<-200||x0>VW+200||y0<-300||y0>VH+200)return;
 const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 for(let j=0;j<len;j++)for(let i=0;i<PI.w;i++){const px=x0+i*T,py=y0+j*T,miss=(i*5+j*3)%9==4&&j>1;if(miss){g.fillStyle='rgba(8,24,30,.5)';g.fillRect(px+2,py+2,T-4,T-4);continue}
  g.fillStyle='#2a1c10';g.fillRect(px,py,T,T);for(let s=0;s<4;s++){g.fillStyle=(s+j)%2?'#6a5a44':'#7d6b52';g.fillRect(px+1,py+s*8+1,T-2,6);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(px+1,py+s*8+1,T-2,1)}
  g.fillStyle='rgba(60,96,70,.35)';if((i+j*2)%3==0)g.fillRect(px+4,py+4+((i*7)%12),8,3)}
 for(let j=0;j<len;j+=2)for(const i of[0,PI.w]){const px=x0+i*T-4,py=y0+j*T+6;g.fillStyle='#14100a';g.fillRect(px,py,8,18);g.fillStyle='#4a4034';g.fillRect(px+1,py,5,16)}
 /* espuma en los pilotes que ya están en el agua */
 for(let i=0;i<=PI.w;i+=1){const px=x0+i*T,py=y0+(len-.5)*T,a=.35+.2*Math.sin(now*2+i);g.fillStyle='rgba(235,245,250,'+a.toFixed(2)+')';g.fillRect(px-6,py+2,12,2)}
 g.imageSmoothingEnabled=sm}
/* ───────── brillos aditivos (ventanas, hoguera, hoyo, pozo) ───────── */
function glow(g,x,y,r,rgb,a){g.save();g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(x,y,1,x,y,r);gr.addColorStop(0,'rgba('+rgb+','+a.toFixed(3)+')');gr.addColorStop(1,'rgba('+rgb+',0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
const inView=(x,y,m)=>x>-m&&x<VW+m&&y>-m&&y<VH+m;
function drawItem(g,it,cx,cy,now){const x=Math.round(it.x-cx),y=Math.round(it.y-cy);if(x<-260||x>VW+260||y<-200||y>VH+360)return;
 if(it.t==='b'){const s=bSpr(it.b);bob(g,s,x,y);return}
 if(it.t==='npc'){drawNpc(g,x,y,now);return}
 const p=it.p,f=PSPR[p.k];if(!f)return;const s=f(p);let sx=x,sy=y;
 if(p.k==='campana')sx+=Math.round(Math.sin(now*1.3)*1.2);
 bob(g,s,sx,sy)}
/* ───────── Marenka ───────── */
/* (x,y) = suelo bajo sus pies (borde inferior de su casilla); el cuerpo se dibuja un poco más arriba, en el centro de la casilla */
const NPCX=()=>(V.x+G.NPC.x+.5)*T,NPCY=()=>(V.y+G.NPC.y+.5)*T;
function drawNpc(g,x,y,now){const yc=y-16;g.fillStyle='rgba(0,0,0,.26)';g.beginPath();g.ellipse(x,yc+13,10,3.2,0,0,7);g.fill();
 const dx=P.x-NPCX(),dy=P.y-NPCY(),dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down'),near=Math.hypot(dx,dy)<190;
 nvSp(3,near?dir:'down',1,x,yc);
 /* signo flotante: «!» misión nueva, «…» en curso, «?» lista para entregar */
 const q=ST.me&&ST.me.q,mk=!q?'❗':q.all?'':q.rdy?'❓':q.acc?'…':(q.lvok===0?'':'❗');
 if(mk){g.font='bold 18px serif';g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle='rgba(0,0,0,.6)';g.fillText(mk,x+1,yc-34+Math.sin(now*3)*3+1);g.fillStyle=q&&q.rdy?'#ffd666':'#fff6c8';g.fillText(mk,x,yc-35+Math.sin(now*3)*3)}}
/* ═════════ ESTADO + DIBUJO DEL PUEBLO (suelo, objetos, efectos) ═════════ */
const ST={me:null,bits:null,dig:null,busy:0,seen:0,smoke:0,crabs:null,gh:null,lab:0,labT:0,dgSeen:0,fx:[],near:null,last:0,dlgT:0,loadT:0};
const nvOk=()=>{try{return !!(NVI&&NVI.complete&&NVI.naturalWidth)}catch(e){return false}};
function nvSp(v,d,fq,x,y){try{if(nvOk())sp('nv'+v+'-'+d+'-'+fq,x,y,2);else sp('trader-basic-1',x,y,2)}catch(e){}}
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
/* ¿el pueblo asoma en pantalla? (el solar entero mide 55×28 casillas) */
function villageView(cx,cy){const x0=FOOT.x0*T-cx,x1=(FOOT.x1+1)*T-cx,y0=FOOT.y0*T-cy-120,y1=(FOOT.y1+3)*T-cy;return x1>-60&&x0<VW+60&&y1>-60&&y0<VH+60}
/* posiciones fijas de los efectos (se calculan una vez) */
let FXP=null;
function fxPos(){if(FXP)return FXP;
 const b=G.BLD.find(q=>q.id==='mar1'),WW=b.w*16+16,HH=b.h*16+16,base=HH-4,eave=Math.round(HH*.44),wy=eave-1,ax=WW/2,ay=base+1,bx=8,bw=b.w*16;
 const hx=(V.x+b.x+b.w/2)*T,hy=(V.y+b.y+b.h)*T;
 FXP={win:[bx+6,bx+bw-20].map(wx=>[hx+((wx+5.5)-ax)*K,hy+((wy+13.5)-ay)*K]),chim:[hx+(((BS.mar1.chim||70)+4)-ax)*K,hy+(10-ay)*K],
  hole:[(V.x+G.HOLE.x+.5)*T,(V.y+G.HOLE.y+.5)*T],fire:[(V.x+16+.5)*T,(V.y+4+1)*T],well:[(V.x-9+.7)*T,(V.y+4+.6)*T],
  lamps:G.PROPS.filter(p=>p.k==='farol').map(p=>[(V.x+p.x+.5)*T,(V.y+p.y+1)*T-64]),
  lab:[(V.x)*T,(V.y)*T]};
 return FXP}
/* ───────── suelo y objetos que quedan DETRÁS del héroe ───────── */
function ground(cx,cy,now){
 if(DG.f||!on()||!villageView(cx,cy))return;
 const B=GBAKE||(GBAKE=bakeGround()),sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 g.drawImage(B.c,Math.round(B.x0-cx),Math.round(B.y0-cy),B.c.width*K,B.c.height*K);
 drawPier(g,cx,cy,now);
 const F=fxPos();bob(g,S('hoyo',hoyo),Math.round(F.hole[0]-cx),Math.round(F.hole[1]-cy));
 const py=P.y+10;for(const it of items())if(it.y<=py)drawItem(g,it,cx,cy,now);
 g.imageSmoothingEnabled=sm}
/* ───────── objetos DELANTE del héroe + efectos ───────── */
function front(cx,cy,now){
 if(DG.f||!on()||!villageView(cx,cy))return;
 const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 const py=P.y+10;for(const it of items())if(it.y>py)drawItem(g,it,cx,cy,now);
 g.imageSmoothingEnabled=sm;
 try{fx(cx,cy,now)}catch(e){if(!ST.fxe){ST.fxe=1;console.log('caleta fx',e)}}}
/* ───────── efectos ───────── */
let MIST=null;
function mistSpr(){if(MIST)return MIST;const[c,x]=cv(96,40);const gr=x.createRadialGradient(48,20,2,48,20,46);gr.addColorStop(0,'rgba(220,235,235,.55)');gr.addColorStop(.55,'rgba(210,228,230,.22)');gr.addColorStop(1,'rgba(210,228,230,0)');x.fillStyle=gr;x.fillRect(0,0,96,40);return MIST=c}
function flame(x,y,now,k){const t=now*9+k*2.1,h=15+Math.sin(t)*3+Math.sin(t*2.3)*2;
 g.fillStyle='rgba(255,120,30,.9)';g.beginPath();g.moveTo(x-7,y);g.quadraticCurveTo(x-5+Math.sin(t)*2,y-h*.6,x+Math.sin(t*1.3)*2,y-h);g.quadraticCurveTo(x+5+Math.sin(t*1.1)*2,y-h*.6,x+7,y);g.fill();
 g.fillStyle='rgba(255,196,70,.95)';g.beginPath();g.moveTo(x-4,y);g.quadraticCurveTo(x-3,y-h*.45,x+Math.sin(t*1.7),y-h*.72);g.quadraticCurveTo(x+3,y-h*.45,x+4,y);g.fill();
 g.fillStyle='rgba(255,246,190,.9)';g.beginPath();g.ellipse(x,y-2,2.2,3.4,0,0,7);g.fill()}
function ghostWalk(i,now){/* 3 pescadores fantasma que van y vienen por sitios fijos del pueblo */
 const R=[[[-20,5.2],[-8,5.2]],[[-3,3.6],[5,3.6]],[[10.6,9.7],[12.4,12.9]]][i],T0=now*.22+i*3.7,ph=T0%2,u=ph<1?ph:2-ph,dirr=ph<1?1:-1,wait=(u<.06||u>.94),
  x=(V.x+R[0][0]+(R[1][0]-R[0][0])*u+.5)*T,y=(V.y+R[0][1]+(R[1][1]-R[0][1])*u)*T,dx=(R[1][0]-R[0][0])*dirr,dy=(R[1][1]-R[0][1])*dirr;
 return{x,y,d:Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down'),mv:!wait}}
const GHV=[5,8,13];
function fx(cx,cy,now){const F=fxPos(),pd=(x,y)=>Math.hypot(P.x-x,P.y-y);
 /* humo de la chimenea de Marenka */
 {const x0=F.chim[0]-cx,y0=F.chim[1]-cy;if(inView(x0,y0,120))for(let k=0;k<6;k++){const ph=(now*.33+k/6)%1,px=x0+Math.sin(ph*5+k*1.7)*4+ph*22,py=y0-ph*70,rad=3+ph*10,a=Math.sin(Math.min(1,ph*1.15)*Math.PI)*.34;g.fillStyle='rgba(206,206,200,'+a.toFixed(3)+')';g.beginPath();g.arc(px,py,rad,0,7);g.fill()}}
 /* luz cálida en las ventanas de Marenka */
 for(const w of F.win){const x=w[0]-cx,y=w[1]-cy;if(inView(x,y,120))glow(g,x,y,56,'255,190,90',.20+.05*Math.sin(now*2.3+x*.01))}
 /* hoguera: llamas, brasas y brillo */
 {const x=F.fire[0]-cx,y=F.fire[1]-cy-9;if(inView(x,y,160)){glow(g,x,y-10,120,'255,150,60',.20+.05*Math.sin(now*7.3));flame(x-4,y,now,0);flame(x+4,y+1,now,1);flame(x,y-1,now,2);
  for(let k=0;k<5;k++){const ph=(now*.9+k*.21)%1;g.fillStyle='rgba(255,'+(170+k*10)+',80,'+(1-ph).toFixed(2)+')';g.fillRect(Math.round(x+Math.sin(now*2+k*2.4)*7*ph),Math.round(y-12-ph*34),2,2)}}}
 /* el hoyo respira: brillo verdoso y motas que suben */
 {const x=F.hole[0]-cx,y=F.hole[1]-cy;if(inView(x,y,160)){const a=.16+.07*Math.sin(now*1.7);glow(g,x,y-4,78,'90,220,190',a);
  for(let k=0;k<6;k++){const ph=(now*.45+k/6)%1,px=x+Math.sin(ph*6+k*2.3)*14,py=y-6-ph*48;g.fillStyle='rgba(150,255,225,'+(Math.sin(ph*Math.PI)*.55).toFixed(2)+')';g.fillRect(Math.round(px),Math.round(py),2,2)}}}
 /* el pozo seco también resplandece */
 {const x=F.well[0]-cx,y=F.well[1]-cy;if(inView(x,y,100))glow(g,x,y-4,46,'100,230,200',.10+.05*Math.sin(now*1.3+1))}
 /* faroles apagados: un leve fuego fatuo */
 F.lamps.forEach((l,i)=>{const x=l[0]-cx,y=l[1]-cy;if(inView(x,y,80))glow(g,x,y,30,'140,235,225',.04+.03*Math.sin(now*1.1+i*2))});
 /* niebla baja que se desliza por la orilla */
 {const m=mistSpr(),sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=true;for(let k=0;k<7;k++){const wx=((now*7+k*190)%1500)-200,x=(V.x-22)*T+wx-cx,y=(V.y+7+((k*5)%6)*.6)*T-cy+Math.sin(now*.3+k)*6,fl=Math.max(0,Math.min(1,pd(x+cx,y+cy)/180));
   if(x>-200&&x<VW+100&&y>-100&&y<VH+100){g.globalAlpha=.22*fl+.04;g.drawImage(m,Math.round(x),Math.round(y),230,96)}}g.globalAlpha=1;g.imageSmoothingEnabled=sm}
 /* cangrejos que huyen del héroe */
 crabs(cx,cy,now);
 /* pescadores fantasma */
 for(let i=0;i<3;i++){const w=ghostWalk(i,now),x=w.x-cx,y=w.y-cy;if(!inView(x,y,80))continue;const d=pd(w.x,w.y),fa=clamp((d-70)/110,0,1),fl=.55+.45*Math.sin(now*5.1+i*2.2);if(fa<=.02)continue;
  glow(g,x,y+4,26,'120,220,230',.10*fa);g.globalAlpha=.34*fa*fl;nvSp(GHV[i],w.d,w.mv?[1,2,1,3][Math.floor(now*6+i)%4]:1,x,y);g.globalAlpha=1}
 /* cavar: palada y tierra */
 const D=ST.dig;if(D){const x=D.x-cx,y=D.y-cy,k=Math.min(1,D.t/D.need);for(let n=0;n<5;n++){const ph=(now*3+n*.37)%1,a=(1-ph)*.8;g.fillStyle='rgba(120,92,60,'+a.toFixed(2)+')';g.fillRect(Math.round(x+(n-2)*5+Math.sin(now*9+n)*3),Math.round(y-4-ph*16*(1+k)),3,3)}
  g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x-17,y-30,34,5);g.fillStyle='#ffd666';g.fillRect(x-16,y-29,Math.round(32*k),3)}
 /* partículas sueltas (monedas, polvo) */
 for(let i=ST.fx.length-1;i>=0;i--){const f=ST.fx[i];f.t+=1/60;if(f.t>f.life){ST.fx.splice(i,1);continue}const u=f.t/f.life;f.vy+=f.g/60;f.x+=f.vx/60;f.y+=f.vy/60;
  const x=f.x-cx,y=f.y-cy;g.globalAlpha=1-u*u;g.fillStyle=f.c;g.fillRect(Math.round(x),Math.round(y),f.s,f.s);g.globalAlpha=1}
 /* cartel de bienvenida: se desvanece a los pocos segundos */
 if(ST.labT>0){g.save();g.globalAlpha=Math.max(0,Math.min(1,6.5-ST.labT,ST.labT));g.font='bold 22px Georgia,serif';g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle='rgba(0,0,0,.65)';g.fillText('Caleta de San Braulio',VW/2+1,81);g.fillStyle='#e9e2c8';g.fillText('Caleta de San Braulio',VW/2,80);
  g.font='italic 13px Georgia,serif';g.fillStyle='rgba(0,0,0,.6)';g.fillText('pueblo pesquero abandonado',VW/2+1,101);g.fillStyle='#b9c9c4';g.fillText('pueblo pesquero abandonado',VW/2,100);g.restore()}}
/* cangrejos: pequeños, huyen de lado cuando te acercas */
function crabs(cx,cy,now){if(!ST.crabs){ST.crabs=[];const r=rnd(4242);for(let i=0;i<9;i++){const x=(V.x+(-22+r()*44))*T,y=(V.y+SH-.6+r()*1.0)*T;ST.crabs.push({x,y,hx:x,vx:0,ph:r()*6,f:0})}}
 const dt=Math.min(.05,now-(ST.crabT||now));ST.crabT=now;
 for(const c of ST.crabs){const dx=c.x-P.x,dy=c.y-P.y,d=Math.hypot(dx,dy);if(d<90&&dt>0)c.vx=(dx>=0?1:-1)*(90-d)*2.2;else c.vx*=.9;if(Math.abs(c.vx)<3&&d>150&&dt>0)c.vx+=(c.hx-c.x)*.2;
  c.x+=c.vx*dt;const x=c.x-cx,y=c.y-cy;if(x<-30||x>VW+30||y<-30||y>VH+30)continue;
  if(DG.f)continue;c.f=Math.abs(c.vx)>8?(Math.floor(now*14+c.ph)&1):0;bob(g,S('crab'+c.f,crab,c.f),Math.round(x),Math.round(y))}}
/* ═════════ INTERACCIÓN · servidor, Marenka, ejemplares del pueblo, diario y cavado ═════════ */
const NCHT=G.NCHT,NQ=G.Q.length,REACH=66,DIGT=1.25;
/* los avisos del juego (toast) solo enseñan mensajes con ciertas palabras; los de la Caleta se enseñan SIEMPRE */
let CTT=0;
function ct(m,ms){try{const t=$('toast');if(!t)return;try{clearTimeout(tt)}catch(e){}clearTimeout(CTT);t.textContent=m;const x=document.createElement('b');x.textContent='✕';x.style.cssText='margin-left:10px;padding:0 4px;cursor:pointer;opacity:.75;pointer-events:auto';
 x.onclick=e=>{e.stopPropagation();clearTimeout(CTT);t.style.opacity=0;t.style.pointerEvents='none'};t.appendChild(x);t.style.pointerEvents='auto';t.style.opacity=1;CTT=setTimeout(()=>{t.style.opacity=0;t.style.pointerEvents='none'},ms||3500);
 try{NTF.unshift({t:Date.now(),m:String(m).slice(0,160)});if(NTF.length>60)NTF.length=60}catch(e){}}catch(e){}}
const onl=()=>{try{return ONL()}catch(e){return false}};
/* llamada al servidor: igual que mop() pero los errores se muestran siempre; quiet = sin avisos y sin guardar antes */
async function crpc(op,o,quiet){if(!onl()){if(!quiet)ct('Necesitas conexión con el servidor',3000);return null}
 try{if(!quiet){save();if(SRNET.flush)await SRNET.flush()}const r=await SRNET.rpc(Object.assign({t:'x',op},o||{}));if(!quiet)save();return r}
 catch(e){if(!quiet)ct(String(e&&e.message||'No se pudo completar'),4500);return null}}
/* ───────── estado del personaje (lo que dice el servidor) ───────── */
function bitsOf(o){try{const s=atob(o),a=new Uint8Array(Math.ceil(NCHT/8));for(let i=0;i<s.length&&i<a.length;i++)a[i]=s.charCodeAt(i);return a}catch(e){return new Uint8Array(Math.ceil(NCHT/8))}}
const isOpen=id=>!!(ST.bits&&((ST.bits[id>>3]>>(id&7))&1));
function setOpen(id){if(!ST.bits)ST.bits=new Uint8Array(Math.ceil(NCHT/8));ST.bits[id>>3]|=1<<(id&7)}
function applyMe(r){if(!r||typeof r!=='object')return;const m=ST.me||(ST.me={});if(typeof r.o==='string')ST.bits=bitsOf(r.o);
 for(const k of['n','fl','rl','nr','lv'])if(r[k]!==undefined)m[k]=r[k];if(r.q){const old=m.q;m.q=r.q;qNote(old,r.q)}ST.loadT=Date.now()}
async function loadMe(sync){if(ST.loading)return ST.me;ST.loading=1;try{const r=await crpc('clt.me',null,!sync);if(r)applyMe(r)}finally{ST.loading=0}return ST.me}
/* experiencia: el servidor da una fracción del nivel actual; aquí se convierte en XP real (respeta eventos de XP doble) */
function xpGrant(fr){try{if(!(fr>0)||P.lv>=LVMAX)return 0;const n=Math.max(1,Math.ceil(xpNeed(P.lv)*fr/Math.max(.05,xpM()*.4)));gainXp(n);return n}catch(e){return 0}}
/* aviso cuando un objetivo de la misión se completa */
function qNote(o,n){try{if(!n||n.all||!o||o.id!==n.id||!n.acc)return;let done=0;n.st.forEach((s,i)=>{const b=o.st&&o.st[i];if(s.p>=s.n&&b&&b.p<b.n){ct('✅ Objetivo cumplido: '+s.tx,4200);done=1}});
 if(n.rdy&&!o.rdy)ct('📜 «'+n.nm+'»: todos los objetivos cumplidos. Vuelve con Marenka para recibir tu premio',6500)}catch(e){}}
/* ───────── ventanas de diálogo ───────── */
const esc=s=>String(s).replace(/[&<>]/g,c=>c==='&'?'&amp;':c==='<'?'&lt;':'&gt;');
function objHtml(q){return '<ul style="text-align:left;margin:6px 0 6px 16px;padding:0;list-style:none">'+q.st.map(s=>{const ok=s.p>=s.n,pr=(q.acc||s.t==='rel')?' <b>('+Math.min(s.p,s.n)+'/'+s.n+')</b>':'';return '<li style="margin:3px 0">'+(ok&&(q.acc||s.t==='rel')?'✅':'▫️')+' '+s.tx+pr+'</li>'}).join('')+'</ul>'}
function dlgMain(){const m=ST.me||{},q=m.q,T0='🎣 Marenka, la Última Pescadora';
 if(!q){say(T0,'«El mar anda revuelto… vuelve en un momento.»',[['clt:close','Despedirse']]);return}
 const sub='<p style="text-align:left;font-size:.82em;opacity:.8;margin:0 0 6px">Cofres desenterrados: <b>'+(m.n|0)+'/'+NCHT+'</b> · Reliquias: <b>'+(m.nr|0)+'/24</b></p>';
 if(q.all){say(T0,sub+'<p style="text-align:left"><i>«Ya cumpliste todo lo que te pedí. La caleta respira, y eso te lo debo a ti. Si quedan cofres sin desenterrar en las bodegas, son tuyos: el pueblo ya no los necesita.»</i></p>',[['clt:diario','📖 Diario de la Caleta'],['clt:close','Despedirse']]);return}
 let h=sub;
 if(!m.n&&!q.i&&!q.acc)h+='<p style="text-align:left"><i>«¿Otro curioso que viene a ver el pueblo muerto? Soy Marenka, la última que quedó. Bajo la casa del muelle hay un hoyo que lleva a las bodegas… y allí abajo hay medio pueblo enterrado con todo lo que tenía. Si de verdad quieres bajar, te necesito para algo.»</i></p>';
 h+='<p style="text-align:left"><b>📜 Misión '+(q.i+1)+' de '+q.n+' · '+esc(q.nm)+'</b><br><small>Recomendado: nivel '+q.lv+'+</small></p><p style="text-align:left">'+q.tx+'</p>'+objHtml(q)+'<p style="text-align:left"><small>🎁 Recompensa: '+esc(q.rw)+' · «única»: cada personaje la recibe una sola vez</small></p>';
 const b=[];
 if(!q.acc){if(q.lvok)b.push(['clt:start','📜 Aceptar la misión']);else h+='<p style="color:#ffb27a">⚠️ Esta misión pide nivel '+q.lv+' o más. Vuelve cuando lo tengas.</p>'}
 else if(q.rdy)b.push(['clt:turn','🎁 Entregar la misión']);
 else h+='<p style="text-align:left"><small>Vuelve con Marenka cuando termines los objetivos.</small></p>';
 b.push(['clt:diario','📖 Diario de la Caleta'],['clt:close','Despedirse']);say(T0,h,b)}
function dlgDiario(){const m=ST.me||{},fl=m.fl||[0,0,0,0],rl=m.rl|0;
 const fr=G.FNM.map((nm,i)=>(i+1)+'. '+nm+' <small>(Nv '+G.LV[i]+')</small>: <b>'+(fl[i]|0)+'/'+G.NCH[i]+'</b>').join('<br>');
 const rs=G.RELN.map((n,i)=>((rl>>i)&1)?'<span style="color:#ffd666">✔ '+n+'</span>':'<span style="opacity:.55">· ???</span>').join(' · ');
 say('📖 Diario de la Caleta','<p style="text-align:left">⛏️ Cofres desenterrados: <b>'+(m.n|0)+'/'+NCHT+'</b><br>'+fr+'</p><p style="text-align:left">🏺 Reliquias reunidas: <b>'+(m.nr|0)+'/24</b></p><p style="text-align:left;font-size:.82em;line-height:1.5">'+rs+'</p><p style="text-align:left"><small>Hitos: 8 reliquias → botín de pociones · 16 reliquias → la Rodela de Coral Negro. Los cofres dorados (con brillo) guardan las reliquias; los cofres malditos (rojo) despiertan a los ahogados. Cada cofre se abre una sola vez por personaje.</small></p>',[['clt:back','Volver'],['clt:close','Cerrar']])}
function dlgDone(r){const R=['común','raro','épico','legendario'][r.r|0]||'único';
 say('🎣 Marenka, la Última Pescadora','<p style="text-align:left"><i>'+(r.fin||'')+'</i></p><p>🎁 <b>'+esc(r.eq||'Equipo único')+'</b> <small>('+R+')</small><br><small>+'+(r.pot|0)+' 🧪 · +'+(r.mpot|0)+' 💧 · experiencia</small></p>',[['clt:back','Continuar'],['clt:close','Despedirse']])}
/* acciones de los botones (data-d="clt:xxx") */
async function act(k){if(k==='close'){$('dlg').hidden=true;unm();return}if(k==='back'){dlgMain();return}if(k==='diario'){dlgDiario();return}
 if(ST.busy)return;ST.busy=1;
 try{if(k==='start'){const r=await crpc('clt.q',{a:'start'});if(r){applyMe(r);ct('📜 Misión aceptada: «'+(r.q&&r.q.nm||'')+'»',4000);dlgMain()}}
  else if(k==='turn'){const r=await crpc('clt.q',{a:'turn'});if(r){applyMe(r);const n=xpGrant(r.xq);ct('🎁 ¡Misión cumplida! Recibiste '+(r.eq||'un premio')+(n?' · +'+n+' XP':''),6000);dlgDone(r)}}}
 finally{ST.busy=0}}
/* ───────── qué hay a mano ───────── */
function nearChest(){if(!DG.f||DG.id!=='ca')return null;const F=G.floor(DG.f);if(!F)return null;let b=null,bd=REACH*REACH;for(const c of F.chests){if(isOpen(c.id))continue;const w=G.chestWorld(c),dx=w.x-P.x,dy=w.y-P.y,d=dx*dx+dy*dy;if(d<bd){bd=d;b=c}}return b}
function target(){if(modal||!on())return null;
 if(DG.f){if(DG.id!=='ca')return null;const c=nearChest();return c?{k:'dig',c,txt:'⛏️ Cavar aquí'}:null}
 const px=P.x,py=P.y;if(px<FOOT.x0*T-80||px>(FOOT.x1+1)*T+80||py<FOOT.y0*T-80||py>(FOOT.y1+2)*T+80)return null;
 const dn=Math.hypot(px-NPCX(),py-NPCY());if(dn<84)return{k:'npc',txt:'💬 Hablar con Marenka',d:dn};
 let b=null;for(const l of G.LORE){const x=(V.x+l.x+.5)*T,y=(V.y+l.y+.5)*T,d=Math.hypot(px-x,py-y);if(d<76&&(!b||d<b.d))b={k:'lore',l,txt:'🔎 Examinar: '+l.nm,d}}
 return b}
function go(t){if(!t)return;if(t.k==='npc')return talk();if(t.k==='lore'){say('🔎 '+t.l.nm,t.l.tx,[['clt:close','Cerrar']]);return}if(t.k==='dig')return dig0(t.c)}
async function talk(){if(ST.busy)return;ST.busy=1;try{const m=await loadMe(true);if(m&&m.q){dlgMain()}else if(!onl()){}else ct('Marenka no responde ahora. Inténtalo de nuevo en un momento.',3500)}finally{ST.busy=0}}
function key(){if(modal||ST.busy)return false;const t=target();if(!t)return false;go(t);return true}
/* ───────── cavar ───────── */
function dig0(c){if(ST.dig||ST.busy||!c)return;if(isOpen(c.id))return;if(!onl()){ct('Necesitas conexión con el servidor para cavar',3000);return}
 const w=G.chestWorld(c);ST.dig={id:c.id,c,x:w.x,y:w.y,t:0,need:DIGT,hp:P.hp};try{vib([20])}catch(e){}}
function digStop(m){if(ST.dig&&m)ct(m,2600);ST.dig=null}
async function dig1(D){ST.busy=1;let r=null;try{r=await crpc('clt.dig',{id:D.id})}finally{ST.busy=0}if(!r)return;applyMe(r);setOpen(r.id);
 if(r.dup){ct(r.txt||'Ya desenterraste este cofre.',2500);return}
 const n=xpGrant(r.xq),R=r.r||{};ST.pop={x:D.x,y:D.y,t:0,g:r.g|0,cu:r.cu|0,rel:R.rel?1:0};
 for(let i=0;i<14;i++){const a=Math.random()*6.283,s=40+Math.random()*70;ST.fx.push({x:D.x,y:D.y-6,vx:Math.cos(a)*s,vy:-60-Math.random()*90,g:380,life:.7+Math.random()*.5,t:0,c:i%3?'#ffd666':'#e8b13a',s:3})}
 for(let i=0;i<10;i++){const a=Math.random()*6.283,s=20+Math.random()*50;ST.fx.push({x:D.x,y:D.y,vx:Math.cos(a)*s,vy:-30-Math.random()*50,g:260,life:.5+Math.random()*.4,t:0,c:i&1?'#6b4a2a':'#8a6a3e',s:3})}
 try{vib([30,20,30])}catch(e){}
 if(R.rel)ct('🏺 ¡Reliquia: '+R.rel.nm+'! ('+r.nr+'/24)',6000);
 for(const ms of R.ms||[])ct('🏺 '+ms.at+' reliquias reunidas'+(ms.it?': '+ms.it:'')+' · ¡botín de la Caleta!',6500);
 if(R.item)ct('🎁 Del cofre salió equipo: '+(R.item.n||'un objeto')+'. Revisa tu mochila',4500);
 if(r.amb)try{ambush(D)}catch(e){console.log('caleta amb',e)}
}
/* ───────── bajas y jefes (informe al servidor; él decide si cuentan) ───────── */
const KQ={0:0,1:0,2:0,3:0,4:0};let KT=0;
function wantKill(f){const q=ST.me&&ST.me.q;if(!q||q.all||!q.acc||!q.st)return false;return q.st.some(s=>s.t==='kill'&&s.f===f&&s.p<s.n)}
function killDone(e){if(!DG.f||DG.id!=='ca'||!e||e.tmp||e.nsp)return;
 if(e.cltB){if(e.cltB==='mid'||e.cltB==='fin'){const q=ST.me&&ST.me.q;if(q&&q.acc&&((q.id==='q3'&&e.cltB==='mid')||(q.id==='q5'&&e.cltB==='fin')))reportBoss(e.cltB)}return}
 const f=DG.f|0;if(f>=1&&f<=4&&wantKill(f)){KQ[f]++;if(KQ[f]>=8)flushKills()}}
async function flushKills(){for(let f=1;f<=4;f++){const n=Math.min(12,KQ[f]|0);if(n<1)continue;KQ[f]-=n;const r=await crpc('clt.kill',{f,n},true);if(r&&r.q)applyMe(r)}}
async function reportBoss(b){const r=await crpc('clt.boss',{b});if(r&&r.q)applyMe(r)}
/* ───────── choques: casas, barcos, barriles… del pueblo ───────── */
let SOLP=null;
function blk(x,y,r){if(!CARVED||DG.f||!on())return false;   /* antes de tallar el pueblo (la generación del mundo llama a blk) no hay choques de la Caleta */
if(x<FOOT.x0*T-40||x>(FOOT.x1+1)*T+40||y<(FOOT.y0)*T-40||y>(FOOT.y1+2)*T+40)return false;
 if(!SOLP){SOLP=G.SOL.map(s=>[(V.x+s[0])*T,(V.y+s[1])*T,(V.x+s[0]+s[2])*T,(V.y+s[1]+s[3])*T]);const n=G.NPC;SOLP.push([(V.x+n.x+.28)*T,(V.y+n.y+.3)*T,(V.x+n.x+.72)*T,(V.y+n.y+.75)*T])}
 for(const s of SOLP){if(x<s[0]-r||x>s[2]+r||y<s[1]-r||y>s[3]+r)continue;const cx=x<s[0]?s[0]:x>s[2]?s[2]:x,cy=y<s[1]?s[1]:y>s[3]?s[3]:y;if((x-cx)*(x-cx)+(y-cy)*(y-cy)<r*r)return true}return false}
/* ───────── botón contextual ───────── */
function mkBtn(){if($('cltb'))return;const c=$('ctx');if(!c)return;const b=document.createElement('button');b.id='cltb';b.hidden=true;b.textContent='🔎 Examinar';c.insertBefore(b,c.firstChild);b.addEventListener('click',()=>{if(modal)return;key()})}
function hud(){const b=$('cltb');if(!b)return;let t=null;if(!modal){if(ST.dig)t='⛏️ Cavando… '+Math.round(Math.min(1,ST.dig.t/ST.dig.need)*100)+'%';else if(!ST.busy){ST.near=target();t=ST.near&&ST.near.txt}}
 b.hidden=!t;if(t&&b.textContent!==t)b.textContent=t}
/* ───────── cada fotograma ───────── */
let ACC_T=0;
function tick(dt){
 if(!on())return;
 /* progreso del cavado */
 const D=ST.dig;if(D){if(modal||DG.id!=='ca'||!DG.f){digStop();}else{const d=Math.hypot(P.x-D.x,P.y-D.y);
  if(d>REACH+26){digStop('⛏️ Te alejaste: cavado interrumpido')}else if(P.hp<D.hp-1){digStop('⛏️ ¡Te golpearon! Cavado interrumpido')}else{D.hp=Math.max(D.hp,P.hp);D.t+=dt;if(D.t>=D.need){ST.dig=null;dig1(D)}}}}
 if(ST.pop){ST.pop.t+=dt;if(ST.pop.t>1.6)ST.pop=null}
 /* superficie: descubrimiento, cartel y carga del estado */
 if(!DG.f){const dx=P.x-V.x*T,dy=P.y-V.y*T,d=Math.hypot(dx,dy)/T;
  if(d<45){if(!ST.near45){ST.near45=1;if(!ST.me&&onl())loadMe(false);if(!P.dc)P.dc={};if(!P.dc.dgca){P.dc.dgca=1;try{vib([30,30,30])}catch(e){}ct('🕳️ ¡Descubriste la Caleta de San Braulio! Un pueblo pesquero abandonado en la costa sur. Dicen que bajo la casa del muelle hay un hoyo… y quinientos cofres enterrados',8000);try{save()}catch(e){}}}}
  else if(d>60)ST.near45=0;
  if(d<20){if(!ST.near20){ST.near20=1;ST.labT=6.5}}else if(d>34)ST.near20=0;
  if(ST.labT>0)ST.labT-=dt}
 else{ST.near20=0;if(DG.id==='ca'&&!ST.me&&!ST.loading&&onl()&&Date.now()-ST.loadT>15000)loadMe(false)}
 /* informe de bajas cada pocos segundos */
 if((KT+=dt)>5){KT=0;if(KQ[1]+KQ[2]+KQ[3]+KQ[4]>0)flushKills()}}
/* ═════════ LAS BODEGAS DE LA CALETA · arte de las plantas ═════════ */
/* montículo de tierra removida: g 0 común · 1 plata · 2 oro · cu maldito · rel reliquia */
function monton(a){const g0=a[0],cu=a[1],rel=a[2],r=rnd(31+g0*7+cu*13),[c,x]=cv(20,15);shadow(x,10,12,9,2);
 const so=cu?['#3a2438','#4e3050','#6a4470']:['#4f3720','#6b4a2a','#8a6a3e'];
 EL(x,so[0],10,9.5,9,5.4);EL(x,so[1],10,8.5,8,4.7);EL(x,so[2],9,6.8,5.6,2.6);
 for(let k=0;k<7;k++)RC(x,r()<.5?'#a79b84':so[0],3+Math.floor(r()*13),6+Math.floor(r()*6),1+(r()<.3?1:0),1);
 if(g0==1){RC(x,O,12,6,5,4);RC(x,'#9aa6ae',13,6,3,2);RC(x,'#d3dde2',13,6,3,1)}
 if(g0==2){RC(x,O,12,6,5,4);RC(x,'#d9a62a',13,6,3,2);RC(x,'#ffe27a',13,6,3,1)}
 if(cu){/* calavera y huesos en el montículo maldito */RC(x,'#d8d2c0',4,5,3,3);RC(x,O,4,6,1,1);RC(x,O,6,6,1,1);RC(x,'#d8d2c0',5,8,1,1);LN(x,'#d8d2c0',12,9,17,7,1);LN(x,'#d8d2c0',12,7,17,9,1)}
 if(rel){EL(x,'rgba(255,214,102,.0)',10,9,1,1);x.strokeStyle='#ffd666';x.lineWidth=1;x.beginPath();x.ellipse(10,9.5,8.5,4.8,0,0,7);x.stroke();RC(x,'#fff1b0',9,3,2,3);RC(x,'#fff1b0',8,4,4,1)}
 return{c,ax:10,ay:11}}
function pozoAb(){const r=rnd(77),[c,x]=cv(20,12);EL(x,'#6b4a2a',10,6.5,8.8,4.4);EL(x,'#2a1c10',10,6.5,7,3.3);EL(x,'#14100a',10,7,5,2.2);for(let k=0;k<5;k++)RC(x,r()<.5?'#8a6a3e':'#4f3720',2+Math.floor(r()*16),3+Math.floor(r()*7),1,1);return{c,ax:10,ay:6}}
function cofreAb(){const[c,x]=cv(18,16);shadow(x,9,13,7,2);BX(x,2,7,14,7,'#7a5230','#a07440','#4a3018');RC(x,'#d9a62a',2,9,14,1);PL(x,O,[[2,7],[3,2],[15,2],[16,7]]);PL(x,'#8a5e34',[[3,7],[4,3],[14,3],[15,7]]);RC(x,'#ffe27a',7,9,4,3);RC(x,'#fff6c8',8,10,2,1);return{c,ax:9,ay:12}}
function huesos(v){const r=rnd(17+v*5),[c,x]=cv(22,13);shadow(x,11,10,9,2);
 for(let k=0;k<4;k++){const px=3+Math.floor(r()*13),py=3+Math.floor(r()*6),L=4+Math.floor(r()*5),a=r()*3.14;LN(x,'#cfc7aa',px,py,px+Math.cos(a)*L,py+Math.sin(a)*L*.6,1);RC(x,'#e6dec4',px,py,1,1)}
 if(v&1){RC(x,'#d8d2c0',9,2,5,4);RC(x,O,10,4,1,1);RC(x,O,12,4,1,1);RC(x,'#d8d2c0',10,6,3,1)}
 return{c,ax:11,ay:9}}
function vela(){const[c,x]=cv(12,16);shadow(x,6,13,4,1.5);RC(x,'#bfb08a',2,11,8,2);RC(x,'#e6dcb8',4,4,4,8);RC(x,'#fff6dc',4,4,1,8);RC(x,O,5,2,1,2);return{c,ax:6,ay:12}}
function coral(v){const r=rnd(53+v*9),[c,x]=cv(22,22),pal=v?['#7a3a58','#a2527a','#d884a6']:['#7a4a2a','#a8683a','#d99a5a'];shadow(x,11,19,9,2);
 for(let k=0;k<4;k++){const bx=4+k*4,h=6+Math.floor(r()*9);RC(x,pal[0],bx,19-h,2,h);RC(x,pal[1],bx,19-h,1,h);RC(x,pal[2],bx-1+(k&1),18-h,3,2);if(r()<.5)RC(x,pal[1],bx+2,19-h+3,3,2)}
 return{c,ax:11,ay:19}}
function charco(){const[c,x]=cv(30,12);EL(x,'rgba(36,62,76,.85)',15,6,13,4.4);EL(x,'rgba(70,118,138,.75)',14,5.5,10,3);RC(x,'rgba(190,225,235,.5)',9,4,5,1);RC(x,'rgba(190,225,235,.35)',18,6,4,1);return{c,ax:15,ay:6}}
/* ───────── decorado de cada planta (determinista, solo adorno: no bloquea) ───────── */
const DKIND={1:['barril','caja','red','charco','charco','huesos','bote','vela'],2:['caja','barril','vela','huesos','charco','ancla2','red','caja'],3:['tumba','huesos','vela','coral','charco','huesos','coral','vela'],4:['huesos','coral','ancla2','charco','coral','red','huesos','bote']};
const DSPR={barril:p=>S('barril'+(p.v&1),()=>barril(p.v&1)),caja:p=>S('caja'+(p.v&1),()=>caja(p.v&1)),red:()=>S('red',red),charco:()=>S('charco',charco),huesos:p=>S('huesos'+(p.v&3),()=>huesos(p.v&3)),bote:p=>S('bote'+(p.v%3),()=>bote(p.v%3)),vela:()=>S('vela',vela),ancla2:()=>S('ancla2',ancla2),tumba:()=>S('tumba',tumba),coral:p=>S('coral'+(p.v&1),()=>coral(p.v&1))};
let DECO={};
function decoOf(f){if(DECO[f])return DECO[f];const F=G.floor(f),r=rnd(88100+f*131),L=[],m=F.mask,w=F.w,h=F.h,fl=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&m[y*w+x]===1,kinds=DKIND[f];
 const far=[];for(const c of F.chests)far.push([c.x,c.y,2.4]);for(const i of F.ups.concat(F.dns))far.push([F.rooms[i].cx,F.rooms[i].cy,5]);far.push([F.rooms[F.gr].cx,F.rooms[F.gr].cy,f>=3?9:5]);
 const n=[170,150,120,110][f-1];let tries=0;
 while(L.length<n&&tries++<n*40){const x=3+Math.floor(r()*(w-6)),y=3+Math.floor(r()*(h-6));if(!fl(x,y))continue;const k=kinds[Math.floor(r()*kinds.length)];
  const edge=!fl(x-1,y)||!fl(x+1,y)||!fl(x,y-1)||!fl(x,y+1);if((k==='barril'||k==='caja'||k==='tumba'||k==='coral'||k==='vela')&&!edge&&r()<.7)continue;
  if(!(fl(x+1,y)&&fl(x-1,y)&&fl(x,y+1)&&fl(x,y-1))&&k==='bote')continue;
  if(far.some(q=>Math.hypot(x-q[0],y-q[1])<q[2]))continue;if(L.some(q=>Math.abs(q.x-x)<2&&Math.abs(q.y-y)<2))continue;
  L.push({k,x,y,ox:(r()-.5)*14,oy:(r()-.5)*10,v:Math.floor(r()*8)})}
 L.sort((a,b)=>a.y-b.y);return DECO[f]=L}
/* ───────── dibujo dentro de las Bodegas: montículos, decorado, peligros ───────── */
let HAZ=[];                                           /* círculos de peligro de los jefes */
const spriteOf=c=>{const k=[c.g|0,c.cu?1:0,c.rl>=0?1:0];return S('mt'+k.join(''),monton,k)};
function dground(cx,cy,now){if(DG.id!=='ca'||!DG.f)return;const f=DG.f,F=G.floor(f);if(!F)return;const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 const x0=DG.rx*T-cx,y0=DG.ry*T-cy;
 for(const d of decoOf(f)){const x=x0+(d.x+.5)*T+d.ox,y=y0+(d.y+1)*T+d.oy;if(x<-90||x>VW+90||y<-70||y>VH+90)continue;const fn=DSPR[d.k];if(!fn)continue;bob(g,fn(d),Math.round(x),Math.round(y));
  if(d.k==='vela'&&dgD(f)){glow(g,x,y-14,34,'255,200,110',.16+.05*Math.sin(now*9+d.v))}}
 const pit=S('pit',pozoAb);
 for(const c of F.chests){const x=x0+(c.x+.5)*T,y=y0+(c.y+.5)*T+10;if(x<-60||x>VW+60||y<-60||y>VH+60)continue;
  if(isOpen(c.id)){bob(g,pit,Math.round(x),Math.round(y-2));continue}
  bob(g,spriteOf(c),Math.round(x),Math.round(y));
  /* destellos que delatan los cofres valiosos (y la reliquia con su estrella) */
  if(c.rl>=0){const a=.55+.45*Math.sin(now*3.2+c.id);glow(g,x,y-8,42,'255,214,102',.20*a);g.fillStyle='rgba(255,246,190,'+a.toFixed(2)+')';g.fillRect(Math.round(x-1),Math.round(y-26-Math.sin(now*2+c.id)*3),2,6);g.fillRect(Math.round(x-3),Math.round(y-24-Math.sin(now*2+c.id)*3),6,2)}
  else if(c.cu){const a=.5+.5*Math.sin(now*4+c.id);glow(g,x,y-6,36,'170,70,200',.16*a);for(let k=0;k<3;k++){const ph=(now*.6+k/3+c.id*.13)%1;g.fillStyle='rgba(190,120,230,'+(1-ph).toFixed(2)+')';g.fillRect(Math.round(x+Math.sin(ph*6+k*2)*6),Math.round(y-10-ph*26),2,2)}}
  else if(c.g===2){const a=(Math.sin(now*5+c.id*1.7)+1)/2;if(a>.75){g.fillStyle='rgba(255,236,150,'+((a-.7)*3).toFixed(2)+')';g.fillRect(Math.round(x+4),Math.round(y-14),2,2)}}
  else if(c.g===1){const a=(Math.sin(now*4+c.id*2.3)+1)/2;if(a>.86){g.fillStyle='rgba(225,235,240,'+((a-.8)*4).toFixed(2)+')';g.fillRect(Math.round(x+3),Math.round(y-13),1,1)}}}
 g.imageSmoothingEnabled=sm}
function dfront(cx,cy,now){if(DG.id!=='ca'||!DG.f)return;
 /* cofre que se abre al terminar de cavar */
 if(ST.pop){const p=ST.pop,x=p.x-cx,y=p.y-cy+8,u=p.t/1.6,sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;g.globalAlpha=Math.max(0,1-u*u);bob(g,S('cofab',cofreAb),Math.round(x),Math.round(y-Math.sin(Math.min(1,u*2)*Math.PI/2)*12));g.globalAlpha=1;glow(g,x,y-8,64,p.cu?'190,110,240':'255,214,102',.4*(1-u));g.imageSmoothingEnabled=sm}
 /* peligros de los jefes */
 for(const h of HAZ){const x=h.x-cx,y=h.y-cy;if(x<-h.r-40||x>VW+h.r+40||y<-h.r-40||y>VH+h.r+40)continue;
  if(!h.hit){const k=Math.min(1,h.t/h.tm);g.fillStyle='rgba('+h.c+','+(.10+.16*k).toFixed(2)+')';g.beginPath();g.arc(x,y,h.r,0,7);g.fill();g.strokeStyle='rgba('+h.c+','+(.55+.35*Math.sin(now*14)*(k>.7?1:.3)).toFixed(2)+')';g.lineWidth=2;g.beginPath();g.arc(x,y,h.r,0,7);g.stroke();
   g.fillStyle='rgba('+h.c+','+(.18+.22*k).toFixed(2)+')';g.beginPath();g.arc(x,y,h.r*k,0,7);g.fill()}
  else{const u=1-Math.max(0,h.fl)/.35;g.strokeStyle='rgba(255,255,255,'+(1-u).toFixed(2)+')';g.lineWidth=4;g.beginPath();g.arc(x,y,h.r*(1+u*.25),0,7);g.stroke();g.fillStyle='rgba('+h.c+','+(.4*(1-u)).toFixed(2)+')';g.beginPath();g.arc(x,y,h.r,0,7);g.fill()}}
 /* contador de cofres de la planta */
 const F=G.floor(DG.f);if(F&&ST.me){const fl=ST.me.fl||[],n=fl[DG.f-1]|0;g.save();g.font='bold 12px Georgia,serif';g.textAlign='right';g.textBaseline='alphabetic';const t='⛏️ '+n+'/'+G.NCH[DG.f-1]+' · total '+(ST.me.n|0)+'/'+NCHT;g.fillStyle='rgba(0,0,0,.6)';g.fillText(t,VW-9,VH-58+1);g.fillStyle='#e9d9a8';g.fillText(t,VW-10,VH-59);g.restore()}}
/* ═════════ LAS BODEGAS · registro, plantas, monstruos y jefes ═════════ */
const POOLS=[['zomb','zomb','zombP','skelR','ghost','batV'],['skelR','assN','bandit','snakeR','spiderB','zombP','skelB'],['cwarden','cwarden','ghostR','skelK','reapB','zombP','mn_lami'],['mn_wormb','mn_croc','cwardenR','reapB','mn_wormb','vampH','devil']];
const HARD={hp:1.15,dm:1.1},BHP={madre:1,leviatan:1};
function cfOf(f){const L=G.LV[f-1],st=(L-1)/3.5;return{ty:[Math.max(1,Math.min(8,Math.round(st*.55)))],st,nb:0,pool:POOLS[f-1],tag:G.FNM[f-1]+' · Nv '+L}}
const THEME={wa:[34,48,60],wb:[16,24,34],ra:[70,92,108],rb:[38,52,68],fa:[92,100,96],fb:[44,52,56],mud:.1,pud:.3,wat:'50,110,130',deco:'moss'};
let REGD=0;
function reg(){if(REGD||!on())return;REGD=1;if(typeof DGL==='undefined'||typeof DGLAY==='undefined')return;if(DGL.some(d=>d.id==='ca'))return;
 const c1=cfOf(1),c2=cfOf(G.NFL);
 DGL.push({id:'ca',nm:'Bodegas de la Caleta',n:G.NFL,w:REG.w,h:REG.h,sd:61961,rm:12,su:2,dn:(REG.w*REG.h)/(110*80)*1.25,th:THEME,gd:{ty:8,v:'mn_wormb',nm:'Leviatán Varado'},mb:3,mbf:f=>({ty:7,v:'ghostR',nm:'Madre de las Mareas'}),cf:cfOf,
  rx:REG.rx,ry:REG.ry,ent:{tx:V.x+G.HOLE.x,ty:V.y+G.HOLE.y,x:(V.x+G.HOLE.x)*T+16,y:(V.y+G.HOLE.y)*T+16},c:2,
  rumor:'un pueblo pesquero abandonado en la costa sur con un hoyo oculto bajo la casa del muelle, que baja a unas bodegas inundadas llenas de cofres enterrados',lv:'Nv '+G.LV[0]+'–'+G.LV[G.NFL-1],exs:null});
 /* arquitectura de las plantas: la misma geometría que usa el servidor (caleta-geo.js) */
 DGLAY.ca=(L,f)=>{f=(f|0)||DG.f||1;const F=G.floor(f);
  for(const o of F.rooms){L.room(o.x,o.y,o.w,o.h,0);for(const s of o.sat||[])L.rect(s.x,s.y,s.w,s.h)}
  for(const q of F.cor)L.line(q[0],q[1],q[2],q[3],q[4]);
  for(const o of F.rooms)for(const p of o.pil||[])for(let b=0;b<2;b++)for(let a=0;a<2;a++)L.set(p[0]+a,p[1]+b,L.WLT);
  L.start=F.ups[0];L.ups=F.ups.slice();L.dns=f<G.NFL?F.dns.slice():[];L.gr=F.gr}}
/* se llama justo después de generar los monstruos de la planta f */
function floor(f,b){if(DG.id!=='ca')return;HAZ=[];ST.dig=null;
 const rx=DG.rx,ry=DG.ry,o=b.rooms[b.gr],bx=(rx+o.cx)*T+16,by=(ry+o.cy)*T+16;
 for(const e of E){if(e.dg!==f||e.dead>0)continue;
  if(e.elite&&Math.hypot((e.hx!=null?e.hx:e.x)-bx,(e.hy!=null?e.hy:e.y)-by)<48){
   if(f===3){e.nm='Madre de las Mareas';e.cltB='mid';e.cltK='madre'}
   else if(f===G.NFL){e.nm='Leviatán Varado';e.cltB='fin';e.cltK='leviatan'}
   if(e.cltB){e.mx=e.hp=Math.max(1,Math.round(e.mx*(BHP[e.cltK]||1)));continue}}
  if(!e.elite){e.mx=e.hp=Math.max(1,Math.round(e.mx*HARD.hp));e.dm=(e.dm||1)*HARD.dm}}}
/* ───────── emboscada del cofre maldito ───────── */
function ambush(D){if(!DG.f||DG.id!=='ca')return;const f=DG.f,FLV=dgD(f)?7:8,n=2+f;let c=0;ct('☠️ ¡El cofre estaba maldito! Los ahogados despiertan a tu alrededor…',5000);
 for(let t=0;t<60&&c<n;t++){const a=Math.random()*6.283,d=130+Math.random()*130,x=Math.floor((D.x+Math.cos(a)*d)/T),y=Math.floor((D.y+Math.sin(a)*d)/T);if(!M[y]||M[y][x]!==FLV)continue;
  try{const q=dgMk(f,x,y,false,Math.random);if(q){q.amb=1;q.tmp=1;q.dead=0;c++}}catch(e){}}}
/* ───────── los jefes ───────── */
function hzAdd(x,y,r,tm,fr,col){HAZ.push({x,y,r,t:0,tm,fr,c:col||'60,170,200',hit:0,fl:0})}
function hzTick(dt){for(let i=HAZ.length-1;i>=0;i--){const h=HAZ[i];if(!h.hit){h.t+=dt;if(h.t>=h.tm){h.hit=1;h.fl=.35;if(Math.hypot(P.x-h.x,P.y-h.y)<h.r+9&&!modal){try{bossHurt(Math.max(1,P.mhp*h.fr))}catch(e){}}}}else{h.fl-=dt;if(h.fl<=0)HAZ.splice(i,1)}}}
function addMobs(e,v,n,stm,ring){const cfg=cfOf(DG.f);let c=0;for(let t=0;t<40&&c<n;t++){const a=Math.random()*6.283,d=ring+Math.random()*50,tx=Math.floor((e.x+Math.cos(a)*d)/T),ty=Math.floor((e.y+Math.sin(a)*d)/T);
  if(!M[ty]||M[ty][tx]!==(dgD(DG.f)?7:8))continue;const m={dg:DG.f,chase:1100,tmp:1};placeE(m,tx,ty,cfg.ty[0]);applyVar(m,v);dgScale(m,cfg.st*stm);m.sp*=.9;m.x=m.hx=tx*T+16;m.y=m.hy=ty*T+16;E.push(m);try{NR.push(m)}catch(x){}c++}}
function bossAI(e,dt){const k=e.cltK;if(!k)return;const c=e.cl||(e.cl={t:0,ph:1,a:[0,0,0],on:0});
 if(e.dead>0){if(c.on){c.on=0;HAZ=[]}return}
 const d=Math.hypot(P.x-e.x,P.y-e.y);
 if(d>820||modal){if(c.on&&d>820){c.on=0;c.ph=1;c.a=[0,0,0];c.t=0;HAZ=[]}return}
 if(!c.on){c.on=1;c.t=0;c.ph=1;c.a=[2.5,6,9];ct(k==='madre'?'🌊 La Madre de las Mareas despierta: ¡salta fuera de los círculos antes de que se cierren!':'🐛 El Leviatán Varado se alza de las aguas negras: ¡no te quedes dentro de los círculos y cuida a tus aliados!',6500)}
 c.t+=dt;const hp=e.hp/e.mx,ph=hp<.33?3:hp<.66?2:1;
 if(ph>c.ph){c.ph=ph;
  if(k==='madre'){addMobs(e,'zombP',ph===2?3:4,.85,110);ct(ph===2?'🌊 La marea sube: ¡ahogados a tu alrededor!':'🌊 «¡Ahogaos conmigo!» La Madre de las Mareas se enfurece',4500)}
  else{addMobs(e,ph===2?'mn_wormb':'reapB',ph===2?3:4,.85,130);ct(ph===2?'🐛 El Leviatán chilla y sus crías salen del cieno':'🐛 ¡El Leviatán entra en furia!',4500);if(ph===3)e.sp*=1.18}}
 const rt=[1,.84,.7][ph-1];
 c.a[0]-=dt;c.a[1]-=dt;c.a[2]-=dt;
 if(k==='madre'){
  if(c.a[0]<=0){c.a[0]=6.2*rt;hzAdd(P.x,P.y,74,1.55*rt+.2,.2+.03*ph,'50,170,210');if(ph>=2){for(let j=0;j<ph;j++){const a=Math.random()*6.283,r=90+Math.random()*80;hzAdd(P.x+Math.cos(a)*r,P.y+Math.sin(a)*r,66,1.7*rt+.2,.2,'50,170,210')}}}
  if(ph>=2&&c.a[1]<=0){c.a[1]=(ph===2?13:9)*rt;hzAdd(e.x,e.y,175,2.1,.3,'80,200,235')}}
 else{
  if(c.a[0]<=0){c.a[0]=4.1*rt;hzAdd(P.x,P.y,80,1.3*rt+.15,.22+.03*ph,'200,70,90')}
  if(c.a[1]<=0){c.a[1]=9.5*rt;const n=4+ph;for(let j=0;j<n;j++){const a=Math.random()*6.283,r=40+Math.random()*190;hzAdd(P.x+Math.cos(a)*r,P.y+Math.sin(a)*r,56,1.9*rt+.15,.2,'170,60,110')}}
  if(ph>=2&&c.a[2]<=0){c.a[2]=(ph===2?12.5:9)*rt;hzAdd(e.x,e.y,195,2.3,.34+.04*(ph-2),'230,90,70')}}}
function dtick(dt){if(DG.id!=='ca'||!DG.f){if(HAZ.length)HAZ=[];return}
 hzTick(dt);for(const e of E){if(e.cltK&&e.dg===DG.f)try{bossAI(e,dt)}catch(x){if(!ST.bae){ST.bae=1;console.log('caleta boss',x)}}}}
/* ═════════ API pública (la usan los ganchos de play.html) ═════════ */
window.CLT={reg,carve,floor,
 ground:(cx,cy,now)=>{ground(cx,cy,now);dground(cx,cy,now)},
 front:(cx,cy,now)=>{front(cx,cy,now);dfront(cx,cy,now)},
 tick:dt=>{tick(dt);dtick(dt)},
 hud:()=>{mkBtn();hud()},
 key,blk,act,kill:killDone,G,ST,
 open:isOpen,me:()=>ST.me,load:loadMe};
})();
