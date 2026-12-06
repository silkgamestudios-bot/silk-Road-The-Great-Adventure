/* caleta-geo.js · v596 · GEOMETRÍA COMPARTIDA de «La Caleta Ahogada» (el cliente y el servidor cargan EL MISMO archivo).
   Aquí vive todo lo que debe coincidir al milímetro en los dos lados:
   · el pueblo pesquero abandonado de la costa sur de Sericia (casas, muelle, atrezo, hoyo de entrada, la NPC);
   · las 4 plantas de las Bodegas de la Caleta (salas, pasillos, escaleras, pilares, jefes);
   · los 500 cofres enterrados (id 0‑499, planta y casilla) → el servidor los usa para comprobar que cavas DONDE está el cofre;
   · las 6 misiones únicas de Marenka (objetivos y textos; los premios los decide solo el servidor).
   Todo es determinista: sin Math.random ni Date. Mismo archivo ⇒ mismas casillas en cliente y servidor. */
(function(root,make){const o=make();if(typeof module==='object'&&module.exports)module.exports=o;else root.CLG=o})(typeof self!=='undefined'?self:this,function(){
'use strict';
const T=32;
/* ───────── sitio ───────── */
const VIL={x:436,y:886};                          /* centro del pueblo (casillas del mapa de Sericia) */
const REG={rx:384,ry:312,w:128,h:92};             /* región del mapa que ocupan las 4 plantas (se talla como cualquier cueva): la zona más vacía de Sericia, lejos de ciudades, cuevas y santuarios */
const NFL=4,LV=[25,35,45,50],NCH=[150,135,115,100];   /* plantas · nivel de los monstruos · cofres por planta (suman 500) */
const NCHT=NCH.reduce((a,b)=>a+b,0);
const FNM=['Bodegas anegadas','Túneles de contrabandistas','Cripta de los ahogados','Cámara del Leviatán'];
/* ───────── generador de números (el mismo del juego: dgRng) ───────── */
function rng(s){let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const ri=(r,a,b)=>a+Math.floor(r()*(b-a+1));
/* ───────── máscara de suelo (réplica exacta de rect/dot/line del juego) ───────── */
function mkMask(w,h){const m=new Uint8Array(w*h);
 const carve=(x,y)=>{x=Math.round(x);y=Math.round(y);if(x>=2&&y>=2&&x<w-2&&y<h-2)m[y*w+x]=1};
 const dot=(cx,cy,rad)=>{const q=Math.ceil(rad),X=Math.round(cx),Y=Math.round(cy);for(let y=-q;y<=q;y++)for(let x=-q;x<=q;x++)if(x*x+y*y<=rad*rad+.3)carve(X+x,Y+y)};
 const line=(x1,y1,x2,y2,rad)=>{const n=Math.max(1,Math.ceil(Math.hypot(x2-x1,y2-y1)));for(let i=0;i<=n;i++)dot(x1+(x2-x1)*i/n,y1+(y2-y1)*i/n,rad)};
 const rect=(x,y,a,b)=>{for(let j=0;j<b;j++)for(let i=0;i<a;i++)carve(x+i,y+j)};
 const wall=(x,y)=>{x=Math.round(x);y=Math.round(y);if(x>=2&&y>=2&&x<w-2&&y<h-2)m[y*w+x]=0};
 return{m,carve,dot,line,rect,wall}}
/* ───────── una planta ───────── */
const W=REG.w,H=REG.h;
/* parámetros por planta: rejilla de salas, tamaños, forma de los pasillos, pilares, salas con escalera */
const SPEC=[
 {cols:5,rows:4,wmin:13,wmax:19,hmin:9,hmax:15,extra:.30,sat:0,pil:0,cr:1.5,ups:[[0,3],[0,2]],dns:[[4,0],[4,1]],gr:[2,1],wind:0},
 {cols:4,rows:4,wmin:12,wmax:17,hmin:9,hmax:13,extra:.38,sat:2,pil:0,cr:1.5,ups:[[0,3],[0,2]],dns:[[3,0],[3,1]],gr:[2,2],wind:1},
 {cols:4,rows:3,wmin:17,wmax:24,hmin:14,hmax:20,extra:.22,sat:0,pil:1,cr:2,ups:[[0,2],[0,1]],dns:[[3,0],[3,1]],gr:[2,1],wind:0},
 {cols:3,rows:3,wmin:21,wmax:30,hmin:17,hmax:23,extra:.20,sat:0,pil:1,cr:2,ups:[[0,2],[0,1]],dns:[[2,0],[2,1]],gr:[1,1],wind:0}];
const FC={};
function floor(f){f=f|0;if(f<1||f>NFL)return null;if(FC[f])return FC[f];
 const sp=SPEC[f-1],r=rng(59000+f*977),{cols,rows}=sp,X0=5,Y0=5,cw=(W-2*X0)/cols,ch=(H-2*Y0)/rows,K=mkMask(W,H),rooms=[],grid=[];
 /* 1) salas: una por casilla de la rejilla (rectangulares; en la planta 2 llevan «satélites» para parecer cuevas) */
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const w=Math.min(ri(r,sp.wmin,sp.wmax),Math.floor(cw)-3),h=Math.min(ri(r,sp.hmin,sp.hmax),Math.floor(ch)-3);
  const x=Math.round(X0+i*cw+ri(r,1,Math.max(1,Math.floor(cw)-w-1))),y=Math.round(Y0+j*ch+ri(r,1,Math.max(1,Math.floor(ch)-h-1)));
  const o={x,y,w,h,cx:x+(w>>1),cy:y+(h>>1),i,j,sat:[],pil:[]};
  K.rect(x,y,w,h);
  for(let s=0;s<sp.sat;s++){const sw=Math.max(5,Math.round(w*(.45+r()*.2))),sh=Math.max(5,Math.round(h*(.45+r()*.2))),sx=x+(r()<.5?-Math.round(sw*.5):w-Math.round(sw*.5)),sy=y+(r()<.5?-Math.round(sh*.5):h-Math.round(sh*.5));
   const q={x:Math.max(4,Math.min(W-5-sw,sx)),y:Math.max(4,Math.min(H-5-sh,sy)),w:sw,h:sh};K.rect(q.x,q.y,q.w,q.h);o.sat.push(q)}
  rooms.push(o);grid[j*cols+i]=o}
 const at=(i,j)=>grid[j*cols+i];
 /* 2) conexiones: árbol de expansión aleatorio + algunos pasillos extra (hay vueltas y rutas largas) */
 const links=[],seen=new Set([0]),st=[0],key=(a,b)=>a<b?a+'-'+b:b+'-'+a,have=new Set();
 const nbs=idx=>{const i=idx%cols,j=(idx/cols)|0,o=[];if(i>0)o.push(idx-1);if(i<cols-1)o.push(idx+1);if(j>0)o.push(idx-cols);if(j<rows-1)o.push(idx+cols);return o};
 while(st.length){const c=st[st.length-1],n=nbs(c).filter(q=>!seen.has(q));if(!n.length){st.pop();continue}const q=n[Math.floor(r()*n.length)];seen.add(q);links.push([c,q]);have.add(key(c,q));st.push(q)}
 for(let idx=0;idx<rooms.length;idx++)for(const q of nbs(idx))if(q>idx&&!have.has(key(idx,q))&&r()<sp.extra){links.push([idx,q]);have.add(key(idx,q))}
 const cor=[];                                                           /* pasillos: segmentos [x1,y1,x2,y2,radio] */
 const seg=(a,b,c,d)=>{cor.push([a,b,c,d,sp.cr]);K.line(a,b,c,d,sp.cr)};
 for(const [a,b] of links){const A=rooms[a],B=rooms[b];
  if(sp.wind){const mx=Math.round((A.cx+B.cx)/2+(r()-.5)*10),my=Math.round((A.cy+B.cy)/2+(r()-.5)*8),qx=Math.max(5,Math.min(W-6,mx)),qy=Math.max(5,Math.min(H-6,my));
   if(r()<.5){seg(A.cx,A.cy,qx,A.cy);seg(qx,A.cy,qx,qy);seg(qx,qy,B.cx,qy);seg(B.cx,qy,B.cx,B.cy)}else{seg(A.cx,A.cy,A.cx,qy);seg(A.cx,qy,qx,qy);seg(qx,qy,qx,B.cy);seg(qx,B.cy,B.cx,B.cy)}}
  else if(r()<.5){seg(A.cx,A.cy,B.cx,A.cy);seg(B.cx,A.cy,B.cx,B.cy)}else{seg(A.cx,A.cy,A.cx,B.cy);seg(A.cx,B.cy,B.cx,B.cy)}}
 /* 3) escaleras y sala del guardián */
 const idxOf=(i,j)=>j*cols+i,ups=sp.ups.map(([i,j])=>idxOf(i,j)),dns=sp.dns.map(([i,j])=>idxOf(i,j)),gr=idxOf(sp.gr[0],sp.gr[1]);
 /* 4) pilares (plantas 3 y 4): bloques de 2×2 en las esquinas interiores de las salas, lejos de escaleras y de la sala del guardián */
 if(sp.pil)rooms.forEach((o,idx)=>{if(ups.includes(idx)||dns.includes(idx)||idx===gr||o.w<15||o.h<12)return;
  const mx=Math.max(4,(o.w>>2)),my=Math.max(4,(o.h>>2));
  for(const [px,py] of [[o.x+mx,o.y+my],[o.x+o.w-mx-2,o.y+my],[o.x+mx,o.y+o.h-my-2],[o.x+o.w-mx-2,o.y+o.h-my-2]]){
   for(let b=0;b<2;b++)for(let a=0;a<2;a++)K.wall(px+a,py+b);o.pil.push([px,py])}});
 /* la sala del guardián de la planta final lleva un anillo de pilares alrededor del centro (nunca sobre el centro: ahí aparece el jefe) */
 if(f===NFL){const o=rooms[gr];for(let k=0;k<8;k++){const a=k*Math.PI/4+Math.PI/8,px=Math.round(o.cx+Math.cos(a)*(o.w*.34)),py=Math.round(o.cy+Math.sin(a)*(o.h*.34));for(let b=0;b<2;b++)for(let c=0;c<2;c++)K.wall(px+c,py+b);o.pil.push([px,py])}}
 else if(f===3){const o=rooms[gr];for(const [dx,dy] of [[-.32,-.3],[.32,-.3],[-.32,.3],[.32,.3]]){const px=Math.round(o.cx+dx*o.w),py=Math.round(o.cy+dy*o.h);for(let b=0;b<2;b++)for(let c=0;c<2;c++)K.wall(px+c,py+b);o.pil.push([px,py])}}
 /* 5) el motor talla un cuadrado de 5×5 alrededor del centro de las salas de escalera y del guardián: lo reflejo para que las máscaras coincidan */
 for(const idx of new Set(ups.concat(dns,[gr]))){const o=rooms[idx];for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)K.carve(o.cx+x,o.cy+y)}
 /* 6) cofres: casillas interiores (las 4 vecinas son suelo), lejos de escaleras y del jefe, con separación mínima, repartidas por TODA la planta */
 const m=K.m,fl=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&m[y*W+x]===1;
 const far=[];for(const idx of ups.concat(dns))far.push([rooms[idx].cx,rooms[idx].cy,5.5]);far.push([rooms[gr].cx,rooms[gr].cy,(f===3||f===NFL)?7.5:4.5]);
 const cand=[];for(let y=3;y<H-3;y++)for(let x=3;x<W-3;x++){if(!fl(x,y)||!fl(x+1,y)||!fl(x-1,y)||!fl(x,y+1)||!fl(x,y-1))continue;if(far.some(q=>Math.hypot(x-q[0],y-q[1])<q[2]))continue;cand.push(x+y*W)}
 for(let i=cand.length-1;i>0;i--){const j=Math.floor(r()*(i+1));const t=cand[i];cand[i]=cand[j];cand[j]=t}
 const want=NCH[f-1],chosen=[];let sepv=3.2;
 for(const pass of [3.2,2.6,2.0,1.5]){sepv=pass;
  for(const c of cand){if(chosen.length>=want)break;const x=c%W,y=(c/W)|0;if(chosen.some(q=>(q[0]-x)*(q[0]-x)+(q[1]-y)*(q[1]-y)<sepv*sepv))continue;chosen.push([x,y])}
  if(chosen.length>=want)break}
 /* orden estable: por sala y luego por posición (los ids no dependen del orden de candidatos del barajado) */
 chosen.sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
 const base=NCH.slice(0,f-1).reduce((a,b)=>a+b,0),chests=chosen.map((q,k)=>({id:base+k,f,x:q[0],y:q[1]}));
 /* clase de cada cofre (visible en el montículo): 0 común · 1 plata · 2 oro · y banderas de reliquia y maldito. Solo orientan al jugador: el premio lo tira el servidor. */
 const rr=rng(77000+f*313);
 for(const c of chests){const q=rr();c.g=q<.62?0:q<.90?1:2;c.cu=rr()<.035?1:0;c.rl=-1}
 /* 6 reliquias por planta: en los cofres más alejados de la entrada */
 const sx=rooms[ups[0]].cx,sy=rooms[ups[0]].cy,byD=chests.slice().sort((a,b)=>Math.hypot(b.x-sx,b.y-sy)-Math.hypot(a.x-sx,a.y-sy));
 const rel=[];for(const c of byD){if(rel.length>=6)break;if(rel.some(q=>Math.hypot(q.x-c.x,q.y-c.y)<14))continue;rel.push(c)}
 rel.forEach((c,k)=>{c.rl=(f-1)*6+k;c.g=2});
 const out={f,w:W,h:H,mask:m,rooms,links,cor,ups,dns,gr,chests,
  boss:{x:rooms[gr].cx,y:rooms[gr].cy},st:{x:rooms[ups[0]].cx,y:rooms[ups[0]].cy}};
 return FC[f]=out}
/* ───────── cofres globales ───────── */
let ALL=null;
function chests(){if(ALL)return ALL;ALL=[];for(let f=1;f<=NFL;f++)for(const c of floor(f).chests)ALL.push(c);return ALL}
function chest(id){const a=chests();return a[id|0]||null}
const chestWorld=c=>({x:(REG.rx+c.x+.5)*T,y:(REG.ry+c.y+.5)*T});          /* centro de la casilla del cofre, en píxeles del mapa */
/* ───────── pueblo: casas, atrezo, personaje, hoyo ───────── */
/* coordenadas RELATIVAS al centro del pueblo (casillas); y crece hacia el sur (el mar). 'k' = estilo de edificio. */
const SH=11;                                       /* fila de la orilla (relativa): 886+11 = 897, última fila de tierra antes del mar */
const BLD=[
 {id:'cas1',x:-21,y:-8,w:6,h:4,k:'casa',nm:'Casa del Remero',seed:3},
 {id:'cob1',x:-13,y:-9,w:7,h:4,k:'cobertizo',nm:'Cobertizo de redes',seed:7},
 {id:'cas2',x:-20,y:-1,w:5,h:4,k:'casa',nm:'Casa de Don Tomás',seed:11},
 {id:'sal1',x:-13,y:-2,w:6,h:4,k:'salazon',nm:'Salazón',seed:13},
 {id:'tav1',x:-4,y:-9,w:9,h:5,k:'taberna',nm:'Taberna «La Ancla Rota»',seed:17},
 {id:'far1',x:7,y:-8,w:5,h:4,k:'casa',nm:'Casa del Farero',seed:19},
 {id:'bot1',x:14,y:-9,w:6,h:4,k:'casa',nm:'Botica del Puerto',seed:23},
 {id:'mar1',x:13,y:-2,w:6,h:4,k:'casa',nm:'Casa de Marenka',seed:29,lit:1},
 {id:'ast1',x:-6,y:2,w:8,h:4,k:'astillero',nm:'Astillero chico',seed:31},
 {id:'pal1',x:2,y:4,w:8,h:5,k:'palafito',nm:'Casa del Muelle',seed:37}];
/* el hoyo está BAJO la casa del muelle (palafito): hueco entre los pilotes, a la altura del pie de la casa */
const HOLE={x:6,y:8};                               /* relativo al centro del pueblo */
const NPC={id:'marenka',nm:'Marenka, la Última Pescadora',x:15,y:3};
const PIER={x:10,y:9,w:3,len:5};                    /* muelle: de la orilla hacia el mar (len filas; las dos últimas están dentro del mar del mapa) */
/* barcos varados, redes, barriles… (x,y relativos; k = tipo) */
const PROPS=[
 {k:'bote',x:-15,y:8,a:0},{k:'casco',x:-6,y:9,a:1},{k:'bote',x:19,y:9,a:2},{k:'ancla',x:0,y:0},{k:'pozo',x:-9,y:4},
 {k:'red',x:-18,y:5},{k:'red',x:-16,y:5},{k:'red',x:12,y:6},{k:'barril',x:-3,y:-3},{k:'barril',x:-2,y:-3},{k:'caja',x:8,y:-3},
 {k:'barril',x:-14,y:2},{k:'caja',x:-1,y:6},{k:'caja',x:0,y:6},{k:'barril',x:11,y:2},{k:'hoguera',x:16,y:4},
 {k:'tumba',x:-19,y:-12},{k:'tumba',x:-17,y:-12},{k:'tumba',x:-15,y:-12},{k:'tumba',x:-18,y:-10},{k:'tumba',x:-16,y:-10},
 {k:'farol',x:-1,y:-1},{k:'farol',x:10,y:-1},{k:'farol',x:-10,y:-1},{k:'campana',x:4,y:-2},
 {k:'percha',x:-12,y:6},{k:'percha',x:-10,y:7},{k:'percha',x:-8,y:6},{k:'mastil',x:14,y:7},{k:'ancla2',x:8,y:9}];
/* cosas que se pueden examinar (texto de ambiente; el botón contextual dice «Examinar») */
const LORE=[
 {id:'cartel',x:-2,y:2,nm:'Cartel del muelle',tx:'<i>«CALETA DE SAN BRAULIO — Pesca, sal y buen puerto. Prohibido amarrar de noche.»</i><br><br>Alguien tachó la última frase y escribió debajo, con alquitrán: <b>«Ella no deja amarrar.»</b>'},
 {id:'ancla',x:0,y:1,nm:'El ancla de la plaza',tx:'Un ancla enorme de hierro, clavada en el centro de la plaza como un monumento. Está cubierta de algas secas, aunque el mar queda a diez pasos. En la argolla cuelga una cinta de luto.'},
 {id:'campana',x:4,y:-1,nm:'Campana del puerto',tx:'La campana del puerto no tiene badajo. Aun así, al acercarte oyes un tañido muy lejano, bajo tus pies, como si alguien la tocara desde el fondo del mar.'},
 {id:'tumbas',x:-17,y:-9,nm:'Cruces del cementerio',tx:'Seis cruces de madera y una séptima caída. En cada una cuelga un anzuelo con un nombre grabado. Las tumbas están vacías: <b>los pescadores no volvieron ni para ser enterrados.</b>'},
 {id:'diario',x:-7,y:3,nm:'Diario del astillero',tx:'Entre tablas podridas encuentras un cuaderno hinchado por la sal. Última página legible:<br><br><i>«El capitán dice que la Perla vale más que el pueblo entero. Los hombres bajaron anoche a las bodegas con las palas y no han subido. Yo oigo el agua subir dentro de la tierra.»</i>'},
 {id:'bote',x:-14,y:7,nm:'Bote volcado',tx:'Un bote partido por la mitad, con el casco lleno de lapas. En la proa, grabado a cuchillo: <b>«Marenka II»</b>. Alguien raspó la pintura de un nombre anterior.'},
 {id:'red',x:12,y:5,nm:'Red rota',tx:'La red de pesca está rasgada desde dentro hacia fuera, como si algo muy grande hubiese salido de ella. Entre las mallas queda una escama del tamaño de tu mano, negra y con brillo de aceite.'},
 {id:'pozo',x:-9,y:5,nm:'Pozo seco',tx:'El pozo está seco, pero al asomarte huele a sal y a algas. Al fondo no hay piedra: hay un resplandor verdoso que sube y baja como una respiración.'}];
/* sólidos del pueblo (casillas absolutas relativas al centro): [x,y,w,h]. Los usa el cliente para colisiones; el servidor no los necesita. */
const SOL=[];
for(const b of BLD){if(b.k==='palafito'){/* cuerpo de la casa macizo hasta la línea de los pilotes; por delante (fila del hoyo) se camina entre los pilotes */
  SOL.push([b.x,b.y,b.w,b.h-1.45]);for(const px of [b.x+.2,b.x+2.4,b.x+3.6,b.x+5.2,b.x+7.3])SOL.push([px,b.y+b.h-1.45,.45,.75])}
 else SOL.push([b.x,b.y,b.w,b.h])}
for(const p of PROPS){if(p.k==='barril'||p.k==='caja')SOL.push([p.x,p.y,1,1]);else if(p.k==='bote')SOL.push([p.x-1.2,p.y-.4,3.4,1.5]);else if(p.k==='casco')SOL.push([p.x-1.5,p.y-.5,4,1.6]);else if(p.k==='pozo')SOL.push([p.x,p.y,1.4,1.2]);else if(p.k==='ancla')SOL.push([p.x-.5,p.y-.2,1.2,.9]);else if(p.k==='tumba')SOL.push([p.x+.15,p.y+.2,.7,.6])}
/* ───────── las misiones de Marenka ───────── */
const Q=[
 {id:'q1',nm:'Las redes rotas',lv:25,
  tx:'Marenka remienda una red que ya no sirve para nada. «Nadie baja a las bodegas y vuelve igual. Los que se ahogaron allí abajo siguen trabajando, como si el turno no hubiera acabado. Si quieres mi confianza, empieza por el primer piso: limpia el pasillo y demuéstrame que sabes cavar.»',
  st:[{t:'kill',f:1,n:50,tx:'Derrota 50 monstruos de las Bodegas anegadas (piso 1)'},{t:'dig',f:1,n:15,tx:'Desentierra 15 cofres del piso 1'}],
  fin:'«Todavía respiras. Eso es más de lo que pude decir de mis hermanos. Toma: unas calzas de pescador, las únicas que no se pudrieron.»',rw:'Calzas únicas · experiencia'},
 {id:'q2',nm:'El diario del capitán',lv:30,
  tx:'«Mi padre escribió un diario sobre lo que había en las bodegas, pero se quedó en los túneles de los contrabandistas. Baja al segundo piso, abre cofres hasta dar con sus notas y mata a los que custodian el camino.»',
  st:[{t:'kill',f:2,n:70,tx:'Derrota 70 monstruos de los Túneles de contrabandistas (piso 2)'},{t:'dig',f:2,n:25,tx:'Desentierra 25 cofres del piso 2'}],
  fin:'«Esta es su letra. Habla de la Perla… y de algo que duerme debajo de la cripta. Gracias. Estas botas eran suyas.»',rw:'Botas únicas · experiencia'},
 {id:'q3',nm:'La Madre de las Mareas',lv:38,
  tx:'«En la cripta del tercer piso reina la Madre de las Mareas, la que ahoga a los que se atreven a bajar con el agua de la propia sala. Ni la sal ni el hierro la detienen mucho tiempo. Mátala y trae su sombra a mi hoguera.»',
  st:[{t:'kill',f:3,n:60,tx:'Derrota 60 monstruos de la Cripta de los ahogados (piso 3)'},{t:'boss',b:'mid',n:1,tx:'Derrota a la Madre de las Mareas'}],
  fin:'«La marea se quedó callada esta noche. Por primera vez en años. Estos guantes los tejió ella con redes de los muertos; ahora te sirven a ti.»',rw:'Guantes únicos · experiencia'},
 {id:'q4',nm:'Hueso de leviatán',lv:45,
  tx:'«Mucho antes de la Perla, el pueblo ya sabía que bajo la tierra duerme algo enorme. Los cofres del cuarto piso son sus ofrendas. Quien las toma despierta su hambre. Aun así necesito 40 de ellas… y que sobrevivas a lo que vigila esa cámara.»',
  st:[{t:'kill',f:4,n:60,tx:'Derrota 60 monstruos de la Cámara del Leviatán (piso 4)'},{t:'dig',f:4,n:40,tx:'Desentierra 40 cofres del piso 4'}],
  fin:'«Cuarenta ofrendas menos. Ahora sí oye tu nombre… Llévate esto: el gorro del capitán, que ya no necesita mirar al mar.»',rw:'Gorro único · experiencia'},
 {id:'q5',nm:'El Leviatán varado',lv:50,
  tx:'«Va a salir. Con la Perla o sin ella, la marea lo está llamando. Hay que matarlo ahí abajo, en la cámara del fondo, antes de que suba por el pozo y se lleve lo que queda del pueblo. Es lo más difícil que te he pedido: <b>ven con el equipo preparado</b>.»',
  st:[{t:'boss',b:'fin',n:1,tx:'Derrota al Leviatán varado en la Cámara del Leviatán (piso 4)'}],
  fin:'«Se acabó… La caleta respira por primera vez desde que yo era niña. El arpón es tuyo, y con él el nombre de quien devolvió el mar a su sitio.»',rw:'Arpón legendario único · experiencia'},
 {id:'q6',nm:'El tesoro de la Caleta',lv:50,
  tx:'«Hay quinientos cofres en las bodegas: la fortuna de un pueblo entero. Los que no cayeron con la marea la escondieron allí. Reúne las reliquias que dejaron junto a ellos y yo te daré lo que guardé para el final.»',
  st:[{t:'rel',n:24,tx:'Reúne las 24 reliquias de la Caleta (en cofres especiales de los 4 pisos)'}],
  fin:'«Veinticuatro. El pueblo entero te saluda desde el fondo del mar. Este es el último regalo de la Caleta.»',rw:'Coraza única · experiencia'}];
const RELN=['Anzuelo de plata','Dedal de capitán','Brújula sin norte','Pipa de espuma','Medallón de la Virgen del Mar','Moneda de dos caras',
 'Reloj de arena roto','Cuerno de niebla','Rosario de coral','Sextante torcido','Carta de navegar','Vaso de peltre','Pendiente de marinero','Sello del gremio',
 'Llave de bodega','Candil de aceite','Mascarón diminuto','Botón de uniforme','Peine de nácar','Cuchillo de destripar','Perla gris','Silbato de contramaestre','Medalla del náufrago','Campanilla de proa'];
return{T,VIL,REG,NFL,LV,NCH,NCHT,FNM,floor,chests,chest,chestWorld,SH,BLD,HOLE,NPC,PIER,PROPS,LORE,SOL,Q,RELN,rng}});
