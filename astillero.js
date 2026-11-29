/* astillero.js · v537 · Puertos pesqueros con astillero (Mapa 1: oasis del desierto · Mapa 2: fiordo nórdico).
   Carga perezosa. Todo se pinta en pixel art (lienzos pequeños ampliados x2 sin suavizar), con aldeanos que usan los sprites del juego. */
(function(){'use strict';
const T=32,K=2,NORD=!!window.W2M||(typeof W2M!='undefined'&&W2M);
const O='#1c0f08';
const C={};                                   /* caché de sprites */
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingEnabled=false;return[c,x]}
const RC=(x,col,a,b,w,h)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
const PL=(x,col,p)=>{x.fillStyle=col;x.beginPath();x.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)x.lineTo(p[i][0],p[i][1]);x.closePath();x.fill()};
const EL=(x,col,cx,cy,rx,ry)=>{x.fillStyle=col;x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,7);x.fill()};
const LN=(x,col,a,b,c2,d,w)=>{x.strokeStyle=col;x.lineWidth=w||1;x.beginPath();x.moveTo(a,b);x.lineTo(c2,d);x.stroke()};
const BX=(x,a,b,w,h,c,l,d)=>{RC(x,O,a,b,w,h);RC(x,c,a+1,b+1,w-2,h-2);RC(x,l,a+1,b+1,w-2,1);RC(x,d,a+1,b+h-2,w-2,1)};
const rnd=s=>{let a=s>>>0||1;return()=>{a=(a*1664525+1013904223)>>>0;return a/4294967296}};
function shadow(x,cx,cy,rx,ry){EL(x,'rgba(0,0,0,.28)',cx,cy,rx,ry)}
/* ====== PALETAS ====== */
const AD={w:'#d2a46c',wl:'#e6bd84',wd:'#a87848',wk:'#8c5e32',roof:'#e0b878',beam:'#6b4220'};
const NR={log:'#6a4428',logl:'#85593a',logd:'#3e2614',turf:'#58743a',turfl:'#7a9650',turfd:'#3e5428',snow:'#f2f6fa',snowd:'#c4d4e4',ice:'#9cc4de'};
const WD={a:'#7a4a24',b:'#a06a34',c:'#c48c4c',d:'#4e2e14'};
/* ====== SPRITES COMUNES ====== */
function barrel(sn){const[c,x]=cv(14,16);shadow(x,7,14,6,2);BX(x,2,3,10,11,WD.b,WD.c,WD.d);RC(x,WD.d,2,6,10,1);RC(x,WD.d,2,10,10,1);RC(x,'#7a7a86',2,5,10,1);RC(x,'#7a7a86',2,9,10,1);EL(x,WD.d,7,3,5,2);EL(x,'#8a5a30',7,3,4,1.4);if(sn){EL(x,NR.snow,7,2.6,4,1.3)}return{c,ax:7,ay:14}}
function crates(sn){const[c,x]=cv(30,22);shadow(x,15,20,13,2);BX(x,2,9,13,11,WD.b,WD.c,WD.d);LN(x,WD.d,3,10,14,19);BX(x,16,11,12,9,WD.c,'#d9a468',WD.a);LN(x,WD.d,17,12,27,18);BX(x,7,1,13,9,WD.a,WD.b,WD.d);RC(x,WD.d,7,5,13,1);if(sn){RC(x,NR.snow,7,0,13,2);RC(x,NR.snow,2,8,13,2)}return{c,ax:15,ay:20}}
function basket(){const[c,x]=cv(16,14);shadow(x,8,12,7,2);PL(x,O,[[2,5],[14,5],[12,12],[4,12]]);PL(x,'#c9a057',[[3,6],[13,6],[11,11],[5,11]]);for(let i=0;i<4;i++)LN(x,'#8a6a30',4+i*3,6,5+i*2,11);RC(x,'#9ab4c8',4,3,3,3);RC(x,'#e0904a',8,2,3,4);RC(x,'#c8d0d8',6,4,3,2);return{c,ax:8,ay:12}}
function coil(){const[c,x]=cv(14,8);shadow(x,7,6,6,1.5);EL(x,'#6b5230',7,4,5,3);EL(x,'#a88a50',7,3.5,4,2);EL(x,'#6b5230',7,3.5,2,1);return{c,ax:7,ay:6}}
function woodpile(sn){const[c,x]=cv(26,16);shadow(x,13,14,12,2);for(let r=0;r<3;r++)for(let i=0;i<5-(r>>1);i++){const bx=2+i*5+(r&1)*2,by=11-r*4;BX(x,bx,by,5,4,'#8a5a30','#b07a44','#5a3818')}if(sn)RC(x,NR.snow,3,2,19,2);return{c,ax:13,ay:14}}
function rack(cod,sn){const[c,x]=cv(48,32);shadow(x,24,29,21,3);for(const a of[5,38]){LN(x,O,a,6,a-3,28,3);LN(x,WD.b,a,6,a-3,28,1)}LN(x,O,4,7,40,7,3);LN(x,WD.c,4,7,40,7,1);const r=rnd(7);for(let i=0;i<8;i++){const fx=8+i*4.4,l=9+(r()*3|0);const col=cod?(i%2?'#e8d9b0':'#d8c590'):(i%3?'#c8d0d8':'#e0904a');RC(x,O,fx-1,8,4,l+2);RC(x,col,fx,8,2,l);RC(x,'#fff6',fx,9,1,l-3);RC(x,O,fx-1,8+l,5,2);RC(x,col,fx-1,9+l,3,1)}if(sn){RC(x,NR.snow,4,5,36,2);RC(x,NR.snow,3,26,5,2);RC(x,NR.snow,36,26,5,2)}return{c,ax:24,ay:29}}
function netRack(sn){const[c,x]=cv(48,34);shadow(x,24,31,21,3);for(const a of[4,40]){LN(x,O,a,4,a,30,3);LN(x,WD.b,a,4,a,30,1)}LN(x,O,3,5,42,5,2);for(let j=0;j<7;j++)for(let i=0;i<17;i++){const nx=7+i*2,ny=7+j*3;if((i+j)%2==0)RC(x,j%2?'#4a5a38':'#5e7044',nx,ny,1,1)}for(let i=0;i<10;i++)RC(x,'#d9b068',7+i*3.4,8,2,2);for(let i=0;i<5;i++){RC(x,'#6b6b78',9+i*7,28-(i%2)*3,2,2)}if(sn)RC(x,NR.snow,3,3,40,2);return{c,ax:24,ay:31}}
function anchor(){const[c,x]=cv(16,20);shadow(x,8,18,6,1.5);RC(x,'#4a4a56',7,2,2,13);RC(x,'#4a4a56',4,4,8,2);x.strokeStyle='#4a4a56';x.lineWidth=2;x.beginPath();x.arc(8,12,6,0.2,2.95);x.stroke();RC(x,'#6b6b78',7,2,1,13);return{c,ax:8,ay:18}}
function lamp(snow){const[c,x]=cv(12,36);shadow(x,6,34,4,1.5);RC(x,O,5,8,3,26);RC(x,WD.b,5,8,2,26);BX(x,2,2,8,8,'#3a3a44','#6b6b78','#22222c');RC(x,'#ffd98a',4,4,4,4);if(snow)RC(x,NR.snow,2,0,8,2);return{c,ax:6,ay:34}}
/* ====== DESIERTO ====== */
function hut(v){const[c,x]=cv(58,50);shadow(x,29,47,27,3);const r=rnd(11+v);
 BX(x,6,18,46,28,AD.w,AD.wl,AD.wd);for(let i=0;i<50;i++)RC(x,i%3?AD.wd:AD.wl,8+(r()*42|0),21+(r()*22|0),1,1);RC(x,AD.wk,7,44,44,2);
 RC(x,O,4,12,50,8);RC(x,AD.roof,5,13,48,6);RC(x,'#f3d9a2',5,13,48,2);RC(x,AD.wd,5,18,48,1);for(let i=0;i<6;i++){RC(x,O,6+i*8,20,4,3);RC(x,AD.beam,7+i*8,20,2,2)}
 BX(x,22,28,13,18,'#3a2410','#5a3a1c','#22140a');const cc=[['#2f7f8f','#f3e3b0'],['#9c3a2a','#f3e3b0'],['#3a6a3a','#f3e3b0']][v%3];for(let i=0;i<13;i+=2){RC(x,cc[0],23+i,29,1.4,15);}RC(x,cc[1],23,29,12,2);
 BX(x,40,26,9,8,'#2a1a0e','#4a3018','#1a0e06');RC(x,'#6fb7d8',42,28,5,4);RC(x,O,44,28,1,4);RC(x,O,42,30,5,1);RC(x,'#2f7f8f',38,25,2,10);RC(x,'#2f7f8f',49,25,2,10);
 if(v==0){PL(x,O,[[10,5],[20,5],[20,13],[10,13]]);RC(x,AD.wd,11,6,8,7);RC(x,AD.wl,11,6,8,1);RC(x,'#2a1a0e',13,2,4,3)}
 if(v==1){PL(x,O,[[18,20],[40,20],[44,28],[14,28]]);const s=['#c0392b','#f3e3b0'];for(let i=0;i<6;i++){PL(x,s[i&1],[[19+i*3.6,21],[22.6+i*3.6,21],[20.5+i*4.2,27],[16.7+i*4.2,27]])}RC(x,O,16,28,26,1)}
 if(v==2){for(let i=0;i<5;i++)RC(x,i%2?WD.b:WD.c,46,4+i*3,1,3);RC(x,O,45,4,1,14);RC(x,O,50,4,1,14);for(let i=0;i<4;i++)RC(x,O,45,6+i*3,6,1);BX(x,10,6,7,7,'#b86a3a','#d98a52','#7a3a1a');BX(x,19,8,6,6,'#a65a2e','#c6783e','#6a3216')}
 return{c,ax:29,ay:47}}
function palm(v){const[c,x]=cv(48,66);shadow(x,24,63,11,2.5);const f=v?-1:1;let tx=24,ty=62;for(let i=0;i<9;i++){const w=4-(i>6?1:0);RC(x,O,tx-w/2-1,ty-6,w+2,7);RC(x,i%2?'#8a6a3c':'#a68450',tx-w/2,ty-6,w,6);RC(x,'#6b4e28',tx+w/2-1,ty-6,1,6);tx+=f*(i<5?.6:1.2);ty-=6}
 const topx=tx,topy=ty;const fr=[[-1,-.1,24],[-.8,-.7,22],[-.2,-1,20],[.5,-.9,22],[1,-.3,24],[.9,.3,20],[-.9,.3,20]];for(const[dx,dy,l]of fr){const ex=topx+dx*l,ey=topy+dy*l+6;PL(x,O,[[topx,topy],[(topx+ex)/2+dy*5,(topy+ey)/2-dx*5-3],[ex,ey],[(topx+ex)/2-dy*3,(topy+ey)/2+dx*3-1]]);PL(x,'#3f8a3a',[[topx,topy+1],[(topx+ex)/2+dy*4,(topy+ey)/2-dx*4-2],[ex,ey],[(topx+ex)/2-dy*2,(topy+ey)/2+dx*2]]);LN(x,'#6fc060',topx,topy+1,ex,ey,1)}
 EL(x,'#5a3a1c',topx-2,topy+4,2,2);EL(x,'#5a3a1c',topx+2,topy+5,2,2);return{c,ax:24,ay:62}}
function stall(v){const[c,x]=cv(56,50);shadow(x,28,47,25,3);for(const a of[6,48]){RC(x,O,a,12,3,34);RC(x,WD.b,a+1,12,1,34)}
 const cc=v?['#c0392b','#f3e3b0']:['#2f7f8f','#f3e3b0'];PL(x,O,[[2,12],[54,12],[50,3],[6,3]]);for(let i=0;i<9;i++)PL(x,cc[i&1],[[3+i*5.7,12],[3+(i+1)*5.7,12],[6.4+(i+1)*4.8,4],[6.4+i*4.8,4]]);for(let i=0;i<9;i++){EL(x,cc[i&1],5.8+i*5.7,13,2.9,2.2)}
 BX(x,8,28,40,6,WD.c,'#e0a868',WD.a);RC(x,O,10,34,3,12);RC(x,O,43,34,3,12);RC(x,WD.b,11,34,1,12);RC(x,WD.b,44,34,1,12);
 BX(x,11,24,14,5,'#c8d0d8','#fff','#8a96a2');RC(x,'#e0904a',14,25,3,3);RC(x,'#9ab4c8',19,25,4,3);BX(x,28,22,8,7,'#c9a057','#e0bb70','#8a6a30');RC(x,'#e0904a',29,21,2,3);RC(x,'#c8d0d8',32,21,3,3);RC(x,'#8a8a96',40,22,1,6);RC(x,'#8a8a96',38,22,5,1);RC(x,'#6b6b78',37,27,7,2);
 return{c,ax:28,ay:47}}
function fireplace(){const[c,x]=cv(34,26);shadow(x,17,22,15,3);for(let i=0;i<9;i++){const a=i/9*6.28;EL(x,'#6b6b78',17+Math.cos(a)*9,16+Math.sin(a)*3.5,2.4,1.8);EL(x,'#9a9aa6',17+Math.cos(a)*9,15.4+Math.sin(a)*3.5,2,1.2)}LN(x,O,17,2,9,18,2);LN(x,O,17,2,25,18,2);LN(x,O,17,2,17,18,2);LN(x,WD.b,17,2,9,18,1);LN(x,WD.b,17,2,25,18,1);BX(x,13,8,9,7,'#3a3a44','#6b6b78','#22222c');EL(x,'#2a1a0e',17,8,4,1.5);return{c,ax:17,ay:20}}
function skiff(nord,dry){const[c,x]=cv(52,22);if(dry)shadow(x,26,19,22,2.5);const main=nord?'#6a4428':'#a06a34',lite=nord?'#85593a':'#c48c4c',dk=nord?'#3e2614':'#4e2e14';
 PL(x,O,[[2,6],[50,6],[44,17],[8,17]]);PL(x,main,[[3,7],[49,7],[43,16],[9,16]]);PL(x,lite,[[3,7],[49,7],[48,9],[4,9]]);for(let i=0;i<4;i++)LN(x,dk,9+i*0,10+i*2,45-i*1.5,10+i*2,1);
 if(nord){PL(x,O,[[48,6],[52,0],[51,8]]);PL(x,lite,[[48,6],[51,2],[50,8]]);PL(x,O,[[3,6],[0,1],[4,8]]);RC(x,'#c0392b',50,1,1,1)}else{RC(x,O,2,5,2,3);RC(x,O,48,5,2,3)}
 RC(x,dk,18,9,2,7);RC(x,dk,32,9,2,7);RC(x,'#b8a064',14,5,8,2);RC(x,'#c8d0d8',26,5,5,2);LN(x,O,40,3,28,14,1);RC(x,O,26,13,4,1);return{c,ax:26,ay:19}}
/* ====== NÓRDICO ====== */
function longhouse(v){const[c,x]=cv(92,66);shadow(x,46,62,42,3.5);const r=rnd(31+v);
 BX(x,8,28,76,32,NR.log,NR.logl,NR.logd);for(let i=0;i<8;i++){RC(x,NR.logd,9,31+i*4,74,1);RC(x,NR.logl,9,30+i*4,74,1)}for(let i=0;i<8;i++){RC(x,NR.logl,9,32+i*4,2,2);RC(x,NR.logl,81,32+i*4,2,2)}RC(x,O,6,57,80,3);
 PL(x,O,[[2,29],[16,6],[76,6],[90,29]]);PL(x,NR.turfd,[[4,28],[17,8],[75,8],[88,28]]);PL(x,NR.turf,[[6,27],[19,9],[73,9],[86,27]]);for(let i=0;i<44;i++){const tx=14+(r()*62|0),ty=10+(r()*16|0);RC(x,r()>.5?NR.turfl:NR.turfd,tx,ty,2,1)}for(let i=0;i<14;i++)RC(x,'#8fb060',14+(r()*62|0),9+(r()*17|0),1,2);
 PL(x,NR.snow,[[17,8],[75,8],[71,11],[60,13],[48,11],[34,14],[22,12]]);PL(x,NR.snowd,[[22,12],[34,14],[30,15],[24,13]]);RC(x,NR.snow,6,26,10,2);RC(x,NR.snow,70,26,16,2);
 RC(x,O,14,4,64,3);RC(x,NR.logl,15,4,62,1);PL(x,O,[[12,6],[8,0],[14,2],[18,6]]);PL(x,NR.logl,[[13,5],[10,1],[14,3]]);RC(x,'#c0392b',11,2,1,1);PL(x,O,[[80,6],[84,0],[78,2],[74,6]]);PL(x,NR.logl,[[79,5],[82,1],[78,3]]);RC(x,'#c0392b',82,2,1,1);
 BX(x,18,34,26,12,'#3a2410','#5a3a1c','#22140a');BX(x,42,38,18,22,'#2a1a0e','#4a3018','#1a0e06');RC(x,'#e0b040',46,44,1,6);RC(x,'#c0392b',42,36,18,2);RC(x,O,50,38,1,22);for(let i=0;i<4;i++)RC(x,'#d8b848',44+i*3,40,1,1);
 RC(x,'#ffd98a',22,37,5,5);RC(x,O,24,37,1,5);RC(x,'#ffd98a',34,37,5,5);RC(x,O,36,37,1,5);for(let i=0;i<3;i++){EL(x,O,64+i*7,35,3.2,3.2);EL(x,['#c0392b','#2f7f8f','#d8b848'][i],64+i*7,35,2.6,2.6);EL(x,'#e8e8f0',64+i*7,35,.9,.9)}
 return{c,ax:46,ay:62}}
function shack(){const[c,x]=cv(58,46);shadow(x,29,43,26,3);BX(x,6,20,46,22,NR.log,NR.logl,NR.logd);for(let i=0;i<5;i++)RC(x,NR.logd,7,23+i*4,44,1);PL(x,O,[[2,21],[16,4],[44,4],[56,21]]);PL(x,NR.turf,[[5,20],[17,6],[43,6],[53,20]]);for(let i=0;i<22;i++)RC(x,i%2?NR.turfl:NR.turfd,14+(i*7)%30,7+(i*5)%12,2,1);PL(x,NR.snow,[[17,6],[43,6],[38,9],[28,10],[20,9]]);RC(x,NR.snow,5,19,8,2);RC(x,NR.snow,46,19,8,2);BX(x,22,28,12,14,'#2a1a0e','#4a3018','#1a0e06');RC(x,'#ffd98a',40,27,6,6);RC(x,O,43,27,1,6);RC(x,O,40,30,6,1);BX(x,40,8,6,8,'#5a5a66','#7a7a86','#3a3a44');return{c,ax:29,ay:43}}
function smokehouse(){const[c,x]=cv(44,52);shadow(x,22,49,19,3);BX(x,6,22,32,26,NR.log,NR.logl,NR.logd);for(let i=0;i<6;i++)RC(x,NR.logd,7,25+i*4,30,1);PL(x,O,[[2,23],[22,6],[42,23]]);PL(x,'#4a3a2c',[[4,22],[22,8],[40,22]]);PL(x,NR.snow,[[22,8],[40,22],[34,21],[22,13]]);RC(x,O,17,0,8,10);RC(x,'#5a5a66',18,1,6,9);RC(x,NR.snow,17,0,8,2);BX(x,16,30,12,18,'#2a1a0e','#4a3018','#1a0e06');for(let i=0;i<4;i++)RC(x,i%2?'#c8905a':'#e0a468',10+i*8,26,3,5);return{c,ax:22,ay:49}}
function runestone(){const[c,x]=cv(26,42);shadow(x,13,39,11,2.5);PL(x,O,[[3,38],[5,10],[10,2],[17,3],[22,12],[23,38]]);PL(x,'#8a8f9c',[[4,37],[6,11],[10,4],[16,4],[21,12],[22,37]]);PL(x,'#aab0be',[[6,11],[10,4],[16,4],[12,10]]);PL(x,'#6a6f7c',[[16,4],[21,12],[22,37],[17,37],[18,12]]);RC(x,NR.snow,9,3,8,2);RC(x,NR.snow,4,35,18,3);return{c,ax:13,ay:39}}
function torch(){const[c,x]=cv(10,34);shadow(x,5,32,4,1.2);RC(x,O,4,10,3,22);RC(x,WD.b,4,10,2,22);BX(x,2,6,7,5,'#3a3a44','#6b6b78','#22222c');RC(x,NR.snow,2,5,7,1);return{c,ax:5,ay:32}}
function sled(){const[c,x]=cv(34,16);shadow(x,17,14,15,2);RC(x,O,3,11,28,2);RC(x,'#8a5a30',4,11,26,1);PL(x,O,[[3,11],[0,8],[3,9]]);BX(x,6,5,22,6,WD.b,WD.c,WD.d);RC(x,'#d8c8a0',9,3,8,3);RC(x,'#8a96a2',19,3,6,3);RC(x,NR.snow,6,4,22,1);return{c,ax:17,ay:14}}
function reeds(){const[c,x]=cv(34,36);const r=rnd(5);for(let i=0;i<14;i++){const bx=3+i*2+(r()*2|0),h=14+(r()*16|0);LN(x,O,bx,33,bx+(r()*5-2.5),33-h,2);LN(x,i%3?'#5e8a3a':'#7aa84a',bx,33,bx+(r()*5-2.5),33-h,1);if(i%4==0){RC(x,'#5a3a1c',bx-1,33-h-3,3,5)}}EL(x,'rgba(0,40,60,.3)',17,34,14,2);return{c,ax:17,ay:33}}
function pine(v){const[c,x]=cv(40,66);shadow(x,20,63,13,2.5);RC(x,O,17,48,6,14);RC(x,'#5a3a22',18,48,4,14);const tiers=[[6,40,34],[9,29,28],[12,18,22],[15,8,16]];tiers.forEach(([w,y,wd],i)=>{PL(x,O,[[20,y-12],[20-wd/2-1,y+3],[20+wd/2+1,y+3]]);PL(x,i%2?'#2f5a3a':'#264a30',[[20,y-10],[20-wd/2,y+2],[20+wd/2,y+2]]);PL(x,'#3d7048',[[20,y-10],[20-wd/2+3,y-1],[20+1,y-4]]);PL(x,'#f2f6fa',[[20,y-10],[20-wd/4,y-3],[20+wd/4,y-3]]);RC(x,'#f2f6fa',20-wd/2+2,y+1,wd/3,2)});RC(x,'#f2f6fa',17,56,6,2);return{c,ax:20,ay:63}}
/* ====== NÚCLEOS DEL ASTILLERO (grandes) ====== */
function coreDesert(st){const[c,x]=cv(200,120);const R=(col,a,b,w,h)=>RC(x,col,a,b,w,h),W1='#7a4a24',W2='#a06a34',W3='#c48c4c',W4='#4e2e14',S='#e6d3a0',S2='#bda56c';
 x.fillStyle='rgba(96,66,36,.55)';x.beginPath();x.ellipse(100,84,96,30,0,0,7);x.fill();x.fillStyle='rgba(70,46,24,.5)';x.beginPath();x.ellipse(100,88,84,22,0,0,7);x.fill();
 for(let i=0;i<90;i++){const px=10+(i*53)%180,py=64+(i*29)%42;if(((px-100)/96)**2+((py-84)/30)**2<1)R(i%3?'#6b4a28':'#c9a56a',px,py,1,1)}
 const cr=[[100,100,70,108],[100,100,150,112],[100,100,96,116],[100,100,40,96],[100,100,170,98],[70,108,50,114],[150,112,178,108]];for(let i=0;i<Math.min(cr.length,st+(st>0?1:0));i++){const q=cr[i];LN(x,O,q[0],q[1],(q[0]+q[2])/2+((i*7)%5-2),(q[1]+q[3])/2+2,st>=3?2:1);LN(x,O,(q[0]+q[2])/2+((i*7)%5-2),(q[1]+q[3])/2+2,q[2],q[3],st>=3?2:1)}
 x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.ellipse(104,92,70,8,0,0,7);x.fill();
 R(O,22,88,150,4);R(W1,23,88,148,2);for(const a of[34,70,110,146]){R(O,a,82,6,10);R(W2,a+1,82,4,9)}
 PL(x,O,[[26,44],[30,78],[110,82],[140,72],[158,48],[136,56],[46,52]]);PL(x,W1,[[28,46],[32,76],[110,80],[138,70],[154,50],[136,58],[46,54]]);PL(x,W2,[[28,46],[30,56],[44,60],[46,54],[136,58],[154,50],[150,56],[134,64],[44,66],[30,64]]);PL(x,W3,[[28,46],[46,54],[136,58],[154,50],[136,55],[46,50]]);
 for(let y=62;y<=78;y+=5)LN(x,W4,33,y,y>70?112:138-(y-62),y+(y>70?2:0),1);for(let a=52;a<132;a+=14){R(O,a,64,8,5);R('#ffb347',a+3,66,2,1)}for(let a=40;a<136;a+=6)R(W4,a,56,1,1);
 R(O,24,30,24,18);R(W2,25,31,22,16);R(W3,25,31,22,2);R(W4,25,38,22,1);for(const a of[29,36,42])R('#ffd666',a,34,3,3);R(O,23,28,26,3);R(W1,24,28,24,2);
 R(O,68,6,4,52);R(W4,69,6,2,52);R(O,106,16,4,42);R(W4,107,16,2,42);R(O,50,14,40,3);R(W3,51,14,38,1);R(O,92,24,32,3);R(W3,93,24,30,1);
 PL(x,S,[[52,17],[88,17],[86,26],[78,24],[70,28],[62,24],[54,26]]);PL(x,S2,[[52,17],[56,17],[56,25],[54,26]]);R(S2,62,17,1,8);R(S2,76,17,1,8);R(S2,86,17,2,8);PL(x,S,[[94,27],[122,27],[120,34],[112,32],[104,35],[96,33]]);R(S2,104,27,1,7);
 x.strokeStyle='rgba(30,15,8,.8)';x.lineWidth=1;for(const q of[[70,7,30,45],[70,7,100,58],[108,17,100,58],[108,17,150,52],[70,8,108,18]]){x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(q[2],q[3]);x.stroke()}
 for(const a of[18,58,98,138]){R(O,a,40,4,50);R(W3,a+1,40,2,50)}R(O,16,52,130,4);R(W2,17,52,128,2);R(O,16,70,130,4);R(W2,17,70,128,2);
 R(O,150,88,40,4);for(let i=0;i<7;i++){const a=152+i*5,h=8+Math.round(Math.sin(i/6*Math.PI)*10);R(O,a,88-h,2,h);R(W2,a,88-h,1,h)}R(O,152,86,34,2);R(W3,152,86,34,1);
 R(O,6,30,5,58);R(W2,7,30,3,58);R(O,6,30,34,4);R(W2,7,30,32,2);R(O,34,30,3,14);LN(x,O,8,58,30,32,1);
 for(let i=0;i<4;i++){R(O,164,76-i*5,28,5);R(i%2?W2:W3,165,77-i*5,26,3);R(W4,165,79-i*5,26,1)}
 R(O,28,96,8,6);R('#b8a064',29,97,6,4);R(O,38,98,8,5);R('#b8a064',39,99,6,3);x.strokeStyle='#6b6b78';x.lineWidth=2;x.beginPath();x.arc(120,102,5,0,3.14);x.moveTo(120,94);x.lineTo(120,106);x.stroke();R('#6b6b78',116,96,8,2);
 PL(x,O,[[46,96],[64,76],[84,96]]);PL(x,'#2f6f9a',[[48,95],[64,79],[82,95]]);PL(x,'#d9c08a',[[56,95],[64,84],[72,95]]);R(O,63,76,2,6);
 R(O,90,92,52,14);R(W2,91,93,50,12);R(W4,91,100,50,1);x.fillStyle=O;x.font='bold 8px monospace';x.textBaseline='top';x.fillText('ASTILLERO',95,94);R(O,96,105,3,5);R(O,134,105,3,5);
 return{c,ax:100,ay:84}}
function coreNord(st){const[c,x]=cv(200,120);const R=(col,a,b,w,h)=>RC(x,col,a,b,w,h);
 EL(x,'rgba(200,214,228,.7)',100,86,98,30);EL(x,'rgba(150,170,190,.55)',100,90,88,22);for(let i=0;i<70;i++){const px=8+(i*47)%184,py=62+(i*31)%48;if(((px-100)/98)**2+((py-86)/30)**2<1)R(i%2?'#ffffff':'#8fa6bc',px,py,1,1)}
 const cr=[[100,102,72,110],[100,102,150,112],[100,102,94,116],[100,102,36,96],[100,102,172,98]];for(let i=0;i<Math.min(cr.length,st+(st>0?1:0));i++){const q=cr[i];LN(x,'#2a3a52',q[0],q[1],(q[0]+q[2])/2+((i*7)%5-2),(q[1]+q[3])/2+2,st>=3?2:1);LN(x,'#2a3a52',(q[0]+q[2])/2+((i*7)%5-2),(q[1]+q[3])/2+2,q[2],q[3],st>=3?2:1)}
 EL(x,'rgba(20,30,50,.3)',104,92,72,8);
 for(const a of[24,52,82,112,142,168]){R(O,a,84,8,8);R('#8a5a30',a+1,84,6,3);R(NR.snow,a+1,83,6,1)}R(O,18,88,156,4);R('#6a4428',19,88,154,2);
 /* casco de drakkar */
 PL(x,O,[[18,44],[26,76],[104,82],[150,70],[176,36],[160,46],[40,52]]);
 const strk=['#5e3a22','#7a4a2c','#5e3a22','#7a4a2c','#4a2c18'];
 PL(x,'#6a4428',[[20,46],[28,74],[104,80],[148,69],[172,40],[158,50],[42,54]]);
 for(let i=0;i<5;i++){const y0=48+i*6;PL(x,strk[i],[[22+i*1.5,y0],[160-i*3,y0+2-i*1.2],[158-i*3,y0+6-i*1.2],[24+i*1.5,y0+5]]);LN(x,'#2a1608',24+i*1.5,y0+5,158-i*3,y0+6-i*1.2,1)}
 PL(x,O,[[18,44],[40,52],[40,56],[22,50]]);R('#8a5a30',20,44,20,2);
 for(let i=0;i<14;i++)R('#c8b080',30+i*10,58+(i>8?(i-8):0)*.6,1,1);
 /* proa con dragón */
 PL(x,O,[[172,40],[182,24],[190,8],[186,2],[178,6],[180,14],[172,26],[164,40]]);PL(x,'#7a4a2c',[[170,40],[180,24],[187,9],[185,4],[180,8],[178,16],[170,28],[166,40]]);PL(x,'#9a6a40',[[182,24],[187,9],[185,4],[181,8]]);
 PL(x,O,[[184,2],[196,0],[198,6],[190,8]]);PL(x,'#9a6a40',[[185,2],[195,1],[196,5],[190,7]]);R('#c0392b',189,2,2,2);R('#f2f6fa',193,4,2,1);R(O,196,3,2,3);
 /* popa */
 PL(x,O,[[18,44],[10,26],[4,16],[8,12],[14,18],[16,28],[22,40]]);PL(x,'#7a4a2c',[[19,43],[12,27],[7,17],[10,15],[13,20],[15,30],[21,40]]);
 /* costillas a medio construir hacia popa */
 for(let i=0;i<5;i++){const a=34+i*9;R(O,a,34+i*2,3,22-i*1.2);R('#8a5a30',a,34+i*2,1,22-i*1.2);}R(O,32,32,50,2);R('#8a5a30',32,32,48,1);
 /* mástil y vela enrollada */
 R(O,98,8,4,46);R('#4e2e14',99,8,2,46);R(O,70,22,60,3);R('#a06a34',71,22,58,1);PL(x,'#e8e8ee',[[74,25],[126,25],[124,36],[114,34],[100,38],[86,34],[76,36]]);for(let i=0;i<7;i++)PL(x,'#c0392b',[[76+i*7.2,25],[80+i*7.2,25],[79+i*7.2,36],[75+i*7.2,36]]);R('#a0a0ac',100,25,1,12);
 LN(x,'rgba(30,15,8,.8)',100,9,28,36,1);LN(x,'rgba(30,15,8,.8)',100,9,150,56,1);LN(x,'rgba(30,15,8,.8)',100,9,170,40,1);
 /* escudos */
 const sc=['#c0392b','#e8d078','#2f7f8f','#f2f6fa'];for(let i=0;i<9;i++){const a=60+i*11,col=sc[i&3];EL(x,O,a,60+Math.abs(i-4)*0.6,4.6,4.6);EL(x,col,a,60+Math.abs(i-4)*0.6,3.6,3.6);EL(x,'#d8d8e0',a,60+Math.abs(i-4)*0.6,1.2,1.2)}
 /* andamio */
 for(const a of[24,66,126,154]){R(O,a,34,4,58);R('#a06a34',a+1,34,2,58)}R(O,22,60,140,4);R('#a06a34',23,60,138,2);R(O,22,76,140,4);R('#a06a34',23,76,138,2);for(const[a,b]of[[26,60],[130,60]]){R(O,a+4,b,2,16);R('#c48c4c',a+5,b,1,16)}R(NR.snow,22,58,140,2);R(NR.snow,22,74,140,2);
 /* cobertizo con banco, pila de tablones y caldero de brea */
 R(O,140,84,50,4);for(let i=0;i<4;i++){R(O,150,72-i*4,36,4);R(i%2?'#a06a34':'#c48c4c',151,73-i*4,34,2)}R(NR.snow,150,55,36,2);
 BX(x,6,76,24,12,'#8a5a30','#b07a44','#5a3818');R(O,8,88,3,10);R(O,25,88,3,10);R('#9a9aa6',10,72,2,4);R('#9a9aa6',14,73,6,2);R('#8a5a30',20,72,6,3);
 EL(x,O,34,100,8,3);BX(x,28,92,13,8,'#2a2a34','#4a4a56','#14141c');EL(x,'#101018',34,92,6,2);
 /* cartel */
 R(O,86,96,56,14);R('#a06a34',87,97,54,12);R('#4e2e14',87,104,54,1);x.fillStyle=O;x.font='bold 8px monospace';x.textBaseline='top';x.fillText('VARADERO',92,98);R(O,92,109,3,5);R(O,134,109,3,5);R(NR.snow,86,95,56,2);
 return{c,ax:100,ay:86}}
const SPR={};
function S(k,f,a){const key=k+(a===undefined?'':'|'+a);return C[key]||(C[key]=f(a))}
function bobble(g,s,x,y,sc){g.drawImage(s.c,Math.round(x-s.ax*K),Math.round(y-s.ay*K),s.c.width*K,s.c.height*K)}
/* ====== ESCENAS ====== */
function scene(site){
 if(site.sc)return site.sc;
 const L=[],P=[];const it=(k,dx,dy,o)=>L.push(Object.assign({k,dx,dy},o||{}));
 if(!NORD){
  it('hut',9,-7,{v:0});it('hut',15,-3,{v:1});it('hut',11,3,{v:2});it('hut',18,6,{v:0});it('hut',-3,9,{v:1});it('hut',4,11,{v:2});it('hut',-9,-8,{v:1});it('hut',-12,6,{v:0});
  it('palm',-11,-6,{v:0});it('palm',-9,10,{v:1});it('palm',20,-8,{v:0});it('palm',7,-10,{v:1});it('palm',21,1,{v:1});it('palm',-15,3,{v:0});it('palm',-14,-3,{v:1});it('palm',24,8,{v:0});
  it('rack',-9,3,{});it('rack',-8,-6,{n:1});it('netrack',-11,7,{});it('stall',6,7,{v:0});it('stall',0,8,{v:1});it('fire',13,0,{});it('lamp',-7,0,{});it('lamp',-11,0,{});it('lamp',8,2,{});
  it('skiffd',-12,-2,{});it('reed',-24,-3.2,{});it('reed',-23,4.6,{});it('reed',-35,-6,{});it('barrel',-5,5,{});it('barrel',-4,6,{});it('crates',12,-6,{});it('basket',3,5,{});it('basket',-6,-4,{});it('coil',-7,2,{});it('anchor',5,-6,{});
  it('camel',19,3,{fl:1});it('camel',22,-3,{});it('dog',2,4,{});it('goat',16,10,{});
  P.push({v:6,role:'hammer',dx:-3,dy:-3,face:'right'},{v:14,role:'hammer',dx:3,dy:-2.5,face:'left'},{v:3,role:'walk',pts:[[-2,3],[8,3],[8,6],[-2,6]],sp:24},{v:9,role:'walk',pts:[[-6,1.5],[-14,1.5],[-6,1.5]],sp:22,carry:1},{v:11,role:'rod',dx:-28,dy:0.4,face:'left',bx:-31,by:3.5},{v:5,role:'rod',dx:-26,dy:1.6,face:'left',bx:-29.5,by:4.5},{v:2,role:'walk',pts:[[11,2],[14,5],[11,8],[8,5]],sp:20},{v:15,role:'talk',dx:6,dy:5.2,face:'down',say:'🐟'},{v:7,role:'talk',dx:7.4,dy:5.2,face:'left',say:'💬'},{v:12,role:'walk',pts:[[-10,-4],[-6,-4],[-6,0],[-10,0]],sp:18},{v:1,role:'walk',pts:[[13,-2],[16,-6],[12,-8],[13,-2]],sp:26},{v:8,role:'name',dx:-1.5,dy:2.3,face:'down',nm:'Maese Brandr',ic:'⚓'});
 }else{
  it('long',-14,-7,{v:0});it('long',11,-8,{v:1});it('long',15,1,{v:0});it('long',-15,3,{v:1});it('long',10,8,{v:0});it('shack',-8,9,{});it('shack',3,11,{});it('smoke',-4,-11,{});
  it('rack',-5,-9,{n:1});it('rack',5,-9,{n:1});it('rack',-6,-13,{n:1});it('netrack',9,-12,{});it('skiffd',-11,-11,{});it('skiffd',12,-10,{});it('rune',18,6,{});it('torch',-2,-4,{});it('torch',2,-4,{});it('torch',-3,-9,{});it('torch',3,-9,{});
  it('pine',-20,-4,{});it('pine',-19,7,{});it('pine',21,-6,{});it('pine',22,4,{});it('pine',-4,14,{});it('pine',8,14,{});it('pine',-17,-9,{});it('pine',19,-12,{});it('pine',25,10,{});
  it('fire',5,3,{});it('wood',-9,1,{});it('wood',13,-4,{});it('sled',-7,5,{});it('barrel',-3,6,{});it('barrel',-2,7,{});it('crates',7,-5,{});it('basket',3,-8,{});it('coil',-3,-6,{});it('anchor',-6,-6,{});it('dog',3,6,{});it('goat',-12,9,{});
  P.push({v:2,role:'hammer',dx:-3,dy:-3,face:'right'},{v:13,role:'hammer',dx:3,dy:-2.5,face:'left'},{v:5,role:'walk',pts:[[-1,-5],[-1,-10],[1,-10],[1,-5]],sp:22,carry:1},{v:9,role:'walk',pts:[[-2,4],[8,4],[8,8],[-2,8]],sp:22},{v:14,role:'rod',dx:0.4,dy:-19,face:'up',bx:2.5,by:-22.5},{v:7,role:'rod',dx:-1.2,dy:-16.6,face:'up',bx:-3,by:-20},{v:10,role:'talk',dx:4,dy:1.6,face:'left',say:'🔥'},{v:3,role:'talk',dx:6.4,dy:1.6,face:'left',say:'💬'},{v:12,role:'walk',pts:[[10,-2],[13,2],[10,6],[7,2]],sp:20},{v:6,role:'walk',pts:[[-12,0],[-12,5],[-8,5],[-8,0]],sp:18},{v:1,role:'name',dx:-1.6,dy:2.4,face:'down',nm:'Maestro Ívarr',ic:'⚓'});
 }
 return site.sc={L,P}}
/* ====== DIBUJO ====== */
function sx(site,dx,cx){return(site.tx+dx)*T+16-cx}
function sy(site,dy,cy){return(site.ty+dy)*T+16-cy}
const wob={};
function drawItem(g,site,it,cx,cy,now,st){const x=sx(site,it.dx,cx),y=sy(site,it.dy,cy);let s=null;
 switch(it.k){
  case'hut':s=S('hut',hut,it.v);break;case'palm':s=S('palm',palm,it.v);break;case'stall':s=S('stall',stall,it.v);break;case'fire':s=S('fire',fireplace);break;
  case'long':s=S('long',longhouse,it.v);break;case'shack':s=S('shack',shack);break;case'smoke':s=S('smk',smokehouse);break;case'rune':s=S('rune',runestone);break;case'torch':s=S('torch',torch);break;case'sled':s=S('sled',sled);break;
  case'rack':s=S('rack'+(NORD?'n':'d'),()=>rack(NORD,NORD));break;case'netrack':s=S('net'+(NORD?'n':'d'),()=>netRack(NORD));break;case'wood':s=S('wood',()=>woodpile(1));break;
  case'barrel':s=S('barrel'+(NORD?'n':'d'),()=>barrel(NORD));break;case'crates':s=S('crates'+(NORD?'n':'d'),()=>crates(NORD));break;case'basket':s=S('basket',basket);break;case'coil':s=S('coil',coil);break;case'anchor':s=S('anchor',anchor);break;case'lamp':s=S('lamp'+(NORD?'n':'d'),()=>lamp(NORD));break;
  case'reed':s=S('reed',reeds);break;case'skiffd':s=S('skd'+(NORD?'n':'d'),()=>skiff(NORD,1));break;
  case'pine':s=S('pine',pine,it.v||0);break;
  case'camel':{wsp('an-camel',x,y,2,!!it.fl,it.dx,0);return}
  case'dog':{const dx=Math.sin(now*.7+it.dx)*18;wsp('an-dog',x+dx,y,2,Math.cos(now*.7+it.dx)<0,now,1);return}
  case'goat':{wsp('an-goat',x,y,2,false,it.dx,0);return}
  case'core':s=S('core'+(NORD?'n':'d')+st,()=>NORD?coreNord(st):coreDesert(st));break}
 if(s)bobble(g,s,x,y,K)}
function base(it){return it.dy+(it.k=='core'?5:0)+(it.k=='palm'||it.k=='pine'?.2:0)}
/* tablones del muelle y el paseo marítimo */
function boards(g,site,cx,cy,now){const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 const plank=(a,b,w,h,hz)=>{const n=hz?Math.round(w/10):Math.round(h/10);for(let i=0;i<n;i++){const p=i%2?'#a77540':'#bd8a4e',q=hz?[a+i*10,b,10,h]:[a,b+i*10,w,10];g.fillStyle='#2a160a';g.fillRect(q[0],q[1],q[2],q[3]);g.fillStyle=p;g.fillRect(q[0]+(hz?1:0),q[1]+(hz?0:1),q[2]-(hz?2:0),q[3]-(hz?0:2));g.fillStyle='rgba(255,255,255,.18)';g.fillRect(q[0]+(hz?1:0),q[1]+(hz?0:1),hz?q[2]-2:q[2],1)}};
 if(!NORD){const x0=sx(site,-31,cx)-16,x1=sx(site,-6,cx)-16,y0=sy(site,0,cy)-16;if(x1<-40||x0>VW+40)return;
  g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x0+4,y0+70,x1-x0,8);plank(x0,y0+4,x1-x0,60,1);
  for(let a=x0+10;a<x1;a+=64){g.fillStyle=O;g.fillRect(a,y0,6,12);g.fillRect(a,y0+62,6,12);g.fillStyle='#8a5a30';g.fillRect(a+1,y0,3,10);g.fillRect(a+1,y0+62,3,10)}
  g.strokeStyle='rgba(60,40,20,.9)';g.lineWidth=2;g.beginPath();g.moveTo(x0,y0+8);g.lineTo(x1,y0+8);g.moveTo(x0,y0+66);g.lineTo(x1,y0+66);g.stroke()}
 else{const x0=sx(site,-1,cx)-16,y1=sy(site,-6,cy)-16,y0=sy(site,-20,cy)-16;if(y1<-40||y0>VH+40)return;
  g.fillStyle='rgba(10,30,50,.35)';g.fillRect(x0+8,y0+4,64,y1-y0);plank(x0,y0,64,y1-y0,0);
  for(let b=y0+6;b<y1;b+=64){g.fillStyle=O;g.fillRect(x0-6,b,12,6);g.fillRect(x0+58,b,12,6);g.fillStyle='#8a5a30';g.fillRect(x0-5,b+1,10,3);g.fillRect(x0+59,b+1,10,3)}
  g.fillStyle='rgba(242,246,250,.85)';for(let b=y0+4;b<y1;b+=26){g.fillRect(x0+(b%3)*10+4,b,10,2)}
  g.strokeStyle='rgba(60,40,20,.9)';g.lineWidth=2;g.beginPath();g.moveTo(x0+2,y0);g.lineTo(x0+2,y1);g.moveTo(x0+62,y0);g.lineTo(x0+62,y1);g.stroke()}
 g.imageSmoothingEnabled=sm}
/* barcos sobre el agua (flotan) */
function boats(g,site,cx,cy,now){const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;const s=S('skf'+(NORD?'n':'d'),()=>skiff(NORD,0));
 const L=NORD?[[-7,-17.5,0],[6,-16,1.7],[-12,-22,3.1]]:[[-25,-4.5,0],[-27,5.5,1.3],[-36,0.5,2.7]];
 for(const[dx,dy,ph]of L){const x=sx(site,dx,cx),y=sy(site,dy,cy)+Math.sin(now*1.4+ph)*2;if(x<-80||x>VW+80||y<-60||y>VH+60)continue;
  g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.ellipse(x,y+4,46+Math.sin(now+ph)*3,7,0,0,7);g.fill();g.fillStyle='rgba(0,20,40,.22)';g.beginPath();g.ellipse(x,y+6,40,5,0,0,7);g.fill();
  g.save();g.translate(x,y);g.rotate(Math.sin(now*1.2+ph)*.03);g.translate(-x,-y);bobble(g,s,x,y,K);g.restore()}
 g.imageSmoothingEnabled=sm}
/* aldeanos */
function villagers(g,site,cx,cy,now,front,py){const P=scene(site).P;const nv=typeof NVI!='undefined'&&NVI.complete&&NVI.naturalWidth;if(!nv||typeof sp!='function')return;
 for(let i=0;i<P.length;i++){const p=P[i];let x,y,d=p.face||'down',mv=0;
  if(p.role=='walk'){const pts=p.pts,n=pts.length,L=[];let tot=0;for(let j=0;j<n;j++){const a=pts[j],b=pts[(j+1)%n];const l=Math.hypot(b[0]-a[0],b[1]-a[1])*T;L.push(l);tot+=l}const w=Math.max(1,p.sp||22),pause=70,cyc=tot/w*1+n*pause/ w;let u=((now*w+i*97)%(tot+n*pause));let seg=0;
   for(let j=0;j<n;j++){const l=L[j];if(u<l){seg=j;const a=pts[j],b=pts[(j+1)%n];const t=u/l;x=(a[0]+(b[0]-a[0])*t);y=(a[1]+(b[1]-a[1])*t);mv=1;d=Math.abs(b[0]-a[0])>Math.abs(b[1]-a[1])?(b[0]>a[0]?'right':'left'):(b[1]>a[1]?'down':'up');break}u-=l;if(u<pause){const a=pts[(j+1)%n];x=a[0];y=a[1];mv=0;seg=-1;break}u-=pause}
   if(x==null){x=pts[0][0];y=pts[0][1]}}
  else{x=p.dx;y=p.dy}
  const X=sx(site,x,cx),Y=sy(site,y,cy);if(X<-60||X>VW+60||Y<-80||Y>VH+80)continue;const wy=site.ty*T+16+y*T+12;if((wy>py)!==front)continue;
  g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(X,Y+12,9,3,0,0,7);g.fill();
  let fq=mv?[1,2,1,3][Math.floor(now*7+i)%4]:1;if(p.role=='hammer'){const ph=(now*1.6+i)%1;fq=ph<.2?2:1}
  sp('nv'+p.v+'-'+d+'-'+fq,X,Y,2);
  if(p.role=='hammer'){const ph=(now*1.6+i)%1,dir=d=='left'?-1:1;g.save();g.translate(X+dir*10,Y-4);g.rotate(dir*(ph<.2?.9:-.5));g.fillStyle='#3a2410';g.fillRect(0,-8,2,10);g.fillStyle='#8a8a96';g.fillRect(-2,-11,6,4);g.restore();if(ph>.17&&ph<.32){g.fillStyle='rgba(255,230,140,'+(1-(ph-.17)/.15).toFixed(2)+')';for(let k=0;k<4;k++){g.fillRect(X+dir*(16+k*3),Y+2-k*2+(k%2)*3,2,2)}}}
  if(p.role=='rod'&&false){const hx=X+(d=='left'?-9:d=='right'?9:0),hy=Y-8,bx=sx(site,p.bx,cx),by=sy(site,p.by,cy);g.strokeStyle='#4e2e14';g.lineWidth=2;g.beginPath();g.moveTo(hx,hy+6);g.lineTo((hx+bx)/2,hy-16);g.stroke();g.strokeStyle='rgba(240,230,210,.7)';g.lineWidth=1;g.beginPath();g.moveTo((hx+bx)/2,hy-16);g.quadraticCurveTo((hx+bx)/2+(bx-hx)*.3,Math.min(hy,by)+14,bx,by);g.stroke();g.fillStyle='#c0392b';g.fillRect(bx-2,by-1,4,3);const ph=(now*.35+i*.4)%1;if(ph<.3){g.fillStyle='rgba(216,190,140,'+(.4*(1-ph/.3)).toFixed(2)+')';g.beginPath();g.arc(bx+ph*20,by-ph*12,3+ph*10,0,7);g.fill()}}
  if(p.role=='rod'&&NORD){const bx=sx(site,p.bx,cx),by=sy(site,p.by,cy)+Math.sin(now*2+i)*1.6;const hx=X+(d=='left'?-9:d=='right'?9:0),hy=Y-8;g.strokeStyle='#4e2e14';g.lineWidth=2;g.beginPath();g.moveTo(hx,hy+6);g.lineTo((hx+bx)/2,hy-16);g.stroke();g.strokeStyle='rgba(240,240,255,.7)';g.lineWidth=1;g.beginPath();g.moveTo((hx+bx)/2,hy-16);g.quadraticCurveTo((hx+bx)/2+(bx-hx)*.3,Math.min(hy,by)+6,bx,by);g.stroke();g.fillStyle='#c0392b';g.beginPath();g.arc(bx,by,2.4,0,7);g.fill();g.fillStyle='#fff';g.fillRect(bx-1,by-3,2,2);const sp2=((now*.4+i*.37)%3);if(sp2<.5){g.strokeStyle='rgba(255,255,255,'+(.6-sp2).toFixed(2)+')';g.beginPath();g.ellipse(bx,by+2,5+sp2*14,2+sp2*5,0,0,7);g.stroke()}}
  if(p.role=='walk'&&p.carry){g.fillStyle='#4e2e14';g.fillRect(X-10,Y-18,20,3);g.fillStyle='#c48c4c';g.fillRect(X-10,Y-19,20,1)}
  if(p.role=='talk'){const ph=(now*.5+i*.7)%4;if(ph<1.6){g.font='13px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(p.say,X,Y-30+Math.sin(now*5+i)*1.5)}}
  if(p.role=='name'){g.font='13px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(p.ic,X,Y-34+Math.sin(now*3)*2);if(Math.hypot(P.x-(site.tx*T+16+x*T),P.y-(site.ty*T+16+y*T))<190){g.font='bold 11px Georgia,serif';g.fillStyle='#000';g.fillText(p.nm,X+1,Y-47);g.fillStyle='#ffe9a8';g.fillText(p.nm,X,Y-48)}}}}
/* animaciones sobre la escena: humo, fuego, banderas, gaviotas, salpicaduras */
function fx(g,site,cx,cy,now,st){const flame=(x,y,sc,ph)=>{if(typeof drawFlame=='function'){drawFlame(x,y,sc,ph,now)}else{g.fillStyle='#ffb347';g.fillRect(x-3,y-8,6,8)}};
 const gl=(x,y,r,a)=>{g.fillStyle='rgba(255,180,80,'+a.toFixed(3)+')';g.beginPath();g.arc(x,y,r,0,7);g.fill()};
 const smk=(x,y,n,col)=>{for(let i=0;i<n;i++){const ph=(now*.35+i/n)%1,px=x+Math.sin(ph*5+i)*6+ph*14,py=y-ph*60;g.fillStyle=col.replace('A',((1-ph)*.34).toFixed(2));g.beginPath();g.arc(px,py,4+ph*10,0,7);g.fill()}};
 const sc=scene(site);
 for(const it of sc.L){const x=sx(site,it.dx,cx),y=sy(site,it.dy,cy);if(x<-120||x>VW+120||y<-120||y>VH+120)continue;
  if(it.k=='fire'){gl(x,y-6,36+Math.sin(now*9)*3,.15+Math.sin(now*13)*.03);flame(x,y-2,1.4,it.dx);smk(x,y-24,4,'rgba(90,90,100,A)')}
  else if(it.k=='lamp'){gl(x,y-46,20+Math.sin(now*9+it.dx)*2,.16);g.fillStyle='#ffd666';g.fillRect(x-3,y-50,6,6)}
  else if(it.k=='torch'){flame(x,y-36,1,it.dx);gl(x,y-40,24,.14+Math.sin(now*11+it.dy)*.03)}
  else if(it.k=='hut'&&it.v==0)smk(x-12,y-96,3,'rgba(120,110,100,A)');
  else if(it.k=='long'){smk(x+4,y-90,4,'rgba(150,150,160,A)');g.fillStyle='rgba(255,200,110,'+(.18+Math.sin(now*6+it.dx)*.04).toFixed(2)+')';g.fillRect(x-48,y-50,10,10);g.fillRect(x-26,y-50,10,10)}
  else if(it.k=='smoke')smk(x,y-96,6,'rgba(70,70,76,A)');
  else if(it.k=='rune'){const a=.35+.3*Math.sin(now*2);g.fillStyle='rgba(120,230,255,'+a.toFixed(2)+')';for(let j=0;j<5;j++){g.fillRect(x-6+(j%2)*4,y-58+j*8,2,5);g.fillRect(x-2,y-56+j*8,6,2)}gl2(g,x,y-40,40,'120,220,255',.12+.06*Math.sin(now*2))}
  else if(it.k=='core'){const k2=K,ox=x-100*k2,oy=y-(NORD?86:84)*k2,u=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(ox+a*k2,oy+b*k2,w*k2,h*k2)};
   if(!NORD){const w=Math.sin(now*3)*2;u(70,2,10,3,'#2f6f9a');u(80,2+Math.round(w/2),4,3,'#2f6f9a');u(108,12,8,3,'#e0b040');u(116,12+Math.round(w/2),3,3,'#e0b040');gl(ox+90*k2,oy+100*k2,26*k2*(.55+.3*Math.sin(now*9)),.16);const sw=Math.sin(now*1.3)*3;u(35+Math.round(sw/2),44,1,12,'#1c0f08');u(33+Math.round(sw/2),56,5,3,'#6b6b78')}
   else{const w=Math.sin(now*3)*2;u(97,4,10,3,'#c0392b');u(107,4+Math.round(w/2),5,3,'#c0392b');smk(ox+34*k2,oy+92*k2,4,'rgba(30,30,36,A)');gl(ox+34*k2,oy+100*k2,22+Math.sin(now*8)*2,.12)}
   if(st>=2){const n=st>=4?10:st>=3?6:3;for(let i=0;i<n;i++){const ph=(now*.6+i*.37)%1,px=ox+(20+(i*61)%160)*k2,py=oy+(98-ph*22)*k2;g.fillStyle=(NORD?'rgba(200,215,232,':'rgba(216,190,140,')+(0.35*(1-ph)).toFixed(2)+')';g.beginPath();g.arc(px,py,(3+ph*5)*k2*.6,0,7);g.fill()}}}}
 /* gaviotas / cuervos */
 const ax=sx(site,0,cx),ay=sy(site,NORD?-14:-3,cy);for(let i=0;i<4;i++){const t=now*.12+i*.27,gx=ax+Math.sin(t*6.28+i)*(NORD?260:340),gy=ay-60+Math.cos(t*6.28*1.3+i)*50-i*14,f=Math.sin(now*9+i*2)*3;g.strokeStyle=NORD&&i%2?'#1a1a22':'#f4f4fa';g.lineWidth=2;g.beginPath();g.moveTo(gx-7,gy+f);g.lineTo(gx,gy);g.lineTo(gx+7,gy+f);g.stroke()}
 /* salpicaduras de peces y ondas en el agua */
 const wx=NORD?sx(site,-4,cx):sx(site,-30,cx),wy=NORD?sy(site,-19,cy):sy(site,2,cy);for(let i=0;i<3;i++){const ph=(now*.3+i*.33)%1;const px=wx+(i-1)*(NORD?120:30)+Math.sin(i*7)*20,py=wy+(i-1)*(NORD?26:60);if(wx<-300||wx>VW+300)break;g.strokeStyle='rgba(255,255,255,'+(.5*(1-ph)).toFixed(2)+')';g.lineWidth=1.5;g.beginPath();g.ellipse(px,py,6+ph*22,2+ph*8,0,0,7);g.stroke();if(ph<.18){g.fillStyle='#d8e4f0';g.fillRect(px,py-10+ph*40,3,3)}}
 if(NORD){g.fillStyle='rgba(255,255,255,.8)';for(let i=0;i<26;i++){const ph=(now*.05*(1+i%3)+i*.137)%1,px=(sx(site,0,cx)-380+(i*83)%760)+Math.sin(now+i)*10,py=sy(site,-12,cy)-160+ph*420;g.fillRect(px,py,2,2)}}}
function gl2(g,x,y,r,rgb,a){g.fillStyle='rgba('+rgb+','+a.toFixed(3)+')';g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function label(g,site,cx,cy){const x=sx(site,NORD?-9:0,cx),y=sy(site,NORD?-7.4:-8.4,cy);g.save();g.font='bold 15px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000';g.fillText(site.vn,x+1,y+1);g.fillStyle='#ffe9a8';g.fillText(site.vn,x,y);g.font='bold 10px Georgia,serif';g.fillStyle='#000';g.fillText(site.vs,x+1,y+15);g.fillStyle='#fff';g.fillText(site.vs,x,y+14);g.restore()}
const ST=()=>{try{return typeof astStage=='function'?astStage():0}catch(e){return 0}};
const order=site=>{const sc=scene(site);if(!sc.o){const core={k:'core',dx:0,dy:0};sc.L.push(core);if(!NORD&&typeof M!='undefined')sc.L=sc.L.filter(it=>it.k=='core'||it.k=='skiffd'||it.k=='reed'||!(M[Math.round(site.ty+it.dy)]&&M[Math.round(site.ty+it.dy)][Math.round(site.tx+it.dx)]==3));sc.o=sc.L.slice().sort((a,b)=>base(a)-base(b))}return sc.o};
function inView(site,cx,cy){const x=(site.tx)*T+16-cx,y=site.ty*T+16-cy;return x>-900&&x<VW+900&&y>-700&&y<VH+700}
function ground(cx,cy,now,site){if(!site||!inView(site,cx,cy))return;const g2=window.g||g;const st=ST();
 /* tierra apisonada bajo el pueblo */
 const X=sx(site,0,cx),Y=sy(site,0,cy);g2.save();g2.fillStyle=NORD?'rgba(196,210,226,.32)':'rgba(120,84,48,.34)';g2.beginPath();g2.ellipse(X+(NORD?0:8*T),Y+10,(NORD?17:13)*T,8*T,0,0,7);g2.fill();g2.fillStyle=NORD?'rgba(150,168,190,.22)':'rgba(90,60,32,.24)';g2.beginPath();g2.ellipse(X+(NORD?0:8*T),Y+20,(NORD?14:11)*T,6*T,0,0,7);g2.fill();g2.restore();
 boards(g2,site,cx,cy,now);boats(g2,site,cx,cy,now);
 const py=P.y;for(const it of order(site)){const wy=(site.ty+base(it))*T+16;if(wy<=py)drawItem(g2,site,it,cx,cy,now,st)}
 villagers(g2,site,cx,cy,now,false,py)}
function front(cx,cy,now,site){if(!site||!inView(site,cx,cy))return;const g2=window.g||g;const st=ST();const py=P.y;
 for(const it of order(site)){const wy=(site.ty+base(it))*T+16;if(wy>py)drawItem(g2,site,it,cx,cy,now,st)}
 villagers(g2,site,cx,cy,now,true,py);fx(g2,site,cx,cy,now,st);label(g2,site,cx,cy)}
window.ASY={v:537,ground,front,scene};
})();
