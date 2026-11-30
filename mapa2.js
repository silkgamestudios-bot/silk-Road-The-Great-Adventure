/* v479 · MAPA 2 · LA RUTA MARÍTIMA (mar navegable). Se carga solo cuando el jugador zarpa desde el Astillero.
   Datos de las 41 islas en ISL (una ficha por isla). Fase 1: navegar, descubrir islas y ver la ficha de cada una. */
(function(){
if(window.SEA&&window.SEA.v)return;
/* v579: el mar es F veces más grande (islas más separadas); el mapamundi no cambia porque WK = .3/F */
const F=3,SWD=7000*F,SHT=5000*F,PORT={x:320*F,y:2500*F},COAST=6250*F,R0=950*F,RW=870*F;
const RING=[
 {n:'Costa de Jade',lv:[15,22],c:'#6fbf73',s:'#2f7d4a',w:'#2a8fa8',mod:'templado'},
 {n:'Mar de las Especias',lv:[22,30],c:'#d1a94d',s:'#8a6a1e',w:'#2a85a0',mod:'tropical'},
 {n:'Archipiélago del Monzón',lv:[30,38],c:'#5f8f6a',s:'#2c4f3a',w:'#2a6f7a',mod:'lluvia'},
 {n:'Mares de Fuego',lv:[38,46],c:'#8a4a32',s:'#e0612a',w:'#2a5f78',mod:'calor'},
 {n:'Cementerio de Barcos',lv:[46,54],c:'#7b8a90',s:'#3f4f55',w:'#25606c',mod:'niebla'},
 {n:'Hielos del Umbral',lv:[54,60],c:'#e6f6ff',s:'#9ccce6',w:'#2a6c90',mod:'hielo'}];
/* [nombre, anillo(1-6), tema, material firma (emoji nombre), misión] */
const ISL=[
['Isla Arrozal',1,'Campos y aldea de pescadores','🌾 Arroz dorado','Ahuyentar ratas gigantes de la cosecha'],
['Isla del Bambú',1,'Bosque denso de bambú','🎋 Bambú','Pandas ladrones de bambú'],
['Isla Perla',1,'Playas y buceo','🦪 Perla','Rescatar buzos de los cangrejos'],
['Isla Jengibre',1,'Colinas y huertos','🫚 Raíz de jengibre','Conseguir la receta del cocinero local'],
['Isla del Té',1,'Terrazas verdes','🍃 Hoja de té','Caravana asaltada'],
['Isla Cinabrio',1,'Mina roja','🔴 Cinabrio','Mineros atrapados'],
['Isla Farol',1,'Faro y acantilados','🔦 Lente de faro','Reencender el faro'],
['Isla Clavo',2,'Selva de especias','🌰 Clavo','Plaga de escarabajos'],
['Isla Canela',2,'Bosque de canelos','🟤 Corteza de canela','El guardián del árbol viejo'],
['Isla Pimienta',2,'Bazar y contrabandistas','⚫ Pimienta negra','Atrapar a los contrabandistas'],
['Isla Azafrán',2,'Campos de flores','🌺 Hilos de azafrán','Flores que muerden'],
['Isla Nuez Moscada',2,'Colinas de monos','🥜 Nuez moscada','Monos ladrones'],
['Isla Sándalo',2,'Templo escondido','🪵 Madera de sándalo','El templo escondido'],
['Isla Cardamomo',2,'Bazar flotante','🌿 Vainas de cardamomo','El tigre del bazar (mini-jefe)'],
['Isla Monzón',3,'Lluvia eterna','🌧️ Agua de tormenta','Reparar los diques'],
['Isla Cieno',3,'Pantano venenoso','🟢 Cieno venenoso','Antídoto para la aldea'],
['Isla Manglar',3,'Raíces gigantes','🌳 Madera de manglar','Cazar caimanes'],
['Isla Niebla',3,'Visibilidad casi nula','🍄 Musgo plateado','Encontrar al guía perdido'],
['Isla Orquídea',3,'Flores raras','💠 Orquídea azul','La botánica obsesiva'],
['Isla Caimán',3,'Ciénaga de caimanes','🐊 Cuero de caimán','Cacería del caimán rey'],
['Isla Loto',3,'Estanques sagrados','🪷 Loto sagrado','Los monjes y la serpiente'],
['Isla Obsidiana',4,'Volcán de vidrio negro','⬛ Obsidiana','Forjadores rivales'],
['Isla Brasa',4,'Campos de brasas','🔥 Brasa viva','Golems de lava'],
['Isla Azufre',4,'Fumarolas y gases','🟡 Azufre','Gases tóxicos (necesitas antídoto)'],
['Isla Ceniza',4,'Ciudad enterrada','🌫️ Ceniza maldita','La ciudad enterrada'],
['Isla Magma',4,'Cráter activo','🌋 Núcleo de magma','Mini-jefe: el volcán'],
['Isla Dunas',4,'Desierto de cristal','🏜️ Arena de cristal','Caravanas y escorpiones gigantes'],
['Isla Espejismo',4,'Oasis que no existe','🪞 Fragmento de espejismo','El oasis que no existe'],
['Isla Naufragio',5,'Restos de galeones','🪵 Madera podrida','El capitán sin barco'],
['Isla Calavera',5,'Guarida pirata','💀 Hueso pirata','Tesoro maldito'],
['Isla Ancla',5,'Anclas gigantes','⚓ Ancla maldita','Liberar a las almas'],
['Isla Faro Fantasma',5,'Faro espectral','👻 Luz espectral','Encender el faro fantasma'],
['Isla Coral Negro',5,'Arrecife oscuro','🪸 Coral negro','Sirenas hostiles'],
['Isla Sirena',5,'Rocas del canto','🧜 Escama de sirena','El canto que paraliza'],
['Isla Kraken',5,'Aguas profundas','🦑 Tinta de kraken','Mini-jefe: el kraken'],
['Isla Escarcha',6,'Tundra de hielo','❄️ Cristal de escarcha','Lobos de hielo'],
['Isla Ballena',6,'Costa ballenera','🦴 Hueso de ballena','El ballenero herido'],
['Isla Aurora',6,'Observatorio polar','🌌 Luz de aurora','El observatorio'],
['Isla Ventisca',6,'Tormenta eterna','🧥 Cuero polar','Cruzar la tormenta'],
['Isla Cristal',6,'Cuevas de cristal','💎 Cristal puro','La cueva de cristal'],
['Isla Puerta Helada',6,'Paso al continente','🗝️ Llave de hielo','Mini-jefe guardián: abre el paso al continente']
];
const SHP={bote:{n:'Bote',ic:'🛶',sp:150,reach:2,sz:.8},velero:{n:'Velero',ic:'⛵',sp:200,reach:4,sz:1},carabela:{n:'Carabela',ic:'🚢',sp:240,reach:6,sz:1.15},galeon:{n:'Galeón',ic:'🏴‍☠️',sp:280,reach:7,sz:1.35}};
/* v573: licencia de navegación = VIP o Combo Cazador (misma llave del Submundo). Gratis: anillo 1 (Costa de Jade, islas Nv 15–22). */
/* v577: casco del barco (0–100 %). Se gasta navegando (más en aguas lejanas); con poco casco va más lento; a 0 % queda atracado hasta repararlo en el Astillero. */
const HULL=()=>{try{return typeof shipHull=='function'?shipHull(S.ship):100}catch(e){return 100}};
const HULLSET=v=>{try{if(typeof shipHullSet=='function')shipHullSet(S.ship,v)}catch(e){}};
const HSPD=h=>h>=60?1:Math.max(.4,.4+.6*h/60);
const LIC=()=>{try{return typeof seaLic=='function'?!!seaLic():true}catch(e){return true}};
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* posiciones fijas (semilla) */
const IS=[];(function(){const r=rng(2027721);for(let g=1;g<=6;g++){const list=ISL.filter(x=>x[1]==g),n=list.length;list.forEach((d,k)=>{const rg=RING[g-1],R=62+r()*52,band0=R0+(g-1)*RW,x=band0+110*F+r()*(RW-220*F),y=330*F+(k+.5)*(4340*F/n)+(r()-.5)*260*F;const lo=rg.lv[0],hi=rg.lv[1],a=Math.round(lo+(hi-lo)*k/n),b=Math.min(hi,a+Math.max(2,Math.round((hi-lo)/n)+1));const pts=[];const N=16,ph=r()*6,amp=.16+r()*.14;for(let i=0;i<N;i++){const an=i/N*Math.PI*2;pts.push(1+amp*Math.sin(an*3+ph)+amp*.6*Math.sin(an*5+ph*2)+(r()-.5)*.1)}IS.push({id:'i'+(IS.length+1),n:d[0],g,th:d[2],mat:d[3],q:d[4],x,y,R,lv:[a,b],pts,seed:Math.floor(r()*1e9),cv:null})})}})();
const ringOf=x=>x<R0?0:Math.min(7,1+Math.floor((x-R0)/RW));
let S=null,cv,cx,raf=0,keys={},joy=null,lastT=0,ui={};
function sv(){try{P.sea=P.sea||{};if(!P.sea.d)P.sea.d={};return P.sea}catch(e){return{d:{}}}}
function disc(id){const s=sv();if(!s.d[id]){s.d[id]=1;try{save()}catch(e){}return 1}return 0}
function isl(i){if(i.cv)return i.cv;const R=i.R,sz=Math.ceil((R*1.5+40)*2),c=document.createElement('canvas');c.width=c.height=sz;const g=c.getContext('2d'),m=sz/2,rg=RING[i.g-1],r=rng(i.seed);
 const path=(k)=>{g.beginPath();for(let a=0;a<i.pts.length;a++){const an=a/i.pts.length*Math.PI*2,rr=R*i.pts[a]*k;const x=m+Math.cos(an)*rr,y=m+Math.sin(an)*rr;a?g.lineTo(x,y):g.moveTo(x,y)}g.closePath()};
 g.fillStyle='rgba(120,230,240,.28)';path(1.28);g.fill();g.fillStyle='rgba(180,245,250,.35)';path(1.14);g.fill();
 g.fillStyle='#e8d9a6';path(1.04);g.fill();g.fillStyle=rg.c;path(.92);g.fill();g.fillStyle=rg.s;g.globalAlpha=.35;path(.6);g.fill();g.globalAlpha=1;
 const dots=Math.round(R/3.2);for(let d=0;d<dots;d++){const an=r()*6.283,rr=Math.sqrt(r())*R*.78,x=m+Math.cos(an)*rr,y=m+Math.sin(an)*rr,z=3+r()*5;
  if(i.g==6){g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.arc(x,y,z,0,6.3);g.fill()}
  else if(i.g==4){g.fillStyle=r()<.3?'#ff8a3a':'#3a2018';g.beginPath();g.arc(x,y,z*.8,0,6.3);g.fill()}
  else if(i.g==5){g.fillStyle='#4a3a2a';g.fillRect(x-z,y-1,z*2.4,2.5)}
  else{g.fillStyle=i.g==3?'#2f5a3c':'#2e7a3e';g.beginPath();g.arc(x,y,z,0,6.3);g.fill();g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.arc(x-1,y-1,z*.5,0,6.3);g.fill()}}
 return i.cv=c}
function css(){if(document.getElementById('sea-css'))return;const s=document.createElement('style');s.id='sea-css';s.textContent=`#sea{position:fixed;inset:0;z-index:99990;background:#06324a;font-family:inherit;color:#fff;touch-action:none;user-select:none}#sea canvas{position:absolute;inset:0;display:block;width:100%;height:100%;margin:0;border:0;box-shadow:none;max-width:none;image-rendering:auto;background:none}
#sea .sb{position:absolute;left:10px;top:10px;padding:8px 12px;border-radius:12px;background:rgba(5,30,48,.72);border:1px solid #4aa3ff66;font-size:14px;line-height:1.35;max-width:62vw}
#sea .sb small{opacity:.8}#sea .bt{position:absolute;padding:11px 16px;border-radius:12px;border:2px solid #ffd666;background:rgba(20,50,80,.9);color:#fff;font-size:15px;font-weight:700}
#sea .bt.g{font-weight:600}#sea .bt,#sea .cd button{background:linear-gradient(180deg,#2c4a78,#0f2442)!important;border:2px solid #e0b850!important;color:#ffe9a8!important;box-shadow:0 0 0 1px #2a1d08,0 3px 10px #000a,inset 0 1px 0 #ffffff44}#sea .sb{border:2px solid #d9b45a!important;background:linear-gradient(180deg,rgba(14,40,72,.85),rgba(5,20,40,.85))!important;box-shadow:0 0 0 1px #2a1d08,0 3px 10px #000a}#sea .tt{border:2px solid #d9b45a!important}#sea #seamm{border:2px solid #d9b45a!important}#sea .cd>div{border:3px solid #d9b45a!important;box-shadow:0 0 0 1px #2a1d08,0 8px 30px #000c}#sea #sx{right:10px;top:10px}#sea #sd{left:50%;bottom:26px;transform:translateX(-50%)}
#sea #seamm{position:absolute;inset:auto 10px 10px auto;width:150px;height:110px;max-width:150px;margin:0;border-radius:10px;border:1px solid #4aa3ff88;background:rgba(5,25,40,.78)}
#sea .tt{position:absolute;left:50%;top:70px;transform:translateX(-50%);padding:8px 16px;border-radius:20px;background:rgba(5,30,48,.85);border:1px solid #ffd666;font-size:15px;opacity:0;transition:opacity .4s;pointer-events:none;text-align:center;max-width:86vw}
#sea .cd{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,10,20,.62)}#sea .cd>div{width:min(460px,92vw);max-height:86vh;overflow:auto;padding:16px 18px;border-radius:16px;background:#0b2d44;border:2px solid #ffd666;line-height:1.45}
#sea .cd h2{margin:0 0 6px;font-size:21px}#sea .cd p{margin:5px 0}#sea .cd button{margin-top:10px;padding:10px 16px;border-radius:10px;border:2px solid #4aa3ff;background:#123e5e;color:#fff;font-size:15px}`;document.head.appendChild(s)}
function toast(t,ms){const e=ui.tt;if(!e)return;e.textContent=t;e.style.opacity=1;clearTimeout(e._t);e._t=setTimeout(()=>e.style.opacity=0,ms||2600)}
function resize(){if(!cv)return;const d=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(innerWidth*d);cv.height=Math.round(innerHeight*d);S.d=d}
let RET=null;
function open(shipId,at,ret){const sh=SHP[shipId];if(!sh||S)return;if(ret)RET=ret;css();S={ship:shipId,sh,x:at?at.x:PORT.x+130,y:at?at.y:PORT.y,a:at?Math.PI/2:0,v:0,ring:at?ringOf(at.x):0,near:null,card:0,t:0,wake:[]};
 const el=document.createElement('div');el.id='sea';el.innerHTML='<canvas></canvas><div class="sb"></div><button class="bt g" id="sx">⚓ Volver al puerto</button><button class="bt" id="sd" hidden></button><canvas id="seamm" width="150" height="110"></canvas><div class="tt"></div>';document.body.appendChild(el);
 cv=el.querySelector('canvas');cx=cv.getContext('2d');ui={el,sb:el.querySelector('.sb'),sx:el.querySelector('#sx'),sd:el.querySelector('#sd'),sm:el.querySelector('#seamm'),tt:el.querySelector('.tt')};resize();
 ui.sx.onclick=()=>{if(S&&!LIC()&&ringOf(S.x)>1&&!((astS().sg|0)>Date.now())){toast('⚓ Estás varado: tu licencia venció y se acabó la última pasada. Renueva tu VIP o Combo Cazador para volver al puerto.',6000);return}close()};ui.sd.onclick=()=>card(S.near);
 addEventListener('resize',resize);addEventListener('keydown',kd,true);addEventListener('keyup',ku,true);
 el.addEventListener('pointerdown',pd);el.addEventListener('pointermove',pm);el.addEventListener('pointerup',pu);el.addEventListener('pointercancel',pu);
 toast('⛵ ¡A navegar! WASD / flechas, o arrastra el dedo. Tu '+sh.n+' llega hasta el anillo '+sh.reach+'.',4500);lastT=performance.now();raf=requestAnimationFrame(loop)}
function close(){if(!S)return;try{if(S.hl!=null)HULLSET(S.hl)}catch(e){}cancelAnimationFrame(raf);removeEventListener('resize',resize);removeEventListener('keydown',kd,true);removeEventListener('keyup',ku,true);ui.el.remove();S=null;keys={};joy=null;try{save()}catch(e){}}
function kd(e){if(!S)return;const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){keys[k]=1;e.preventDefault();e.stopImmediatePropagation()}else if(k=='escape'&&S.card){card(null)}}
function ku(e){if(!S)return;const k=e.key.toLowerCase();if(keys[k]){delete keys[k];e.stopImmediatePropagation()}}
function pd(e){if(e.target.closest('button,.cd'))return;joy={x:e.clientX,y:e.clientY,dx:0,dy:0,id:e.pointerId}}
function pm(e){if(joy&&joy.id==e.pointerId){joy.dx=e.clientX-joy.x;joy.dy=e.clientY-joy.y}}
function pu(e){if(joy&&joy.id==e.pointerId)joy=null}
const CITIES=[{id:'i46',n:'Puerto Drakkar',g:6,lv:[57,63],th:'Puerto pesquero helado: barcos varados, redes y humo de pescado',mat:'—',q:'Ciudad segura con todas las tiendas',walk:{seed:9100,rx:47,ry:34,sw:2,fld:null,tk:'ice',td:.03,fx:'snow',pal:'ice1',mat:'cef',city:1,rc:['#2a6a9a'],mobs:[],npc:['Alcalde Orm','🧔'],flavor:'Bienvenido al puerto, viajero. Desde aquí parten y llegan todas las expediciones al continente.'},city:1},{id:'i47',n:'Hrafnheim',g:6,lv:[57,63],th:'Gran bazar de caravanas bajo la nieve',mat:'—',q:'Ciudad segura con todas las tiendas',walk:{seed:9101,rx:47,ry:34,sw:2,fld:null,tk:'ice',td:.03,fx:'snow',pal:'ice2',mat:'cef',city:1,rc:['#c98a3c'],mobs:[],npc:['Mercader Zahid','🧕'],flavor:'Aquí llegan caravanas de todos los mares. Si algo existe, se vende en este bazar.'},city:1},{id:'i48',n:'Fortaleza Valgrim',g:6,lv:[57,63],th:'Ciudad militar de piedra y hielo',mat:'—',q:'Ciudad segura con todas las tiendas',walk:{seed:9102,rx:47,ry:34,sw:2,fld:null,tk:'ice',td:.03,fx:'snow',pal:'ice3',mat:'cef',city:1,rc:['#6a7a8a'],mobs:[],npc:['Comandante Ysgar','🛡️'],flavor:'Las murallas nos protegen de las bestias. Un guerrero bien armado siempre es bienvenido.'},city:1},{id:'i49',n:'Salón de Valhalla',g:6,lv:[57,63],th:'Ciudad de templos bajo la luz polar',mat:'—',q:'Ciudad segura con todas las tiendas',walk:{seed:9103,rx:47,ry:34,sw:2,fld:null,tk:'ice',td:.03,fx:'snow',pal:'ice4',mat:'cef',city:1,rc:['#8a5ac8'],mobs:[],npc:['Abad Tenzin','🧘'],flavor:'Bajo la aurora el espíritu se afina. Entra, descansa y reza.'},city:1},{id:'i50',n:'Valle de Jotunheim',g:6,lv:[57,63],th:'Ciudad de pastores, establos y mamuts',mat:'—',q:'Ciudad segura con todas las tiendas',walk:{seed:9104,rx:47,ry:34,sw:2,fld:null,tk:'ice',td:.03,fx:'snow',pal:'ice2',mat:'cef',city:1,rc:['#7a5a3a'],mobs:[],npc:['Pastora Ingrid','👩‍🌾'],flavor:'Criamos mamuts y lobos desde hace generaciones. Los establos están siempre abiertos.'},city:1},{id:'i51',n:'Skaldburgo',g:6,lv:[57,63],th:'Ciudad minera construida sobre cristal',mat:'—',q:'Ciudad segura con todas las tiendas',walk:{seed:9105,rx:47,ry:34,sw:2,fld:null,tk:'ice',td:.03,fx:'snow',pal:'ice5',mat:'cef',city:1,rc:['#3aa8d8'],mobs:[],npc:['Capataz Ruk','⛏️'],flavor:'Todo lo que ves brilla porque lo extrajimos con estas manos. Las gemas se pagan bien aquí.'},city:1},{id:'i52',n:'Niflheim',g:6,lv:[57,63],th:'Ciudad antigua medio enterrada, hoy campamento de arqueólogos',mat:'—',q:'Ciudad segura con todas las tiendas',walk:{seed:9106,rx:47,ry:34,sw:2,fld:null,tk:'ice',td:.03,fx:'snow',pal:'ice6',mat:'cef',city:1,rc:['#7a6a5a'],mobs:[],npc:['Doctora Maren','🧑‍🔬'],flavor:'Excavamos lo que el hielo guardó durante siglos. No toques nada sin preguntarme.'},city:1},{id:'i53',n:'Refugio de Ragnarök',g:6,lv:[57,63],th:'Fortín en la frontera del mundo conocido',mat:'—',q:'Ciudad segura con todas las tiendas',walk:{seed:9107,rx:47,ry:34,sw:2,fld:null,tk:'ice',td:.03,fx:'snow',pal:'ice6',mat:'cef',city:1,rc:['#8a3a3a'],mobs:[],npc:['Vigía Kael','🧥'],flavor:'Más allá de aquí no hay mapa. Descansa, abastécete y suerte.'},city:1},];
const CZ=()=>[CONT2,CONT3,CONT4];
function card(i){const old=ui.el.querySelector('.cd');if(old)old.remove();S.card=i?1:0;if(!i)return;const rg=RING[i.g-1],first=disc('v'+i.id),n=Object.keys(sv().d).filter(k=>k[0]=='v').length;
 const d=document.createElement('div');d.className='cd';d.innerHTML=`<div><h2>🏝️ ${i.n}</h2><p><b>${rg.n}</b> · anillo ${i.g} · mobs <b>Nv ${i.lv[0]}–${i.lv[1]}</b></p><p>${i.th}.</p><p>Material de la isla: <b>${i.mat}</b></p><p>Misión del lugar: <i>${i.q}</i></p><p><small>Islas visitadas: ${Math.min(n,IS.length)}/${IS.length}${first?' · ¡primera visita!':''}</small></p><p><small>🚧 La exploración a pie (mobs, materiales y misiones) de esta isla se abre en las próximas versiones. Por ahora puedes navegar, descubrir y visitar el muelle.</small></p>${i.id=='i42'?CZ().map((z,n)=>'<button data-z="'+n+'" style="border-color:#8ad0ff">➡️ '+z.n+((P.fd[z.gate]|0)>0?'':' (necesita '+MATS[z.gate][0]+' '+MATS[z.gate][1]+')')+'</button> ').join(''):''}${i.id=='i42'?'<button id="seaw2m" style="border-color:#bfeaff">🌍 Entrar al Continente completo (mundo ártico · beta)</button> ':''}${i.id=='i42'?CITIES.map((z,n)=>'<button data-c="'+n+'" style="border-color:#ffd666">🏙️ '+z.n+'</button> ').join(''):''}${i.walk?'<button id="seawk" style="border-color:#ffd666;font-weight:700">🥾 Explorar a pie</button> ':''}<button id="seaback">Volver al barco</button></div>`;
 d.querySelector('#seaback').onclick=()=>card(null);const wb=d.querySelector('#seawk');if(wb)wb.onclick=()=>land(i);const w2m=d.querySelector('#seaw2m');if(w2m)w2m.onclick=()=>{try{SR_GAME.save()}catch(e){}setTimeout(()=>{location.href=location.pathname+'?w=2'},300)};d.querySelectorAll('button[data-c]').forEach(b=>b.onclick=()=>land(CITIES[+b.dataset.c]));d.querySelectorAll('button[data-z]').forEach(b=>b.onclick=()=>{const z=CZ()[+b.dataset.z];if((P.fd[z.gate]|0)>0)land(z);else toast('Forja '+MATS[z.gate][0]+' '+MATS[z.gate][1]+' en la Forja de la Ruta (Costa Helada).',4200)});ui.el.appendChild(d)}
function loop(t){if(!S)return;raf=requestAnimationFrame(loop);const dt=Math.min(.05,(t-lastT)/1000);lastT=t;step(dt);draw()}
function step(dt){if(S.card){S.v*=.9;return}let ix=0,iy=0;if(keys.a||keys.arrowleft)ix--;if(keys.d||keys.arrowright)ix++;if(keys.w||keys.arrowup)iy--;if(keys.s||keys.arrowdown)iy++;
 if(joy){const m=Math.hypot(joy.dx,joy.dy);if(m>10){ix=joy.dx/Math.max(m,60);iy=joy.dy/Math.max(m,60)}}
 const m=Math.hypot(ix,iy);if(m>0){const ta=Math.atan2(iy,ix);let da=ta-S.a;while(da>Math.PI)da-=6.283;while(da<-Math.PI)da+=6.283;S.a+=da*Math.min(1,dt*4.2);S.v+=(Math.min(1,m)*S.sh.sp*HSPD(S.hl==null?(S.hl=HULL()):S.hl)-S.v)*Math.min(1,dt*1.6)}else S.v*=Math.max(0,1-dt*.9);
 S.x+=Math.cos(S.a)*S.v*dt;S.y+=Math.sin(S.a)*S.v*dt;S.t+=dt;
 {if(S.hl==null)S.hl=HULL();const dd=Math.abs(S.v)*dt,rg0=Math.max(1,Math.min(6,ringOf(S.x)));if(dd>0&&S.hl>0){S.hl=Math.max(0,S.hl-dd/(600*F)*(1+.25*(rg0-1))*(ringOf(S.x)?1:0));S.hs=(S.hs||0)+dt;if(S.hs>3){S.hs=0;HULLSET(S.hl)}
  if(!S.h50&&S.hl<50){S.h50=1;toast('🛠️ Tu casco está por debajo del 50 %: navegas más lento. Repáralo en el Astillero.',5000)}
  if(S.hl<=0&&!S.hz0){S.hz0=1;HULLSET(0);toast('⚓ ¡El casco se rompió! Te remolcan al puerto: el barco queda atracado hasta repararlo en el Astillero.',7000);S.card=0;setTimeout(()=>{try{close()}catch(e){}},2600)}}}
 if(S.v>20&&Math.random()<dt*14)S.wake.push({x:S.x-Math.cos(S.a)*26,y:S.y-Math.sin(S.a)*26,l:1});S.wake=S.wake.filter(w=>(w.l-=dt*.8)>0);
 /* límites del mar y alcance del barco */
 S.x=Math.max(60,Math.min(COAST,S.x));S.y=Math.max(60,Math.min(SHT-60,S.y));
 const rr=ringOf(S.x),lic=LIC(),AS=(typeof astS=='function')?astS():{};
 if(lic){if(AS.sg)AS.sg=0;S.lapR=0}else if(rr>1&&!S.lapR){S.lapR=rr;if(!(AS.sg>Date.now())){AS.sg=Date.now()+864e5;toast('⏳ Tu licencia de navegación venció. Tienes 24 h para volver al puerto (última pasada); después quedarás varado. Renueva tu VIP o Combo Cazador.',8000)}else toast('⏳ Licencia vencida: te queda tiempo para volver al puerto.',5000)}
 const eR=lic?S.sh.reach:(S.lapR?Math.min(S.sh.reach,S.lapR):1);
 if(rr>eR){S.x=R0+eR*RW-4;S.v*=.4;if(!S.wn||S.t-S.wn>3){S.wn=S.t;toast(lic?'🌊 Aguas demasiado bravas para un '+S.sh.n+'. Necesitas un barco más grande para seguir.':'🔒 Más allá de la Costa de Jade necesitas licencia de navegación: VIP o Combo Cazador.',3800)}}
 if(S.x>=COAST-2&&(!S.wc||S.t-S.wc>4)&&!S.card){S.wc=S.t;if((P.fd.lhi|0)>0){S.x=COAST-70;S.v=0;card(CONT)}else toast('🧊 Costa de Hrímland: el paso está sellado. Necesitas la 🗝️ Llave de hielo (Isla Puerta Helada).',4200)}
 if(rr!=S.ring){S.ring=rr;toast(rr?'🧭 '+(RING[Math.min(rr,6)-1].n)+' · anillo '+Math.min(rr,6):'🏠 Aguas del puerto',3000)}
 S.near=null;for(const i of IS){const dx=S.x-i.x,dy=S.y-i.y,d=Math.hypot(dx,dy),lim=i.R*.95;if(d<lim+14){const k=(lim+14)/Math.max(d,1);S.x=i.x+dx*k;S.y=i.y+dy*k;S.v*=.6}if(d<420)disc(i.id);if(d<i.R*1.3+110)S.near=i}
 ui.sd.hidden=!S.near||!!S.card;if(S.near)ui.sd.textContent='⚓ Desembarcar en '+S.near.n;
 const s=sv(),nv=Object.keys(s.d).filter(k=>k[0]!='v').length,rg=Math.min(ringOf(S.x),6);const hp=Math.round(S.hl==null?HULL():S.hl);ui.sb.innerHTML=`${S.sh.ic} <b>${S.sh.n}</b> · ${rg?RING[rg-1].n:'Puerto'} · <span style="color:${hp>60?'#8dff9a':hp>30?'#ffd666':'#ff7a68'}">🛠️ Casco ${hp}%</span><br><small>Islas descubiertas ${nv}/${IS.length} · Nv mobs ${rg?RING[rg-1].lv[0]+'–'+RING[rg-1].lv[1]:'—'}</small>`}
function wave(W0,H0,cxs,cys,ringIdx){const w=RING[Math.max(0,Math.min(5,ringIdx-1))].w;return w}
function draw(){const d=S.d,w=cv.width,h=cv.height,vw=w/d,vh=h/d,cxw=S.x-vw/2,cyw=S.y-vh/2,rr=Math.max(1,Math.min(6,ringOf(S.x)));cx.setTransform(d,0,0,d,0,0);
 const gr=cx.createLinearGradient(0,0,0,vh);gr.addColorStop(0,RING[rr-1].w);gr.addColorStop(1,'#06324a');cx.fillStyle=gr;cx.fillRect(0,0,vw,vh);
 /* olas */
 cx.strokeStyle='rgba(255,255,255,.13)';cx.lineWidth=2;const G=110,t=S.t;for(let gx=Math.floor(cxw/G)*G;gx<cxw+vw+G;gx+=G)for(let gy=Math.floor(cyw/G)*G;gy<cyw+vh+G;gy+=G){const hh=Math.sin(gx*12.9898+gy*78.233)*43758.5453,f=hh-Math.floor(hh),x=gx+f*G-cxw,y=gy+((hh*7)%1+1)%1*G-cyw+Math.sin(t*1.3+f*9)*3;cx.beginPath();cx.moveTo(x-12,y);cx.quadraticCurveTo(x,y-6,x+12,y);cx.stroke()}
 /* separadores de anillos: banda de aguas más oscuras + boyas + rótulo de zona */
 {const lic=LIC();for(let g=1;g<=6;g++){const x=R0+g*RW-cxw;if(x<-60||x>vw+60)continue;
  const bg=cx.createLinearGradient(x-34,0,x+34,0);bg.addColorStop(0,'rgba(0,20,40,0)');bg.addColorStop(.5,'rgba(0,20,40,.20)');bg.addColorStop(1,'rgba(0,20,40,0)');cx.fillStyle=bg;cx.fillRect(x-34,0,68,vh);
  cx.setLineDash([3,26]);cx.lineCap='round';cx.lineWidth=5;cx.strokeStyle=(g===1&&!lic)?'rgba(255,200,90,.85)':'rgba(255,255,255,.5)';cx.beginPath();cx.moveTo(x,0);cx.lineTo(x,vh);cx.stroke();cx.setLineDash([]);cx.lineCap='butt';
  for(let by=(-cyw%150+150)%150;by<vh;by+=150){const bob=Math.sin(S.t*2+by)*2;cx.fillStyle='#e8453c';cx.beginPath();cx.arc(x,by+bob,7,0,6.3);cx.fill();cx.fillStyle='#fff';cx.fillRect(x-7,by+bob-1.5,14,3);cx.strokeStyle='rgba(0,0,0,.35)';cx.lineWidth=1.5;cx.beginPath();cx.arc(x,by+bob,7,0,6.3);cx.stroke()}
  if(vh>200){const lab=g===1?(lic?'Zona 2':'🔒 Zona 2 · requiere licencia'):'Zona '+(g+1);cx.font='bold 13px sans-serif';cx.textAlign='left';const tw=cx.measureText(lab).width+16;cx.fillStyle='rgba(8,24,44,.82)';cx.strokeStyle='#d9b45a';cx.lineWidth=1.5;const lx=x+10,ly=vh*.18;cx.beginPath();cx.roundRect?cx.roundRect(lx,ly-14,tw,24,8):cx.rect(lx,ly-14,tw,24);cx.fill();cx.stroke();cx.fillStyle='#ffe9a8';cx.fillText(lab,lx+8,ly+3)}}}
 /* puerto: arena con espuma, muelle de tablones con postes, cuerdas, cajas y faroles */
 const px=PORT.x-cxw,py=PORT.y-cyw;if(px>-400&&px<vw+400){const t=S.t;
  const sg=cx.createLinearGradient(px-300,0,px,0);sg.addColorStop(0,'#b98f55');sg.addColorStop(.7,'#d9b97c');sg.addColorStop(1,'#e8d29a');cx.fillStyle=sg;cx.fillRect(px-300,py-520,300,1040);
  cx.fillStyle='rgba(120,85,40,.16)';for(let k=0;k<70;k++){const q=Math.sin(k*91.7)*43758.5,f=q-Math.floor(q),q2=Math.sin(k*17.3)*9631.2,f2=q2-Math.floor(q2);cx.fillRect(px-290+f*270,py-500+f2*1000,2+f*3,2)}
  const wet=cx.createLinearGradient(px-26,0,px+4,0);wet.addColorStop(0,'rgba(90,70,40,0)');wet.addColorStop(1,'rgba(90,70,40,.38)');cx.fillStyle=wet;cx.fillRect(px-26,py-520,30,1040);
  for(let k=0;k<3;k++){const o=((t*.35+k*.33)%1);cx.strokeStyle='rgba(255,255,255,'+(.55*(1-o))+')';cx.lineWidth=3-k*.7;cx.beginPath();for(let y=-520;y<=520;y+=26){const X=px+4+o*16+Math.sin((y+py+t*30)*.05)*5;y==-520?cx.moveTo(X,py+y):cx.lineTo(X,py+y)}cx.stroke()}
  for(let k=-4;k<=4;k++){const Y=py+k*50-8;cx.fillStyle='rgba(0,30,50,.28)';cx.fillRect(px-14,Y+7,92,16);
   const wg=cx.createLinearGradient(0,Y,0,Y+16);wg.addColorStop(0,'#b4803f');wg.addColorStop(.5,'#9a6a32');wg.addColorStop(1,'#6e4a22');cx.fillStyle=wg;cx.fillRect(px-20,Y,90,16);
   cx.fillStyle='rgba(255,230,170,.22)';cx.fillRect(px-20,Y,90,2);cx.strokeStyle='rgba(40,22,8,.55)';cx.lineWidth=1;cx.strokeRect(px-19.5,Y+.5,89,15);
   cx.fillStyle='rgba(40,22,8,.55)';cx.fillRect(px-14,Y+6,3,3);cx.fillRect(px+58,Y+6,3,3)}
  cx.fillStyle='#5a3a18';cx.fillRect(px+72,py-226,6,452);cx.fillStyle='#46301a';for(let k=-4;k<=4;k+=1){const Y=py+k*50;cx.fillStyle='#4a3216';cx.beginPath();cx.arc(px+75,Y+0,6.5,0,6.3);cx.fill();cx.fillStyle='#7a5a2e';cx.beginPath();cx.arc(px+74,Y-1,3.5,0,6.3);cx.fill()}
  cx.strokeStyle='#d9c08a';cx.lineWidth=2.5;cx.beginPath();for(let k=-4;k<4;k++){const Y1=py+k*50,Y2=py+(k+1)*50;cx.moveTo(px+75,Y1);cx.quadraticCurveTo(px+86,(Y1+Y2)/2+6,px+75,Y2)}cx.stroke();
  for(const k of[-3,2]){const X=px-120,Y=py+k*50;cx.fillStyle='rgba(0,0,0,.25)';cx.fillRect(X+3,Y+30,46,8);cx.fillStyle='#8a5a28';cx.fillRect(X,Y,44,34);cx.strokeStyle='#4a2c10';cx.lineWidth=2;cx.strokeRect(X+1,Y+1,42,32);cx.beginPath();cx.moveTo(X,Y);cx.lineTo(X+44,Y+34);cx.moveTo(X+44,Y);cx.lineTo(X,Y+34);cx.stroke()}
  {const X=px-180,Y=py+3*50;cx.fillStyle='rgba(0,0,0,.25)';cx.beginPath();cx.ellipse(X+14,Y+30,18,6,0,0,6.3);cx.fill();cx.fillStyle='#7a4a20';cx.fillRect(X,Y-4,28,34);cx.strokeStyle='#d9b45a';cx.lineWidth=2.5;for(const yy of[2,18])cx.strokeRect(X,Y+yy,28,5)}
  for(const k of[-4,4]){const X=px+75,Y=py+k*50-24,fl=.75+Math.sin(t*6+k)*.25;const rg=cx.createRadialGradient(X,Y,2,X,Y,60);rg.addColorStop(0,'rgba(255,214,120,'+(.55*fl)+')');rg.addColorStop(1,'rgba(255,214,120,0)');cx.fillStyle=rg;cx.fillRect(X-60,Y-60,120,120);cx.fillStyle='#2a1a0a';cx.fillRect(X-2,Y,4,24);cx.fillStyle='#ffd666';cx.beginPath();cx.arc(X,Y-2,6,0,6.3);cx.fill();cx.fillStyle='#fff3c0';cx.beginPath();cx.arc(X,Y-2,3,0,6.3);cx.fill()}
  /* marineros, estibadores, red de pesca, barriles y fardos */
  /* gente del puerto: los MISMOS ciudadanos (nv0–nv15) y mercaderes del juego; si aún no cargan, un respaldo sencillo */
  const cit=(X,Y,v,dir,wk,sc)=>{sc=sc||1.9;const fr=wk?[1,2,3,2][Math.floor(S.t*6+v)&3]:1;let im=null;try{im=typeof nvGet=='function'?nvGet('nv'+(v&15)+'-'+dir+'-'+fr):null}catch(e){}
   cx.fillStyle='rgba(0,0,0,.26)';cx.beginPath();cx.ellipse(X,Y+2,11*sc/1.9,4,0,0,6.3);cx.fill();
   if(im){const sm=cx.imageSmoothingEnabled;cx.imageSmoothingEnabled=false;cx.drawImage(im,Math.round(X-16*sc),Math.round(Y-30*sc),32*sc,32*sc);cx.imageSmoothingEnabled=sm}
   else{cx.fillStyle='#4a6aa8';cx.fillRect(X-6,Y-22,12,18);cx.fillStyle='#f0c9a0';cx.beginPath();cx.arc(X,Y-27,6,0,6.3);cx.fill()}};
  const mer=(X,Y,nm)=>{let at=null;try{at=typeof srAtlas=='function'?srAtlas(nm):null}catch(e){}cx.fillStyle='rgba(0,0,0,.26)';cx.beginPath();cx.ellipse(X,Y+2,12,4,0,0,6.3);cx.fill();if(at){const sm=cx.imageSmoothingEnabled;cx.imageSmoothingEnabled=false;cx.drawImage(at.im,at.a[0],at.a[1],at.a[2],at.a[3],Math.round(X-at.a[2]*1.3),Math.round(Y-at.a[3]*2.4),at.a[2]*2.6,at.a[3]*2.6);cx.imageSmoothingEnabled=sm}};
  const lane=(X0,Y0,X1,Y1,T0,sp,ph)=>{const u=((S.t*sp+ph)%2),f=u<1?u:2-u,dx=X1-X0,dy=Y1-Y0,fw=u<1;return{x:X0+dx*f,y:Y0+dy*f,d:Math.abs(dy)>=Math.abs(dx)?(fw?(dy>0?'down':'up'):(dy>0?'up':'down')):(fw?(dx>0?'right':'left'):(dx>0?'left':'right'))}};
  /* peatones que van y vienen por el muelle y la arena */
  const WALK=[[px+10,py-215,px+10,py+215,.05,.9,0],[px+30,py+210,px+30,py-210,.05,.8,1.1],[px+48,py-180,px+48,py+190,.05,1.1,.4],[px-60,py-230,px-60,py+230,0,.7,.6],[px-100,py+220,px-100,py-60,0,.9,.2],[px-30,py-100,px-210,py-100,0,.6,1.3],[px-30,py+120,px-230,py+120,0,.7,.5],[px-10,py-20,px-200,py+20,0,.5,.9],[px+20,py-60,px+20,py+60,0,.8,1.6],[px-150,py+190,px-30,py+150,0,.6,.1]];
  WALK.forEach((w,i)=>{const q=lane(w[0],w[1],w[2],w[3],0,w[5]*.35,w[6]);cit(q.x,q.y,i*3+1,q.d,1)});
  /* grupos charlando y trabajando */
  [[px-205,py-60,7,'right'],[px-175,py-58,12,'left'],[px-150,py+40,4,'down'],[px-122,py+44,9,'left'],[px-190,py+120,2,'right'],[px-160,py+118,14,'left'],[px-80,py-190,5,'down'],[px-60,py+175,10,'up'],[px+45,py+88,13,'left'],[px+52,py-96,3,'left'],[px-215,py+205,6,'right']].forEach(g=>cit(g[0],g[1]+Math.sin(S.t*1.4+g[2])*.8,g[2],g[3],0));
  /* estibadores que cargan cajas de la pila al muelle */
  {const u=(S.t*.25)%1,x=px-120+(px+5-(px-120))*u,y=py+80;cit(x,y,8,'right',1);cx.fillStyle='#8a5a28';cx.fillRect(x-4,y-34,24,18);cx.strokeStyle='#3a2410';cx.lineWidth=1.5;cx.strokeRect(x-3.5,y-33.5,23,17)}
  mer(px-190,py-30,'trader-basic-1');mer(px-125,py-42,'trader-priest-1');mer(px-250,py+170,'ruler-1');
  cx.strokeStyle='rgba(235,225,190,.7)';cx.lineWidth=1.2;{const X=px-250,Y=py-210;for(let i=0;i<=6;i++){cx.beginPath();cx.moveTo(X+i*9,Y);cx.lineTo(X+i*9+4,Y+46);cx.stroke()}for(let j=0;j<=5;j++){cx.beginPath();cx.moveTo(X,Y+j*9);cx.lineTo(X+54,Y+j*9+4);cx.stroke()}cx.fillStyle='#8a5a28';cx.fillRect(X-3,Y-6,4,58);cx.fillRect(X+55,Y-6,4,58)}
  for(const [bx,by] of[[px-200,py-3*50+10],[px-176,py-3*50+22],[px-110,py+3*50]]){cx.fillStyle='rgba(0,0,0,.25)';cx.beginPath();cx.ellipse(bx,by+14,13,4,0,0,6.3);cx.fill();cx.fillStyle='#8c5a28';cx.beginPath();cx.ellipse(bx,by,12,5,0,0,6.3);cx.fill();cx.fillRect(bx-12,by,24,16);cx.fillStyle='#a8703a';cx.beginPath();cx.ellipse(bx,by+16,12,5,0,0,6.3);cx.fill();cx.fillStyle='#8c5a28';cx.fillRect(bx-12,by,24,15);cx.strokeStyle='#3a2410';cx.lineWidth=2;cx.strokeRect(bx-12,by+3,24,2);cx.strokeRect(bx-12,by+11,24,2);cx.fillStyle='#b88a4a';cx.beginPath();cx.ellipse(bx,by,12,5,0,0,6.3);cx.fill();cx.stroke()}
  {const X=px-250,Y=py+4*50-10;cx.fillStyle='#d9c08a';cx.beginPath();cx.ellipse(X+14,Y+10,17,10,0,0,6.3);cx.fill();cx.strokeStyle='#8a6a3a';cx.lineWidth=1.5;cx.stroke();cx.beginPath();cx.moveTo(X+2,Y+10);cx.lineTo(X+26,Y+10);cx.moveTo(X+14,Y+1);cx.lineTo(X+14,Y+19);cx.stroke()}
  {const X=px-120,Y=py-4*50+10;cx.fillStyle='rgba(0,0,0,.2)';cx.fillRect(X+2,Y+34,76,6);cx.fillStyle='#7a3a2a';cx.fillRect(X,Y,76,34);cx.fillStyle='#e8d29a';cx.fillRect(X,Y+10,76,6);cx.fillStyle='#fff';cx.font='bold 12px sans-serif';cx.textAlign='center';cx.fillText('⚓ Capitanía',X+38,Y+27);cx.textAlign='center'}
  /* carpa de comercio y botica del puerto (vista) + mercader */
  {const X=px-250,Y=py-70,W=120,H=64;cx.fillStyle='rgba(0,0,0,.22)';cx.beginPath();cx.ellipse(X+W/2,Y+H+6,W*.62,9,0,0,6.3);cx.fill();
   cx.fillStyle='#6a4a2a';cx.fillRect(X+4,Y+10,5,H-6);cx.fillRect(X+W-9,Y+10,5,H-6);cx.fillStyle='#caa46a';cx.fillRect(X+8,Y+26,W-16,H-22);
   for(let i=0;i<8;i++){cx.fillStyle=i%2?'#f2ecd8':'#c8372d';cx.beginPath();cx.moveTo(X+i*W/8,Y+22);cx.lineTo(X+(i+1)*W/8,Y+22);cx.lineTo(X+W/2+(i-3.5)*3,Y-16);cx.closePath();cx.fill()}
   for(let i=0;i<8;i++){cx.fillStyle=i%2?'#f2ecd8':'#c8372d';cx.beginPath();cx.arc(X+i*W/8+W/16,Y+22,W/16,0,Math.PI);cx.fill()}
   cx.fillStyle='#d9b45a';cx.beginPath();cx.arc(X+W/2,Y-18,3.5,0,6.3);cx.fill();cx.fillRect(X+W/2-1,Y-30,2,12);cx.fillStyle='#e8453c';cx.beginPath();cx.moveTo(X+W/2+1,Y-30);cx.lineTo(X+W/2+16+Math.sin(S.t*4)*2,Y-26);cx.lineTo(X+W/2+1,Y-22);cx.fill();
   cx.fillStyle='#8a5a28';cx.fillRect(X+12,Y+40,W-24,12);cx.fillStyle='#a8703a';cx.fillRect(X+12,Y+40,W-24,3);
   const pots=['#e8453c','#4aa3ff','#6fd16a','#c06af0','#ffd666'];for(let i=0;i<5;i++){const bx=X+20+i*17;cx.fillStyle='rgba(255,255,255,.7)';cx.fillRect(bx+2,Y+31,5,4);cx.fillStyle=pots[i];cx.beginPath();cx.arc(bx+4.5,Y+38,5,0,6.3);cx.fill();cx.fillStyle='rgba(255,255,255,.55)';cx.beginPath();cx.arc(bx+3,Y+36,1.6,0,6.3);cx.fill()}
   mer(X+W/2-4,Y+66,'trader-basic-1');cit(X+W+14,Y+62,11,'left',0);
   cx.font='bold 12px sans-serif';cx.textAlign='center';const tl='🧪 Carpa de Botica y Comercio',tw=cx.measureText(tl).width+14;cx.fillStyle='rgba(8,24,44,.85)';cx.strokeStyle='#d9b45a';cx.lineWidth=1.5;cx.beginPath();cx.roundRect?cx.roundRect(X+W/2-tw/2,Y-52,tw,20,7):cx.rect(X+W/2-tw/2,Y-52,tw,20);cx.fill();cx.stroke();cx.fillStyle='#ffe9a8';cx.fillText(tl,X+W/2,Y-38)}
  cx.font='bold 16px sans-serif';cx.textAlign='center';const lt='⚓ Puerto de Silk Road',tw2=cx.measureText(lt).width+24;cx.fillStyle='rgba(8,24,44,.85)';cx.strokeStyle='#d9b45a';cx.lineWidth=2;cx.beginPath();cx.roundRect?cx.roundRect(px-40-tw2/2,py-96,tw2,32,10):cx.rect(px-40-tw2/2,py-96,tw2,32);cx.fill();cx.stroke();cx.fillStyle='#ffe9a8';cx.fillText(lt,px-40,py-74);cx.textAlign='left'}
 /* continente */
 const ex=COAST+60-cxw;if(ex<vw+100){const g=cx.createLinearGradient(ex,0,ex+400,0);g.addColorStop(0,'#cfe9f7');g.addColorStop(1,'#ffffff');cx.fillStyle='rgba(190,235,250,.45)';cx.fillRect(ex-70,0,(SWD-COAST)+500,vh);cx.fillStyle=g;cx.beginPath();cx.moveTo(ex,0);for(let y=0;y<=vh+60;y+=60)cx.lineTo(ex+Math.sin((y+cyw)*.02)*22,y);cx.lineTo(ex+700,vh);cx.lineTo(ex+700,0);cx.fill();cx.fillStyle='#456';cx.font='bold 15px sans-serif';cx.fillText('Continente Perdido',Math.max(10,ex+30),vh/2)}
 /* estela */
 for(const k of S.wake){cx.fillStyle='rgba(255,255,255,'+(k.l*.35)+')';cx.beginPath();cx.arc(k.x-cxw,k.y-cyw,3+(1-k.l)*9,0,6.3);cx.fill()}
 /* islas */
 const dsc=sv().d;for(const i of IS){const sx=i.x-cxw,sy=i.y-cyw,R=i.R*1.6;if(sx<-R||sx>vw+R||sy<-R||sy>vh+R)continue;const c=isl(i);cx.drawImage(c,sx-c.width/2,sy-c.height/2);
  const known=dsc[i.id];cx.textAlign='center';cx.font='bold 13px sans-serif';cx.lineWidth=3;cx.strokeStyle='rgba(0,20,35,.8)';const lb=known?i.n:'???';cx.strokeText(lb,sx,sy-i.R*1.35);cx.fillStyle=known?'#fff':'#9bb';cx.fillText(lb,sx,sy-i.R*1.35);cx.textAlign='left'}
 /* barco */
 cx.save();cx.translate(S.x-cxw,S.y-cyw);cx.rotate(S.a);const z=S.sh.sz;cx.scale(z,z);cx.rotate(0);
 cx.fillStyle='rgba(0,0,0,.25)';cx.beginPath();cx.ellipse(3,6,34,13,0,0,6.3);cx.fill();
 cx.fillStyle='#7a4a22';cx.beginPath();cx.moveTo(34,0);cx.quadraticCurveTo(18,-15,-26,-12);cx.lineTo(-30,0);cx.lineTo(-26,12);cx.quadraticCurveTo(18,15,34,0);cx.fill();cx.fillStyle='#a8703a';cx.beginPath();cx.moveTo(26,0);cx.quadraticCurveTo(14,-9,-22,-8);cx.lineTo(-22,8);cx.quadraticCurveTo(14,9,26,0);cx.fill();
 cx.fillStyle='#f4ecd8';const sail=Math.sin(S.t*2)*1.5;cx.beginPath();cx.moveTo(8,-2);cx.quadraticCurveTo(-4,-22+sail,-14,-24);cx.lineTo(-14,-2);cx.fill();cx.beginPath();cx.moveTo(8,2);cx.quadraticCurveTo(-4,22+sail,-14,24);cx.lineTo(-14,2);cx.fill();cx.fillStyle='#4a2c12';cx.fillRect(-2,-2,4,4);cx.restore();
 /* lluvia / niebla / calor según anillo */
 if(rr==3){cx.strokeStyle='rgba(200,230,255,.35)';cx.lineWidth=1;for(let k=0;k<70;k++){const x=((k*97+S.t*260)%(vw+40))-20,y=((k*57+S.t*640)%(vh+40))-20;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x-4,y+14);cx.stroke()}}
 if(rr==5){cx.fillStyle='rgba(180,210,200,.18)';cx.fillRect(0,0,vw,vh)}
 if(rr==6){cx.fillStyle='rgba(235,248,255,.08)';cx.fillRect(0,0,vw,vh)}
 /* minimapa */
 const m=ui.sm.getContext('2d'),mw=150,mh=110,k=mw/SWD,k2=mh/SHT;m.clearRect(0,0,mw,mh);m.fillStyle='#0a3d5c';m.fillRect(0,0,mw,mh);m.fillStyle='#ffffff55';m.fillRect(COAST*k,0,mw,mh);m.fillStyle='#caa46a';m.fillRect(0,0,PORT.x*k+4,mh);
 for(const i of IS){if(!dsc[i.id])continue;m.fillStyle=RING[i.g-1].c;m.beginPath();m.arc(i.x*k,i.y*k2,2.4,0,6.3);m.fill()}m.fillStyle='#ffd666';m.beginPath();m.arc(S.x*k,S.y*k2,3,0,6.3);m.fill()}

/* ============ ISLAS A PIE (v480/481): cada isla se monta como un «piso» aparte del motor (región anfitriona, igual que la Red Subterránea).
   Una ficha CFG por isla: forma, paleta, campos, árboles, estructuras, mobs, jefe, NPC y misión. ============ */
const ISM={on:0,i:null,ship:null,ret:null,g:null,cv:null,cfg:null,ui:null,tk:0,cache:{}};
const IW=100,IH=80,OX=16,OY=14,FW=132,FH=108;/* IW×IH = isla; FW×FH = marco con mar alrededor */
const MATS={arz:['🌾','Arroz dorado',150],bam:['🎋','Bambú',120],prl:['🦪','Perla',400],jen:['🫚','Raíz de jengibre',150],hte:['🍃','Hoja de té',150],cin:['🔴','Cinabrio',250],lfa:['🔦','Lente de faro',350],clv:['🌰','Clavo',200],ecn:['🟤','Corteza de canela',220],pim:['⚫','Pimienta negra',240],azf:['🌺','Hilos de azafrán',450],nmo:['🥜','Nuez moscada',260],esn:['🪵','Madera de sándalo',380],ecm:['🌿','Vainas de cardamomo',300],aqt:['💧','Agua de tormenta',180],cie:['🟢','Cieno venenoso',260],mgl:['🌳','Madera de manglar',300],msg:['🍄','Musgo plateado',320],orq:['💠','Orquídea azul',520],ccm:['🐊','Cuero de caimán',400],lts:['🪷','Loto sagrado',500],obv:['⬛','Obsidiana volcánica',420],brv:['🔥','Brasa viva',350],azu:['🟡','Azufre',300],cmz:['🌫️','Ceniza maldita',380],nmg:['🌋','Núcleo de magma',900],acr:['🏜️','Arena de cristal',450],fge:['🪞','Fragmento de espejismo',800],mpd:['🪵','Madera podrida',420],hpi:['💀','Hueso pirata',500],ama:['⚓','Ancla maldita',700],les:['👻','Luz espectral',750],cng:['🪸','Coral negro',650],esi:['🧜','Escama de sirena',800],tkr:['🦑','Tinta de kraken',1100],cef:['❄️','Cristal de escarcha',900],hbl:['🦴','Hueso de ballena',950],lau:['🌌','Luz de aurora',1200],cpl:['🧥','Cuero polar',1000],cpu:['💎','Cristal puro',1500],lhi:['🗝️','Llave de hielo',2000],xal:['🔩','Aleación del Umbral',6000],xtp:['🧤','Traje polar',5500],xlt:['🏮','Linterna de aurora',7000],xbr:['🧭','Brújula del continente',9000],hmm:['🦣','Colmillo de mamut',1800],pyt:['🐺','Piel de yeti',2200],ecg:['🧊','Eco de glaciar',2600],rcg:['🏛️','Reliquia congelada',3000]};
const FORJA=[['xal',{obv:3,cef:3,ama:2},8000],['xtp',{cpl:4,hbl:2,acr:2},7000],['xlt',{lau:3,les:3,cpu:1},9000],['xbr',{cpu:2,tkr:2,fge:2},12000]];
const RWN={an1:'antídotos de escorpión',an2:'antídotos de araña',an3:'antídotos de víbora',an4:'antídotos de coral',an5:'antídoto de cobra negra',an6:'antídotos de dragón',an7:'Antídoto Universal',mbt4:'Lágrima del Espejismo'};
const PAL={
 jade:{g:['#69b560','#5aa856','#62b05b'],s:['#ecdca4','#e4d298'],w:'#1d7893'},
 bamb:{g:['#4f9a58','#478f50','#549f5e'],s:['#e6d9a6','#dccf9a'],w:'#1d7893'},
 perl:{g:['#7cc86a','#72bf62','#78c466'],s:['#f6ecc4','#efe2b2'],w:'#25a0b8'},
 jeng:{g:['#8aa856','#7f9e4e','#86a452'],s:['#e4d29c','#dac68e'],w:'#1d7893'},
 tea:{g:['#5f9f4e','#559545','#5a9a4a'],s:['#e0d09a','#d6c68e'],w:'#1d7893'},
 cin:{g:['#b8704a','#ad6644','#b46c48'],s:['#d9b88a','#cfae80'],w:'#1d6d85'},
 faro:{g:['#8a9a8a','#7f8f80','#859585'],s:['#d8d2b8','#cec8ae'],w:'#1d6d85'},
 trop:{g:['#3f9a4c','#368f44','#3b9448'],s:['#ecd9a0','#e2cc92'],w:'#1b8aa0'},
 oliv:{g:['#8a9a4a','#7f8f42','#85954a'],s:['#e0c890','#d6be84'],w:'#1d7893'},
 seco:{g:['#b0a860','#a69e56','#aca45c'],s:['#ead8a0','#e0ce94'],w:'#1d7893'},
 lila:{g:['#8aac62','#80a258','#86a85e'],s:['#e8d8a8','#dece9c'],w:'#1d7893'},
 oro:{g:['#c0b060','#b6a656','#bcac5c'],s:['#f0dca0','#e6d294'],w:'#1d7893'},
 lluv:{g:['#4a8a5a','#42805a','#468556'],s:['#d0c898','#c6be8c'],w:'#1d6a80'},
 cien:{g:['#5a7a3a','#506f34','#55753a'],s:['#b8a870','#ae9e66'],w:'#2a6a58'},
 mang:{g:['#4a8a52','#418048','#468550'],s:['#c8b888','#beae7c'],w:'#2a7a78'},
 nieb:{g:['#7a9a84','#709078','#76967e'],s:['#cfd0b8','#c5c6ae'],w:'#2a6a7a'},
 orqd:{g:['#5aa070','#509666','#559b6a'],s:['#e0d4a8','#d6caa0'],w:'#1d7893'},
 cai:{g:['#4f7a3e','#467036','#4b753a'],s:['#b0a068','#a6965e'],w:'#2a6a50'},
 loto:{g:['#6ab07a','#60a672','#65ab76'],s:['#e4d8ac','#dacea2'],w:'#2a8a9a'},
 obsi:{g:['#3a3a42','#34343c','#383840'],s:['#55555e','#4c4c55'],w:'#1a5a74'},
 brsa:{g:['#6a3a2a','#5f3326','#653728'],s:['#8a5a3a','#80523a'],w:'#1a5a74'},
 azuf:{g:['#bfae3a','#b3a232','#b9a836'],s:['#d8cc7a','#cec270'],w:'#1d6a7a'},
 cenz:{g:['#8a8a86','#80807c','#868682'],s:['#a8a8a0','#9e9e96'],w:'#1d6a7a'},
 magm:{g:['#5a2a22','#50241e','#562820'],s:['#7a4a38','#704230'],w:'#1a5a74'},
 dune:{g:['#e6c880','#dcbe74','#e2c47a'],s:['#f0dca0','#e8d294'],w:'#1d8aa0'},
 espj:{g:['#e8d490','#dec886','#e4ce8c'],s:['#f4e4b0','#ecdaa4'],w:'#25a8b8'},
 wrec:{g:['#7a7260','#706856','#767060'],s:['#b8a880','#aea076'],w:'#1d5a68'},
 hues:{g:['#a8a090','#9e9686','#a49c8c'],s:['#d0c8b0','#c6bea6'],w:'#1d5a68'},
 anch:{g:['#6a7a76','#60706c','#667672'],s:['#a8b0a0','#9ea696'],w:'#1d5a68'},
 fant:{g:['#7a9a98','#709090','#769694'],s:['#c0d0c8','#b6c6be'],w:'#1d6a6a'},
 cora:{g:['#5a4a6a','#504060','#564666'],s:['#a898b8','#9e8eae'],w:'#1d4a70'},
 sire:{g:['#5a9a98','#509090','#569694'],s:['#e0e4d0','#d6dac6'],w:'#25a0b0'},
 ice1:{g:['#dce8f0','#d2e0ea','#d8e4ee'],s:['#f0f6fa','#e6eef6'],w:'#2a6a9a'},
 ice2:{g:['#c8d8e6','#bed0e0','#c4d4e2'],s:['#e8f0f8','#dee8f2'],w:'#245a8a'},
 ice3:{g:['#b8d4e8','#aecce2','#b4d0e4'],s:['#e0f0fa','#d6e8f4'],w:'#2a7aaa'},
 ice4:{g:['#e4ecf2','#dae4ec','#e0e8f0'],s:['#f6f8fb','#eef2f8'],w:'#3a6a8a'},
 ice5:{g:['#a8d8ec','#9ed0e6','#a4d4ea'],s:['#d8f2fc','#cceaf6'],w:'#2a8ab8'},
 ice6:{g:['#8ab4d4','#80aace','#86b0d0'],s:['#c8e0f2','#bed8ee'],w:'#1e5a8a'},
 krak:{g:['#3a5a6a','#345062','#385666'],s:['#7a9aa0','#7090a0'],w:'#163e5a'}};
const CFG=[
 {seed:8801,rx:41,ry:31,sw:2,fld:'paddy',tk:'tree',td:.055,pal:'jade',mat:'arz',mobs:[['Rata gigante del arrozal',0,null,70],['Víbora del arrozal',0,'snakeV',30]],boss:'👑 Rey Rata del Arrozal',npc:['Don Tao','👨‍🌾'],q:{n:12,gold:6000,rw:{an3:2},say:'Las ratas gigantes se comen el arroz y las víboras andan sueltas. Mata <b>12 bichos</b> del arrozal (el Rey Rata cuenta ×3) y te pagaré.',ok:'¡Lo lograste! El arroz está a salvo. Toma tu pago, y dos antídotos de víbora por si acaso.'}},
 {seed:8802,rx:38,ry:30,sw:2,fld:null,tk:'bamboo',td:.16,pal:'bamb',mat:'bam',mobs:[['Ladrón del bambú',2,'thief',55],['Víbora del bambú',0,'snakeV',45]],boss:'👑 Panda Rey, ladrón de bambú',npc:['Maestro Lin','🧑‍🌾'],q:{n:14,gold:7000,rw:{an3:2},say:'Una banda de ladrones y sus pandas se llevan el bambú del bosque. Derrota a <b>14 ladrones</b> y devuelve la paz (el Panda Rey cuenta ×3).',ok:'El bosque respira otra vez. Toma tu paga y estos antídotos: las víboras abundan aquí.'}},
 {seed:8803,rx:42,ry:30,sw:5,fld:null,tk:'palm',td:.035,extra:'lagoon',pal:'perl',mat:'prl',mobs:[['Cangrejo gigante',0,null,60],['Cangrejo ermitaño',1,null,40]],boss:'👑 Cangrejo Rey de la Laguna',npc:['Buceadora Mei','🤿'],q:{n:14,gold:7500,say:'Los cangrejos gigantes acorralan a los buzos en la laguna. Elimina <b>14 cangrejos</b> (el Cangrejo Rey cuenta ×3).',ok:'¡Los buzos están a salvo! Toma tu pago y unas perlas de regalo.'}},
 {seed:8804,rx:39,ry:31,sw:2,fld:'orchard',tk:'tree',td:.04,pal:'jeng',mat:'jen',mobs:[['Duende hortelano',3,null,55],['Rata de huerto',0,null,45]],boss:'👑 Rey Duende del Huerto',npc:['Cocinero Wu','👨‍🍳'],q:{n:14,gold:8000,say:'Los duendes y las ratas destrozan mis huertos de jengibre. Mata <b>14 plagas</b> y te enseño mi receta (el Rey Duende cuenta ×3).',ok:'¡Mis huertos viven! Aquí tienes tu pago y raíz de jengibre fresca.'}},
 {seed:8805,rx:40,ry:30,sw:2,fld:'tea',tk:'tree',td:.035,pal:'tea',mat:'hte',mobs:[['Bandido de la caravana',2,null,60],['Bandido sigiloso',2,'thief',40]],boss:'👑 Capitán Bandido del Té',npc:['Caravanero Ho','🐪'],q:{n:14,gold:8500,say:'Una banda asalta las caravanas del té. Derrota a <b>14 bandidos</b> (su capitán cuenta ×3) y las rutas volverán a ser seguras.',ok:'¡La caravana pasa sin miedo! Toma tu pago y hojas de té de la mejor cosecha.'}},
 {seed:8806,rx:40,ry:31,sw:2,fld:null,tk:'rock',td:.07,extra:'mine',pal:'cin',mat:'cin',mobs:[['Minero maldito',4,null,55],['Esqueleto minero',2,'skel',45]],boss:'👑 Capataz Maldito',npc:['Capataz Chen','⛏️'],q:{n:14,gold:9000,say:'Los mineros quedaron atrapados y la mina está maldita. Destruye a <b>14 no-muertos</b> (el Capataz cuenta ×3) para liberar los túneles.',ok:'¡Mis hombres están libres! Toma tu paga y cinabrio recién picado.'}},
 {seed:8807,rx:36,ry:30,sw:3,fld:null,tk:'pine',td:.04,extra:'light',pal:'faro',mat:'lfa',mobs:[['Espectro del faro',2,'ghost',55],['Murciélago del acantilado',1,null,45]],boss:'👑 Fantasma del Farero',npc:['Farero Bo','🔦'],q:{n:14,gold:9500,say:'El faro se apagó y los espectros rondan los acantilados. Derrota a <b>14 criaturas</b> (el Fantasma cuenta ×3) para que vuelva la luz.',ok:'¡El faro brilla otra vez! Toma tu pago y una lente pulida.'}},
 {seed:8808,rx:40,ry:30,sw:2,fld:'orchard',tk:'tree',td:.05,pal:'trop',mat:'clv',mobs:[['Escarabajo del clavo',4,null,55],['Araña del clavo',3,'spiderS',45]],boss:'👑 Escarabajo Reina del Clavo',npc:['Recolector Kaan','🧑‍🌾'],q:{n:15,gold:11000,rw:{an2:2},say:'Una plaga de escarabajos y arañas devora el clavo. Elimina <b>15 plagas</b> (la Escarabajo Reina cuenta ×3).',ok:'¡La cosecha se salvó! Toma tu pago y antídotos de araña por si te muerden.'}},
 {seed:8809,rx:38,ry:31,sw:2,fld:null,tk:'tree',td:.1,pal:'oliv',mat:'ecn',mobs:[['Espíritu del canelo',2,'ghost',50],['Serpiente de canela',1,'snakeR',50]],boss:'👑 Guardián del Canelo Viejo',npc:['Anciana Suri','👵'],q:{n:15,gold:11500,rw:{an4:2},say:'El árbol más viejo de la isla despertó con sus guardianes. Derrota a <b>15 criaturas</b> (el Guardián cuenta ×3) para calmar el bosque.',ok:'El canelo duerme otra vez. Toma tu pago y antídotos de coral: las serpientes son letales.'}},
 {seed:8810,rx:41,ry:30,sw:3,fld:null,tk:'palm',td:.03,extra:'stalls',pal:'seco',mat:'pim',mobs:[['Contrabandista',2,'thief',55],['Matón del bazar',3,null,45]],boss:'👑 Capitán Contrabandista',npc:['Mercader Ravi','🧔'],q:{n:15,gold:12000,say:'Los contrabandistas roban las pimientas del bazar. Atrapa a <b>15 bandidos</b> (su capitán cuenta ×3).',ok:'¡El bazar vuelve a ser honrado! Toma tu pago y pimienta de primera.'}},
 {seed:8811,rx:40,ry:31,sw:2,fld:'flor',tk:'tree',td:.03,pal:'lila',mat:'azf',mobs:[['Flor carnívora',0,'jackM',55],['Abeja gigante',1,null,45]],boss:'👑 Rosa Carnívora Reina',npc:['Florista Ana','👩‍🌾'],q:{n:15,gold:12500,say:'Los campos de azafrán están llenos de flores que muerden y abejas enormes. Elimina <b>15 bichos</b> (la Rosa Reina cuenta ×3).',ok:'¡Mis flores están a salvo! Toma tu pago y hilos de azafrán.'}},
 {seed:8812,rx:39,ry:30,sw:2,fld:null,tk:'tree',td:.11,pal:'trop',mat:'nmo',mobs:[['Mono ladrón',3,null,55],['Mono guardián',4,null,45]],boss:'👑 Rey Mono de la Nuez',npc:['Recolector Tomás','🧑‍🌾'],q:{n:15,gold:13000,say:'Los monos ladrones se llevan las nueces moscadas. Atrapa a <b>15 monos</b> (el Rey Mono cuenta ×3).',ok:'¡Las nueces están seguras! Toma tu pago y una buena bolsa de nuez moscada.'}},
 {seed:8813,rx:38,ry:30,sw:2,fld:null,tk:'tree',td:.06,extra:'temple',pal:'oro',mat:'esn',mobs:[['Monje corrupto',2,'thief',45],['Espectro del templo',2,'ghostR',55]],boss:'👑 Sumo Sacerdote Caído',npc:['Monja Lian','🧘'],q:{n:15,gold:13500,say:'Un templo escondido cayó en manos de monjes corruptos y espectros. Derrota a <b>15 enemigos</b> (el Sumo Sacerdote cuenta ×3).',ok:'¡El templo vuelve a estar en paz! Toma tu pago y madera de sándalo sagrada.'}},
 {seed:8814,rx:42,ry:31,sw:3,fld:null,tk:'palm',td:.03,extra:'stalls',pal:'seco',mat:'ecm',mobs:[['Tigrillo del bazar',0,'lionD',55],['Mercenario del bazar',2,null,45]],bs:[0,0,'lionD'],boss:'👑 Tigre del Bazar',npc:['Mercader Daya','👳'],q:{n:15,gold:14000,say:'Un tigre gigante aterroriza el bazar flotante con sus crías y mercenarios. Abate a <b>15 bestias</b> (el Tigre cuenta ×3).',ok:'¡El bazar respira! Toma tu pago y vainas de cardamomo.'}},
 {seed:8815,rx:40,ry:30,sw:2,fld:null,tk:'tree',td:.07,ponds:3,fx:'rain',pal:'lluv',mat:'aqt',mobs:[['Saqueador del dique',3,'thief',55],['Ahogado del monzón',3,'zombP',45]],boss:'👑 Capitán Ahogado',npc:['Ingeniero Bao','👷'],q:{n:16,gold:15000,say:'La lluvia no para y los diques ceden, con saqueadores y ahogados rondando. Elimina a <b>16 enemigos</b> (el Capitán Ahogado cuenta ×3) para repararlos.',ok:'¡Los diques resisten! Toma tu pago y agua de tormenta, que sirve para forjar.'}},
 {seed:8816,rx:41,ry:31,sw:2,fld:null,tk:'tree',td:.07,ponds:6,pal:'cien',mat:'cie',mobs:[['Anaconda del cieno',1,'snakeP',50],['Zombi del pantano',3,'zombP',50]],boss:'👑 Anaconda Madre',npc:['Curandera Nyu','🧙‍♀️'],q:{n:16,gold:15500,rw:{an7:1},say:'El cieno envenenó a mi aldea y necesito calma para preparar el antídoto. Elimina a <b>16 criaturas</b> del pantano (la Anaconda Madre cuenta ×3).',ok:'Ahora puedo curar a mi gente. Toma tu pago y un Antídoto Universal.'}},
 {seed:8817,rx:39,ry:31,sw:2,fld:null,tk:'mangrove',td:.1,ponds:5,pal:'mang',mat:'mgl',mobs:[['Caimán joven',4,null,55],['Cangrejo de manglar',1,null,45]],boss:'👑 Caimán Anciano del Manglar',npc:['Pescador Kofi','🎣'],q:{n:16,gold:16000,say:'Los caimanes se adueñaron del manglar y no dejan pescar. Abate a <b>16 bestias</b> (el Caimán Anciano cuenta ×3).',ok:'¡Ya podemos pescar en paz! Toma tu pago y madera de manglar.'}},
 {seed:8818,rx:38,ry:30,sw:2,fld:null,tk:'tree',td:.08,ponds:2,fx:'fog',pal:'nieb',mat:'msg',mobs:[['Espectro de la niebla',2,'ghostR',55],['Sombra errante',2,'ghost',45]],boss:'👑 El Guía Perdido',npc:['Pescador Ito','🧑‍🦯'],q:{n:16,gold:16500,say:'En la niebla se perdió mi hermano, el guía, y lo acechan sombras. Disipa a <b>16 espectros</b> (el Guía Perdido, ya espectro, cuenta ×3).',ok:'Su alma descansa. Toma tu pago y musgo plateado.'}},
 {seed:8819,rx:40,ry:31,sw:2,fld:'flor',tk:'tree',td:.05,ponds:2,pal:'orqd',mat:'orq',mobs:[['Orquídea carnívora',0,'jackG',50],['Araña de orquídea',3,'spiderT',50]],bs:[0,0,'jackS'],boss:'👑 Reina Orquídea',npc:['Botánica Eva','👩‍🔬'],q:{n:16,gold:17000,rw:{an2:2},say:'Mis orquídeas azules mutaron en plantas carnívoras y arañas. Elimina a <b>16 especímenes</b> (la Reina Orquídea cuenta ×3).',ok:'¡Salvaste mi investigación! Toma tu pago y antídotos de araña.'}},
 {seed:8820,rx:41,ry:30,sw:2,fld:null,tk:'mangrove',td:.07,ponds:7,pal:'cai',mat:'ccm',mobs:[['Caimán de la ciénaga',4,null,55],['Anaconda de la ciénaga',1,'snakeP',45]],boss:'👑 Caimán Rey',npc:['Cazador Moy','🏹'],q:{n:16,gold:17500,rw:{an3:2},say:'El Caimán Rey y su corte dominan la ciénaga. Caza a <b>16 bestias</b> (el Caimán Rey cuenta ×3).',ok:'¡El rey cayó! Toma tu pago y antídotos de víbora.'}},
 {seed:8821,rx:38,ry:30,sw:2,fld:null,tk:'palm',td:.04,ponds:4,pal:'loto',mat:'lts',mobs:[['Monje poseído',2,'thief',50],['Serpiente del loto',1,'snakeK',50]],boss:'👑 Cobra Sagrada',npc:['Monje Hiro','🧘'],q:{n:16,gold:18000,rw:{an5:1},say:'Una serpiente sagrada enloqueció a los monjes de los estanques de loto. Derrota a <b>16 poseídos</b> (la Cobra Sagrada cuenta ×3).',ok:'La paz volvió a los estanques. Toma tu pago y un antídoto de cobra negra.'}},
 {seed:8822,rx:40,ry:30,sw:2,fld:null,tk:'rock',td:.08,pal:'obsi',mat:'obv',mobs:[['Forjador rival',3,'assN',50],['Golem de obsidiana',4,'skelK',50]],boss:'👑 Maestro Forjador Rival',npc:['Herrero Dal','⚒️'],q:{n:17,gold:19000,say:'Un gremio de forjadores rivales se adueñó del volcán de vidrio negro. Derrota a <b>17 enemigos</b> (su Maestro cuenta ×3) y recupera las forjas.',ok:'¡Las forjas vuelven a ser nuestras! Toma tu pago y obsidiana volcánica.'}},
 {seed:8823,rx:41,ry:31,sw:2,fld:null,tk:'burnt',td:.06,ponds:4,lake:'lava',fx:'ash',pal:'brsa',mat:'brv',mobs:[['Golem de lava',4,null,50],['Diablillo de brasa',3,'devil',50]],boss:'👑 Golem Ígneo Mayor',npc:['Vigía Kor','🧑‍🚒'],q:{n:17,gold:20000,say:'Los golems de lava crecen cada día en los campos de brasas. Destruye a <b>17 criaturas</b> (el Golem Mayor cuenta ×3).',ok:'Los campos respiran. Toma tu pago y brasa viva.'}},
 {seed:8824,rx:39,ry:30,sw:2,fld:null,tk:'rock',td:.05,ponds:4,lake:'acid',pal:'azuf',mat:'azu',mobs:[['Escorpión de azufre',1,'scorpL',55],['Murciélago tóxico',1,'batV',45]],bs:[0,1,'scorpL'],boss:'👑 Escorpión Emperador',npc:['Químico Vex','🧪'],q:{n:17,gold:21000,rw:{an1:3},say:'Los gases de las fumarolas enloquecieron a escorpiones y murciélagos. Elimina a <b>17 bestias</b> (el Emperador cuenta ×3). ¡Lleva antídotos!',ok:'El aire se calma. Toma tu pago y antídotos de escorpión.'}},
 {seed:8825,rx:40,ry:31,sw:2,fld:null,tk:'burnt',td:.04,extra:'ruins',fx:'ash',pal:'cenz',mat:'cmz',mobs:[['Esqueleto de ceniza',2,'skelB',55],['Zombi calcinado',3,'zombP',45]],bs:[0,3,'skelK'],boss:'👑 Rey Calcinado',npc:['Arqueóloga Zia','🏺'],q:{n:17,gold:22000,say:'Bajo la ceniza duerme una ciudad entera, y sus muertos despertaron. Derrota a <b>17 no-muertos</b> (el Rey Calcinado cuenta ×3).',ok:'La ciudad puede descansar. Toma tu pago y ceniza maldita para tus forjas.'}},
 {seed:8826,rx:38,ry:30,sw:2,fld:null,tk:'burnt',td:.04,ponds:3,lake:'lava',extra:'crater',pal:'magm',mat:'nmg',mobs:[['Diablillo de magma',3,'devil',55],['Salamandra de magma',1,'scorpL',45]],bs:[0,4,null],boss:'👑 Coloso del Volcán',npc:['Sacerdote Ash','🔥'],q:{n:18,gold:23000,say:'El volcán despertó un coloso de roca fundida. Derrota a <b>18 criaturas</b> (el Coloso cuenta ×3) antes de la erupción.',ok:'El volcán duerme. Toma tu pago y un núcleo de magma.'}},
 {seed:8827,rx:42,ry:31,sw:3,fld:null,tk:'cactus',td:.035,fx:'heat',ripple:1,pal:'dune',mat:'acr',mobs:[['Escorpión de las dunas',1,'scorpL',55],['Bandido del desierto',2,'thief',45]],bs:[0,1,'scorpL'],boss:'👑 Escorpión Gigante Rey',npc:['Caravanero Zahir','🐪'],q:{n:18,gold:24000,rw:{an1:2},say:'Las caravanas no cruzan las dunas por los escorpiones gigantes y los bandidos. Abate a <b>18 enemigos</b> (el Rey cuenta ×3).',ok:'¡El desierto es transitable! Toma tu pago, arena de cristal y antídotos.'}},
 {seed:8828,rx:39,ry:30,sw:3,fld:null,tk:'palm',td:.03,extra:'lagoon',fx:'heat',ripple:1,pal:'espj',mat:'fge',mobs:[['Espejismo hostil',2,'ghostR',55],['Sombra del oasis',2,'ghost',45]],boss:'👑 Reflejo de Empusa',npc:['Nómada Sefa','🧕'],q:{n:18,gold:25000,rw:{mbt4:1},say:'El oasis no existe: es una ilusión de Empusa, la dama del Jardín. Disipa a <b>18 reflejos</b> (su Reflejo cuenta ×3) para romper el hechizo.',ok:'La ilusión se rompió. Toma tu pago y una Lágrima del Espejismo.'}},
 {seed:8829,rx:41,ry:30,sw:3,fld:null,tk:'burnt',td:.03,extra:'wrecks',fx:'gfog',pal:'wrec',mat:'mpd',mobs:[['Marinero ahogado',3,'zombP',55],['Esqueleto náufrago',2,'skelB',45]],bs:[0,2,'skelK'],boss:'👑 Capitán Sin Barco',npc:['Náufrago Gil','🧔'],q:{n:18,gold:27000,say:'Los restos de una flota entera yacen en esta costa, y su tripulación no descansa. Derrota a <b>18 no-muertos</b> (el Capitán Sin Barco cuenta ×3).',ok:'Su tripulación descansa por fin. Toma tu pago y madera podrida para tu astillero.'}},
 {seed:8830,rx:39,ry:31,sw:2,fld:null,tk:'rock',td:.06,extra:'skull',pal:'hues',mat:'hpi',mobs:[['Pirata esqueleto',2,'skelR',55],['Contrabandista maldito',2,'thief',45]],bs:[0,2,'skelK'],boss:'👑 Capitán Barbacalavera',npc:['Viejo Marino Jack','🏴‍☠️'],q:{n:18,gold:29000,say:'El tesoro maldito de Barbacalavera sigue custodiado por su tripulación de esqueletos. Elimina a <b>18 piratas</b> (el Capitán cuenta ×3).',ok:'¡El tesoro ya no está maldito! Toma tu parte y huesos de pirata.'}},
 {seed:8831,rx:40,ry:30,sw:2,fld:null,tk:'anchor',td:.04,fx:'gfog',pal:'anch',mat:'ama',mobs:[['Alma encadenada',2,'ghostR',55],['Espectro del ancla',2,'ghost',45]],bs:[0,3,'reapB'],boss:'👑 Guardián de las Almas',npc:['Sacerdotisa Lena','⛪'],q:{n:18,gold:30000,say:'Las almas de los marinos siguen atadas a las anclas gigantes. Libera a <b>18 almas</b> (su Guardián cuenta ×3).',ok:'Las almas son libres. Toma tu pago y un fragmento de ancla maldita.'}},
 {seed:8832,rx:36,ry:30,sw:3,fld:null,tk:'pine',td:.04,extra:'light',fx:'gfog',pal:'fant',mat:'les',mobs:[['Espectro del farero',2,'ghostR',55],['Murciélago espectral',1,'batN',45]],bs:[0,2,'ghost'],boss:'👑 El Faro Viviente',npc:['Vigía Muerto','💀'],q:{n:18,gold:31000,say:'El faro fantasma guía a los barcos hacia las rocas. Destruye a <b>18 espectros</b> (el Faro Viviente cuenta ×3) y apaga su luz.',ok:'La luz maldita se apagó. Toma tu pago y luz espectral.'}},
 {seed:8833,rx:40,ry:31,sw:2,fld:null,tk:'coral',td:.1,ponds:5,pal:'cora',mat:'cng',mobs:[['Sirena de coral',3,null,55],['Cangrejo coralino',1,null,45]],boss:'👑 Reina del Coral Negro',npc:['Buzo Ren','🤿'],q:{n:19,gold:32000,say:'Las sirenas del arrecife oscuro atacan a todo buzo. Derrota a <b>19 criaturas</b> (la Reina cuenta ×3).',ok:'El arrecife vuelve a ser navegable. Toma tu pago y coral negro.'}},
 {seed:8834,rx:38,ry:30,sw:3,fld:null,tk:'palm',td:.03,ponds:3,pal:'sire',mat:'esi',mobs:[['Sirena cantora',3,null,50],['Marinero hechizado',2,'thief',50]],boss:'👑 Sirena Matriarca',npc:['Marinero Teo','🧑‍✈️'],q:{n:19,gold:33000,say:'El canto de la Sirena Matriarca paraliza a los marineros y los atrae a las rocas. Silencia a <b>19 enemigos</b> (ella cuenta ×3).',ok:'El mar vuelve a callar. Toma tu pago y escamas de sirena.'}},
 {seed:8835,rx:39,ry:31,sw:2,fld:null,tk:'tent',td:.05,ponds:4,pal:'krak',mat:'tkr',mobs:[['Tentáculo del abismo',4,null,50],['Calamar abisal',1,null,50]],bs:[0,4,null],bh:14,boss:'👑 El Kraken',npc:['Arponero Thorn','🔱'],q:{n:19,gold:36000,say:'El Kraken despertó y sus tentáculos cercan la isla. Abate a <b>19 criaturas</b> (el Kraken cuenta ×3) y la ruta al norte quedará abierta.',ok:'¡El Kraken cayó! Toma tu pago y tinta de kraken.'}},
 {seed:8901,rx:41,ry:30,sw:2,fld:null,tk:'ice',td:.05,fx:'snow',pal:'ice1',mat:'cef',mobs:[['Lobo de hielo',0,'wolfA',55],['Oso de escarcha',4,null,45]],bs:[0,0,'wolfA'],bh:11,boss:'👑 Lobo Alfa de Escarcha',npc:['Cazador Nuk','🧑‍🦰'],q:{n:20,gold:38000,say:'Las manadas de la tundra no dejan pasar a nadie. Abate a <b>20 bestias de hielo</b> (el Lobo Alfa cuenta ×3).',ok:'La tundra respira. Toma tu pago y cristal de escarcha.'}},
 {seed:8902,rx:40,ry:31,sw:3,fld:null,tk:'ice',td:.03,extra:'skull',fx:'snow',pal:'ice2',mat:'hbl',mobs:[['Marinero congelado',3,'zombP',50],['Morsa furiosa',4,null,50]],bs:[0,4,null],bh:12,boss:'👑 Morsa Colosal',npc:['Ballenero Olaf','🧔'],q:{n:20,gold:39000,say:'La costa está llena de huesos de ballena y de quienes los cazaron. Elimina a <b>20 criaturas</b> (la Morsa Colosal cuenta ×3).',ok:'Costa despejada. Toma tu pago y hueso de ballena.'}},
 {seed:8903,rx:38,ry:30,sw:2,fld:null,tk:'ice',td:.04,extra:'light',fx:'snow',pal:'ice3',mat:'lau',mobs:[['Espectro de aurora',2,'ghostR',55],['Astrónomo helado',2,'thief',45]],bs:[0,3,'reapB'],bh:11,boss:'👑 Guardián de la Aurora',npc:['Astrónoma Ilse','🔭'],q:{n:21,gold:41000,say:'La aurora se volvió hostil y enloquece a quien la mira. Derrota a <b>21 espectros</b> (el Guardián cuenta ×3).',ok:'La aurora brilla en calma. Toma tu pago y luz de aurora.'}},
 {seed:8904,rx:42,ry:31,sw:2,fld:null,tk:'ice',td:.02,fx:'snow',pal:'ice4',mat:'cpl',mobs:[['Yeti de la ventisca',4,null,55],['Lobo polar',0,'wolfA',45]],bs:[0,4,null],bh:12,boss:'👑 Yeti Ancestral',npc:['Guía Sven','🧥'],q:{n:21,gold:42000,say:'En la tormenta eterna solo se ve a un paso, y los yetis lo saben. Abate a <b>21 bestias</b> (el Yeti Ancestral cuenta ×3).',ok:'Cruzaste la tormenta. Toma tu pago y cuero polar.'}},
 {seed:8905,rx:39,ry:31,sw:2,fld:null,tk:'crystal',td:.08,ponds:3,fx:'gfog',pal:'ice5',mat:'cpu',mobs:[['Golem de cristal',4,'skelK',55],['Murciélago de hielo',1,'batN',45]],bs:[0,4,'skelK'],bh:12,boss:'👑 Corazón de Cristal',npc:['Minero Ragn','⛏️'],q:{n:21,gold:44000,say:'La cueva late con una luz azul y sus golems no tienen piedad. Rompe a <b>21 enemigos</b> (el Corazón de Cristal cuenta ×3).',ok:'La cueva quedó en silencio. Toma tu pago y cristal puro.'}},
 {seed:8906,rx:40,ry:30,sw:2,fld:null,tk:'crystal',td:.05,fx:'snow',pal:'ice6',mat:'lhi',mobs:[['Centinela helado',4,'skelK',50],['Espectro del paso',2,'ghostR',50]],bs:[0,4,'skelK'],bh:16,boss:'👑 Guardián de la Puerta Helada',npc:['Vigía Frost','🛡️'],q:{n:22,gold:48000,say:'Allí empieza Hrímland, el Continente Perdido. El Guardián de la Puerta no deja pasar a nadie. Abate a <b>22 centinelas</b> (el Guardián cuenta ×3).',ok:'La puerta se abre. Toma tu pago y la Llave de hielo.'}}];
const CONT_CFG={seed:9001,rx:46,ry:33,sw:3,fld:null,tk:'ice',td:.07,ponds:4,extra:'light',fx:'snow',pal:'ice4',mat:'cef',forge:1,mobs:[['Oso polar',4,null,40],['Lobo blanco',0,'wolfA',35],['Explorador caído',2,'skelB',25]],bs:[0,4,null],bh:16,boss:'👑 Mamut Ancestral',npc:['Forjador Brann','🧑‍🏭'],q:{n:24,gold:60000,say:'Esta costa es la puerta de Hrímland. Abate a <b>24 bestias</b> (el Mamut Ancestral cuenta ×3) y te enseño el oficio de la Ruta.',ok:'Eres de los que llegan. Toma tu pago.'}};
IS.forEach((it,k)=>{if(CFG[k])it.walk=CFG[k]});
const CONT2_CFG={seed:9002,rx:47,ry:34,sw:2,fld:null,tk:'ice',td:.09,ponds:5,extra:'crater',fx:'snow',pal:'ice6',mat:'pyt',mobs:[['Yeti de la tundra',4,null,40],['Mamut joven',4,null,30],['Lobo de ventisca',0,'wolfA',30]],bs:[0,4,null],bh:20,boss:'👑 Rey de la Tundra',npc:['Rastreador Hald','🧑‍🦱'],q:{n:26,gold:85000,say:'Más allá de la costa solo sobreviven las bestias. Abate a <b>26 criaturas</b> (el Rey de la Tundra cuenta ×3).',ok:'Pocos vuelven de aquí. Toma tu pago y piel de yeti.'}};
const CONT3_CFG={seed:9003,rx:46,ry:34,sw:2,fld:null,tk:'crystal',td:.07,ponds:3,extra:'light',fx:'gfog',pal:'ice3',mat:'ecg',mobs:[['Espectro del glaciar',2,'ghostR',40],['Gólem de hielo',4,'skelK',35],['Murciélago glacial',1,'batN',25]],bs:[0,4,'skelK'],bh:22,boss:'👑 Eco Primigenio',npc:['Cartógrafa Ysolde','🧙‍♀️'],q:{n:28,gold:95000,say:'En el glaciar el eco repite voces de gente que ya no está, y las repite con rabia. Abate a <b>28 enemigos</b> (el Eco Primigenio cuenta ×3).',ok:'El glaciar calla un momento. Toma tu pago y un eco de glaciar.'}};
const CONT4_CFG={seed:9004,rx:45,ry:33,sw:2,fld:null,tk:'ice',td:.05,extra:'ruins',fx:'snow',pal:'ice2',mat:'rcg',mobs:[['Guerrero helado',2,'skelK',40],['Sacerdote congelado',2,'ghost',30],['Guardián de piedra',4,null,30]],bs:[0,4,'skelK'],bh:24,boss:'👑 Rey Dormido',npc:['Arqueólogo Bram','🧑‍🔬'],q:{n:30,gold:110000,say:'Bajo el hielo hay una ciudad antigua y su rey no quiere visitas. Derrota a <b>30 guardianes</b> (el Rey Dormido cuenta ×3).',ok:'La ciudad queda en silencio. Toma tu pago y una reliquia congelada.'}};
const CONT3={id:'i44',n:'Glaciar de los Ecos',g:6,lv:[62,68],th:'Un glaciar enorme donde los ecos cobran vida',mat:'🧊 Eco de glaciar',q:'Silenciar los ecos y vencer al Eco Primigenio',walk:CONT3_CFG,gate:'xlt'};
const CONT4={id:'i45',n:'Ruinas Congeladas',g:6,lv:[64,70],th:'Una ciudad antigua sepultada bajo el hielo',mat:'🏛️ Reliquia congelada',q:'Explorar la ciudad y despertar al Rey Dormido',walk:CONT4_CFG,gate:'xal'};
const CONT2={id:'i43',n:'Tundra Profunda',g:6,lv:[60,66],th:'El interior helado de Hrímland: yetis, mamuts y ventiscas',mat:'🐺 Piel de yeti',q:'Sobrevivir a la tundra y cazar al Rey de la Tundra',walk:CONT2_CFG,gate:'xbr'};
const CONT={id:'i42',n:'Costa de Hrímland',g:6,lv:[57,63],th:'La costa ártica de Hrímland: tundra, ventiscas y un campamento de la Ruta',mat:'❄️ Cristal de escarcha',q:'Abatir a las bestias de la costa y aprender el oficio de la Ruta',walk:CONT_CFG};
function isGen(cf){const r=rng(cf.seed),g=new Uint8Array(IW*IH),cx0=50,cy0=38,ph=r()*6;
 for(let y=0;y<IH;y++)for(let x=0;x<IW;x++){const dx=(x-cx0)/cf.rx,dy=(y-cy0)/cf.ry,an=Math.atan2(dy,dx),f=1+.1*Math.sin(an*3+ph)+.06*Math.sin(an*7+ph*2)+.04*Math.sin(an*11);if(Math.hypot(dx,dy)<f)g[y*IW+x]=1}
 if(cf.extra=='lagoon'){for(let y=0;y<IH;y++)for(let x=0;x<IW;x++){const dx=(x-50)/10,dy=(y-24)/6.5;if(Math.hypot(dx,dy)<1)g[y*IW+x]=0}}
 if(cf.ponds){for(let k=0;k<cf.ponds;k++){let cx=0,cy=0,t=0;do{cx=14+Math.floor(r()*72);cy=12+Math.floor(r()*56);t++}while(t<30&&(Math.abs(cx-50)<9||(cx>28&&cx<72&&cy>36&&cy<70)));const rx2=4+r()*5,ry2=3+r()*3;for(let y=0;y<IH;y++)for(let x=0;x<IW;x++){if(Math.hypot((x-cx)/rx2,(y-cy)/ry2)<1)g[y*IW+x]=0}}}
 const sand=new Uint8Array(IW*IH),sw=cf.sw;for(let y=0;y<IH;y++)for(let x=0;x<IW;x++){if(!g[y*IW+x])continue;let w=0;for(let dy=-sw;dy<=sw&&!w;dy++)for(let dx=-sw;dx<=sw;dx++){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=IW||Y>=IH||!g[Y*IW+X]){w=1;break}}sand[y*IW+x]=w}
 let ymax=0;for(let y=0;y<IH;y++)if(g[y*IW+50])ymax=y;
 const dock=[];for(let k=1;k<=7;k++)for(let dx=-1;dx<=1;dx++){const X=50+dx,Y=ymax+k;g[Y*IW+X]=1;dock.push([X,Y])}
 const dockPt={x:50,y:ymax+6};
 const solid=new Uint8Array(IW*IH),huts=cf.city?[]:[[40,47,5,4],[56,47,5,4],[38,55,5,4],[58,55,5,4]],plaza={x0:41,y0:49,x1:59,y1:58};
 for(const h of huts)for(let y=h[1];y<h[1]+h[3];y++)for(let x=h[0];x<h[0]+h[2];x++)solid[y*IW+x]=1;
 const st=[];if(cf.extra=='light')st.push({k:'light',x:47,y:10,w:5,h:6});if(cf.extra=='mine')st.push({k:'mine',x:44,y:11,w:12,h:5});if(cf.extra=='temple')st.push({k:'temple',x:44,y:10,w:12,h:6});if(cf.extra=='skull')st.push({k:'skull',x:43,y:9,w:14,h:8});if(cf.extra=='wrecks'){st.push({k:'wreck',x:22,y:26,w:9,h:4},{k:'wreck',x:68,y:24,w:9,h:4},{k:'wreck',x:36,y:12,w:8,h:4})}if(cf.extra=='crater')st.push({k:'crater',x:43,y:9,w:14,h:8});if(cf.extra=='ruins'){st.push({k:'ruin',x:24,y:26,w:5,h:3},{k:'ruin',x:68,y:30,w:6,h:3},{k:'ruin',x:34,y:14,w:4,h:4},{k:'ruin',x:62,y:12,w:5,h:3})}
 const ORG=cf.city&&cf.seed>=9100&&cf.seed<=9107?orgLay(cf.seed,g,plaza):null;
 const doors=[];if(cf.city){const ks=['mk','inn','inf','cj','st','ch','hr','ar','bt','ma','gl','dp','ig','ck','gk'],LY=ORG?[]:(CLAY[cf.seed]||[[22,[14,22,30,38,56,64,72,80]],[32,[14,22,30,38,56,64,72,80]]]);let n=0;if(ORG)for(const [xx,yy] of ORG.pts){if(n<ks.length){const kk=ks[n++],b=BLD.find(z=>z.k==kk);st.push({k:'bld',x:xx,y:yy,w:6,h:4,b});doors.push({k:b.k,x:xx+3,y:yy+4})}else st.push({k:'house',x:xx,y:yy,w:6,h:4})}for(const [yy,xl] of LY)for(const xx of xl){if(n<ks.length){const kk=ks[n++],b=BLD.find(z=>z.k==kk);st.push({k:'bld',x:xx,y:yy,w:6,h:4,b});doors.push({k:b.k,x:xx+3,y:yy+4})}else st.push({k:'house',x:xx,y:yy,w:6,h:4})}}
 {const A0=ISART[cf.seed];if(A0&&A0[1]&&(cf.city||!st.length))st.push({k:'lm',x:44,y:cf.city?6:10,w:12,h:6})}
 for(const s of st)for(let y=s.y;y<s.y+s.h;y++)for(let x=s.x;x<s.x+s.w;x++){g[y*IW+x]=1;sand[y*IW+x]=0;solid[y*IW+x]=1}
 const pad=cf.fld?[[14,22,18,10],[14,36,18,9],[68,18,18,10],[70,32,16,9],[24,56,13,8]]:[],padM=new Uint8Array(IW*IH);for(const p of pad)for(let y=p[1];y<p[1]+p[3];y++)for(let x=p[0];x<p[0]+p[2];x++)if(g[y*IW+x]&&!sand[y*IW+x])padM[y*IW+x]=1;
 const path=new Uint8Array(IW*IH);for(let y=plaza.y1;y<=ymax;y++)for(let dx=-1;dx<=1;dx++)path[y*IW+50+dx]=1;
 if(ORG){for(let y=12;y<plaza.y0;y++){const c=ORG.sx(y);for(let dx=-1;dx<=1;dx++)path[y*IW+c+dx]=1;if(y>12){const c0=ORG.sx(y-1);for(let x=Math.min(c,c0)-1;x<=Math.max(c,c0)+1;x++)path[y*IW+x]=1}}
  for(const [bx,by] of ORG.pts){let cx=bx+3,cy=by+4,k=0;const tx=ORG.sx(by+4);while(Math.abs(cx-tx)>1&&k++<60){path[cy*IW+cx]=1;path[(cy+1)*IW+cx]=1;cx+=cx<tx?1:-1;if(k%6==0&&((bx+by+k)&1)){const ny=cy+(((bx*3+k)&1)?1:-1);if(g[ny*IW+cx]&&g[(ny+1)*IW+cx])cy=ny}}}}
 if(cf.city&&!ORG){for(let y=12;y<plaza.y0;y++)for(let dx=-1;dx<=1;dx++)path[y*IW+50+dx]=1;for(const [ry0,xl] of (CLAY[cf.seed]||[[22,[14,80]],[32,[14,80]]])){const x0=Math.min(...xl,50)-1,x1=Math.max(...xl,50)+7;for(let x=x0;x<=x1;x++){path[(ry0+4)*IW+x]=1;path[(ry0+5)*IW+x]=1}}}
 if(!cf.city&&st.length&&cf.extra!='ruins'&&cf.extra!='wrecks')for(let y=(st[0].y+st[0].h);y<plaza.y0;y++)for(let dx=-1;dx<=1;dx++)path[y*IW+50+dx]=1;
 const inPlaza=(x,y)=>x>=plaza.x0-6&&x<=plaza.x1+6&&y>=plaza.y0-6&&y<=plaza.y1+8,nearSt=(x,y)=>st.some(s=>x>=s.x-2&&x<=s.x+s.w+1&&y>=s.y-2&&y<=s.y+s.h+1);
 const trees=[];for(let y=3;y<IH-3;y++)for(let x=3;x<IW-3;x++){const i=y*IW+x;if(!g[i]||padM[i]||path[i]||solid[i]||inPlaza(x,y)||nearSt(x,y))continue;if(r()<(sand[i]?cf.td*.8:cf.td)){let near=0,gp=cf.tk=='bamboo'?0:1;for(const t of trees)if(Math.abs(t[0]-x)<=gp&&Math.abs(t[1]-y)<=gp){near=1;break}if(!near){trees.push([x,y,sand[i]?1:0,r()]);solid[i]=1}}}
 for(let i=0;i<IW*IH;i++)if(solid[i])g[i]=2;
 const camps=[],cells=[];if(!cf.city)for(let y=6;y<IH-6;y++)for(let x=6;x<IW-6;x++){const i=y*IW+x;if(g[i]!=1||sand[i]||inPlaza(x,y)||nearSt(x,y))continue;let ok=1;for(let dy=-1;dy<=1&&ok;dy++)for(let dx=-1;dx<=1;dx++)if(g[(y+dy)*IW+x+dx]!=1){ok=0;break}if(ok)cells.push([x,y])}
 for(let i=cells.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]]}
 for(const c of cells){if(camps.length>=15)break;if(camps.some(q=>Math.hypot(q[0]-c[0],q[1]-c[1])<12))continue;camps.push(c)}
 const lake=new Uint8Array(IW*IH),vis=new Uint8Array(IW*IH),qq=[];for(let x=0;x<IW;x++){qq.push(x,x+(IH-1)*IW)}for(let y=0;y<IH;y++){qq.push(y*IW,y*IW+IW-1)}while(qq.length){const i=qq.pop();if(vis[i]||g[i])continue;vis[i]=1;const x=i%IW,y=(i/IW)|0;if(x>0)qq.push(i-1);if(x<IW-1)qq.push(i+1);if(y>0)qq.push(i-IW);if(y<IH-1)qq.push(i+IW)}for(let i=0;i<IW*IH;i++)if(!g[i]&&!vis[i])lake[i]=1;
 return{g,sand,padM,path,huts,plaza,dock,dockPt,trees,camps,ymax,st,cf,lake,doors,npc:{x:50,y:46}}}
/* v507: arte temático de islas (hut=estilo de casas, lm=monumento, dec=decoración) */
const ISART={8801:['pagoda','mill',['tuft','reed','flower']],8802:['pagoda','bampav',['bamb','tuft']],8803:['thatch','shellarch',['shell','star','pebble']],8804:['thatch','farm',['crate','tuft','flower']],8805:['pagoda','teahouse',['tuft','flower','lantern']],8806:['stone','minerd',['ore','pebble','crate']],8807:['stone',null,['pebble','tuft','shell']],
8808:['thatch','racks',['tuft','flower','sack']],8809:['thatch','shrine',['leaf','tuft','mush']],8810:['tent','bigtent',['crate','sack','pebble']],8811:['thatch','mill2',['flower','tuft','bee']],8812:['thatch','totem',['leaf','tuft','crate']],8813:['pagoda',null,['lantern','tuft','leaf']],8814:['tent','bigtent',['crate','sack','lantern']],
8815:['stilt','dam',['puddle','reed','pebble']],8816:['stilt','witch',['mush','puddle','bubble']],8817:['stilt','stiltbig',['reed','puddle','shell']],8818:['stilt','gate',['mush','wisp','puddle']],8819:['thatch','glass',['flower','flower','leaf']],8820:['stilt','totem',['bone','reed','puddle']],8821:['pagoda','lotuspav',['lotus','reed','lantern']],
8822:['stone','forge',['shard','ember','ore']],8823:['stone','brazier',['ember','shard','ash']],8824:['stone','vents',['sulf','pebble','ash']],8825:['stone',null,['bone','pebble','ash']],8826:['stone',null,['ember','shard','ash']],8827:['tent','pyramid',['bone','pebble','cact']],8828:['tent','mirage',['pebble','shimmer','tuft']],
8829:['ship',null,['plank','bone','crate']],8830:['ship',null,['bone','crate','skullS']],8831:['ship','anchormon',['wisp','pebble','bone']],8832:['ship',null,['wisp','bone','pebble']],8833:['ship','coralarch',['coral','shell','star']],8834:['thatch','mermaid',['shell','star','coral']],8835:['ship','krakenmast',['coral','bone','puddle']],
8901:['igloo','bigigloo',['icesh','snowm','bone']],8902:['snowcabin',null,['bone','icesh','snowm']],8903:['igloo',null,['icesh','starS','snowm']],8904:['snowcabin','icetower',['snowm','icesh','pebble']],8905:['igloo','crystals',['crys','icesh','snowm']],8906:['snowcabin','icegate',['icesh','snowm','crys']],
9001:['snowcabin',null,['icesh','snowm','bone']],9002:['snowcabin',null,['bone','icesh','snowm']],9003:['igloo',null,['crys','icesh','wisp']],9004:['stone',null,['bone','icesh','crys']],
9100:['snowcabin','longship',['plank','crate','icesh']],9101:['tent','bigtent',['crate','sack','snowm']],9102:['stone','fortgate',['pebble','crate','snowm']],9103:['snowcabin','valhalla',['icesh','lantern','snowm']],9104:['stone','jotun',['bone','pebble','snowm']],9105:['snowcabin','runes',['icesh','lantern','snowm']],9106:['igloo','crystals',['crys','icesh','wisp']],9107:['stone','brazier',['ember','ash','icesh']]};
function orgLay(sd,g,plaza){let q=sd*7+3;const rn=()=>(q=q*16807%2147483647)/2147483647;
 const ph=rn()*6.28,amp=5+rn()*6,sx=y=>{const f=Math.min(1,Math.max(0,(46-y)/14));return Math.round(50+Math.sin(y/6+ph)*amp*f)};
 const occ=new Uint8Array(IW*IH),pts=[];
 const land=(x,y)=>{for(let j=-1;j<=4;j++)for(let i=-1;i<=6;i++){const X=x+i,Y=y+j;if(X<3||Y<3||X>=IW-3||Y>=IH-3||!g[Y*IW+X]||occ[Y*IW+X])return 0}return 1};
 for(let j=4;j<12;j++)for(let i=41;i<59;i++)occ[j*IW+i]=1;
 for(let y=plaza.y0-3;y<=plaza.y1+3;y++)for(let x=plaza.x0-3;x<=plaza.x1+3;x++)occ[y*IW+x]=1;
 for(let y=12;y<48;y++){const c=sx(y);for(let d=-4;d<=4;d++)occ[y*IW+c+d]=1}for(let y=48;y<78;y++)for(let d=-3;d<=3;d++)occ[y*IW+50+d]=1
 for(let t=0;t<1400&&pts.length<38;t++){const y=13+Math.floor(rn()*52),side=rn()<.5?-1:1,off=6+Math.floor(rn()*(rn()<.5?12:32)),x=sx(y)+(side<0?-off-6:off);if(!land(x,y))continue;for(let j=-1;j<=4;j++)for(let i=-1;i<=6;i++)occ[(y+j)*IW+x+i]=1;pts.push([x,y])}
 if(pts.length<16)return null;
 pts.sort((a,b)=>Math.hypot(a[0]+3-50,a[1]+2-40)-Math.hypot(b[0]+3-50,b[1]+2-40));
 return{pts,sx}}
const CLAY={9100:[[20,[26,36,60,70]],[28,[18,28,38,60,70,80]],[36,[14,24,34,64,74,84]]],9101:[[18,[22,31,40,60,69,78]],[27,[16,25,34,60,69,78,87]],[36,[20,64]]],9102:[[16,[28,36,60,68]],[24,[20,28,36,60,68,76]],[32,[28,36,60,68]],[40,[36,60]]],9103:[[16,[38,58]],[22,[26,38,58,70]],[28,[16,26,38,58,70,80]],[36,[14,26,38,58,70,82]]],9104:[[20,[18,38,62,80]],[28,[24,44,66,86]],[36,[16,36,60,76,88]],[42,[22]]],9105:[[14,[34,62]],[22,[22,34,62,74]],[30,[16,28,40,60,72,84]],[38,[22,34,62,74]]],9106:[[12,[34,62]],[20,[22,40,60,78]],[28,[14,28,42,62,76,88]],[36,[20,34,64,78]]],9107:[[18,[30,40,60,70]],[26,[22,32,42,58,68,78]],[34,[26,36,62,72]],[42,[40,58]]]};
const ISLM_OVR={8832:null,8903:'observ',8902:'whale',9002:'whale',9003:'crystals'};
(function(){
const R=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)},E=(c,col,x,y,rx,ry)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,6.3);c.fill()},PL=(c,col,p)=>{c.fillStyle=col;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()},SH=(c,x,y,w)=>{c.save();c.translate(x,y);c.scale(1,.2);const g=c.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,'rgba(10,8,22,.44)');g.addColorStop(.6,'rgba(10,8,22,.22)');g.addColorStop(1,'rgba(10,8,22,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,w,0,6.3);c.fill();c.restore()};
const ST=(c,col,w,fn)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();fn();c.stroke()};
/* ---------- casas ---------- */
function hut(c,sty,x,y,w,h,k,pal){const cx=x+w/2;SH(c,cx+4,y+h-1,w*.52);
 if(sty=='pagoda'){const wc=['#f1e4c0','#ead8ae','#f4ead0'][k%3],rc=['#2f7a6a','#a8321e','#3a5a8a','#2f7a6a'][k%4];R(c,wc,x+8,y+h*.42,w-16,h*.58);R(c,'#8a2f1c',x+8,y+h*.42,5,h*.58);R(c,'#8a2f1c',x+w-13,y+h*.42,5,h*.58);R(c,'#5a3a1a',cx-7,y+h*.62,14,h*.38);R(c,'#a8d8f0',x+18,y+h*.56,10,9);R(c,'#a8d8f0',x+w-28,y+h*.56,10,9);
  PL(c,rc,[x-10,y+h*.46,x+6,y+h*.3,x+w-6,y+h*.3,x+w+10,y+h*.46,x+w-4,y+h*.42,x+4,y+h*.42]);PL(c,rc,[x+4,y+h*.32,x+w*.3,y+h*.08,x+w*.7,y+h*.08,x+w-4,y+h*.32]);PL(c,'rgba(255,255,255,.2)',[x+w*.3,y+h*.08,x+w*.7,y+h*.08,x+w*.64,y+h*.2,x+w*.36,y+h*.2]);R(c,'#d94a3a',cx-2,y-4,4,13);E(c,'#e8c44a',cx,y-5,3,3)}
 else if(sty=='thatch'){const wc=['#c8a064','#b88a52','#d0aa70'][k%3];R(c,wc,x+8,y+h*.45,w-16,h*.55);for(let i=0;i<5;i++)R(c,'rgba(60,35,10,.35)',x+12+i*(w-24)/4,y+h*.45,2,h*.55);R(c,'#4a2e14',cx-7,y+h*.62,14,h*.38);R(c,'#e8d8a0',x+16,y+h*.58,9,8);
  PL(c,'#c9a63e',[x-6,y+h*.5,cx,y-6,x+w+6,y+h*.5]);PL(c,'#e0c35a',[x-6,y+h*.5,cx,y-6,cx+4,y+h*.2,x+w*.2,y+h*.5]);for(let i=0;i<7;i++){c.strokeStyle='rgba(90,60,10,.45)';c.lineWidth=1.5;c.beginPath();c.moveTo(x-2+i*(w+4)/6,y+h*.5);c.lineTo(cx+(i-3)*3,y+4);c.stroke()}E(c,'#3a8a3a',cx+w*.3,y+h*.2,5,2)}
 else if(sty=='tent'){const cl=[['#d94a3a','#f4ead0'],['#e8a020','#fff'],['#3a8ad9','#f4ead0'],['#9a4ad9','#f4ead0']][k%4];PL(c,cl[0],[x-4,y+h,cx,y-6,x+w+4,y+h]);for(let i=0;i<5;i++)PL(c,cl[1],[cx+(i-2)*(w/5)-3,y+h,cx,y-6,cx+(i-2)*(w/5)+4,y+h].map((v,j)=>v));PL(c,'#2a1a10',[cx-8,y+h,cx,y+h*.42,cx+8,y+h]);R(c,'#5a3a1a',cx-1,y-14,3,12);PL(c,cl[0],[cx+2,y-14,cx+16,y-10,cx+2,y-6])}
 else if(sty=='stilt'){for(const px of [x+10,x+w/2,x+w-14])R(c,'#4a3220',px,y+h*.7,4,h*.3+4);R(c,'rgba(40,90,100,.5)',x+4,y+h+2,w-8,4);R(c,'#8a6a3a',x+4,y+h*.68,w-8,6);R(c,'#b08850',x+8,y+h*.34,w-16,h*.36);R(c,'#4a2e14',cx-6,y+h*.48,12,h*.22);R(c,'#a8d8f0',x+14,y+h*.44,8,7);PL(c,'#4f8a3a',[x-4,y+h*.38,cx,y,x+w+4,y+h*.38]);PL(c,'#6aa84a',[x-4,y+h*.38,cx,y,cx+3,y+h*.1,x+w*.25,y+h*.38]);for(let i=0;i<4;i++)R(c,'#8a6a3a',x+w-14+(i%2),y+h*.72+i*4,6,2)}
 else if(sty=='stone'){const dk=pal=='obsi'||pal=='brsa'||pal=='magm'||pal=='cenz';const wc=dk?'#4a4650':'#8a8478',rc=dk?'#2a2630':'#6a5a4a';R(c,wc,x+6,y+h*.4,w-12,h*.6);for(let i=0;i<4;i++)for(let j=0;j<3;j++)R(c,'rgba(0,0,0,.22)',x+10+i*(w-20)/4+(j%2)*6,y+h*.46+j*14,(w-20)/4-3,2);R(c,'#1a1210',cx-7,y+h*.58,14,h*.42);R(c,dk?'#ff9a30':'#ffd666',x+14,y+h*.55,8,8);PL(c,rc,[x-4,y+h*.46,cx-6,y+2,cx+6,y+2,x+w+4,y+h*.46]);R(c,'#3a3030',x+w-20,y-6,8,16);if(dk)E(c,'rgba(255,140,40,.55)',x+w-16,y-8,4,3)}
 else if(sty=='ship'){R(c,'#6a4a2a',x+6,y+h*.45,w-12,h*.55);for(let i=0;i<6;i++)R(c,'rgba(0,0,0,.28)',x+6,y+h*.5+i*7,w-12,1);E(c,'#2a1a0c',x+w-20,y+h*.66,5,5);E(c,'#c8a848',x+w-20,y+h*.66,3,3);R(c,'#3a2410',cx-6,y+h*.6,12,h*.4);R(c,'#4a3420',cx-2,y-14,3,h*.5+10);PL(c,'#d8d0b8',[cx+1,y-12,cx+w*.34,y+h*.18,cx+1,y+h*.3]);PL(c,'#a8a088',[cx-w*.3,y+h*.12,cx-1,y-8,cx-1,y+h*.3]);PL(c,'#4a3420',[x-4,y+h*.5,cx,y+h*.28,x+w+4,y+h*.5,x+w-6,y+h*.42,x+6,y+h*.42]);E(c,'#ffd666',x+10,y+h*.5,2,3)}
 else if(sty=='igloo'){E(c,'#eef6fa',cx,y+h*.64,w*.46,h*.46);c.save();c.beginPath();c.ellipse(cx,y+h*.64,w*.46,h*.46,0,0,6.3);c.clip();c.strokeStyle='rgba(120,160,190,.6)';c.lineWidth=1.5;for(let j=0;j<4;j++){c.beginPath();c.moveTo(x,y+h*.3+j*10);c.lineTo(x+w,y+h*.3+j*10);c.stroke()}for(let i=0;i<7;i++){c.beginPath();c.moveTo(x+i*w/6,y+h*.2);c.lineTo(x+i*w/6,y+h);c.stroke()}c.restore();E(c,'rgba(255,255,255,.55)',cx-10,y+h*.4,9,5);R(c,'#3a5a7a',cx-9,y+h*.64,18,h*.36);E(c,'#3a5a7a',cx,y+h*.64,9,7);R(c,'#a8d0e8',cx-6,y+h*.74,12,h*.26)}
 else{R(c,'#7a5a3a',x+6,y+h*.4,w-12,h*.6);for(let i=0;i<5;i++)R(c,'rgba(0,0,0,.25)',x+6,y+h*.46+i*8,w-12,1);R(c,'#3a2410',cx-6,y+h*.58,12,h*.42);R(c,'#ffd666',x+14,y+h*.52,8,8);PL(c,'#4a3a30',[x-4,y+h*.46,cx,y-2,x+w+4,y+h*.46]);PL(c,'#f4fafc',[x-4,y+h*.46,cx,y-2,x+w+4,y+h*.46,x+w-6,y+h*.4,cx,y+6,x+6,y+h*.4]);R(c,'#3a3030',x+w-20,y-4,7,14);E(c,'#e8e8e8',x+w-16,y-8,5,3)}}
/* ---------- monumentos ---------- */
const LM={
mill(c,x,y,w,h,o){const cx=x+w/2;SH(c,cx,y+h-2,50);PL(c,o||'#e8dcc0',[cx-30,y+h,cx-20,y+10,cx+20,y+10,cx+30,y+h]);for(let i=0;i<4;i++)R(c,'rgba(0,0,0,.14)',cx-28+i*3,y+16+i*18,56-i*6,2);R(c,'#5a3a1a',cx-8,y+h-26,16,26);PL(c,'#8a2f1c',[cx-26,y+12,cx,y-16,cx+26,y+12]);E(c,'#3a2410',cx,y+2,4,4);c.save();c.translate(cx,y+2);for(let i=0;i<4;i++){c.rotate(Math.PI/2);R(c,'#6a4a2a',-2,-2,4,-52);PL(c,'#f4ead0',[2,-6,16,-6,16,-46,2,-46])}c.restore();R(c,'#7a5a2a',cx+40,y+h-22,22,16);R(c,'#e8c44a',cx+40,y+h-26,22,5);R(c,'#e8c44a',cx-62,y+h-18,18,12)},
minerd(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,80);PL(c,'#6a4a3e',[cx-90,y+h,cx-60,y+8,cx-20,y-12,cx+30,y-8,cx+70,y+14,cx+92,y+h]);PL(c,'#8a6252',[cx-90,y+h,cx-60,y+8,cx-44,y+2,cx-60,y+h]);for(let i=0;i<7;i++)E(c,'#e04a3a',cx-60+i*20,y+16+(i*13)%40,2.4,2.4);R(c,'#15100a',cx-24,y+30,48,h-30);R(c,'#7a5230',cx-30,y+26,6,h-26);R(c,'#7a5230',cx+24,y+26,6,h-26);R(c,'#7a5230',cx-34,y+22,68,6);E(c,'#ffd666',cx+14,y+36,3,3);R(c,'#3a2a1a',cx+13,y+28,1,6);R(c,'#5a4a3a',cx-24,y+h-4,150,2);R(c,'#5a4a3a',cx-24,y+h-12,150,2);for(let i=0;i<8;i++)R(c,'#7a5230',cx-20+i*18,y+h-14,3,12);R(c,'#6a6a70',cx+50,y+h-24,34,18);R(c,'#8a8a92',cx+50,y+h-24,34,4);for(let i=0;i<5;i++)E(c,'#e04a3a',cx+56+i*6,y+h-26,3,3);E(c,'#2a2a2e',cx+56,y+h-5,5,5);E(c,'#2a2a2e',cx+78,y+h-5,5,5)},
longship(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,88);E(c,'rgba(60,140,190,.5)',cx,y+h-6,96,14);PL(c,'#6a4020',[cx-92,y+30,cx-70,y+h-8,cx+70,y+h-8,cx+92,y+30,cx+70,y+44,cx-70,y+44]);PL(c,'#8a5a30',[cx-92,y+30,cx-70,y+h-8,cx-40,y+h-8,cx-70,y+44]);for(let i=0;i<9;i++){E(c,i%2?'#c0392b':'#e8c44a',cx-60+i*15,y+50,6,6);E(c,'rgba(0,0,0,.4)',cx-60+i*15,y+50,6,6)}ST(c,'#4a2a10',6,()=>{c.moveTo(cx-90,y+30);c.quadraticCurveTo(cx-100,y+4,cx-80,y-6)});E(c,'#d94a3a',cx-80,y-8,6,6);ST(c,'#4a2a10',6,()=>{c.moveTo(cx+90,y+30);c.quadraticCurveTo(cx+96,y+10,cx+84,y+2)});R(c,'#3a2410',cx-3,y-22,6,60);PL(c,'#e8e0cc',[cx+3,y-20,cx+50,y-12,cx+46,y+22,cx+3,y+26]);ST(c,'#c0392b',3,()=>{c.moveTo(cx+6,y-6);c.lineTo(cx+44,y)});ST(c,'#c0392b',3,()=>{c.moveTo(cx+6,y+8);c.lineTo(cx+44,y+12)});R(c,'#8a6a3a',cx-60,y+h-4,120,4)},
fortgate(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,84);for(const s of [-1,1]){const px=cx+s*64;R(c,'#8a8a92',px-22,y+4,44,h-4);for(let i=0;i<4;i++)R(c,'rgba(0,0,0,.2)',px-22,y+16+i*18,44,2);for(let k=-2;k<=2;k++)R(c,'#a0a0a8',px+k*8-3,y-4,6,8);PL(c,'#4a6a8a',[px-26,y+4,px,y-22,px+26,y+4]);R(c,'#15151a',px-4,y+34,8,14);PL(c,'#c0392b',[px+1,y-22,px+16,y-17,px+1,y-12])}R(c,'#8a8a92',cx-44,y+30,88,h-30);for(let i=0;i<7;i++)R(c,'#a0a0a8',cx-44+i*13,y+24,8,8);R(c,'#15100a',cx-20,y+46,40,h-46);for(let i=0;i<6;i++)R(c,'#5a3a1a',cx-18+i*7,y+46,3,h-46);PL(c,'#3a2410',[cx-20,y+46,cx-18,y+40,cx+18,y+40,cx+20,y+46])},
valhalla(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,90);R(c,'#5a3a1a',cx-80,y+34,160,h-34);for(let i=0;i<8;i++)R(c,'rgba(0,0,0,.28)',cx-80+i*20,y+34,2,h-34);for(let i=0;i<9;i++)E(c,i%2?'#e8c44a':'#c0392b',cx-76+i*19,y+52,8,8);PL(c,'#3a2410',[cx-92,y+38,cx,y-8,cx+92,y+38]);PL(c,'#e8c44a',[cx-92,y+38,cx,y-8,cx+4,y-2,cx-82,y+38]);for(let i=0;i<9;i++)R(c,'#e8c44a',cx-78+i*18,y+34,8,4);for(const s of [-1,1]){ST(c,'#e8c44a',5,()=>{c.moveTo(cx+s*8,y-6);c.lineTo(cx+s*30,y-26)})}R(c,'#15100a',cx-14,y+60,28,h-60);E(c,'rgba(255,220,120,.25)',cx,y+h*.6,70,36)},
jotun(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,70);PL(c,'#7a8088',[cx-44,y+h,cx-34,y+36,cx-22,y+20,cx+22,y+20,cx+34,y+36,cx+44,y+h]);PL(c,'#9aa0a8',[cx-44,y+h,cx-34,y+36,cx-22,y+20,cx-10,y+20,cx-20,y+h]);E(c,'#8a9098',cx,y+6,24,22);R(c,'#15151a',cx-14,y,8,6);R(c,'#15151a',cx+6,y,8,6);R(c,'#5ac8f0',cx-12,y+1,4,3);R(c,'#5ac8f0',cx+8,y+1,4,3);R(c,'#e8f0f4',cx-22,y+16,44,12);for(const s of [-1,1]){R(c,'#7a8088',cx+s*58-8,y+34,16,h-34);PL(c,'#f4fafc',[cx+s*58-10,y+34,cx+s*58,y+26,cx+s*58+10,y+34])}PL(c,'#e8f6fc',[cx-26,y+20,cx,y+8,cx+26,y+20])},
runes(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,78);E(c,'#a8b0b8',cx,y+h-14,84,18);E(c,'#c4ccd4',cx,y+h-16,76,14);for(const [px,hh] of [[-60,58],[-30,76],[0,90],[30,72],[60,56]]){PL(c,'#6a7078',[cx+px-12,y+h-10,cx+px-8,y+h-hh,cx+px+8,y+h-hh-4,cx+px+12,y+h-10]);PL(c,'#8a9098',[cx+px-12,y+h-10,cx+px-8,y+h-hh,cx+px-2,y+h-hh,cx+px-4,y+h-10]);ST(c,'#7ae0ff',2,()=>{c.moveTo(cx+px,y+h-hh+10);c.lineTo(cx+px,y+h-hh+30);c.moveTo(cx+px-4,y+h-hh+16);c.lineTo(cx+px+4,y+h-hh+22);c.moveTo(cx+px+4,y+h-hh+16);c.lineTo(cx+px-4,y+h-hh+26)})}E(c,'rgba(120,220,255,.2)',cx,y+h*.5,90,40)},
mill2(c,x,y,w,h){LM.mill(c,x,y,w,h,'#f0d8e8')},
bampav(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,76);R(c,'#cdb77a',cx-70,y+h-14,140,12);for(const px of [-62,-22,22,62]){R(c,'#6fbf4a',cx+px-4,y+22,8,h-30);R(c,'#4a8a2a',cx+px-4,y+44,8,2);R(c,'#4a8a2a',cx+px-4,y+70,8,2)}PL(c,'#3f8a3a',[cx-84,y+26,cx-40,y-2,cx+40,y-2,cx+84,y+26]);PL(c,'#55a64a',[cx-84,y+26,cx-40,y-2,cx-20,y-2,cx-50,y+26]);PL(c,'#3f8a3a',[cx-56,y,cx,y-26,cx+56,y]);R(c,'#d94a3a',cx-2,y-34,4,10);for(const px of [-40,0,40]){E(c,'#d94a3a',cx+px,y+30,5,7);R(c,'#e8c44a',cx+px-1,y+22,2,3)}},
shellarch(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,70);for(const s of [-1,1]){const px=cx+s*52;PL(c,'#f4d8d8',[px-26,y+h,px-18,y+22,px+18,y+22,px+26,y+h]);for(let i=-3;i<=3;i++)ST(c,'#d89a9a',2,()=>{c.moveTo(px+i*3,y+h);c.lineTo(px+i*6,y+24)});E(c,'#fff0f0',px,y+22,18,8)}ST(c,'#f4d8d8',12,()=>c.arc(cx,y+34,52,3.3,6.1));E(c,'#fffaf4',cx,y-4,17,17);E(c,'rgba(180,200,255,.5)',cx-5,y-9,6,6);E(c,'#7ad0e8',cx-70,y+h-8,10,5);E(c,'#e8a0b8',cx+66,y+h-8,12,6)},
farm(c,x,y,w,h){const cx=x+w/2;SH(c,cx-10,y+h-2,66);R(c,'#a8321e',cx-56,y+22,112,h-22);PL(c,'#7a2214',[cx-64,y+26,cx,y-18,cx+64,y+26]);PL(c,'#a8321e',[cx-56,y+22,cx,y-10,cx+56,y+22]);R(c,'#f4ead0',cx-18,y+40,36,h-40);ST(c,'#a8321e',3,()=>{c.moveTo(cx-18,y+40);c.lineTo(cx+18,y+h);c.moveTo(cx+18,y+40);c.lineTo(cx-18,y+h)});R(c,'#f4ead0',cx-8,y+16,16,12);for(let i=0;i<3;i++){E(c,'#e0b84a',cx+70+i*0,y+h-10-i*0,0,0)}E(c,'#e0b84a',cx+80,y+h-12,14,10);E(c,'#c89a30',cx+80,y+h-12,14,10);R(c,'#e0b84a',cx+66,y+h-22,28,10);R(c,'#6a4a22',cx-84,y+h-18,14,18);R(c,'#8a6a3a',cx-84,y+h-14,14,2)},
teahouse(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,66);R(c,'#8a8a82',cx-60,y+h-10,120,10);R(c,'#f1e4c0',cx-48,y+46,96,h-56);for(const px of [-46,-16,16,46])R(c,'#8a2f1c',cx+px-3,y+46,6,h-56);R(c,'#3a2a1a',cx-10,y+60,20,h-70);PL(c,'#2f7a6a',[cx-70,y+50,cx-48,y+36,cx+48,y+36,cx+70,y+50,cx+54,y+46,cx-54,y+46]);R(c,'#f1e4c0',cx-34,y+14,68,26);PL(c,'#2f7a6a',[cx-56,y+20,cx-36,y+6,cx+36,y+6,cx+56,y+20,cx+40,y+16,cx-40,y+16]);PL(c,'#2f7a6a',[cx-24,y+6,cx,y-20,cx+24,y+6]);for(const px of [-58,58]){R(c,'#6a4a2a',cx+px,y+48,2,16);E(c,'#d94a3a',cx+px+1,y+66,6,8)}},
racks(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,76);for(const s of [-1,1]){const px=cx+s*40;R(c,'#6a4a22',px-34,y+16,3,h-18);R(c,'#6a4a22',px+32,y+16,3,h-18);R(c,'#6a4a22',px-34,y+22,70,3);for(let i=0;i<10;i++){R(c,'#6a3a1a',px-30+i*7,y+25,3,12+(i%3)*3);E(c,'#8a4a22',px-29+i*7,y+39+(i%3)*3,3,3)}}R(c,'#a8793a',cx-16,y+h-22,32,20);for(let i=0;i<6;i++)E(c,'#7a3a1a',cx-12+i*5,y+h-24,3,3);E(c,'#d8b878',cx-92,y+h-8,16,7)},
shrine(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,64);R(c,'#6a4020',cx-14,y+14,28,h-16);for(let i=0;i<5;i++)R(c,'#4a2a14',cx-12+i*5,y+14,2,h-16);E(c,'#b8602a',cx,y+4,62,34);E(c,'#cf7a38',cx-18,y-4,42,24);E(c,'#d98a44',cx+20,y-10,30,16);R(c,'#8a2f1c',cx+46,y+30,6,h-30);R(c,'#8a2f1c',cx+78,y+30,6,h-30);R(c,'#a8321e',cx+40,y+26,50,6);R(c,'#a8321e',cx+44,y+38,42,4);R(c,'#e8d8a0',cx-70,y+h-14,10,14)},
bigtent(c,x,y,w,h,o){const cx=x+w/2,cl=['#d94a3a','#e8a020','#3a8ad9','#3aa860'];SH(c,cx,y+h-2,80);for(let i=0;i<6;i++){PL(c,cl[i%4],[cx-80+i*26,y+h,cx-64+i*26-8,y+24,cx-64+i*26+22,y+24,cx-80+(i+1)*26,y+h])}PL(c,'#f4ead0',[cx-84,y+26,cx,y-26,cx+84,y+26]);for(let i=0;i<7;i++)PL(c,cl[i%4],[cx-84+i*24,y+26,cx-84+i*24+12,y+26,cx,y-26]);for(let i=-3;i<=3;i++)PL(c,cl[(i+3)%4],[cx+i*24-12,y+26,cx+i*24+12,y+26,cx+i*24,y+38]);PL(c,'#2a1a10',[cx-14,y+h,cx,y+46,cx+14,y+h]);R(c,'#5a3a1a',cx-1,y-40,3,16);PL(c,'#e8c44a',[cx+2,y-40,cx+22,y-34,cx+2,y-28]);R(c,'#d94a3a',cx-82,y+h-12,16,12);R(c,'#e8a020',cx+66,y+h-12,16,12)},
totem(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,34);for(let i=0;i<4;i++){const yy=y+h-26-i*22,cl=['#8a4a22','#b8602a','#6a3a1a','#c8782a'][i];R(c,cl,cx-14,yy,28,24);R(c,'#f4ead0',cx-9,yy+5,6,6);R(c,'#f4ead0',cx+3,yy+5,6,6);R(c,'#1a1008',cx-7,yy+7,3,3);R(c,'#1a1008',cx+5,yy+7,3,3);R(c,'#1a1008',cx-6,yy+15,12,4)}PL(c,'#d94a3a',[cx-30,y+h-70,cx,y-16,cx+30,y+h-70]);PL(c,'#e8c44a',[cx-14,y+h-90,cx,y-16,cx+14,y+h-90]);for(const s of [-1,1]){E(c,'#3a9a4a',cx+s*38,y+h-14,16,7);E(c,'#3a9a4a',cx+s*52,y+h-20,12,5)}},
dam(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,80);R(c,'#8a8a82',cx-84,y+24,168,h-20);for(let i=0;i<5;i++)for(let j=0;j<4;j++)R(c,'rgba(0,0,0,.2)',cx-82+i*34+(j%2)*10,y+30+j*17,30,2);R(c,'#3a7ab8',cx-26,y+28,52,h-24);for(let i=0;i<5;i++)R(c,'rgba(255,255,255,.5)',cx-22+i*10,y+30,2,h-28);R(c,'#5a5a56',cx-30,y+22,60,8);R(c,'#4a4a46',cx-84,y+20,168,6);E(c,'#8ad0e8',cx,y+h+2,38,9);R(c,'#6a4a22',cx-4,y-6,8,28);R(c,'#d94a3a',cx-14,y-10,28,8)},
witch(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,60);for(const px of [-34,-6,22,48])R(c,'#4a3220',cx+px,y+54,5,h-52);R(c,'#8a6a3a',cx-44,y+50,100,7);R(c,'#7a5a3a',cx-34,y+14,80,38);R(c,'#2a1808',cx-8,y+28,16,24);R(c,'#8aff70',cx-28,y+24,10,10);PL(c,'#3a2a4a',[cx-48,y+18,cx+6,y-28,cx+60,y+18]);PL(c,'#5a3a6a',[cx-48,y+18,cx+6,y-28,cx+14,y-14,cx-30,y+18]);R(c,'#2a1a3a',cx-10,y+12,32,5);E(c,'#2a2a2a',cx+76,y+h-16,16,10);E(c,'#8aff70',cx+76,y+h-23,14,5);for(let i=0;i<3;i++)E(c,'rgba(160,255,120,.6)',cx+70+i*6,y+h-34-i*8,4,4);E(c,'#e8e4d0',cx-70,y+h-8,7,6);R(c,'#15100a',cx-73,y+h-10,2,3);R(c,'#15100a',cx-69,y+h-10,2,3)},
stiltbig(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,70);for(let i=0;i<6;i++)R(c,'#4a3220',cx-70+i*28,y+46,6,h-40);R(c,'#8a6a3a',cx-80,y+44,160,8);R(c,'#b08850',cx-56,y+14,112,32);R(c,'#4a2e14',cx-10,y+24,20,22);R(c,'#a8d8f0',cx-44,y+22,14,10);R(c,'#a8d8f0',cx+30,y+22,14,10);PL(c,'#4f8a3a',[cx-70,y+18,cx,y-18,cx+70,y+18]);PL(c,'#6aa84a',[cx-70,y+18,cx,y-18,cx+6,y-6,cx-44,y+18]);R(c,'#8a6a3a',cx-80,y+66,160,5);for(let i=0;i<6;i++)R(c,'#5a3a1a',cx-78+i*30,y+50,3,18)},
gate(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,66);for(const s of [-1,1]){R(c,'#7a8a88',cx+s*50-9,y+16,18,h-16);R(c,'#8a9a98',cx+s*50-9,y+16,6,h-16);R(c,'#a8b8b4',cx+s*50-12,y+10,24,8)}R(c,'#7a8a88',cx-60,y+8,120,12);PL(c,'#6a7a78',[cx-70,y+8,cx-50,y-6,cx+50,y-6,cx+70,y+8]);for(const px of [-30,0,30]){R(c,'#9aa8a4',cx+px,y+20,1,10);E(c,'rgba(180,240,255,.85)',cx+px+1,y+36,7,9);E(c,'rgba(200,250,255,.25)',cx+px+1,y+36,15,17)}},
glass(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,76);R(c,'rgba(190,230,240,.8)',cx-64,y+30,128,h-30);PL(c,'rgba(200,236,246,.9)',[cx-64,y+30,cx-40,y+2,cx+40,y+2,cx+64,y+30]);ST(c,'#e8f2f4',2,()=>{for(let i=-3;i<=3;i++){c.moveTo(cx+i*18,y+30);c.lineTo(cx+i*18*.7,y+2)}c.moveTo(cx-64,y+30);c.lineTo(cx+64,y+30);c.moveTo(cx-64,y+58);c.lineTo(cx+64,y+58)});for(let i=-3;i<=3;i++){E(c,'#4a8aff',cx+i*17,y+h-14,6,6);E(c,'#a8d0ff',cx+i*17-1,y+h-16,3,3)}R(c,'#8aa8b0',cx-64,y+h-4,128,4)},
lotuspav(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,76);E(c,'#3a8aa0',cx,y+h-18,84,22);E(c,'#4aa0b8',cx,y+h-20,76,18);for(const [px,py] of [[-58,-18],[-40,-8],[50,-14],[62,-4],[-70,-6],[34,-2]]){E(c,'#2a7a4a',cx+px,y+h+py,8,4);E(c,'#f4a0c8',cx+px,y+h+py-3,4,4)}R(c,'#cdb88a',cx-30,y+h-32,60,8);for(const px of [-26,26])R(c,'#8a2f1c',cx+px-3,y+26,6,h-56);R(c,'#f4ead0',cx-26,y+26,52,h-56);PL(c,'#a8321e',[cx-44,y+30,cx-18,y+8,cx+18,y+8,cx+44,y+30]);PL(c,'#a8321e',[cx-16,y+10,cx,y-14,cx+16,y+10]);E(c,'#e8c44a',cx,y-16,3,3)},
forge(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,76);R(c,'#4a4650',cx-60,y+30,120,h-30);for(let i=0;i<5;i++)for(let j=0;j<3;j++)R(c,'rgba(0,0,0,.28)',cx-58+i*24+(j%2)*8,y+36+j*18,20,2);PL(c,'#2a2630',[cx-68,y+32,cx-40,y+10,cx+40,y+10,cx+68,y+32]);R(c,'#3a3438',cx+30,y-22,18,34);E(c,'rgba(255,120,40,.6)',cx+39,y-26,8,5);R(c,'#1a1210',cx-26,y+52,52,h-52);R(c,'#ff7a20',cx-20,y+60,40,h-60);R(c,'#ffd060',cx-12,y+68,24,h-68);R(c,'#2a2a2e',cx-86,y+h-18,24,8);R(c,'#2a2a2e',cx-80,y+h-12,12,12);for(const px of [-90,92]){PL(c,'#15151a',[cx+px-9,y+h,cx+px,y+8,cx+px+9,y+h]);PL(c,'rgba(120,120,160,.5)',[cx+px-2,y+h,cx+px,y+8,cx+px+3,y+h])}},
brazier(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,40);PL(c,'#5a3a2a',[cx-26,y+h,cx-12,y+24,cx+12,y+24,cx+26,y+h]);for(let i=0;i<4;i++)R(c,'rgba(0,0,0,.25)',cx-22+i*2,y+34+i*16,44-i*4,2);PL(c,'#4a2a1e',[cx-34,y+14,cx-24,y+30,cx+24,y+30,cx+34,y+14]);E(c,'#ff7a20',cx,y+12,32,14);E(c,'#ffb020',cx,y+4,22,18);E(c,'#fff2a0',cx,y-2,11,14);PL(c,'#ff9a30',[cx-10,y,cx,y-34,cx+10,y]);E(c,'rgba(255,140,40,.22)',cx,y+10,70,40);for(const px of [-60,60]){E(c,'#3a2a24',cx+px,y+h-8,12,6);E(c,'#ff7a20',cx+px,y+h-10,4,3)}},
vents(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,76);for(const [px,s] of [[-56,.8],[0,1.2],[58,.9]]){PL(c,'#c8b82a',[cx+px-26*s,y+h,cx+px-8*s,y+h-46*s,cx+px+8*s,y+h-46*s,cx+px+26*s,y+h]);PL(c,'#e8d840',[cx+px-26*s,y+h,cx+px-8*s,y+h-46*s,cx+px-2*s,y+h-46*s,cx+px-12*s,y+h]);E(c,'#6a5a10',cx+px,y+h-46*s,8*s,3*s);for(let i=0;i<4;i++)E(c,'rgba(240,240,180,'+(.5-i*.1)+')',cx+px+i*3,y+h-54*s-i*14,6+i*3,5+i*2)}},
pyramid(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,88);for(let i=0;i<6;i++){const yy=y+h-i*14,ww=84-i*13;R(c,i%2?'#d8b878':'#e4c88a',cx-ww,yy-14,ww*2,14);R(c,'rgba(0,0,0,.18)',cx,yy-14,ww,14)}PL(c,'#e8d298',[cx-6,y+10,cx,y,cx+6,y+10]);R(c,'#2a1a0c',cx-9,y+h-26,18,26);R(c,'#e8c44a',cx-10,y+h-28,20,3);for(const s of [-1,1]){PL(c,'#d8b878',[cx+s*108-6,y+h,cx+s*108-3,y+14,cx+s*108+3,y+14,cx+s*108+6,y+h]);PL(c,'#e8c44a',[cx+s*108-3,y+14,cx+s*108,y+4,cx+s*108+3,y+14])}},
mirage(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,60);c.save();c.globalAlpha=.85;ST(c,'#f4f0e0',10,()=>c.arc(cx,y+60,52,3.14,6.28));ST(c,'#cfe8f0',4,()=>c.arc(cx,y+60,52,3.14,6.28));c.restore();R(c,'#f4f0e0',cx-57,y+58,10,h-58);R(c,'#f4f0e0',cx+47,y+58,10,h-58);E(c,'rgba(100,210,230,.4)',cx,y+h-18,40,12);E(c,'rgba(80,190,120,.5)',cx-16,y+h-22,7,12);E(c,'rgba(80,190,120,.5)',cx+14,y+h-24,6,14);c.save();c.globalAlpha=.25;R(c,'#fff',cx-44,y+16,88,3);R(c,'#fff',cx-30,y+30,60,3);c.restore()},
anchormon(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,56);R(c,'#5a6a68',cx-40,y+h-14,80,14);const cl='#6a8a7e';ST(c,cl,12,()=>{c.moveTo(cx,y+6);c.lineTo(cx,y+h-26);c.moveTo(cx-26,y+30);c.lineTo(cx+26,y+30);c.arc(cx,y+h-40,38,.15,Math.PI-.15)});ST(c,'#8ab0a0',3,()=>{c.moveTo(cx-2,y+8);c.lineTo(cx-2,y+h-28)});ST(c,cl,8,()=>c.arc(cx,y-2,10,0,6.3));ST(c,'#5a7a6e',3,()=>{c.moveTo(cx-10,y-8);c.quadraticCurveTo(cx-60,y-6,cx-70,y+h-14)});E(c,'rgba(140,255,220,.35)',cx,y+30,44,36)},
coralarch(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,76);const cl=['#8a3ab8','#b060e0','#6a2a98'];for(const s of [-1,1]){for(let i=0;i<4;i++)ST(c,cl[i%3],9,()=>{c.moveTo(cx+s*(56+i*5),y+h);c.quadraticCurveTo(cx+s*(64+i*8),y+50,cx+s*(36-i*8),y+24-i*4)});for(let i=0;i<4;i++)E(c,'#e8a0f8',cx+s*(36-i*8),y+24-i*4,3,3)}ST(c,'#b060e0',12,()=>c.arc(cx,y+44,34,3.3,6.1));E(c,'rgba(180,100,240,.2)',cx,y+40,80,50);for(const px of [-84,84])E(c,'#d8a0e8',cx+px,y+h-8,12,5)},
mermaid(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,60);PL(c,'#8a8a90',[cx-52,y+h,cx-36,y+36,cx+30,y+30,cx+54,y+h]);PL(c,'#a8a8ae',[cx-52,y+h,cx-36,y+36,cx-14,y+34,cx-30,y+h]);E(c,'#5ab0c8',cx,y+h,70,10);R(c,'#e8d8c0',cx-6,y+2,12,26);E(c,'#e8d8c0',cx,y-2,7,7);PL(c,'#e8c060',[cx-8,y-4,cx-16,y+22,cx-4,y+8]);PL(c,'#3ab0a0',[cx-8,y+26,cx+8,y+26,cx+14,y+38,cx-2,y+30,cx-14,y+40]);for(let i=0;i<3;i++)E(c,'rgba(255,255,255,.55)',cx-50+i*50,y+h-6,9,3)},
krakenmast(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,60);R(c,'#4a3420',cx-4,y-16,8,h+10);R(c,'#4a3420',cx-34,y+16,68,5);PL(c,'#8a8070',[cx-32,y+18,cx-4,y+22,cx-4,y+56,cx-30,y+50]);ST(c,'#6a2a8a',16,()=>{c.moveTo(cx-70,y+h);c.quadraticCurveTo(cx-66,y+34,cx-30,y+34);c.quadraticCurveTo(cx,y+34,cx+6,y+h-30)});ST(c,'#8a3aaa',8,()=>{c.moveTo(cx-70,y+h-2);c.quadraticCurveTo(cx-66,y+32,cx-30,y+32)});ST(c,'#6a2a8a',14,()=>{c.moveTo(cx+70,y+h);c.quadraticCurveTo(cx+60,y+10,cx+24,y+16)});for(let i=0;i<5;i++)E(c,'#e8c0d8',cx-62+i*8,y+h-10-i*12,3,3)},
bigigloo(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,80);hut(c,'igloo',cx-76,y+4,152,h,0,'');E(c,'rgba(120,200,240,.35)',cx,y+h*.4,90,50)},
whale(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,84);R(c,'#e8e0cc',cx-84,y+h-10,168,8);for(let i=-4;i<=4;i++){const hh=70-Math.abs(i)*6;ST(c,'#f0e8d4',9,()=>{c.moveTo(cx+i*18,y+h-8);c.quadraticCurveTo(cx+i*18+(i>0?-20:20),y+h-8-hh,cx+i*18+(i>0?-34:34)*(i?1:0),y+h-hh)});}E(c,'#f4eedc',cx-94,y+h-14,16,10);E(c,'#f4eedc',cx+98,y+h-12,10,6)},
observ(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,60);R(c,'#a8b8c4',cx-44,y+34,88,h-34);for(let i=0;i<4;i++)R(c,'rgba(0,0,0,.18)',cx-42,y+44+i*14,84,2);R(c,'#4a6a8a',cx-10,y+h-26,20,26);c.save();c.beginPath();c.ellipse(cx,y+34,44,34,0,Math.PI,0);c.clip();R(c,'#dfe9f0',cx-44,y,88,36);R(c,'#a8c0d4',cx-44,y,30,36);c.restore();R(c,'#15202e',cx-5,y+4,10,32);ST(c,'#6a7a8a',6,()=>{c.moveTo(cx,y+20);c.lineTo(cx+36,y-16)});E(c,'#8ad0ff',cx+38,y-18,5,5);E(c,'rgba(120,255,200,.2)',cx+60,y-10,70,28);E(c,'rgba(190,120,255,.18)',cx-40,y-16,56,20)},
icetower(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,48);for(let i=0;i<4;i++){const yy=y+h-i*24,ww=34-i*5;PL(c,i%2?'#a8d8ec':'#c4e6f4',[cx-ww-4,yy,cx-ww,yy-24,cx+ww,yy-24,cx+ww+4,yy]);R(c,'#4a7aa0',cx-5,yy-18,10,10)}PL(c,'#e8f6fc',[cx-14,y+h-96,cx,y+h-124,cx+14,y+h-96]);R(c,'#5a3a1a',cx-1,y+h-146,2,24);PL(c,'#3a8ad9',[cx+1,y+h-146,cx+16,y+h-140,cx+1,y+h-134])},
crystals(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,72);E(c,'rgba(120,220,255,.25)',cx,y+h*.55,90,48);for(const [px,s,col] of [[-60,.7,'#7ac8f0'],[-30,1.1,'#a8e0ff'],[0,1.5,'#d8f4ff'],[34,1,'#8ad4f4'],[62,.7,'#6ab8e8'],[-80,.45,'#9ad8f8']]){PL(c,col,[cx+px-14*s,y+h,cx+px-9*s,y+h-60*s,cx+px,y+h-96*s,cx+px+10*s,y+h-60*s,cx+px+14*s,y+h]);PL(c,'rgba(255,255,255,.5)',[cx+px-9*s,y+h-60*s,cx+px,y+h-96*s,cx+px-2*s,y+h-30*s]);PL(c,'rgba(40,100,160,.35)',[cx+px+4*s,y+h-80*s,cx+px+10*s,y+h-60*s,cx+px+14*s,y+h,cx+px+4*s,y+h])}},
icegate(c,x,y,w,h){const cx=x+w/2;SH(c,cx,y+h-2,80);for(const s of [-1,1]){const px=cx+s*56;PL(c,'#a8d0e8',[px-22,y+h,px-16,y+10,px+16,y+10,px+22,y+h]);PL(c,'#d8f0fc',[px-22,y+h,px-16,y+10,px-6,y+10,px-12,y+h]);PL(c,'#e8f6fc',[px-20,y+10,px,y-24,px+20,y+10]);R(c,'#4a7aa0',px-4,y+34,8,12)}PL(c,'#b8dcf0',[cx-40,y+30,cx-38,y+10,cx+38,y+10,cx+40,y+30]);ST(c,'#c4e6f4',10,()=>c.arc(cx,y+h-20,34,3.14,6.28));E(c,'rgba(140,220,255,.35)',cx,y+h-10,28,22);for(let i=-2;i<=2;i++)PL(c,'#e8f6fc',[cx+i*14-5,y+30,cx+i*14,y+44,cx+i*14+5,y+30])}};
/* ---------- decoración suelta (pequeña, sin colisión) ---------- */
const DC={tuft(c,x,y,r){c.strokeStyle=r<.5?'#2f7a3a':'#4a9a4a';c.lineWidth=1.5;for(let i=-1;i<=1;i++){c.beginPath();c.moveTo(x+i*2,y+3);c.lineTo(x+i*3,y-3-(i?0:2));c.stroke()}},
flower(c,x,y,r){const cl=['#e84a9a','#f0c030','#fff','#b060f0','#ff7a5a'][(r*5)|0];R(c,'#2f7a3a',x,y,1,4);E(c,cl,x,y-1,2.4,2.4);E(c,'#f8e060',x,y-1,1,1)},
reed(c,x,y){c.strokeStyle='#5a8a3a';c.lineWidth=1.5;for(let i=-1;i<=1;i++){c.beginPath();c.moveTo(x+i*2,y+4);c.lineTo(x+i*2+i,y-7);c.stroke()}R(c,'#7a4a22',x+1,y-9,2,5)},
shell(c,x,y,r){E(c,r<.5?'#f4d8d8':'#f4ead0',x,y,3.5,2.8);ST(c,'rgba(150,90,90,.6)',.8,()=>{c.moveTo(x-3,y+1);c.lineTo(x,y-2);c.lineTo(x+3,y+1)})},
star(c,x,y){E(c,'#f09a6a',x,y,3.4,2.6);E(c,'#f4c09a',x,y,1.2,1)},starS(c,x,y){E(c,'#e8f4ff',x,y,2,2)},
pebble(c,x,y,r){E(c,'rgba(0,0,0,.2)',x+1,y+2,3,1.4);E(c,r<.5?'#9a948a':'#7a746a',x,y,2.8,2);R(c,'rgba(255,255,255,.3)',x-1,y-1,2,1)},
crate(c,x,y){R(c,'#8a5a2a',x-4,y-4,8,8);R(c,'#b08040',x-4,y-4,8,2);ST(c,'#5a3a1a',1,()=>{c.moveTo(x-4,y-4);c.lineTo(x+4,y+4)})},
sack(c,x,y,r){E(c,r<.5?'#d8c08a':'#c8b078',x,y,4,4.4);R(c,'#8a6a3a',x-1,y-5,2,2)},
leaf(c,x,y,r){c.fillStyle=r<.5?'#4a9a3a':'#7ab84a';c.beginPath();c.ellipse(x,y,4,1.8,r*3,0,6.3);c.fill()},
puddle(c,x,y){E(c,'rgba(60,140,170,.55)',x,y,6,2.6);E(c,'rgba(200,240,255,.5)',x-2,y-1,2,.8)},
mush(c,x,y,r){R(c,'#e8e4d0',x-1,y,2,3);E(c,r<.5?'#d94a6a':'#c8a0e0',x,y,3.4,2.4);E(c,'#fff',x-1,y-1,.8,.8)},
bubble(c,x,y){ST(c,'rgba(150,255,130,.7)',1,()=>c.arc(x,y,2.5,0,6.3));ST(c,'rgba(150,255,130,.5)',1,()=>c.arc(x+4,y-5,1.6,0,6.3))},
wisp(c,x,y){E(c,'rgba(190,240,255,.35)',x,y,5,5);E(c,'rgba(230,252,255,.75)',x,y,2,2)},
bone(c,x,y,r){c.save();c.translate(x,y);c.rotate(r*3);R(c,'#e8e0cc',-5,-1,10,2);E(c,'#e8e0cc',-5,-1,1.6,1.6);E(c,'#e8e0cc',-5,1,1.6,1.6);E(c,'#e8e0cc',5,-1,1.6,1.6);E(c,'#e8e0cc',5,1,1.6,1.6);c.restore()},
skullS(c,x,y){E(c,'#e8e0cc',x,y,4,3.6);R(c,'#15100a',x-2.5,y-1,2,2);R(c,'#15100a',x+.5,y-1,2,2)},
lotus(c,x,y,r){E(c,'#2a7a4a',x,y+1,5,2.4);E(c,r<.5?'#f4a0c8':'#fff0f4',x,y-1,3,3)},
shard(c,x,y,r){PL(c,r<.5?'#1a1a22':'#2a2a36',[x-3,y+3,x-1,y-6,x+3,y+3]);PL(c,'rgba(140,140,200,.5)',[x-1,y-6,x,y+3,x-3,y+3])},
ember(c,x,y,r){E(c,'rgba(255,120,30,.3)',x,y,5,3);E(c,'#ff9a30',x,y,2,1.4);E(c,'#ffe080',x,y,1,.7)},
sulf(c,x,y,r){PL(c,'#e8d840',[x-4,y+3,x-2,y-3,x+3,y+3]);E(c,'rgba(240,240,170,.5)',x+1,y-6,3,2.5)},
ash(c,x,y){E(c,'rgba(60,60,58,.35)',x,y,5,2.2)},
plank(c,x,y,r){c.save();c.translate(x,y);c.rotate(r*2-1);R(c,'#6a4a2a',-6,-1.5,12,3);R(c,'#3a2410',-6,-1.5,2,3);c.restore()},
coral(c,x,y,r){ST(c,r<.5?'#8a3ab8':'#b060e0',2,()=>{c.moveTo(x,y+3);c.lineTo(x,y-4);c.moveTo(x,y-1);c.lineTo(x-3,y-5);c.moveTo(x,y-2);c.lineTo(x+3,y-6)})},
icesh(c,x,y,r){PL(c,'#cfeaf8',[x-3,y+3,x,y-6,x+3,y+3]);PL(c,'rgba(255,255,255,.7)',[x-1,y-5,x,y+3,x-3,y+3])},
snowm(c,x,y){E(c,'rgba(255,255,255,.9)',x,y,6,3);E(c,'rgba(200,220,240,.6)',x+1,y+1,5,2)},
crys(c,x,y,r){PL(c,'#8ad4f4',[x-3,y+3,x-2,y-5,x+1,y-8,x+3,y+3]);PL(c,'#d8f4ff',[x-2,y-5,x+1,y-8,x,y+3,x-3,y+3])},
ore(c,x,y,r){E(c,'#6a4a3a',x,y,4,3);E(c,'#e04a3a',x-1,y-1,1.4,1.4);E(c,'#ff8a6a',x+1.5,y,1,1)},
lantern(c,x,y){R(c,'#5a3a1a',x,y-5,1,8);E(c,'#e84a3a',x+.5,y-6,2.6,3);E(c,'rgba(255,200,120,.3)',x+.5,y-6,5,5)},
bamb(c,x,y,r){R(c,'#6fbf4a',x-1,y-8,2,11);R(c,'#4a8a2a',x-1,y-4,2,1);c.fillStyle='#4aa83a';c.beginPath();c.ellipse(x+2,y-8,3,1,.5,0,6.3);c.fill()},
cact(c,x,y){R(c,'#3a8a3a',x-1.5,y-6,3,10);R(c,'#3a8a3a',x-4,y-3,3,1.5);R(c,'#3a8a3a',x-4,y-5,1.5,3);R(c,'#3a8a3a',x+1.5,y-4,3,1.5);R(c,'#3a8a3a',x+3,y-6,1.5,3)},
shimmer(c,x,y){E(c,'rgba(255,255,255,.18)',x,y,9,2.4)},bee(c,x,y){E(c,'#f0c030',x,y,2.2,1.6);R(c,'#222',x-.5,y-1.5,1,3)}};
window.ISA={ART:ISART,LM,DC,hut,ISLM_OVR};
})();
const LM=ISA.LM,DC=ISA.DC,hut=ISA.hut;

function isBuild(D){const cf=D.cf,pl=PAL[cf.pal],S2=16,r=rng(77+cf.seed),cv=document.createElement('canvas');cv.width=FW*S2;cv.height=FH*S2;const c=cv.getContext('2d');
 c.fillStyle=pl.w;c.fillRect(0,0,cv.width,cv.height);c.translate(OX*S2,OY*S2);
 c.fillStyle='rgba(120,225,235,.45)';for(let y=0;y<IH;y++)for(let x=0;x<IW;x++){if(D.g[y*IW+x])continue;let near=0;for(let dy=-3;dy<=3&&!near;dy++)for(let dx=-3;dx<=3;dx++){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<IW&&Y<IH&&D.g[Y*IW+X]){near=Math.max(1,4-Math.max(Math.abs(dx),Math.abs(dy)));break}}if(near){c.globalAlpha=near*.1;c.fillRect(x*S2,y*S2,S2,S2)}}c.globalAlpha=1;
 for(let y=0;y<IH;y++)for(let x=0;x<IW;x++){const i=y*IW+x;if(!D.g[i])continue;const n=(Math.sin(x*1.7+y*2.3)+Math.sin(x*.5-y*.9))*.5;
  if(D.sand[i])c.fillStyle=n>0?pl.s[0]:pl.s[1];else if(D.padM[i])c.fillStyle=cf.fld=='paddy'?((y%3==0)?'#6cb8d0':(n>0?'#8ccf5a':'#7cc24e')):cf.fld=='tea'?(n>0?'#4d8a3c':'#468234'):cf.fld=='flor'?(n>0?'#7a5a8a':'#70527f'):(n>0?'#8a6a3a':'#80603a');else c.fillStyle=n>.35?pl.g[0]:n<-.35?pl.g[1]:pl.g[2];c.fillRect(x*S2,y*S2,S2,S2)}
 {const r2=rng(cf.seed+3),dk=pl.g[1],lt=pl.g[0];for(let y=0;y<IH;y++)for(let x=0;x<IW;x++){const i=y*IW+x;if(!D.g[i]||D.padM[i])continue;const px=x*S2,py=y*S2;if(D.sand[i]){if(r2()<.22){c.fillStyle='rgba(120,90,40,.18)';c.fillRect(px+((r2()*13)|0),py+((r2()*13)|0),2,2)}if(r2()<.08){c.fillStyle='rgba(255,255,255,.3)';c.fillRect(px+((r2()*13)|0),py+((r2()*13)|0),2,1)}}else{if(r2()<.5){c.fillStyle=lt;c.globalAlpha=.55;c.fillRect(px+((r2()*13)|0),py+((r2()*13)|0),2,3);c.globalAlpha=1}if(r2()<.4){c.fillStyle=dk;c.globalAlpha=.6;c.fillRect(px+((r2()*13)|0),py+((r2()*13)|0),3,2);c.globalAlpha=1}}}
  for(let y=0;y<IH;y++)for(let x=0;x<IW;x++){const i=y*IW+x;if(!D.g[i])continue;const px=x*S2,py=y*S2;
   if(x>0&&!D.g[i-1]){c.fillStyle='rgba(255,255,255,.55)';c.fillRect(px-3,py,3,S2);c.fillStyle='rgba(255,255,255,.25)';c.fillRect(px-6,py+3,3,S2-6)}
   if(x<IW-1&&!D.g[i+1]){c.fillStyle='rgba(255,255,255,.55)';c.fillRect(px+S2,py,3,S2);c.fillStyle='rgba(255,255,255,.25)';c.fillRect(px+S2+3,py+3,3,S2-6)}
   if(y>0&&!D.g[i-IW]){c.fillStyle='rgba(255,255,255,.55)';c.fillRect(px,py-3,S2,3);c.fillStyle='rgba(255,255,255,.25)';c.fillRect(px+3,py-6,S2-6,3)}
   if(y<IH-1&&!D.g[i+IW]){c.fillStyle='rgba(255,255,255,.55)';c.fillRect(px,py+S2,S2,3);c.fillStyle='rgba(255,255,255,.25)';c.fillRect(px+3,py+S2+3,S2-6,3)}
   if(D.sand[i]&&((x>0&&!D.g[i-1])||(y<IH-1&&!D.g[i+IW]))){c.fillStyle='rgba(90,70,30,.16)';c.fillRect(px,py,S2,S2)}}}
 for(let y=0;y<IH;y++)for(let x=0;x<IW;x++){const i=y*IW+x;if(!D.padM[i])continue;
  if(cf.fld=='paddy'){c.fillStyle='rgba(30,100,40,.55)';for(let k=0;k<3;k++)c.fillRect(x*S2+2+k*5,y*S2+4,2,8)}
  else if(cf.fld=='tea'){c.fillStyle='#2f6a28';for(let k=0;k<3;k++){c.beginPath();c.arc(x*S2+3+k*5,y*S2+8,3.2,0,6.3);c.fill()}}
  else if(cf.fld=='flor'){const cl=['#e84a9a','#f0c030','#fff','#b060f0'];for(let k=0;k<4;k++){c.fillStyle=cl[(x*3+y*5+k)%4];c.beginPath();c.arc(x*S2+3+(k%2)*8,y*S2+4+(k>>1)*8,2.6,0,6.3);c.fill()}}
  else{c.fillStyle='#3a8a3a';c.beginPath();c.arc(x*S2+8,y*S2+8,4,0,6.3);c.fill();c.fillStyle='#e8c44a';c.fillRect(x*S2+7,y*S2+7,3,3)}
  if(!D.padM[i-1]){c.fillStyle='#6a4a22';c.fillRect(x*S2,y*S2,2,S2)}if(!D.padM[i-IW]){c.fillStyle='#6a4a22';c.fillRect(x*S2,y*S2,S2,2)}}
 if(cf.lake){for(let y=0;y<IH;y++)for(let x=0;x<IW;x++){if(!D.lake[y*IW+x])continue;const n=Math.sin(x*2.1+y*1.3)+Math.sin(x*.7-y*1.9);c.fillStyle=cf.lake=='lava'?(n>.6?'#ffb020':n>-.3?'#e8541c':'#c8401a'):(n>.6?'#e8e060':n>-.3?'#c8c830':'#a8b028');c.fillRect(x*S2,y*S2,S2,S2)}}
 if(cf.ripple){c.strokeStyle='rgba(150,110,50,.28)';c.lineWidth=2;for(let k=0;k<420;k++){const x=Math.floor(r()*IW),y=Math.floor(r()*IH);if(!D.g[y*IW+x]||D.sand[y*IW+x])continue;c.beginPath();c.arc(x*S2+8,y*S2+14,10,3.6,5.8);c.stroke()}}
 c.fillStyle='#caa874';for(let y=0;y<IH;y++)for(let x=0;x<IW;x++)if(D.path[y*IW+x])c.fillRect(x*S2,y*S2,S2,S2);
 c.fillStyle='#d8bc86';c.fillRect(D.plaza.x0*S2,D.plaza.y0*S2,(D.plaza.x1-D.plaza.x0+1)*S2,(D.plaza.y1-D.plaza.y0+1)*S2);c.strokeStyle='#b8985a';c.lineWidth=2;for(let x=D.plaza.x0;x<=D.plaza.x1;x+=3){c.beginPath();c.moveTo(x*S2,D.plaza.y0*S2);c.lineTo(x*S2,(D.plaza.y1+1)*S2);c.stroke()}
 if(cf.extra=='stalls'){const cl=['#d94a3a','#e8a020','#3a8ad9','#3aa860','#9a4ad9','#e8e0c0'];for(let k=0;k<6;k++){const sx=(43+k*2.6)*S2,sy=(k%2?55:53)*S2;c.fillStyle='rgba(0,0,0,.2)';c.fillRect(sx+3,sy+S2*1.6,S2*2,6);c.fillStyle=cl[k];c.fillRect(sx,sy,S2*2.2,S2*.8);c.fillStyle='#fff';for(let j=0;j<4;j++)c.fillRect(sx+j*8,sy,4,S2*.8);c.fillStyle='#8a6a3a';c.fillRect(sx+2,sy+S2*.8,3,S2*.8);c.fillRect(sx+S2*2-2,sy+S2*.8,3,S2*.8);c.fillStyle='#d8b060';c.fillRect(sx+4,sy+S2*1.1,S2*1.6,5)}}
 for(const [x,y] of D.dock){c.fillStyle=(y%2)?'#9a6a36':'#a8743a';c.fillRect(x*S2,y*S2,S2,S2);c.fillStyle='rgba(60,30,10,.5)';c.fillRect(x*S2,y*S2+S2-2,S2,2)}
 c.fillStyle='#5a3a1a';for(let y=D.ymax+1;y<=D.ymax+7;y+=2){c.fillRect(48*S2-3,y*S2,5,5);c.fillRect(52*S2-2,y*S2,5,5)}
 {const A=ISART[cf.seed],sty=A?A[0]:'thatch';D.huts.forEach((h,k)=>hut(c,sty,h[0]*S2,h[1]*S2,h[2]*S2,h[3]*S2,k+(cf.seed%5),cf.pal))}
 for(const s of D.st){const x=s.x*S2,y=s.y*S2,w=s.w*S2,h=s.h*S2;{const A=ISART[cf.seed],ov=ISLM_OVR[cf.seed]!==undefined?ISLM_OVR[cf.seed]:(A&&A[1]),f=ov&&LM[ov];if(f&&s.k!='bld'&&s.k!='house'&&s.k!='wreck'&&s.k!='ruin'&&s.k!='crater'&&s.k!='temple'&&!(s.k=='skull'&&ISLM_OVR[cf.seed]===undefined)&&!(s.k=='light'&&ISLM_OVR[cf.seed]===undefined)||s.k=='lm'&&f){c.save();f(c,x,y,w,h);c.restore();continue}if(s.k=='house'){const A=ISART[cf.seed];hut(c,A?A[0]:'thatch',x,y,w,h,(s.x+s.y)%5,cf.pal);continue}}c.fillStyle='rgba(0,0,0,.3)';c.fillRect(x+4,y+h-4,w,10);
  if(s.k=='light'){c.fillStyle='#e8e4d8';c.beginPath();c.moveTo(x+6,y+h);c.lineTo(x+w-6,y+h);c.lineTo(x+w-20,y+14);c.lineTo(x+20,y+14);c.fill();c.fillStyle='#c0392b';for(let k=0;k<3;k++)c.fillRect(x+10+k*2,y+22+k*22,w-20-k*4,10);c.fillStyle='#ffd666';c.fillRect(x+w/2-9,y+2,18,14);c.fillStyle='#6a2a1a';c.beginPath();c.moveTo(x+w/2-14,y+2);c.lineTo(x+w/2,y-12);c.lineTo(x+w/2+14,y+2);c.fill()}
  else if(s.k=='ruin'){c.fillStyle='#8a8a84';for(let k=0;k<s.w;k++){const hh=(k*7+s.x)%3+1;c.fillRect(x+k*S2+1,y+h-hh*10-6,S2-2,hh*10+6);c.fillStyle='#a0a09a';c.fillRect(x+k*S2+1,y+h-hh*10-6,S2-2,4);c.fillStyle='#8a8a84'}c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x,y+h-3,w,3)}
  else if(s.k=='wreck'){c.fillStyle='rgba(0,0,0,.28)';c.fillRect(x+4,y+h-2,w,8);c.fillStyle='#5a3a22';c.beginPath();c.moveTo(x,y+h*.2);c.lineTo(x+w,y+h*.1);c.lineTo(x+w-14,y+h);c.lineTo(x+14,y+h);c.fill();c.fillStyle='#7a5a38';for(let k=0;k<6;k++)c.fillRect(x+10+k*(w-20)/6,y+h*.2,4,h*.75);c.fillStyle='#3a2410';c.fillRect(x+w/2-3,y-20,6,h*.4+20);c.fillStyle='#d8d0b8';c.beginPath();c.moveTo(x+w/2+3,y-16);c.lineTo(x+w/2+26,y-2);c.lineTo(x+w/2+3,y+4);c.fill()}
  else if(s.k=='skull'){c.fillStyle='rgba(0,0,0,.3)';c.fillRect(x+4,y+h-4,w,10);c.fillStyle='#d8d4c0';c.beginPath();c.ellipse(x+w/2,y+h*.45,w/2,h*.48,0,0,6.3);c.fill();c.fillRect(x+w*.25,y+h*.7,w*.5,h*.3);c.fillStyle='#15100a';c.beginPath();c.ellipse(x+w*.33,y+h*.45,16,19,0,0,6.3);c.fill();c.beginPath();c.ellipse(x+w*.67,y+h*.45,16,19,0,0,6.3);c.fill();c.fillRect(x+w/2-12,y+h*.72,24,h*.28);c.fillStyle='#bdb8a2';for(let k=0;k<4;k++)c.fillRect(x+w*.3+k*(w*.4/4),y+h*.8,8,h*.2)}
  else if(s.k=='bld'){const b=s.b,rc=cf.rc||b.c;c.fillStyle=b.c[1];c.fillRect(x,y+h*.35,w,h*.65);c.fillStyle=rc[0];c.beginPath();c.moveTo(x-6,y+h*.4);c.lineTo(x+w/2,y-4);c.lineTo(x+w+6,y+h*.4);c.fill();c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.moveTo(x-6,y+h*.4);c.lineTo(x+w/2,y-4);c.lineTo(x+w/2+22,y+h*.18);c.lineTo(x+6,y+h*.4);c.fill();c.fillStyle='#3a2a1a';c.fillRect(x+w/2-8,y+h*.62,16,h*.38);c.fillStyle='#a8d8f0';c.fillRect(x+10,y+h*.5,12,10);c.fillRect(x+w-22,y+h*.5,12,10);c.font='20px sans-serif';c.textAlign='center';c.fillText(b.ic,x+w/2,y+h*.32);c.font='bold 11px sans-serif';c.fillStyle='#fff';c.strokeStyle='rgba(0,0,40,.8)';c.lineWidth=3;c.strokeText(b.n,x+w/2,y+h+14);c.fillText(b.n,x+w/2,y+h+14)}
  else if(s.k=='crater'){c.fillStyle='#4a2a22';c.beginPath();c.ellipse(x+w/2,y+h/2,w/2+10,h/2+8,0,0,6.3);c.fill();c.fillStyle='#e8541c';c.beginPath();c.ellipse(x+w/2,y+h/2,w/2-6,h/2-6,0,0,6.3);c.fill();c.fillStyle='#ffb020';c.beginPath();c.ellipse(x+w/2,y+h/2,w/3,h/3,0,0,6.3);c.fill();c.fillStyle='#fff2a0';c.beginPath();c.ellipse(x+w/2,y+h/2,w/7,h/7,0,0,6.3);c.fill()}
  else if(s.k=='temple'){c.fillStyle='#cfc2a0';c.fillRect(x,y+h*.3,w,h*.7);c.fillStyle='#b8aa86';for(let k=0;k<5;k++)c.fillRect(x+8+k*(w-24)/4,y+h*.3,10,h*.7);c.fillStyle='#a8321e';c.beginPath();c.moveTo(x-10,y+h*.34);c.lineTo(x+w/2,y-8);c.lineTo(x+w+10,y+h*.34);c.fill();c.fillStyle='#e0d6b8';for(let k=0;k<5;k++)c.fillRect(x+w*.2,y+h-4-k*3,w*.6,3);c.fillStyle='#2a1a0c';c.fillRect(x+w/2-12,y+h*.55,24,h*.45)}
  else{c.fillStyle='#7a5a3a';c.fillRect(x,y+20,w,h-20);c.fillStyle='#4a3420';c.fillRect(x+w/2-22,y+34,44,h-34);c.fillStyle='#15100a';c.fillRect(x+w/2-16,y+42,32,h-42);c.fillStyle='#6a4a2a';c.fillRect(x+w/2-26,y+30,52,6);c.fillStyle='#8a5a30';for(let k=0;k<5;k++)c.fillRect(x+k*(w/5)+4,y+8,14,14)}}
 for(const [x,y,sd,rr] of D.trees){const px=x*S2+8,py=y*S2+8;c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(px+2,py+8,11,5,0,0,6.3);c.fill();
  if(cf.tk=='rock'){c.fillStyle=rr<.5?'#8a6a5a':'#7a5a4a';c.beginPath();c.moveTo(px-11,py+8);c.lineTo(px-7,py-5);c.lineTo(px+2,py-9);c.lineTo(px+10,py-2);c.lineTo(px+11,py+8);c.fill();c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.moveTo(px-6,py-4);c.lineTo(px+2,py-8);c.lineTo(px+4,py-3);c.fill();if(rr>.8){c.fillStyle='#c0392b';c.fillRect(px-2,py-1,4,4)}}
  else if(cf.tk=='anchor'){c.strokeStyle='#4a4a52';c.lineWidth=4;c.beginPath();c.moveTo(px,py-12);c.lineTo(px,py+8);c.moveTo(px-7,py-6);c.lineTo(px+7,py-6);c.arc(px,py+2,9,0.1,3.04);c.stroke();c.beginPath();c.arc(px,py-14,3,0,6.3);c.stroke();c.strokeStyle='rgba(120,200,170,.5)';c.lineWidth=1.5;c.beginPath();c.arc(px,py-14,5,0,6.3);c.stroke()}
  else if(cf.tk=='coral'){const cl=rr<.5?'#6a3a8a':'#3a2a5a';c.strokeStyle=cl;c.lineWidth=3;for(let k=-2;k<=2;k++){c.beginPath();c.moveTo(px+k*3,py+8);c.quadraticCurveTo(px+k*5,py-2,px+k*6,py-11);c.stroke();c.fillStyle='#b060e0';c.beginPath();c.arc(px+k*6,py-11,1.8,0,6.3);c.fill()}}
  else if(cf.tk=='tent'){c.strokeStyle=rr<.5?'#5a2a6a':'#6a3a5a';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(px-3,py+9);c.quadraticCurveTo(px-9,py-2,px,py-9);c.quadraticCurveTo(px+5,py-13,px+9,py-9);c.stroke();c.lineCap='butt';c.fillStyle='#e8c0d8';for(let k=0;k<3;k++){c.beginPath();c.arc(px-5+k*3,py+2-k*3,1.4,0,6.3);c.fill()}}
  else if(cf.tk=='ice'){c.fillStyle='#5a4a3a';c.fillRect(px-2,py+2,4,7);c.fillStyle=rr<.5?'#3a6a6a':'#4a7a7a';for(let l=0;l<3;l++){c.beginPath();c.moveTo(px,py-12+l*6);c.lineTo(px-9+l,py-2+l*6);c.lineTo(px+9-l,py-2+l*6);c.fill()}c.fillStyle='#f4fafc';c.beginPath();c.moveTo(px,py-12);c.lineTo(px-5,py-6);c.lineTo(px+5,py-6);c.fill()}
  else if(cf.tk=='crystal'){c.fillStyle='rgba(0,0,0,.2)';c.fillRect(px-7,py+6,14,3);for(let k=-1;k<=1;k++){c.fillStyle=k?'#7ac8f0':'#bfeaff';c.beginPath();c.moveTo(px+k*5,py+7);c.lineTo(px+k*5-3,py-2);c.lineTo(px+k*5+1,py-(k?9:14));c.lineTo(px+k*5+4,py-2);c.fill()}}
  else if(cf.tk=='burnt'){c.strokeStyle='#1a1210';c.lineWidth=3;c.beginPath();c.moveTo(px,py+9);c.lineTo(px+1,py-8);c.moveTo(px+1,py-2);c.lineTo(px-7,py-9);c.moveTo(px+1,py-5);c.lineTo(px+7,py-11);c.stroke();if(rr>.6){c.fillStyle='#ff7a20';c.beginPath();c.arc(px-7,py-9,2.2,0,6.3);c.fill()}}
  else if(cf.tk=='cactus'){c.fillStyle='#3a8a3a';c.fillRect(px-3,py-12,6,21);c.fillRect(px-10,py-6,4,9);c.fillRect(px-10,py-6,10,3);c.fillRect(px+6,py-9,4,10);c.fillRect(px,py-9,10,3);c.fillStyle='#6ac86a';c.fillRect(px-1,py-12,2,21)}
  else if(cf.tk=='mangrove'){c.strokeStyle='#5a3a1a';c.lineWidth=2;for(let k=-2;k<=2;k++){c.beginPath();c.moveTo(px+k*3,py+9);c.quadraticCurveTo(px+k*2,py,px,py-4);c.stroke()}c.fillStyle=rr<.5?'#2e7a3e':'#3a8a44';c.beginPath();c.arc(px,py-8,11,0,6.3);c.fill();c.fillStyle='rgba(255,255,255,.12)';c.beginPath();c.arc(px-3,py-11,4,0,6.3);c.fill()}
  else if(cf.tk=='bamboo'){for(let k=-1;k<=1;k++){c.fillStyle=rr<.5?'#6fbf4a':'#5aa83e';c.fillRect(px+k*5-1,py-14+k*2,3,24);c.fillStyle='#3a7a2a';c.fillRect(px+k*5-1,py-6+k*2,3,1);c.fillRect(px+k*5-1,py+2+k*2,3,1)}c.fillStyle='#4aa83a';c.beginPath();c.ellipse(px,py-12,10,4,0,0,6.3);c.fill()}
  else if(cf.tk=='pine'){c.fillStyle='#5a3a1a';c.fillRect(px-2,py+2,4,7);c.fillStyle=rr<.5?'#2c6a4a':'#347a54';for(let k=0;k<3;k++){c.beginPath();c.moveTo(px-10+k*2,py+2-k*7);c.lineTo(px+10-k*2,py+2-k*7);c.lineTo(px,py-9-k*7);c.fill()}}
  else if(sd||cf.tk=='palm'){c.strokeStyle='#7a5a2a';c.lineWidth=3;c.beginPath();c.moveTo(px,py+8);c.lineTo(px+2,py-6);c.stroke();c.fillStyle='#2f9a4a';for(let k=0;k<6;k++){const a=k*1.05+rr*3;c.beginPath();c.ellipse(px+2+Math.cos(a)*7,py-7+Math.sin(a)*4,7,2.6,a,0,6.3);c.fill()}}
  else{c.fillStyle='#6b4a22';c.fillRect(px-2,py,4,8);c.fillStyle=rr<.5?'#2e8a3e':'#3a9a48';c.beginPath();c.arc(px,py-3,10,0,6.3);c.fill();c.fillStyle='rgba(255,255,255,.14)';c.beginPath();c.arc(px-3,py-6,4,0,6.3);c.fill()}}
 {const A=ISART[cf.seed],kinds=A?A[2]:['tuft','flower'],r3=rng(cf.seed+9),dk=new Set(D.dock.map(q=>q[1]*IW+q[0])),nearS=(x,y)=>D.st.some(q=>x>=q.x-1&&x<=q.x+q.w&&y>=q.y-1&&y<=q.y+q.h),pl2=D.plaza;let n=0;
  for(let t=0;t<2600&&n<340;t++){const x=3+((r3()*(IW-6))|0),y=3+((r3()*(IH-6))|0),i=y*IW+x;if(D.g[i]!=1||D.path[i]||dk.has(i)||nearS(x,y)||(x>=pl2.x0&&x<=pl2.x1&&y>=pl2.y0&&y<=pl2.y1))continue;const rr=r3(),sd=D.sand[i];let k=kinds[(r3()*kinds.length)|0];if(sd&&!['shell','star','pebble','bone','plank','crate','shard','ash','snowm','icesh','sulf'].includes(k))k=r3()<.5?'shell':'pebble';if(!DC[k])continue;if(sd&&(k=='shell'||k=='star')&&cf.tk=='ice')k='icesh';DC[k](c,x*S2+3+((r3()*10)|0),y*S2+4+((r3()*9)|0),rr);n++}}
 return cv}
/* ============ v563 · CASAS Y MONUMENTOS REHECHOS ============
   Las 8 casas (piedra, paja, pagoda, tienda, palafito, barco, iglú, cabaña de nieve) y los 36 monumentos se dibujan de nuevo
   con degradados, textura (ladrillos, tejas, tablas, hielo), ventanas con luz y detalles. Coordenadas y tamaños iguales a los de antes. */
const Q={
 lg(c,x0,y0,x1,y1,s){const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((q,i)=>g.addColorStop(s.length>1?i/(s.length-1):0,q));return g},
 rg(c,x,y,r0,r1,s){const g=c.createRadialGradient(x,y,r0,x,y,r1);s.forEach((q,i)=>g.addColorStop(s.length>1?i/(s.length-1):0,q));return g},
 poly(c,f,p){c.fillStyle=f;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()},
 rect(c,f,x,y,w,h){c.fillStyle=f;c.fillRect(x,y,w,h)},
 ell(c,f,x,y,rx,ry,a){c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry,a||0,0,6.3);c.fill()},
 ln(c,col,w,p,cl){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);if(cl)c.closePath();c.stroke()},
 sh(c,cx,by,rx){c.save();c.translate(cx,by);c.scale(1,.2);c.fillStyle=Q.rg(c,0,0,0,rx,['rgba(10,8,22,.46)','rgba(10,8,22,.2)','rgba(10,8,22,0)']);c.beginPath();c.arc(0,0,rx,0,6.3);c.fill();c.restore()},
 win(c,x,y,w,h,glow){Q.rect(c,'#3a2614',x-1,y-1,w+2,h+2);Q.rect(c,glow||Q.lg(c,x,y,x,y+h,['#ffe9a0','#f2a640']),x,y,w,h);c.fillStyle='#3a2614';c.fillRect(x+w/2-.5,y,1,h);c.fillRect(x,y+h/2-.5,w,1);Q.ell(c,'rgba(255,200,110,.18)',x+w/2,y+h/2,w*1.1,h*1.1)},
 blocks(c,x,y,w,h,cols,bh,seed){let r=0;for(let yy=y;yy<y+h;yy+=bh,r++){let xx=x-(r%2)*bh*.9;let k=0;while(xx<x+w){const bw=bh*(1.5+((k*7+r*3+(seed||0))%4)*.25),X=Math.max(x,xx),W=Math.min(x+w,xx+bw)-X;if(W>.5){c.fillStyle=cols[(k*3+r*5+(seed||0))%cols.length];c.fillRect(X,yy,W,Math.min(bh,y+h-yy))}xx+=bw;k++}}
  c.strokeStyle='rgba(20,14,12,.38)';c.lineWidth=.8;for(let yy=y;yy<=y+h;yy+=bh){c.beginPath();c.moveTo(x,yy);c.lineTo(x+w,yy);c.stroke()}},
 tiles(c,pts,col,dk,rows){/* pts=[xl,yl,xr,yr,xtop,ytop] triángulo del tejado */},
 flag(c,x,y,col,len){Q.ln(c,'#4a3a2a',1.6,[x,y,x,y-len]);Q.poly(c,col,[x,y-len,x+len*.7,y-len*.82,x,y-len*.6])}
};
function hutHD(c,sty,x,y,w,h,k,pal){
 const cx=x+w/2,Y=y+h;Q.sh(c,cx+3,Y-1,w*.58);
 if(sty=='stone'){
  const dk=pal=='obsi'||pal=='brsa'||pal=='magm'||pal=='cenz',wl=dk?['#5a5660','#4a4650','#625e6a','#3e3a44']:['#a29c8e','#8e887a','#b0aa9a','#7a7468'],rf=dk?['#3a3640','#2a2630','#4a4650']:['#7a5a48','#5e4234','#8a6a56'];
  Q.blocks(c,x+6,y+h*.42,w-12,h*.58,wl,6,k);
  Q.poly(c,Q.lg(c,x,y,x,Y,rf),[x-6,y+h*.46,cx-w*.12,y+h*.04,cx+w*.12,y+h*.04,x+w+6,y+h*.46]);
  c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=.9;for(let i=1;i<5;i++){const t=i/5;Q.ln(c,'rgba(0,0,0,.28)',.9,[x-6+t*4,y+h*.46-t*h*.0,x+w+6-t*4,y+h*.46])}
  for(let i=0;i<6;i++){c.strokeStyle='rgba(0,0,0,.2)';c.beginPath();c.moveTo(x-4+i*(w+8)/5,y+h*.46);c.lineTo(cx+(i-2.5)*w*.045,y+h*.06);c.stroke()}
  Q.poly(c,'rgba(255,255,255,.14)',[cx-w*.12,y+h*.04,cx+w*.12,y+h*.04,cx+w*.07,y+h*.2,cx-w*.07,y+h*.2]);
  Q.rect(c,'#2a2024',x+w*.72,y-h*.1,w*.1,h*.26);Q.rect(c,'#463a40',x+w*.7,y-h*.14,w*.14,5);Q.ell(c,'rgba(200,200,205,.35)',x+w*.77,y-h*.2,5,3);
  c.fillStyle=Q.lg(c,0,Y-h*.4,0,Y,['#4a3020','#2a1a10']);c.beginPath();c.moveTo(cx-6,Y);c.lineTo(cx-6,Y-h*.26);c.quadraticCurveTo(cx,Y-h*.4,cx+6,Y-h*.26);c.lineTo(cx+6,Y);c.fill();Q.ln(c,'rgba(0,0,0,.4)',.8,[cx,Y-h*.34,cx,Y]);
  Q.win(c,x+13,y+h*.6,8,8);Q.win(c,x+w-21,y+h*.6,8,8);
 }else if(sty=='thatch'){
  const wc=['#c8a064','#b88a52','#d0aa70'][k%3];
  Q.rect(c,Q.lg(c,x,y+h*.45,x,Y,[wc,'#8a6030']),x+8,y+h*.45,w-16,h*.55);
  c.strokeStyle='rgba(60,35,10,.35)';c.lineWidth=1;for(let i=0;i<7;i++){c.beginPath();c.moveTo(x+8+i*(w-16)/6,y+h*.45);c.lineTo(x+8+i*(w-16)/6,Y);c.stroke()}
  Q.rect(c,'#3e2a14',cx-7,Y-h*.38,14,h*.38);Q.win(c,x+14,y+h*.58,9,8);Q.rect(c,'#7a5a30',x+11,y+h*.58+9,15,2);
  Q.poly(c,Q.lg(c,x,y-6,x,y+h*.52,['#e6cb64','#c9a63e','#a07a28']),[x-8,y+h*.52,cx,y-8,x+w+8,y+h*.52]);
  for(let r=0;r<5;r++){const t=r/5,yy=y+h*.52-t*h*.46,hw=(w+16)*(1-t)/2;c.strokeStyle='rgba(90,60,10,.4)';c.lineWidth=1.2;c.beginPath();for(let i=-hw;i<hw;i+=4){c.moveTo(cx+i,yy);c.lineTo(cx+i+1,yy+5)}c.stroke()}
  Q.poly(c,'rgba(255,240,170,.25)',[x-8,y+h*.52,cx,y-8,cx+3,y+h*.1,x+w*.22,y+h*.52]);Q.ln(c,'#6a4a18',2,[x-8,y+h*.52,cx,y-8,x+w+8,y+h*.52]);
  for(let i=0;i<9;i++)Q.ln(c,'#b08a30',1,[x-8+i*(w+16)/8,y+h*.52,x-8+i*(w+16)/8+((i*5)%3-1),y+h*.52+4]);
 }else if(sty=='pagoda'){
  const wc=['#f1e4c0','#ead8ae','#f4ead0'][k%3],rc=['#2f7a6a','#a8321e','#3a5a8a','#2f7a6a'][k%4],rd=imx(ihx(rc),[10,10,20],.45);
  Q.rect(c,Q.lg(c,x,0,x+w,0,[wc,'#e6d6aa','#c8b888']),x+8,y+h*.42,w-16,h*.58);
  for(const px of [x+8,x+w-13])Q.rect(c,Q.lg(c,px,0,px+5,0,['#b8402a','#8a2f1c']),px,y+h*.42,5,h*.58);
  Q.rect(c,'#6a1e12',x+6,y+h*.42,w-12,3);
  Q.rect(c,'#5a3a1a',cx-7,y+h*.62,14,h*.38);Q.rect(c,'#d9a838',cx-1,y+h*.74,2,2);Q.win(c,x+17,y+h*.56,7,8,'#f2c860');Q.win(c,x+w-24,y+h*.56,7,8,'#f2c860');
  Q.rect(c,'#a8a89a',x+4,Y-3,w-8,3);
  const roof=(l,t,r,top,ty)=>{Q.poly(c,Q.lg(c,0,ty,0,t,[irg(imx(ihx(rc),[255,240,200],.18)),rc,irg(rd)]),[l,t,l+8,ty,r-8,ty,r,t]);c.fillStyle=irg(rd);c.beginPath();c.moveTo(l,t);c.quadraticCurveTo(l-5,t+1,l-9,t-4);c.lineTo(l+3,t-2);c.fill();c.beginPath();c.moveTo(r,t);c.quadraticCurveTo(r+5,t+1,r+9,t-4);c.lineTo(r-3,t-2);c.fill();for(let i=1;i<6;i++){c.strokeStyle='rgba(0,0,0,.22)';c.lineWidth=.8;c.beginPath();c.moveTo(l+(r-l)*i/6,t);c.lineTo(l+8+(r-l-16)*i/6,ty);c.stroke()}};
  roof(x-12,y+h*.48,x+w+12,0,y+h*.3);roof(x+2,y+h*.32,x+w-2,0,y+h*.1);
  Q.ln(c,'#e8c24a',1.6,[cx,y+h*.1,cx,y-h*.1]);Q.ell(c,'#e8c24a',cx,y-h*.12,2.4,2.4);
  Q.ell(c,'#d94a3a',x+4,y+h*.5,2.6,3.4);Q.ell(c,'#d94a3a',x+w-4,y+h*.5,2.6,3.4);Q.ell(c,'rgba(255,190,90,.28)',x+4,y+h*.5,6,6);
 }else if(sty=='tent'){
  const cl=[['#d94a3a','#f4ead0'],['#e8a020','#fff'],['#3a8ad9','#f4ead0'],['#9a4ad9','#f4ead0']][k%4];
  Q.poly(c,Q.lg(c,x,0,x+w,0,[irg(imx(ihx(cl[0]),[255,255,255],.25)),cl[0],irg(imx(ihx(cl[0]),[10,0,30],.4))]),[x-6,Y,cx,y-8,x+w+6,Y]);
  for(let i=0;i<5;i++){const a=x-6+i*(w+12)/5,b=x-6+(i+1)*(w+12)/5;if(i%2==0)Q.poly(c,cl[1]+'cc',[a,Y,cx,y-8,b,Y])}
  Q.poly(c,'#2a1a14',[cx-w*.09,Y,cx,Y-h*.42,cx+w*.09,Y]);Q.poly(c,'rgba(255,200,120,.18)',[cx-w*.09,Y,cx,Y-h*.42,cx+w*.09,Y]);
  for(const s of [-1,1]){Q.ln(c,'#7a5a30',1,[cx+s*w*.28,y+h*.4,cx+s*(w*.5+12),Y+3]);Q.ell(c,'#4a3a22',cx+s*(w*.5+12),Y+3,1.6,1);}
  Q.flag(c,cx,y-8,'#e8c24a',14);Q.ell(c,'rgba(0,0,0,.2)',cx,Y-1,w*.5,3);
 }else if(sty=='stilt'){
  for(const px of [x+10,x+w/2,x+w-14])Q.rect(c,Q.lg(c,px,0,px+4,0,['#7a5a3a','#3a2412']),px,y+h*.68,4,h*.32+5);
  Q.rect(c,'rgba(40,110,130,.5)',x+4,Y+3,w-8,3);
  Q.rect(c,Q.lg(c,0,y+h*.66,0,y+h*.72,['#b88a52','#7a5a30']),x+3,y+h*.66,w-6,6);
  Q.rect(c,Q.lg(c,x,0,x+w,0,['#c89a60','#9a6e3a']),x+8,y+h*.34,w-16,h*.34);
  c.strokeStyle='rgba(50,28,10,.35)';c.lineWidth=.9;for(let i=1;i<6;i++){c.beginPath();c.moveTo(x+8+i*(w-16)/6,y+h*.34);c.lineTo(x+8+i*(w-16)/6,y+h*.68);c.stroke()}
  Q.rect(c,'#3e2a14',cx-6,y+h*.48,12,h*.2);Q.win(c,x+13,y+h*.42,8,7,'#b8e4f4');
  Q.poly(c,Q.lg(c,0,y,0,y+h*.36,['#5aa44a','#2f7a3a']),[x-4,y+h*.38,cx,y,x+w+4,y+h*.38]);
  for(let i=0;i<8;i++)Q.ln(c,'rgba(20,70,30,.5)',1.2,[x-4+i*(w+8)/7,y+h*.38,cx+(i-3.5)*3,y+3]);
  Q.ln(c,'#6a4a2a',1.4,[x+w-8,y+h*.66,x+w-4,Y+4]);Q.ln(c,'#6a4a2a',1.4,[x+w-14,y+h*.66,x+w-10,Y+4]);
 }else if(sty=='ship'){
  Q.poly(c,Q.lg(c,0,y+h*.4,0,Y,['#8a5e34','#5a3a1e']),[x+2,y+h*.5,x+w-2,y+h*.44,x+w-14,Y,x+14,Y]);
  for(let i=0;i<6;i++)Q.ln(c,'rgba(0,0,0,.3)',.9,[x+4+i*1.5,y+h*.55+i*7,x+w-4-i*1.5,y+h*.5+i*7]);
  Q.ell(c,'#2a1a0c',x+w-22,y+h*.68,5.6,5.6);Q.ell(c,'#d8b050',x+w-22,y+h*.68,3.6,3.6);Q.ell(c,'rgba(255,230,150,.4)',x+w-22,y+h*.68,8,8);
  Q.rect(c,'#3a2410',cx-6,y+h*.62,12,h*.38);
  Q.ln(c,'#4a3420',3,[cx+8,y+h*.46,cx+8,y-16]);Q.ln(c,'#4a3420',1.6,[cx-6,y-8,cx+22,y-8]);
  Q.poly(c,'#e8dcc0',[cx-5,y-8,cx+21,y-8,cx+18,y+h*.22,cx-2,y+h*.18]);Q.poly(c,'rgba(120,90,50,.3)',[cx+8,y-8,cx+21,y-8,cx+18,y+h*.22,cx+8,y+h*.2]);
  Q.flag(c,cx+8,y-16,'#c0392b',9);
 }else if(sty=='igloo'){
  c.save();c.beginPath();c.ellipse(cx,y+h*.64,w*.46,h*.46,0,Math.PI,0);c.lineTo(cx+w*.46,Y);c.lineTo(cx-w*.46,Y);c.closePath();
  c.fillStyle=Q.rg(c,cx-w*.15,y+h*.3,2,w*.55,['#ffffff','#e2f0f8','#a8c8dc']);c.fill();c.clip();
  c.strokeStyle='rgba(110,150,184,.7)';c.lineWidth=1;for(let j=0;j<5;j++){c.beginPath();c.moveTo(x,y+h*.28+j*h*.14);c.quadraticCurveTo(cx,y+h*.2+j*h*.14,x+w,y+h*.28+j*h*.14);c.stroke()}
  for(let j=0;j<5;j++)for(let i=0;i<8;i++){c.beginPath();c.moveTo(x+(i+(j%2)*.5)*w/7,y+h*.28+j*h*.14);c.lineTo(x+(i+(j%2)*.5)*w/7,y+h*.42+j*h*.14);c.stroke()}
  c.restore();
  Q.poly(c,'#2a3c54',[cx-w*.16,Y,cx-w*.16,Y-h*.22,cx,Y-h*.34,cx+w*.16,Y-h*.22,cx+w*.16,Y]);Q.poly(c,'rgba(255,200,120,.35)',[cx-w*.1,Y,cx-w*.1,Y-h*.18,cx,Y-h*.26,cx+w*.1,Y-h*.18,cx+w*.1,Y]);
  Q.ell(c,'rgba(255,255,255,.7)',cx-w*.2,y+h*.4,w*.1,h*.06,-.5);
 }else{/* cabaña de nieve */
  Q.rect(c,Q.lg(c,x,y+h*.4,x,Y,['#9a6e44','#6a4628']),x+6,y+h*.4,w-12,h*.6);
  for(let i=0;i<6;i++){Q.rect(c,'rgba(40,20,8,.35)',x+6,y+h*.4+i*h*.1,w-12,1);Q.ell(c,'#b88858',x+6,y+h*.45+i*h*.1,2.4,2.4)}
  Q.rect(c,'#3a2410',cx-6,y+h*.58,12,h*.42);Q.win(c,x+14,y+h*.54,8,8);
  Q.poly(c,Q.lg(c,0,y,0,y+h*.46,['#5a4a40','#3a2e28']),[x-5,y+h*.46,cx,y-3,x+w+5,y+h*.46]);
  Q.poly(c,Q.lg(c,0,y-2,0,y+h*.34,['#ffffff','#dcecf6']),[x-5,y+h*.46,cx,y-3,x+w+5,y+h*.46,x+w-6,y+h*.38,cx+w*.1,y+h*.2,cx,y+h*.3,cx-w*.12,y+h*.18,x+6,y+h*.38]);
  Q.rect(c,'#4a4046',x+w*.7,y-h*.08,8,h*.22);Q.ell(c,'#f4fafc',x+w*.7+4,y-h*.08,6,2.6);Q.ell(c,'rgba(255,255,255,.4)',x+w*.7+6,y-h*.2,5,3)}
 /* sombra de aleros y hierba del pie */
 c.fillStyle='rgba(20,10,30,.14)';c.fillRect(x+4,Y-2,w-8,3)}

/* ---------- monumentos ---------- */
(function(){
 const X=Q,P=X.poly,R=X.rect,E=X.ell,L=X.ln,SHW=X.sh;
 const stoneW=(c,x,y,w,h,k)=>{R(c,X.lg(c,x,0,x+w,0,['#b0aa9a','#8e887a','#6a6458']),x,y,w,h);X.blocks(c,x,y,w,h,['rgba(255,255,255,.1)','rgba(0,0,0,.1)','rgba(0,0,0,0)'],7,k||0)};
 const roofCurve=(c,l,r,y,ty,col,dk)=>{P(c,X.lg(c,0,ty,0,y,[irg(imx(ihx(col),[255,240,200],.2)),col,dk]),[l,y,l+10,ty,r-10,ty,r,y]);c.fillStyle=dk;c.beginPath();c.moveTo(l,y);c.quadraticCurveTo(l-6,y+1,l-12,y-6);c.lineTo(l+4,y-2);c.fill();c.beginPath();c.moveTo(r,y);c.quadraticCurveTo(r+6,y+1,r+12,y-6);c.lineTo(r-4,y-2);c.fill()};
 const tw=(c,cx,by,w,h,col)=>{P(c,X.lg(c,cx-w,0,cx+w,0,[irg(imx(ihx(col),[255,255,255],.3)),col,irg(imx(ihx(col),[0,0,30],.45))]),[cx-w,by,cx-w*.7,by-h,cx+w*.7,by-h,cx+w,by])};
 Object.assign(LM,{
 mill(c,x,y,w,h,o){const cx=x+w/2;SHW(c,cx,y+h-2,54);P(c,X.lg(c,cx-30,0,cx+30,0,[o||'#f2e8cc','#e2d4ae','#b8a880']),[cx-30,y+h,cx-20,y+10,cx+20,y+10,cx+30,y+h]);X.blocks(c,cx-26,y+22,52,h-22,['rgba(120,100,70,.12)','rgba(255,255,255,.08)'],8,1);
  R(c,'#4a2e14',cx-8,y+h-26,16,26);E(c,'#4a2e14',cx,y+h-26,8,6);X.win(c,cx-5,y+34,10,10);
  P(c,X.lg(c,0,y-18,0,y+14,['#c0452a','#8a2f1c']),[cx-26,y+12,cx,y-16,cx+26,y+12]);L(c,'rgba(0,0,0,.25)',1,[cx,y-16,cx,y+12]);
  E(c,'#3a2410',cx,y+10,4,4);for(let i=0;i<4;i++){const a=i*Math.PI/2+.5,ex=cx+Math.cos(a)*50,ey=y+10+Math.sin(a)*50;L(c,'#6a4a2a',3,[cx,y+10,ex,ey]);P(c,'rgba(250,244,226,.92)',[cx+Math.cos(a)*14,y+10+Math.sin(a)*14,ex,ey,ex+Math.cos(a+1.57)*12,ey+Math.sin(a+1.57)*12,cx+Math.cos(a)*14+Math.cos(a+1.57)*10,y+10+Math.sin(a)*14+Math.sin(a+1.57)*10]);}},
 bampav(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,80);R(c,X.lg(c,0,y+h-16,0,y+h,['#dcc88a','#a8924e']),cx-72,y+h-16,144,14);
  for(const px of [-62,-22,22,62]){R(c,X.lg(c,cx+px-4,0,cx+px+4,0,['#9ad060','#6ab04c','#3e7a2c']),cx+px-4,y+22,8,h-36);for(let n=0;n<4;n++)R(c,'rgba(30,70,20,.8)',cx+px-4,y+30+n*14,8,1.4)}
  P(c,X.lg(c,0,y-4,0,y+28,['#6ab44a','#2f7a38']),[cx-90,y+28,cx-44,y-4,cx+44,y-4,cx+90,y+28]);for(let i=0;i<14;i++)L(c,'rgba(20,70,30,.5)',1.4,[cx-90+i*180/13,y+28,cx-44+i*88/13,y-4]);
  P(c,'rgba(255,255,200,.2)',[cx-44,y-4,cx-10,y-4,cx-40,y+28,cx-90,y+28]);for(let i=-3;i<=3;i++)E(c,'#f4a0c8',cx+i*22,y+h-18,3,2)},
 shellarch(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,76);for(const s of [-1,1]){const px=cx+s*52;P(c,X.lg(c,px-26,0,px+26,0,['#fff6f4','#f4d8d8','#c89a9a']),[px-26,y+h,px-18,y+22,px+18,y+22,px+26,y+h]);for(let i=-4;i<=4;i++)L(c,'rgba(190,120,130,.7)',1.4,[px+i*3,y+h,px+i*6,y+24]);E(c,'#fff4f2',px,y+20,18,9);for(let i=-3;i<=3;i++)L(c,'rgba(190,120,130,.6)',1,[px,y+22,px+i*5,y+13])}
  L(c,'#e8c8c8',9,[cx-48,y+30,cx-30,y+6,cx,y-4,cx+30,y+6,cx+48,y+30]);L(c,'#fff0f0',3,[cx-48,y+28,cx-30,y+4,cx,y-6,cx+30,y+4,cx+48,y+28]);E(c,'#f8d0e0',cx,y-5,9,6);E(c,'#fff',cx,y-6,4,3)},
 farm(c,x,y,w,h){const cx=x+w/2;SHW(c,cx-10,y+h-2,70);R(c,X.lg(c,cx-56,0,cx+56,0,['#c8402a','#a8321e','#7a2214']),cx-56,y+22,112,h-22);for(let i=0;i<9;i++)R(c,'rgba(0,0,0,.2)',cx-56+i*12.5,y+22,1,h-22);
  P(c,X.lg(c,0,y-18,0,y+28,['#9a5a3a','#6a3a22']),[cx-66,y+28,cx,y-18,cx+66,y+28]);P(c,'rgba(255,230,180,.16)',[cx-66,y+28,cx,y-18,cx-4,y+10]);L(c,'#4a2a18',2,[cx-66,y+28,cx,y-18,cx+66,y+28]);
  R(c,'#f4ead0',cx-18,y+44,36,h-44);L(c,'#a8321e',3,[cx-18,y+44,cx+18,y+h,cx+18,y+44,cx-18,y+h,cx-18,y+44]);E(c,'#e8d8a0',cx,y+12,7,6);
  for(const [px,py] of [[cx+70,y+h-8],[cx+82,y+h-4]]){E(c,'#e8c860',px,py,9,7);L(c,'rgba(120,80,20,.6)',1,[px-7,py,px+7,py])}},
 teahouse(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,70);R(c,'#8a8a82',cx-62,y+h-10,124,10);R(c,'#b0b0a4',cx-62,y+h-10,124,2.4);
  R(c,X.lg(c,cx-48,0,cx+48,0,['#f6ecc8','#ead8ae','#c8b888']),cx-48,y+46,96,h-56);for(const px of [-46,-16,16,46])R(c,X.lg(c,cx+px-3,0,cx+px+3,0,['#b8402a','#8a2f1c']),cx+px-3,y+46,6,h-56);
  R(c,'#3a2a1a',cx-10,y+60,20,h-70);X.win(c,cx-40,y+58,14,14,'#f2c860');X.win(c,cx+26,y+58,14,14,'#f2c860');
  roofCurve(c,cx-72,cx+72,y+50,y+34,'#2f7a6a','#1a4a3e');roofCurve(c,cx-46,cx+46,y+36,y+14,'#2f7a6a','#1a4a3e');E(c,'#e8c24a',cx,y+10,3,4);L(c,'#e8c24a',1.4,[cx,y+12,cx,y+2]);
  for(const s of [-1,1]){E(c,'#d94a3a',cx+s*54,y+54,3.4,4.6);E(c,'rgba(255,190,90,.3)',cx+s*54,y+54,8,8)}},
 racks(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,80);for(const s of [-1,1]){const px=cx+s*40;for(const q of [-34,32])R(c,X.lg(c,px+q,0,px+q+3,0,['#8a6030','#4a3010']),px+q,y+16,3,h-18);R(c,'#6a4a22',px-34,y+22,70,3);for(let i=0;i<10;i++){R(c,'#7a3a1a',px-30+i*7,y+25,3,12+(i%3)*3);E(c,X.lg(c,0,0,0,0,['#c8a050']),px-28.5+i*7,y+40+(i%3)*3,3.6,5)}}},
 shrine(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,70);for(let i=0;i<3;i++)R(c,X.lg(c,0,y+h-6-i*5,0,y+h-i*5,['#d8d0bc','#a09880']),cx-40+i*5,y+h-6-i*5,80-i*10,6);
  for(const s of [-1,1]){R(c,X.lg(c,cx+s*40-4,0,cx+s*40+4,0,['#e0553f','#b8402a','#7a2216']),cx+s*40-4,y+22,8,h-26)}R(c,'#c0392b',cx-52,y+16,104,8);R(c,'#8a2f1c',cx-46,y+30,92,5);P(c,'#2a1a14',[cx-56,y+14,cx-48,y+8,cx+48,y+8,cx+56,y+14]);
  R(c,X.lg(c,cx-18,0,cx+18,0,['#e8dcbc','#c8bc98']),cx-18,y+h-34,36,28);R(c,'#2a1a14',cx-5,y+h-24,10,18);roofCurve(c,cx-30,cx+30,y+h-34,y+h-54,'#a8321e','#5a1a12');E(c,'#f0c040',cx,y+h-56,2.6,3);
  for(const s of [-1,1]){R(c,'#9a9488',cx+s*60-4,y+h-24,8,18);E(c,'#ffe090',cx+s*60,y+h-28,3.4,3.4)}},
 bigtent(c,x,y,w,h,o){const cx=x+w/2,cl=['#d94a3a','#e8a020','#3a8ad9','#3aa860'];SHW(c,cx,y+h-2,88);for(let i=0;i<6;i++){const a=cx-80+i*26;P(c,X.lg(c,a,0,a+26,0,[irg(imx(ihx(cl[i%4]),[255,255,255],.25)),cl[i%4],irg(imx(ihx(cl[i%4]),[0,0,30],.35))]),[a,y+h,a-8,y+24,a+22,y+24,a+26,y+h])}
  P(c,X.lg(c,0,y-26,0,y+28,['#fff6e4','#e8d8b8']),[cx-86,y+28,cx,y-26,cx+86,y+28]);for(let i=0;i<7;i++){const a=cx-86+i*172/7;if(i%2==0)P(c,cl[i%4],[a,y+28,cx,y-26,a+172/7,y+28])}L(c,'rgba(0,0,0,.25)',1.4,[cx-86,y+28,cx,y-26,cx+86,y+28]);
  P(c,'#2a1a14',[cx-14,y+h,cx-10,y+h-30,cx+10,y+h-30,cx+14,y+h]);for(let i=0;i<8;i++){const a=cx-84+i*24;P(c,i%2?'#e8c24a':'#c0392b',[a,y+28,a+12,y+28,a+6,y+38])}X.flag(c,cx,y-26,'#e8c24a',18)},
 totem(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,36);for(let i=0;i<4;i++){const yy=y+h-26-i*22,cl=['#8a4a22','#b8602a','#6a3a1a','#c8782a'][i];R(c,X.lg(c,cx-14,0,cx+14,0,[irg(imx(ihx(cl),[255,230,200],.2)),cl,irg(imx(ihx(cl),[0,0,0],.4))]),cx-14,yy,28,24);R(c,'#f4ead0',cx-9,yy+5,6,6);R(c,'#f4ead0',cx+3,yy+5,6,6);R(c,'#1a1008',cx-7,yy+7,3,3);R(c,'#1a1008',cx+5,yy+7,3,3);R(c,'#d94a3a',cx-6,yy+15,12,4);R(c,'#fff',cx-5,yy+15,2,3);R(c,'#fff',cx+1,yy+15,2,3)}
  P(c,'#e8a020',[cx-22,y+h-84,cx,y+h-96,cx+22,y+h-84,cx+10,y+h-76,cx-10,y+h-76])},
 dam(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,88);stoneW(c,cx-84,y+24,168,h-20,3);R(c,X.lg(c,0,y+28,0,y+h,['#8ad0f0','#3a7ab8']),cx-26,y+28,52,h-24);for(let i=0;i<6;i++)R(c,'rgba(255,255,255,.55)',cx-24+i*9,y+30,2,h-28);E(c,'rgba(255,255,255,.7)',cx,y+h,30,6);E(c,'#3a7ab8',cx,y+h+4,40,8)},
 witch(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,64);for(const px of [-34,-6,22,48])R(c,X.lg(c,cx+px,0,cx+px+5,0,['#6a4a2a','#2a1808']),cx+px,y+54,5,h-52);R(c,'#7a5a3a',cx-44,y+50,100,7);R(c,X.lg(c,0,y+14,0,y+52,['#8a6a46','#4a3220']),cx-34,y+14,80,38);for(let i=0;i<5;i++)R(c,'rgba(0,0,0,.28)',cx-34,y+20+i*7,80,1);
  R(c,'#1a1008',cx-8,y+28,16,24);X.win(c,cx-28,y+24,10,10,'#9aff70');X.win(c,cx+22,y+24,10,10,'#9aff70');P(c,X.lg(c,0,y-14,0,y+16,['#5a3a6a','#2a1a3a']),[cx-44,y+16,cx-6,y-14,cx+6,y-14,cx+56,y+16]);E(c,'rgba(150,255,120,.3)',cx-23,y+29,16,16);E(c,'#ffffffcc',cx+30,y+8,3,3)},
 stiltbig(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,80);for(let i=0;i<6;i++)R(c,X.lg(c,cx-70+i*28,0,cx-64+i*28,0,['#7a5a3a','#3a2412']),cx-70+i*28,y+46,6,h-40);R(c,'#9a6e3a',cx-82,y+44,164,8);R(c,X.lg(c,cx-56,0,cx+56,0,['#cfa468','#b08850','#8a6a3a']),cx-56,y+14,112,32);for(let i=1;i<7;i++)R(c,'rgba(50,28,10,.3)',cx-56+i*16,y+14,1,32);R(c,'#3e2a14',cx-10,y+24,20,22);X.win(c,cx-46,y+22,14,10,'#b8e4f4');X.win(c,cx+32,y+22,14,10,'#b8e4f4');
  P(c,X.lg(c,0,y-14,0,y+16,['#5aa44a','#2f7a3a']),[cx-66,y+18,cx,y-14,cx+66,y+18]);for(let i=0;i<11;i++)L(c,'rgba(20,70,30,.5)',1.3,[cx-66+i*13.2,y+18,cx+(i-5)*3,y-12])},
 gate(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,70);for(const s of [-1,1]){stoneW(c,cx+s*50-10,y+16,20,h-16,s);R(c,'#a8b8b4',cx+s*50-13,y+10,26,7)}R(c,X.lg(c,0,y+6,0,y+22,['#8a9a98','#5a6a68']),cx-62,y+6,124,14);P(c,'#6a7a78',[cx-72,y+8,cx-50,y-8,cx+50,y-8,cx+72,y+8]);P(c,'rgba(255,255,255,.2)',[cx-72,y+8,cx-50,y-8,cx-40,y-8,cx-60,y+8]);L(c,'rgba(0,0,0,.4)',1,[cx-72,y+8,cx-50,y-8,cx+50,y-8,cx+72,y+8,cx-72,y+8]);R(c,'rgba(30,40,40,.4)',cx-40,y+20,80,h-20)},
 lotuspav(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,80);E(c,'#2a7a90',cx,y+h-18,88,24);E(c,X.rg(c,cx,y+h-20,2,70,['#8ae0f0','#4aa0b8','#2a7a90']),cx,y+h-20,80,19);for(const [px,py] of [[-58,-18],[-40,-8],[50,-14],[62,-4],[-70,-6],[34,-2]]){E(c,'#2a7a4a',cx+px,y+h+py,8,4);E(c,'#f8b0d0',cx+px,y+h+py-3,4.4,4.4);E(c,'#fff0f4',cx+px,y+h+py-4,2,2.6)}
  for(const px of [-30,30])R(c,X.lg(c,cx+px-3,0,cx+px+3,0,['#d85040','#8a2f1c']),cx+px-3,y+30,6,h-50);roofCurve(c,cx-50,cx+50,y+34,y+10,'#a8321e','#6a1e12');E(c,'#e8c24a',cx,y+6,3,4)},
 forge(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,80);R(c,X.lg(c,cx-60,0,cx+60,0,['#5a5660','#4a4650','#2e2a34']),cx-60,y+30,120,h-30);X.blocks(c,cx-60,y+30,120,h-30,['rgba(255,255,255,.06)','rgba(0,0,0,.12)'],8,2);P(c,X.lg(c,0,y+8,0,y+34,['#4a4650','#1e1a22']),[cx-70,y+34,cx-42,y+8,cx+42,y+8,cx+70,y+34]);R(c,'#2a2630',cx+26,y-14,14,30);R(c,'#4a4650',cx+23,y-18,20,6);E(c,'rgba(200,200,205,.35)',cx+34,y-26,8,5);
  R(c,'#1a1214',cx-26,y+h-34,52,34);E(c,X.rg(c,cx,y+h-14,1,24,['#fff0a0','#ff9a30','rgba(255,80,0,0)']),cx,y+h-14,24,18);R(c,'#6a6a72',cx-44,y+h-14,14,14);P(c,'#8a8a92',[cx-48,y+h-14,cx-26,y+h-14,cx-30,y+h-20,cx-44,y+h-20])},
 brazier(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,44);P(c,X.lg(c,cx-26,0,cx+26,0,['#7a5a4a','#5a3a2a','#2e1e16']),[cx-26,y+h,cx-12,y+24,cx+12,y+24,cx+26,y+h]);for(let i=0;i<4;i++)R(c,'rgba(0,0,0,.28)',cx-22+i*2,y+34+i*16,44-i*4,1.4);P(c,'#3a241a',[cx-36,y+14,cx-24,y+30,cx+24,y+30,cx+36,y+14]);E(c,X.rg(c,cx,y+10,2,34,['rgba(255,230,120,.9)','rgba(255,120,30,.5)','rgba(255,60,0,0)']),cx,y+10,34,34);P(c,'#ff7a20',[cx-16,y+18,cx-8,y-12,cx,y+2,cx+8,y-20,cx+18,y+18]);P(c,'#ffd25a',[cx-8,y+18,cx-2,y-2,cx+2,y+8,cx+6,y-8,cx+10,y+18])},
 vents(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,80);for(const [px,s] of [[-56,.8],[0,1.2],[58,.9]]){P(c,X.lg(c,cx+px-26*s,0,cx+px+26*s,0,['#f0e050','#c8b82a','#8a7a14']),[cx+px-26*s,y+h,cx+px-8*s,y+h-46*s,cx+px+8*s,y+h-46*s,cx+px+26*s,y+h]);E(c,'#6a5a0a',cx+px,y+h-46*s,8*s,3*s);for(let i=0;i<3;i++)E(c,'rgba(240,240,170,'+(.45-i*.1)+')',cx+px+(i-1)*5,y+h-58*s-i*14,9+i*3,6+i*2)}},
 pyramid(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,92);for(let i=0;i<7;i++){const yy=y+h-i*13,ww=86-i*12;R(c,X.lg(c,cx-ww,0,cx+ww,0,[i%2?'#e0c27c':'#ecd08e','#c8a860']),cx-ww,yy-13,ww*2,13);R(c,'rgba(60,30,0,.28)',cx,yy-13,ww,13);R(c,'rgba(0,0,0,.18)',cx-ww,yy-2,ww*2,2)}P(c,'#f4d848',[cx-8,y+14,cx,y,cx+8,y+14]);R(c,'#2a1a0c',cx-10,y+h-28,20,28);E(c,'#2a1a0c',cx,y+h-28,10,7)},
 mirage(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,64);c.save();c.globalAlpha=.9;L(c,'#f4f0e0',11,[cx-52,y+h,cx-52,y+62]);c.strokeStyle='#f4f0e0';c.lineWidth=11;c.beginPath();c.arc(cx,y+62,52,3.14,6.28);c.stroke();L(c,'#f4f0e0',11,[cx+52,y+62,cx+52,y+h]);c.strokeStyle='#cfe8f0';c.lineWidth=4;c.beginPath();c.arc(cx,y+62,52,3.14,6.28);c.stroke();c.restore();E(c,X.rg(c,cx,y+60,2,48,['rgba(255,255,255,.55)','rgba(180,220,240,.25)','rgba(180,220,240,0)']),cx,y+58,46,44)},
 anchormon(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,60);stoneW(c,cx-42,y+h-14,84,14,1);const cl=X.lg(c,cx-14,0,cx+14,0,['#a8c8bc','#6a8a7e','#3a5a50']);c.strokeStyle=cl;c.lineWidth=12;c.lineCap='round';c.beginPath();c.moveTo(cx,y+6);c.lineTo(cx,y+h-26);c.moveTo(cx-26,y+30);c.lineTo(cx+26,y+30);c.arc(cx,y+h-40,38,.15,Math.PI-.15);c.stroke();L(c,'rgba(255,255,255,.35)',3,[cx-3,y+8,cx-3,y+h-30]);E(c,'#6a8a7e',cx,y+4,8,8);E(c,'#0000',cx,y+4,3,3);E(c,'#3a5a50',cx,y+4,3.4,3.4)},
 coralarch(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,80);const cl=['#8a3ab8','#b060e0','#6a2a98','#e070d0'];for(const s of [-1,1]){for(let i=0;i<5;i++){c.strokeStyle=cl[i%4];c.lineWidth=9-i;c.lineCap='round';c.beginPath();c.moveTo(cx+s*(58+i*5),y+h);c.quadraticCurveTo(cx+s*(66+i*8),y+50,cx+s*(36-i*8),y+24-i*4);c.stroke()}}for(let i=0;i<9;i++)E(c,'#f0a0e8',cx+(i-4)*14,y+20+Math.abs(i-4)*3+(i%2)*4,3,3);E(c,'rgba(240,160,255,.25)',cx,y+40,70,40)},
 mermaid(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,64);P(c,X.lg(c,cx-54,0,cx+54,0,['#b0b0b8','#8a8a90','#5a5a62']),[cx-52,y+h,cx-36,y+36,cx+30,y+30,cx+54,y+h]);E(c,'#5ab0c8',cx,y+h,72,11);E(c,'rgba(255,255,255,.4)',cx,y+h-2,50,4);R(c,X.lg(c,cx-6,0,cx+6,0,['#f4e8d0','#c8b898']),cx-6,y+2,12,28);E(c,'#f4e8d0',cx,y-2,7,7);L(c,'#3aa0b8',3,[cx-3,y+28,cx-12,y+40]);P(c,'#3aa0b8',[cx-6,y+26,cx,y+40,cx+8,y+26]);L(c,'#c0805a',2,[cx-6,y-6,cx-12,y+6,cx-9,y+14]);L(c,'#c0805a',2,[cx+6,y-6,cx+12,y+6,cx+9,y+14])},
 krakenmast(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,64);R(c,X.lg(c,cx-4,0,cx+4,0,['#7a5a38','#3a2410']),cx-4,y-16,8,h+10);R(c,'#4a3420',cx-34,y+16,68,5);P(c,'#9a9078',[cx-32,y+18,cx-4,y+22,cx-4,y+56,cx-30,y+50]);for(const s of [-1,1]){c.strokeStyle=X.lg(c,0,y,0,y+h,['#9a5ac8','#6a2a8a']);c.lineWidth=15;c.lineCap='round';c.beginPath();c.moveTo(cx+s*70,y+h);c.quadraticCurveTo(cx+s*66,y+34,cx+s*30,y+30);c.stroke();for(let i=0;i<5;i++)E(c,'#e8c8f4',cx+s*(66-i*7),y+h-14-i*10,2,2)}},
 bigigloo(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,84);hutHD(c,'igloo',cx-76,y+4,152,h,0,'');E(c,'rgba(120,200,240,.3)',cx,y+h*.4,92,50)},
 whale(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,88);R(c,'#e8e0cc',cx-84,y+h-10,168,8);for(let i=-4;i<=4;i++){const hh=70-Math.abs(i)*6;c.strokeStyle=X.lg(c,0,y,0,y+h,['#fffaf0','#e8dcc0','#b8a888']);c.lineWidth=10;c.lineCap='round';c.beginPath();c.moveTo(cx+i*18,y+h-8);c.quadraticCurveTo(cx+i*18+(i>0?-20:20),y+h-8-hh,cx+i*18+(i>0?-34:34)*(i?1:0),y+h-hh-14);c.stroke()}E(c,'#e8e0cc',cx,y+h-10,86,6)},
 observ(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,64);R(c,X.lg(c,cx-44,0,cx+44,0,['#c8d4dc','#a8b8c4','#6a7a88']),cx-44,y+34,88,h-34);X.blocks(c,cx-44,y+34,88,h-34,['rgba(255,255,255,.1)','rgba(0,0,0,.1)'],8,1);R(c,'#3a5a7a',cx-10,y+h-26,20,26);X.win(c,cx-32,y+56,10,12,'#a8d8f8');X.win(c,cx+22,y+56,10,12,'#a8d8f8');
  c.save();c.beginPath();c.ellipse(cx,y+34,44,34,0,Math.PI,0);c.clip();R(c,X.lg(c,cx-44,0,cx+44,0,['#f0f8ff','#c8dcec','#7a96b0']),cx-44,y,88,36);R(c,'#101820',cx-5,y,10,36);c.restore();c.strokeStyle='rgba(60,90,120,.5)';c.lineWidth=1;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(cx+i*11,y+34);c.quadraticCurveTo(cx+i*9,y+4,cx,y);c.stroke()}},
 icetower(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,52);for(let i=0;i<4;i++){const yy=y+h-i*24,ww=34-i*5;P(c,X.lg(c,cx-ww,0,cx+ww,0,[i%2?'#d8f0fc':'#e8f8ff','#a8d8ec','#6aa0c4']),[cx-ww-4,yy,cx-ww,yy-24,cx+ww,yy-24,cx+ww+4,yy]);X.win(c,cx-5,yy-18,10,10,'#8ad0f8')}P(c,'#f4fcff',[cx-14,y+h-96,cx,y+h-126,cx+14,y+h-96]);P(c,'rgba(120,180,220,.4)',[cx,y+h-126,cx+14,y+h-96,cx,y+h-96])},
 crystals(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,76);E(c,X.rg(c,cx,y+h*.55,2,80,['rgba(160,240,255,.5)','rgba(120,220,255,.2)','rgba(120,220,255,0)']),cx,y+h*.55,90,52);for(const [px,s,col] of [[-60,.7,'#7ac8f0'],[-30,1.1,'#a8e0ff'],[0,1.5,'#d8f4ff'],[34,1,'#8ad4f4'],[62,.7,'#6ab8e8'],[-80,.45,'#9ad8f8']]){P(c,X.lg(c,cx+px-14*s,0,cx+px+14*s,0,['#ffffff',col,'#3a7ab8']),[cx+px-14*s,y+h,cx+px-12*s,y+h-30*s,cx+px,y+h-82*s,cx+px+12*s,y+h-30*s,cx+px+14*s,y+h]);P(c,'rgba(255,255,255,.55)',[cx+px-12*s,y+h-30*s,cx+px,y+h-82*s,cx+px-3*s,y+h-30*s]);L(c,'rgba(30,90,150,.5)',.9,[cx+px-12*s,y+h-30*s,cx+px,y+h-82*s,cx+px+12*s,y+h-30*s])}},
 icegate(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,84);for(const s of [-1,1]){const px=cx+s*56;P(c,X.lg(c,px-22,0,px+22,0,['#f0faff','#a8d0e8','#5a8ab0']),[px-22,y+h,px-16,y+10,px+16,y+10,px+22,y+h]);P(c,'rgba(255,255,255,.5)',[px-22,y+h,px-16,y+10,px-6,y+10,px-12,y+h]);P(c,'#f4fcff',[px-20,y+10,px,y-26,px+20,y+10])}c.strokeStyle='rgba(200,236,252,.9)';c.lineWidth=7;c.beginPath();c.moveTo(cx-56,y+20);c.quadraticCurveTo(cx,y-24,cx+56,y+20);c.stroke()},
 longship(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,92);E(c,'rgba(70,150,200,.5)',cx,y+h-6,98,14);P(c,X.lg(c,0,y+30,0,y+h,['#8a5a30','#5a3418']),[cx-94,y+28,cx-70,y+h-8,cx+70,y+h-8,cx+94,y+28,cx+70,y+44,cx-70,y+44]);for(let i=0;i<10;i++)L(c,'rgba(0,0,0,.28)',1,[cx-84+i*17,y+34,cx-64+i*13,y+h-10]);for(let i=0;i<9;i++)E(c,i%2?'#c0392b':'#e8c24a',cx-72+i*18,y+42,5.6,5.6);L(c,'#4a3420',4,[cx,y+44,cx,y-24]);P(c,'#e8dcc0',[cx-34,y-18,cx+34,y-18,cx+30,y+22,cx-30,y+22]);for(let i=0;i<5;i++)R(c,i%2?'#c0392b':'#f4ead0',cx-34+i*14,y-18,7,40);L(c,'#6a4020',3,[cx-94,y+28,cx-104,y+8]);L(c,'#6a4020',3,[cx+94,y+28,cx+104,y+8])},
 fortgate(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,88);for(const s of [-1,1]){const px=cx+s*64;stoneW(c,px-22,y+4,44,h-4,s);for(let k=-2;k<=2;k++)R(c,'#a0a0a8',px+k*8-3,y-4,6,8);P(c,'#4a6a8a',[px-3,y+6,px-3,y-16,px+12,y-10,px-3,y-4])}R(c,'#5a3a1a',cx-34,y+28,68,h-28);for(let i=0;i<5;i++)R(c,'rgba(0,0,0,.35)',cx-34+i*14,y+28,1.6,h-28);E(c,'#5a3a1a',cx,y+28,34,10);R(c,'#8a8a92',cx-42,y+14,84,10)},
 valhalla(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,94);R(c,X.lg(c,cx-80,0,cx+80,0,['#8a5e34','#5a3a1a','#3a2410']),cx-80,y+34,160,h-34);for(let i=0;i<9;i++)R(c,'rgba(0,0,0,.28)',cx-80+i*20,y+34,2,h-34);for(let i=0;i<9;i++){E(c,'#4a2a10',cx-76+i*19,y+52,9,9);E(c,i%2?'#e8c44a':'#c0392b',cx-76+i*19,y+52,7.4,7.4);E(c,'#fff4',cx-77+i*19,y+50,2.6,2.6)}
  P(c,X.lg(c,0,y-8,0,y+38,['#6a4a2a','#2a1808']),[cx-94,y+38,cx,y-8,cx+94,y+38]);L(c,'#3a2410',2,[cx-94,y+38,cx,y-8,cx+94,y+38]);for(let i=0;i<8;i++)L(c,'rgba(0,0,0,.3)',1,[cx-90+i*26,y+36,cx-40+i*11,y-4]);R(c,'#2a1808',cx-14,y+h-34,28,34);R(c,'#e8c44a',cx-1,y+h-18,2,2);L(c,'#d8c090',3,[cx-98,y+36,cx-110,y+20]);L(c,'#d8c090',3,[cx+98,y+36,cx+110,y+20])},
 jotun(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,76);P(c,X.lg(c,cx-44,0,cx+44,0,['#a8b0b8','#7a8088','#4a5058']),[cx-44,y+h,cx-34,y+36,cx-22,y+20,cx+22,y+20,cx+34,y+36,cx+44,y+h]);X.blocks(c,cx-30,y+40,60,h-40,['rgba(255,255,255,.07)','rgba(0,0,0,.12)'],8,5);E(c,X.rg(c,cx-6,y+2,2,26,['#b8c0c8','#8a9098','#5a6068']),cx,y+6,25,23);R(c,'#15151a',cx-14,y,8,6);R(c,'#15151a',cx+6,y,8,6);E(c,'#7ad8ff',cx-10,y+3,2,2);E(c,'#7ad8ff',cx+10,y+3,2,2);R(c,'#22222a',cx-8,y+14,16,3);R(c,'#e8e0cc',cx-6,y+14,2,3);R(c,'#e8e0cc',cx+2,y+14,2,3)},
 runes(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,82);E(c,'#a8b0b8',cx,y+h-14,86,19);E(c,'#cdd4da',cx,y+h-17,76,14);for(const [px,hh] of [[-60,58],[-30,76],[0,92],[30,72],[60,56]]){P(c,X.lg(c,cx+px-12,0,cx+px+12,0,['#9aa0a8','#6a7078','#3e444c']),[cx+px-12,y+h-10,cx+px-8,y+h-hh,cx+px+8,y+h-hh-4,cx+px+12,y+h-10]);L(c,'#7ad8ff',1.6,[cx+px-3,y+h-hh+8,cx+px-3,y+h-hh+22,cx+px+3,y+h-hh+16,cx+px+3,y+h-hh+30]);E(c,'rgba(120,216,255,.25)',cx+px,y+h-hh+18,9,13)}},
 minerd(c,x,y,w,h){const cx=x+w/2;SHW(c,cx,y+h-2,84);P(c,X.lg(c,cx-90,0,cx+90,0,['#8a6252','#6a4a3e','#3e2a22']),[cx-90,y+h,cx-60,y+8,cx-20,y-12,cx+30,y-8,cx+70,y+14,cx+92,y+h]);P(c,'rgba(255,220,190,.2)',[cx-90,y+h,cx-60,y+8,cx-44,y+2,cx-60,y+h]);for(let i=0;i<8;i++)E(c,'#e04a3a',cx-60+i*20,y+16+(i*13)%40,2.6,2.6);R(c,'#1a1008',cx-18,y+h-34,36,34);E(c,'#1a1008',cx,y+h-34,18,12);for(const s of [-1,1])R(c,'#6a4a22',cx+s*20-2,y+h-34,4,34);R(c,'#6a4a22',cx-22,y+h-36,44,4);R(c,'#e8c24a',cx+26,y+h-12,6,6)},
 mill2(c,x,y,w,h){LM.mill(c,x,y,w,h,'#f4dcec')},
 });
})();

/* ---------- estructuras: templo, faro, calavera, cráter, naufragio, ruinas ---------- */
const STHD={
 temple(c,x,y,w,h){const cx=x+w/2,X=Q;X.sh(c,cx,y+h-2,w*.58);
  for(let i=0;i<3;i++)X.rect(c,X.lg(c,0,y+h-8+i*0,0,y+h,['#d8ccaa','#a89c7c']),x+4-i*4,y+h-6-i*0-(2-i)*4,w-8+i*8,6);
  X.rect(c,X.lg(c,x,0,x+w,0,['#e8dcbc','#cfc2a0','#a89c7c']),x,y+h*.32,w,h*.56);
  for(let k=0;k<5;k++){const px=x+10+k*(w-30)/4;X.rect(c,X.lg(c,px,0,px+10,0,['#f4ecd2','#c8bc98','#8e8468']),px,y+h*.3,10,h*.6);X.rect(c,'#a89c7c',px-2,y+h*.3,14,4);X.rect(c,'#a89c7c',px-2,y+h*.86,14,4)}
  X.rect(c,'rgba(20,12,8,.7)',x+w/2-9,y+h*.5,18,h*.38);
  X.poly(c,X.lg(c,0,y-10,0,y+h*.32,['#d4503a','#a8321e','#6a1e12']),[x-12,y+h*.36,x+10,y+h*.12,x+w-10,y+h*.12,x+w+12,y+h*.36]);
  X.poly(c,X.lg(c,0,y-10,0,y+h*.14,['#e8624a','#b83a26']),[x+8,y+h*.14,cx,y-10,x+w-8,y+h*.14]);
  X.ln(c,'#e8c24a',2,[x-12,y+h*.36,x+10,y+h*.12,x+w-10,y+h*.12,x+w+12,y+h*.36]);X.ell(c,'#f0c040',cx,y-12,3.4,4.4);X.ell(c,'rgba(255,220,120,.3)',cx,y-12,9,9)},
 light(c,x,y,w,h){const cx=x+w/2,X=Q;X.sh(c,cx,y+h-2,w*.7);
  X.poly(c,X.lg(c,x,0,x+w,0,['#fff8ec','#e8e4d8','#a8a49a']),[x+6,y+h,x+w-6,y+h,x+w-20,y+14,x+20,y+14]);
  for(let k=0;k<3;k++){const t0=y+22+k*22,wl=(y2)=>6+(y2-(y+14))/(h-14)*0;X.poly(c,X.lg(c,x,0,x+w,0,['#e0553f','#c0392b','#7a2216']),[x+9+k*2,t0+10,x+w-9-k*2,t0+10,x+w-10-k*2,t0,x+10+k*2,t0])}
  X.rect(c,'#4a3a2a',x+18,y+12,w-36,4);X.rect(c,'#ffe27a',x+w/2-9,y+2,18,12);X.ell(c,X.rg(c,cx,y+8,1,40,['rgba(255,240,150,.8)','rgba(255,220,100,.25)','rgba(255,200,80,0)']),cx,y+8,40,26);
  X.poly(c,X.lg(c,0,y-14,0,y+3,['#8a3a22','#5a2212']),[cx-14,y+3,cx,y-14,cx+14,y+3]);X.rect(c,'#3a2410',cx-4,y+h-18,8,18)},
 skull(c,x,y,w,h){const cx=x+w/2,X=Q;X.sh(c,cx,y+h-2,w*.6);
  X.ell(c,X.rg(c,cx-w*.12,y+h*.3,2,w*.6,['#fffdf0','#e4dcc4','#a89c82']),cx,y+h*.45,w/2,h*.48);X.rect(c,X.lg(c,0,y+h*.6,0,y+h,['#e0d8c0','#9a8e74']),x+w*.25,y+h*.7,w*.5,h*.3);
  X.ell(c,'#15100a',x+w*.33,y+h*.45,w*.11,h*.12);X.ell(c,'#15100a',x+w*.67,y+h*.45,w*.11,h*.12);X.ell(c,'rgba(255,90,40,.7)',x+w*.33,y+h*.46,w*.04,h*.04);X.ell(c,'rgba(255,90,40,.7)',x+w*.67,y+h*.46,w*.04,h*.04);
  X.poly(c,'#15100a',[cx-3,y+h*.6,cx,y+h*.54,cx+3,y+h*.6]);for(let i=0;i<5;i++)X.rect(c,'#15100a',x+w*.28+i*w*.11,y+h*.8,1.6,h*.2)},
 crater(c,x,y,w,h){const cx=x+w/2,cy=y+h/2,X=Q;X.ell(c,X.rg(c,cx,cy,w*.3,w*.7,['#2a1812','#4a2a22','#2a1812']),cx,cy,w/2+12,h/2+10);X.ell(c,'#5a342a',cx,cy-2,w/2+4,h/2+2);X.ell(c,X.rg(c,cx,cy,2,w*.55,['#fff0a0','#ffb020','#e8541c','#a8300e']),cx,cy,w/2-6,h/2-6);for(let i=0;i<5;i++)X.ell(c,'rgba(255,240,160,.7)',cx+(i-2)*12,cy+((i*7)%9-4),3+i%2,2);X.ell(c,'rgba(255,120,30,.25)',cx,cy,w*.75,h*.7)},
 wreck(c,x,y,w,h){const X=Q;X.sh(c,x+w/2,y+h-2,w*.6);X.poly(c,X.lg(c,0,y,0,y+h,['#7a5a38','#4a2e18']),[x,y+h*.2,x+w,y+h*.1,x+w-14,y+h,x+14,y+h]);for(let k=0;k<6;k++)X.rect(c,'rgba(0,0,0,.3)',x+6,y+h*.3+k*h*.12,w-12,1.2);X.ell(c,'#2a1a0c',x+w*.6,y+h*.55,6,6);X.ln(c,'#4a3420',4,[x+w*.4,y+h*.2,x+w*.35,y-24]);X.poly(c,'rgba(220,210,180,.85)',[x+w*.35,y-20,x+w*.35+20,y-8,x+w*.35+4,y+4])},
 ruin(c,x,y,w,h){const X=Q;X.sh(c,x+w/2,y+h-2,w*.6);for(let k=0;k<w/16;k++){const hh=((k*7+x/16)%3+1)*10+6,px=x+k*16+1;X.rect(c,X.lg(c,px,0,px+14,0,['#c4c4bc','#8a8a84','#5a5a54']),px,y+h-hh,14,hh);X.rect(c,'#d2d2ca',px-1,y+h-hh,16,4);X.rect(c,'rgba(0,0,0,.2)',px,y+h-hh+8,14,1);X.ell(c,'#5a8a3a',px+7,y+h-hh,5,2)}}
};

/* ---------- edificios de ciudad y mina ---------- */
STHD.bld=function(c,x,y,w,h,s){const X=Q,b=s&&s.b||{c:['#a8321e','#e8dcc0'],ic:'🏠',n:''},cx=x+w/2,wc=ihx(b.c[1]&&b.c[1][0]=='#'&&b.c[1].length==7?b.c[1]:'#e8dcc0'),rc=ihx(b.c[0]&&b.c[0][0]=='#'&&b.c[0].length==7?b.c[0]:'#a8321e');
 X.sh(c,cx+3,y+h-1,w*.6);
 X.rect(c,X.lg(c,x,0,x+w,0,[irg(imx(wc,[255,250,230],.3)),irg(wc),irg(imx(wc,[30,20,50],.38))]),x+2,y+h*.38,w-4,h*.62);
 X.rect(c,'rgba(70,40,20,.5)',x+2,y+h*.38,w-4,3);X.rect(c,'rgba(70,40,20,.35)',x+2,y+h*.7,w-4,2);
 for(const px of [x+2,x+w-6])X.rect(c,'#6a4a2a',px,y+h*.38,4,h*.62);
 X.blocks(c,x+2,y+h*.84,w-4,h*.16,['#8a8478','#a29c8e','#78726a'],5,3);
 X.poly(c,X.lg(c,0,y-8,0,y+h*.42,[irg(imx(rc,[255,240,210],.25)),irg(rc),irg(imx(rc,[10,0,30],.5))]),[x-8,y+h*.44,x+w*.22,y+h*.04,x+w*.78,y+h*.04,x+w+8,y+h*.44]);
 for(let i=1;i<4;i++){const t=i/4;X.ln(c,'rgba(0,0,0,.22)',.9,[x-8+t*10,y+h*.44-t*h*.4,x+w+8-t*10,y+h*.44-t*h*.4])}
 for(let i=0;i<9;i++)X.ln(c,'rgba(0,0,0,.14)',.8,[x-6+i*(w+12)/8,y+h*.44,x+w*.22+i*(w*.56)/8,y+h*.05]);
 X.ln(c,'rgba(255,255,255,.3)',1.4,[x-8,y+h*.44,x+w*.22,y+h*.04,x+w*.78,y+h*.04]);X.rect(c,'#4a4046',x+w*.76,y-h*.1,7,h*.26);
 c.fillStyle=X.lg(c,0,y+h*.6,0,y+h,['#5a3a20','#2a1a10']);c.beginPath();c.moveTo(cx-7,y+h);c.lineTo(cx-7,y+h*.72);c.quadraticCurveTo(cx,y+h*.58,cx+7,y+h*.72);c.lineTo(cx+7,y+h);c.fill();X.rect(c,'#e8c24a',cx+3,y+h*.84,1.6,1.6);
 X.win(c,x+10,y+h*.52,10,10);X.win(c,x+w-20,y+h*.52,10,10);X.rect(c,'#6a4a2a',x+8,y+h*.52+11,14,2);X.rect(c,'#6a4a2a',x+w-22,y+h*.52+11,14,2);
 X.ln(c,'#4a3a2a',1.6,[cx+8,y+h*.5,cx+22,y+h*.5]);X.rect(c,'#f4e8c8',cx+12,y+h*.5,20,14);X.rect(c,'rgba(60,36,12,.7)',cx+12,y+h*.5,20,1.4);c.font='13px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#000';c.fillText(b.ic||'',cx+22,y+h*.5+8)};
STHD.mine=function(c,x,y,w,h){const X=Q,cx=x+w/2;X.sh(c,cx,y+h-2,w*.55);
 X.poly(c,X.lg(c,x,0,x+w,0,['#9a8a7a','#7a6a5a','#4e4238']),[x,y+h,x+w*.12,y+h*.3,x+w*.35,y+4,x+w*.65,y,x+w*.88,y+h*.28,x+w,y+h]);
 X.poly(c,'rgba(255,240,210,.22)',[x,y+h,x+w*.12,y+h*.3,x+w*.35,y+4,x+w*.3,y+h*.5,x+w*.14,y+h]);
 for(let i=0;i<7;i++)X.ell(c,'rgba(0,0,0,.2)',x+w*(.15+i*.11),y+h*(.3+(i*37%40)/100),4,2);
 c.fillStyle='#120c08';c.beginPath();c.moveTo(cx-22,y+h);c.lineTo(cx-22,y+h*.5);c.quadraticCurveTo(cx,y+h*.2,cx+22,y+h*.5);c.lineTo(cx+22,y+h);c.fill();
 for(const sx of [-1,1])X.rect(c,X.lg(c,cx+sx*22-3,0,cx+sx*22+3,0,['#9a6e3a','#4a2e14']),cx+sx*22-3,y+h*.46,6,h*.54);X.rect(c,'#7a5a30',cx-27,y+h*.42,54,6);X.ln(c,'#4a2e14',1,[cx-27,y+h*.46,cx+27,y+h*.46]);
 X.ln(c,'#3a3a40',1.6,[cx-6,y+h,cx-12,y+h+12]);X.ln(c,'#3a3a40',1.6,[cx+6,y+h,cx+12,y+h+12]);
 for(let i=0;i<4;i++)X.rect(c,'#5a3a1a',cx-14+i*0,y+h+1+i*3,28+i*2,1.8);
 X.rect(c,X.lg(c,cx+34,0,cx+56,0,['#7a7a82','#4a4a52']),cx+34,y+h-14,22,12);for(let i=0;i<5;i++)X.ell(c,i%2?'#e0a040':'#6a5a4a',cx+37+i*4,y+h-14,2.6,2);X.ell(c,'#1a1a1e',cx+38,y+h-1,2.4,2.4);X.ell(c,'#1a1a1e',cx+52,y+h-1,2.4,2.4);
 X.ln(c,'#4a3a2a',1.4,[cx-28,y+h*.42,cx-28,y+h*.62]);X.ell(c,'#ffd070',cx-28,y+h*.66,2.8,3.4);X.ell(c,'rgba(255,200,100,.3)',cx-28,y+h*.66,10,10);
 X.ln(c,'#6a4a2a',1.8,[x+w*.14,y+h*.56,x+w*.2,y+h*.46]);X.ln(c,'#8a8a92',2.4,[x+w*.12,y+h*.46,x+w*.24,y+h*.5])};

/* ============ v562 · INTERIOR DE LAS ISLAS EN ALTA CALIDAD ============
   Al desembarcar, la isla se pinta en 24 px/casilla (antes 16) con el mismo estilo suave del mapamundi:
   terreno pintado con costa, espuma, relieve y grano; hierba, flores y reflejos a mano; y cada casa, templo,
   monumento y árbol sale como un sprite con luz de arriba, contorno de tinta y sombra suave.
   Las posiciones, colisiones y el mapa de juego NO cambian: solo el dibujo de fondo (ISM.cv). */
const ISS=24,ISF=32/24;
const ihx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const imx=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const irg=(a,al)=>'rgba('+(a[0]|0)+','+(a[1]|0)+','+(a[2]|0)+','+(al==null?1:al)+')';

/* ---------- terreno: máscaras suaves + sombreado por píxel ---------- */
function isTerrHD(c,D,cf,pl){
 const SHR=10,Wd=FW*SHR,Ht=FH*SHR,N=IW*IH;
 const G=pl.g.map(ihx),SD=pl.s.map(ihx),WT=ihx(pl.w);
 const dock=new Set(D.dock.map(q=>q[1]*IW+q[0]));
 const mk=()=>new Float32Array(N),Lm=mk(),Sm=mk(),Pd=mk(),Lk=mk(),Pt=mk(),Pz=mk();
 for(let y=0;y<IH;y++)for(let x=0;x<IW;x++){const q=y*IW+x;
  if(D.lake&&D.lake[q]){Lm[q]=1;Lk[q]=1}
  if(D.g[q]&&!dock.has(q)){Lm[q]=1;if(D.sand[q])Sm[q]=1;if(D.padM[q])Pd[q]=1;if(D.path[q])Pt[q]=1}
  if(x>=D.plaza.x0&&x<=D.plaza.x1&&y>=D.plaza.y0&&y<=D.plaza.y1)Pz[q]=1}
 const blur=(a,n)=>{let s=a,t=new Float32Array(N);for(let it=0;it<n;it++){for(let y=0;y<IH;y++)for(let x=0;x<IW;x++){let v=0,w0=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=IW||Y>=IH)continue;const w=(dx&&dy)?1:(dx||dy)?2:4;v+=s[Y*IW+X]*w;w0+=w}t[y*IW+x]=v/w0}const z=s;s=t;t=z===a?new Float32Array(N):z}return s};
 const Lb=blur(Lm,2),Lb2=blur(Lm,6),Sb=blur(Sm,2),Pb=blur(Pd,1),Kb=blur(Lk,1),Tb=blur(Pt,1),Zb=blur(Pz,1);
 const samp=(a,fx,fy)=>{fx-=.5;fy-=.5;const x=Math.floor(fx),y=Math.floor(fy),tx=fx-x,ty=fy-y;
  const g0=(X,Y)=>(X<0||Y<0||X>=IW||Y>=IH)?0:a[Y*IW+X];
  return(g0(x,y)*(1-tx)+g0(x+1,y)*tx)*(1-ty)+(g0(x,y+1)*(1-tx)+g0(x+1,y+1)*tx)*ty};
 const sm=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
 const sc=document.createElement('canvas');sc.width=Wd;sc.height=Ht;const g=sc.getContext('2d'),im=g.createImageData(Wd,Ht),dd=im.data,rr0=rng(cf.seed+5),ph=[rr0()*6,rr0()*6,rr0()*6];
 const SHALLOW=[118,226,234],FOAM=[244,253,255],PATH=[208,178,124];
 for(let py=0,o=0;py<Ht;py++){const fy=py/SHR-OY;for(let px=0;px<Wd;px++,o+=4){const fx=px/SHR-OX;
  const a2=samp(Lb2,fx,fy);let r,gg,b;
  const wv=Math.sin(fx*2.7+fy*1.3)*Math.sin(fy*2.1-fx*.7);
  if(a2<.004){const f=1+wv*.022;r=WT[0]*f;gg=WT[1]*f;b=WT[2]*f}
  else{
   const a=samp(Lb,fx,fy),land=sm(.36,.64,a),sh=sm(.01,.5,a2);
   let wc=mix(WT,SHALLOW,sh*.6);const f0=1+wv*.035*(1-sh*.5);wc=[wc[0]*f0,wc[1]*f0,wc[2]*f0];
   const fm=Math.exp(-Math.pow((a-.27)/.075,2))*(.72+.28*Math.sin(fx*4.3+fy*3.1)),fm2=Math.exp(-Math.pow((a-.12)/.05,2))*.38*(.5+.5*Math.sin(fx*2.2-fy*2.9));
   wc=mix(wc,FOAM,Math.min(1,fm*.9+fm2));
   if(land<=0){r=wc[0];gg=wc[1];b=wc[2]}
   else{
    const nz=(Math.sin(fx*.35+ph[0])+Math.sin(fy*.43+fx*.17+ph[1])+Math.sin((fx+fy)*.23+ph[2]))/3,
     nz2=Math.sin(fx*1.3+ph[1])*Math.sin(fy*1.1+ph[2]),gr=((px*374761393+py*668265263)>>>7&15)/15-.5;
    let col=mix(mix(G[0],G[1],sm(-.4,.4,nz)),G[2%G.length],sm(.3,.9,Math.abs(nz)));
    const pd=sm(.35,.65,samp(Pb,fx,fy));
    if(pd>0){let fc;
     if(cf.fld=='paddy'){const s=Math.floor(fy/1.1)%2;fc=s?[140,205,95]:[118,190,80];if(Math.abs(Math.sin(fy*2.85))>.93)fc=mix(fc,[160,225,235],.5)}
     else if(cf.fld=='tea')fc=(Math.floor((fx+Math.sin(fy*1.3)*.3)/.9)%2)?[70,130,60]:[56,112,48];
     else if(cf.fld=='flor')fc=((px*7+py*13)%9<2)?[232,90,160]:[118,86,138];
     else fc=(((px/7)|0)+((py/7)|0))%2?[142,106,60]:[128,96,54];
     col=mix(col,fc,pd*.88)}
    const sa=sm(.25,.75,samp(Sb,fx,fy));
    if(sa>0){let sc2=mix(SD[0],SD[1],sm(-.3,.3,nz));const wet=1-sm(.5,.9,a);sc2=mix(sc2,[sc2[0]*.78,sc2[1]*.76,sc2[2]*.72],wet*.7);col=mix(col,sc2,sa)}
    const lw=sm(.3,.62,samp(Kb,fx,fy));
    if(lw>0){let lc;
     if(cf.lake=='lava'){const q=Math.sin(fx*1.7+fy*2.3)+Math.sin(fx*.8-fy*1.4);lc=q>.9?[255,214,80]:q>.1?[250,130,32]:[200,64,26]}
     else if(cf.lake){const q=Math.sin(fx*1.7+fy*2.3)+Math.sin(fx*.8-fy*1.4);lc=q>.9?[236,232,96]:q>.1?[204,206,52]:[168,178,42]}
     else{const v=1+Math.sin(fx*2.1+fy*1.3)*.06;lc=[Math.min(255,WT[0]*v),Math.min(255,WT[1]*v),Math.min(255,WT[2]*v)]}
     col=mix(col,lc,lw)}
    const pt=sm(.3,.6,samp(Tb,fx,fy));
    if(pt>0){const pc=mix(PATH,[188,158,108],sm(-.5,.5,nz2)*.35);col=mix(col,pc,pt*.92)}
    const pz=sm(.4,.7,samp(Zb,fx,fy));
    if(pz>0){const gx=((fx-D.plaza.x0)/3)%1,gy2=((fy-D.plaza.y0)/3)%1,cell=(Math.floor((fx-D.plaza.x0)/3)+Math.floor((fy-D.plaza.y0)/3))&1;const hs=(((Math.floor((fx-D.plaza.x0)/3)*73856093)^(Math.floor((fy-D.plaza.y0)/3)*19349663))&15)/15;const pb=mix(SD[0],[214,188,138],.3);let z=mix(cell?mix(pb,[255,240,200],.08):mix(pb,[0,0,0],.04),mix(pb,[40,24,10],.2),hs*.5);if(gx<.06||gy2<.06)z=mix(z,[40,24,10],.3);else if(gx<.12||gy2<.12)z=mix(z,[255,240,200],.25);else if(gx>.9||gy2>.9)z=mix(z,[150,120,76],.3);col=mix(col,z,pz*.94)}
    const gy=samp(Lb,fx,fy+.9)-samp(Lb,fx,fy-.9),gx2=samp(Lb,fx+.9,fy)-samp(Lb,fx-.9,fy);
    let f=1+nz*.06+nz2*.035+gr*(pt>.3?.025:.07)+(gy*.34-gx2*.12);const ol=Math.exp(-Math.pow((a-.5)/.09,2));f*=1-.40*ol;
    const lr=Math.min(255,col[0]*f),lg=Math.min(255,col[1]*f),lb=Math.min(255,col[2]*f);
    r=wc[0]+(lr-wc[0])*land;gg=wc[1]+(lg-wc[1])*land;b=wc[2]+(lb-wc[2])*land}}
  dd[o]=r;dd[o+1]=gg;dd[o+2]=b;dd[o+3]=255}}
 g.putImageData(im,0,0);
 c.imageSmoothingEnabled=true;try{c.imageSmoothingQuality='high'}catch(e){}
 c.drawImage(sc,0,0,FW*ISS,FH*ISS);sc.width=sc.height=0;
 return{Lb,Lb2,samp}}

/* ---------- detalles a mano sobre el terreno: hierba, arena, reflejos, grano ---------- */
function isDetHD(c,D,cf,pl,M){
 const K=ISS,rt=rng(cf.seed+41),dock=new Set(D.dock.map(q=>q[1]*IW+q[0])),pz=D.plaza,G=pl.g.map(ihx);
 const dkc=irg(imx(G[1],[8,40,30],.45),.55),ltc=irg(imx(G[0],[236,255,160],.5),.6);
 const blade=(x,y,s)=>{const h=(3.2+rt()*3.4)*s,dx=(rt()-.5)*3*s;return[x,y,x+dx*.45,y-h*.62,x+dx,y-h]};
 const P1=[],P2=[],PS=[];
 for(let y=0;y<IH;y++)for(let x=0;x<IW;x++){const i=y*IW+x;if(!D.g[i]||dock.has(i)||D.padM[i]||D.path[i]||(D.lake&&D.lake[i]))continue;
  const inPz=x>=pz.x0&&x<=pz.x1&&y>=pz.y0&&y<=pz.y1;
  if(D.sand[i]){if(rt()<.55){PS.push([(x+OX+rt())*K,(y+OY+rt())*K,rt()<.5])}continue}
  if(inPz)continue;
  const n=rt()<.35?3:rt()<.7?2:1;
  for(let t=0;t<n;t++){const X=(x+OX+rt())*K,Y=(y+OY+rt())*K,s=K/16;const arr=rt()<.55?P1:P2;
   for(let b=-1;b<=1;b++)arr.push(blade(X+b*1.6*s,Y+(b?0:-.6),s))}}
 c.lineCap='round';
 for(const [arr,col,w] of [[P1,dkc,1.5],[P2,ltc,1.3]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(const b of arr){c.moveTo(b[0],b[1]);c.quadraticCurveTo(b[2],b[3],b[4],b[5])}c.stroke()}
 c.fillStyle='rgba(120,92,48,.30)';c.beginPath();for(const p of PS){c.moveTo(p[0]+1,p[1]);c.arc(p[0],p[1],p[2]?1.1:.7,0,6.3)}c.fill();
 c.fillStyle='rgba(255,250,225,.40)';c.beginPath();for(const p of PS){if(p[2]){c.moveTo(p[0]+3.4,p[1]-1);c.arc(p[0]+2.6,p[1]-1.4,.8,0,6.3)}}c.fill();
 if(cf.ripple){c.strokeStyle='rgba(150,110,50,.30)';c.lineWidth=1.8;const rr=rng(cf.seed+55);c.beginPath();for(let k=0;k<420;k++){const x=Math.floor(rr()*IW),y=Math.floor(rr()*IH);if(!D.g[y*IW+x]||D.sand[y*IW+x])continue;const X=(x+OX)*K+K*.5,Y=(y+OY)*K+K*.85;c.moveTo(X+K*.6,Y);c.arc(X,Y,K*.6,3.6,5.8)}c.stroke()}
 /* reflejos del mar: rayitas cerca de la costa y en mar abierto */
 const rw=rng(cf.seed+63);c.strokeStyle='rgba(255,255,255,.34)';c.lineWidth=1.4;c.beginPath();
 for(let k=0;k<1100;k++){const fx=rw()*FW,fy=rw()*FH,a=M.samp(M.Lb,fx-OX,fy-OY);if(a>.12)continue;const X=fx*K,Y=fy*K,L=(2+rw()*5)*K/16;c.moveTo(X,Y);c.lineTo(X+L,Y+(rw()-.5)*1.2)}
 c.stroke();
 c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=1;c.beginPath();
 for(let k=0;k<900;k++){const fx=rw()*FW,fy=rw()*FH,a=M.samp(M.Lb,fx-OX,fy-OY);if(a>.02)continue;const X=fx*K,Y=fy*K;c.moveTo(X,Y);c.quadraticCurveTo(X+K*.2,Y-K*.12,X+K*.45,Y)}
 c.stroke();
 /* grano fino de pintura */
 const gn=document.createElement('canvas');gn.width=gn.height=128;const gg=gn.getContext('2d'),gi=gg.createImageData(128,128),rg=rng(cf.seed+77);
 for(let i=0;i<gi.data.length;i+=4){const v=rg();if(v<.5){gi.data[i]=gi.data[i+1]=gi.data[i+2]=255;gi.data[i+3]=v*2*16}else{gi.data[i]=gi.data[i+1]=gi.data[i+2]=0;gi.data[i+3]=(v-.5)*2*16}}
 gg.putImageData(gi,0,0);c.fillStyle=c.createPattern(gn,'repeat');c.fillRect(0,0,FW*K,FH*K)}

/* ---------- muelle de madera con volumen ---------- */
function isDockHD(c,D){
 const dk=new Set(D.dock.map(q=>q[1]*IW+q[0])),S=16;
 c.fillStyle='rgba(0,40,60,.30)';for(const [x,y] of D.dock)c.fillRect(x*S+3,y*S+4,S,S);
 for(const [x,y] of D.dock){const X=x*S,Y=y*S,ev=y%2;
  const g=c.createLinearGradient(X,Y,X,Y+S);g.addColorStop(0,ev?'#b98246':'#c28c4e');g.addColorStop(1,ev?'#98682f':'#a37035');c.fillStyle=g;c.fillRect(X,Y,S,S);
  c.fillStyle='rgba(255,230,170,.22)';c.fillRect(X,Y,S,1.4);
  c.fillStyle='rgba(50,24,8,.55)';c.fillRect(X,Y+S-1.6,S,1.6);
  c.fillStyle='rgba(60,30,10,.28)';for(let k=0;k<4;k++)c.fillRect(X+((k*5+y*3)%S),Y+3+((k*7+x)%9),3,1);
  c.fillStyle='rgba(40,20,6,.7)';c.fillRect(X+2,Y+3,1.4,1.4);c.fillRect(X+S-3.4,Y+3,1.4,1.4);c.fillRect(X+2,Y+S-5,1.4,1.4);c.fillRect(X+S-3.4,Y+S-5,1.4,1.4);
  if(!dk.has(y*IW+x-1)){c.fillStyle='#5a3a1a';c.fillRect(X,Y,2,S)}
  if(!dk.has(y*IW+x+1)){c.fillStyle='#5a3a1a';c.fillRect(X+S-2,Y,2,S)}}
 const post=(x,y)=>{c.fillStyle='rgba(0,30,50,.35)';c.beginPath();c.ellipse(x+2,y+3,4.4,2.2,0,0,6.3);c.fill();const g=c.createRadialGradient(x-1,y-1,.5,x,y,4);g.addColorStop(0,'#a07040');g.addColorStop(1,'#4a2e14');c.fillStyle=g;c.beginPath();c.arc(x,y,3.4,0,6.3);c.fill();c.strokeStyle='rgba(20,10,4,.8)';c.lineWidth=.9;c.stroke()};
 for(let y=D.ymax+1;y<=D.ymax+7;y+=2){post(48*S-1,y*S+2);post(52*S+1,y*S+2)}}

/* ---------- sprite con luz de arriba y contorno de tinta ---------- */
function isSpr(c,bx,by,bw,bh,l0,l1,fn){
 const k=ISS/16,W=Math.max(2,Math.ceil(bw*k)),H=Math.max(2,Math.ceil(bh*k));
 const sp=document.createElement('canvas');sp.width=W;sp.height=H;const g=sp.getContext('2d');
 g.setTransform(k,0,0,k,-bx*k,-by*k);fn(g);g.setTransform(1,0,0,1,0,0);
 g.globalCompositeOperation='source-atop';
 const y0=(l0-by)*k,y1=(l1-by)*k;
 const gr=g.createLinearGradient(0,y0,0,Math.max(y0+2,y1));gr.addColorStop(0,'rgba(255,246,208,.26)');gr.addColorStop(.45,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(26,12,44,.30)');g.fillStyle=gr;g.fillRect(0,0,W,H);
 const gl=g.createLinearGradient(0,0,W,0);gl.addColorStop(0,'rgba(255,240,200,.14)');gl.addColorStop(.5,'rgba(255,255,255,0)');gl.addColorStop(1,'rgba(20,10,44,.16)');g.fillStyle=gl;g.fillRect(0,0,W,H);
 g.globalCompositeOperation='source-over';
 const ol=document.createElement('canvas');ol.width=W;ol.height=H;const o=ol.getContext('2d');o.drawImage(sp,0,0);{const id=o.getImageData(0,0,W,H),dt=id.data;for(let q=3;q<dt.length;q+=4)dt[q]=dt[q]>150?255:0;o.putImageData(id,0,0)}o.globalCompositeOperation='source-in';o.fillStyle='rgba(30,18,12,.9)';o.fillRect(0,0,W,H);
 const d=1.5/k;
 for(const [ox,oy] of [[-1,0],[1,0],[0,-1],[0,1],[-.7,-.7],[.7,-.7],[-.7,.7],[.7,.7]])c.drawImage(ol,bx+ox*d,by+oy*d,bw,bh);
 c.drawImage(sp,bx,by,bw,bh);sp.width=sp.height=0;ol.width=ol.height=0}

/* ---------- árboles nuevos (cada tipo con volumen, hojas y brillos) ---------- */
function isTreeHD(g,tk,px,py,rr,sd,pl){
 const G=pl.g.map(ihx),base=G[(rr*3|0)%3];
 const lt=imx(base,[236,255,150],.46),mid=imx(base,[190,250,150],.14),dk=imx(base,[6,34,28],.55);
 const ball=(x,y,r,c1,c2,c3)=>{const gr=g.createRadialGradient(x-r*.36,y-r*.42,r*.06,x,y,r);gr.addColorStop(0,irg(c1));gr.addColorStop(.55,irg(c2));gr.addColorStop(1,irg(c3));g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,6.3);g.fill()};
 const sz=.88+rr*.3;g.save();g.translate(px,py+8);g.scale(sz,sz);g.translate(-px,-py-8);
 const jit=(n,k)=>((Math.sin(rr*97.3+n*12.9898+k)*43758.5453)%1+1)%1;
 if(tk=='rock'){
  const c1=rr<.5?[150,124,110]:[132,108,94];
  g.fillStyle=irg(imx(c1,[20,10,10],.4));g.beginPath();g.moveTo(px-11,py+8);g.lineTo(px-8,py-4);g.lineTo(px-1,py-10);g.lineTo(px+8,py-6);g.lineTo(px+11,py+2);g.lineTo(px+10,py+8);g.closePath();g.fill();
  g.fillStyle=irg(imx(c1,[255,235,210],.30));g.beginPath();g.moveTo(px-8,py-4);g.lineTo(px-1,py-10);g.lineTo(px+2,py-3);g.lineTo(px-5,py+4);g.lineTo(px-11,py+8);g.closePath();g.fill();
  g.fillStyle=irg(imx(c1,[10,8,20],.38));g.beginPath();g.moveTo(px+2,py-3);g.lineTo(px+8,py-6);g.lineTo(px+11,py+2);g.lineTo(px+10,py+8);g.lineTo(px-1,py+8);g.closePath();g.fill();
  g.strokeStyle='rgba(20,10,10,.45)';g.lineWidth=.8;g.beginPath();g.moveTo(px-5,py+4);g.lineTo(px+2,py-3);g.lineTo(px-1,py-10);g.stroke();
  g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(px-3.4,py-6,2.2,1,-.5,0,6.3);g.fill();
 }else if(tk=='burnt'){
  g.strokeStyle='#150f0c';g.lineCap='round';g.lineWidth=3.2;g.beginPath();g.moveTo(px,py+9);g.quadraticCurveTo(px+1.6,py,px+.6,py-8);g.stroke();
  g.lineWidth=2;g.beginPath();g.moveTo(px+.8,py-2);g.quadraticCurveTo(px-3,py-6,px-7,py-9);g.moveTo(px+.8,py-5);g.quadraticCurveTo(px+4,py-8,px+7,py-12);g.moveTo(px-2.6,py-6);g.lineTo(px-4,py-11);g.stroke();
  g.strokeStyle='rgba(120,100,90,.5)';g.lineWidth=.8;g.beginPath();g.moveTo(px-.8,py+8);g.lineTo(px-.2,py-6);g.stroke();
  if(rr>.4){const em=(x,y)=>{const gr=g.createRadialGradient(x,y,0,x,y,4);gr.addColorStop(0,'rgba(255,220,100,.95)');gr.addColorStop(.4,'rgba(255,120,30,.55)');gr.addColorStop(1,'rgba(255,60,0,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,4,0,6.3);g.fill()};em(px-7,py-9);if(rr>.7)em(px+7,py-12)}
 }else if(tk=='cactus'){
  const arm=(x0,y0,x1,y1,w)=>{g.strokeStyle='#2f7a38';g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y0);g.lineTo(x1,y1);g.stroke();g.strokeStyle='#58b05a';g.lineWidth=w*.4;g.beginPath();g.moveTo(x0,y0-.6);g.lineTo(x1-.6,y0-.6);g.lineTo(x1-.6,y1);g.stroke()};
  g.strokeStyle='#2f7a38';g.lineWidth=5.4;g.lineCap='round';g.beginPath();g.moveTo(px,py+8);g.lineTo(px,py-10);g.stroke();g.strokeStyle='#58b05a';g.lineWidth=2;g.beginPath();g.moveTo(px-1,py+7);g.lineTo(px-1,py-9);g.stroke();
  arm(px,py-1,px-6,py-7,3.2);arm(px,py-4,px+6,py-9,3.2);
  g.fillStyle='#f0a0c0';g.beginPath();g.arc(px,py-11,1.6,0,6.3);g.fill();
 }else if(tk=='mangrove'){
  g.strokeStyle='#5a4024';g.lineWidth=1.5;g.lineCap='round';for(let t=-3;t<=3;t++){g.beginPath();g.moveTo(px+t*3,py+9);g.quadraticCurveTo(px+t*1.6,py+1,px+t*.4,py-3);g.stroke()}
  ball(px,py-5,8.6,lt,imx(base,[30,120,90],.3),dk);ball(px-5,py-3,5.6,mid,base,dk);ball(px+5,py-3.4,5.8,mid,base,dk);ball(px-1,py-8,5.4,lt,mid,base);
 }else if(tk=='bamboo'){
  for(let k=-1;k<=1;k++){const x=px+k*5,top=py-14-(k?0:3)+k*1.5;const gr=g.createLinearGradient(x-2,0,x+2,0);gr.addColorStop(0,'#9ad060');gr.addColorStop(.5,'#6ab04c');gr.addColorStop(1,'#3e7a2c');g.fillStyle=gr;g.fillRect(x-1.7,top,3.4,py+9-top);g.fillStyle='rgba(30,70,20,.7)';for(let n=0;n<3;n++)g.fillRect(x-1.7,top+4+n*6,3.4,.9);
   g.fillStyle='#58b83e';for(let n=0;n<4;n++){const s=n%2?1:-1;g.beginPath();g.ellipse(x+s*3.2,top+1+n*1.8,3.6,1.1,s*.5,0,6.3);g.fill()}}
 }else if(tk=='pine'){
  g.fillStyle='#5a3a1c';g.fillRect(px-1.4,py+2,2.8,7);
  const pc=imx(base,[18,76,66],.6);
  for(let t=0;t<4;t++){const y0=py+3-t*5.6,w=10.5-t*1.9,top=y0-8;const gr=g.createLinearGradient(px-w,0,px+w,0);gr.addColorStop(0,irg(imx(pc,[200,255,200],.28)));gr.addColorStop(.5,irg(pc));gr.addColorStop(1,irg(imx(pc,[6,30,30],.55)));g.fillStyle=gr;g.beginPath();g.moveTo(px,top);g.quadraticCurveTo(px-w*.5,y0-4,px-w,y0);g.quadraticCurveTo(px,y0+2,px+w,y0);g.quadraticCurveTo(px+w*.5,y0-4,px,top);g.fill()}
 }else if(sd||tk=='palm'){
  g.strokeStyle='#8a6532';g.lineCap='round';g.lineWidth=3.2;g.beginPath();g.moveTo(px-1,py+9);g.quadraticCurveTo(px+3,py-1,px+1.6,py-10);g.stroke();
  g.strokeStyle='rgba(60,36,12,.45)';g.lineWidth=.8;for(let n=0;n<4;n++){g.beginPath();g.moveTo(px-1.8+n*.8,py+6-n*4.4);g.lineTo(px+.6+n*.8,py+5-n*4.4);g.stroke()}
  const hx=px+1.6,hy=py-10;
  for(let t=0;t<7;t++){const an=-3.14+t*.52+jit(t,1)*.2,L=9+jit(t,2)*3;const ex=hx+Math.cos(an)*L,ey=hy+Math.sin(an)*L*.5+L*.4;
   g.fillStyle=t%2?'#2f8f3e':'#46ac4c';g.beginPath();g.moveTo(hx,hy);g.quadraticCurveTo(hx+Math.cos(an)*L*.5,hy+Math.sin(an)*L*.5-3.4,ex,ey);g.quadraticCurveTo(hx+Math.cos(an)*L*.55,hy+Math.sin(an)*L*.45-.4,hx,hy);g.fill();
   g.strokeStyle='rgba(220,255,170,.45)';g.lineWidth=.7;g.beginPath();g.moveTo(hx,hy);g.quadraticCurveTo(hx+Math.cos(an)*L*.5,hy+Math.sin(an)*L*.5-2,ex,ey);g.stroke()}
  g.fillStyle='#6a4420';g.beginPath();g.arc(hx-1.2,hy+1.4,1.5,0,6.3);g.arc(hx+1.4,hy+1.6,1.5,0,6.3);g.fill();
 }else{
  g.fillStyle='#5a3a1c';g.beginPath();g.moveTo(px-2.6,py+9);g.quadraticCurveTo(px-1.2,py+2,px-1.6,py-3);g.lineTo(px+1.6,py-3);g.quadraticCurveTo(px+1.2,py+2,px+2.8,py+9);g.closePath();g.fill();
  g.fillStyle='rgba(255,220,160,.28)';g.fillRect(px-1.4,py+1,.9,7);
  ball(px+.6,py-2,9.6,dk,dk,dk);ball(px-4.6,py-3.6,6.5,mid,base,dk);ball(px+4.8,py-3.2,6.3,mid,base,dk);ball(px-.4,py-7.4,7.3,lt,mid,base);ball(px-.6,py-2.4,6.4,mid,base,dk);
  for(let n=0;n<9;n++){const an=jit(n,3)*6.28,d=jit(n,4)*6.4;g.fillStyle=irg(lt,.55);g.beginPath();g.ellipse(px+Math.cos(an)*d-.6,py-4.6+Math.sin(an)*d*.8,1.3,.8,an,0,6.3);g.fill()}
  for(let n=0;n<4;n++){const an=jit(n,7)*6.28,d=jit(n,8)*6;g.fillStyle=irg(dk,.4);g.beginPath();g.ellipse(px+Math.cos(an)*d+.4,py-1.2+Math.sin(an)*d*.7,1.4,.8,an,0,6.3);g.fill()}
  g.strokeStyle='rgba(255,255,225,.4)';g.lineWidth=.9;g.beginPath();g.arc(px-.6,py-7.4,5.4,3.5,4.9);g.stroke();
 }
 g.restore()}

/* ---------- objetos de la isla (casas, monumentos, árboles, puestos) ---------- */
function isObjHD(c,D,cf,pl){
 const S2=16,r=rng(77+cf.seed),dockC=null;
 
 if(cf.extra=='stalls'){const cl=['#d94a3a','#e8a020','#3a8ad9','#3aa860','#9a4ad9','#e8e0c0'];for(let k=0;k<6;k++){const sx=(43+k*2.6)*S2,sy=(k%2?55:53)*S2;c.fillStyle='rgba(0,0,0,.2)';c.fillRect(sx+3,sy+S2*1.6,S2*2,6);c.fillStyle=cl[k];c.fillRect(sx,sy,S2*2.2,S2*.8);c.fillStyle='#fff';for(let j=0;j<4;j++)c.fillRect(sx+j*8,sy,4,S2*.8);c.fillStyle='#8a6a3a';c.fillRect(sx+2,sy+S2*.8,3,S2*.8);c.fillRect(sx+S2*2-2,sy+S2*.8,3,S2*.8);c.fillStyle='#d8b060';c.fillRect(sx+4,sy+S2*1.1,S2*1.6,5)}}
 isDockHD(c,D);
 
 {const A=ISART[cf.seed],kinds=A?A[2]:['tuft','flower'],r3=rng(cf.seed+9),dk=new Set(D.dock.map(q=>q[1]*IW+q[0])),nearS=(x,y)=>D.st.some(q=>x>=q.x-1&&x<=q.x+q.w&&y>=q.y-1&&y<=q.y+q.h),pl2=D.plaza;let n=0;
  for(let t=0;t<2600&&n<340;t++){const x=3+((r3()*(IW-6))|0),y=3+((r3()*(IH-6))|0),i=y*IW+x;if(D.g[i]!=1||D.path[i]||dk.has(i)||nearS(x,y)||(x>=pl2.x0&&x<=pl2.x1&&y>=pl2.y0&&y<=pl2.y1))continue;const rr=r3(),sd=D.sand[i];let k=kinds[(r3()*kinds.length)|0];if(sd&&!['shell','star','pebble','bone','plank','crate','shard','ash','snowm','icesh','sulf'].includes(k))k=r3()<.5?'shell':'pebble';if(!DC[k])continue;if(sd&&(k=='shell'||k=='star')&&cf.tk=='ice')k='icesh';DC[k](c,x*S2+3+((r3()*10)|0),y*S2+4+((r3()*9)|0),rr);n++}}
 
 const DRAWST=(s,c)=>{const x=s.x*S2,y=s.y*S2,w=s.w*S2,h=s.h*S2;{const A=ISART[cf.seed],ov=ISLM_OVR[cf.seed]!==undefined?ISLM_OVR[cf.seed]:(A&&A[1]),f=ov&&LM[ov];if(f&&s.k!='bld'&&s.k!='house'&&s.k!='wreck'&&s.k!='ruin'&&s.k!='crater'&&s.k!='temple'&&!(s.k=='skull'&&ISLM_OVR[cf.seed]===undefined)&&!(s.k=='light'&&ISLM_OVR[cf.seed]===undefined)||s.k=='lm'&&f){c.save();f(c,x,y,w,h);c.restore();return}if(s.k=='house'){const A=ISART[cf.seed];hutHD(c,A?A[0]:'thatch',x,y,w,h,(s.x+s.y)%5,cf.pal);return}}c.fillStyle='rgba(0,0,0,.3)';c.fillRect(x+4,y+h-4,w,10);
  if(s.k=='light'){c.fillStyle='#e8e4d8';c.beginPath();c.moveTo(x+6,y+h);c.lineTo(x+w-6,y+h);c.lineTo(x+w-20,y+14);c.lineTo(x+20,y+14);c.fill();c.fillStyle='#c0392b';for(let k=0;k<3;k++)c.fillRect(x+10+k*2,y+22+k*22,w-20-k*4,10);c.fillStyle='#ffd666';c.fillRect(x+w/2-9,y+2,18,14);c.fillStyle='#6a2a1a';c.beginPath();c.moveTo(x+w/2-14,y+2);c.lineTo(x+w/2,y-12);c.lineTo(x+w/2+14,y+2);c.fill()}
  else if(s.k=='ruin'){c.fillStyle='#8a8a84';for(let k=0;k<s.w;k++){const hh=(k*7+s.x)%3+1;c.fillRect(x+k*S2+1,y+h-hh*10-6,S2-2,hh*10+6);c.fillStyle='#a0a09a';c.fillRect(x+k*S2+1,y+h-hh*10-6,S2-2,4);c.fillStyle='#8a8a84'}c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x,y+h-3,w,3)}
  else if(s.k=='wreck'){c.fillStyle='rgba(0,0,0,.28)';c.fillRect(x+4,y+h-2,w,8);c.fillStyle='#5a3a22';c.beginPath();c.moveTo(x,y+h*.2);c.lineTo(x+w,y+h*.1);c.lineTo(x+w-14,y+h);c.lineTo(x+14,y+h);c.fill();c.fillStyle='#7a5a38';for(let k=0;k<6;k++)c.fillRect(x+10+k*(w-20)/6,y+h*.2,4,h*.75);c.fillStyle='#3a2410';c.fillRect(x+w/2-3,y-20,6,h*.4+20);c.fillStyle='#d8d0b8';c.beginPath();c.moveTo(x+w/2+3,y-16);c.lineTo(x+w/2+26,y-2);c.lineTo(x+w/2+3,y+4);c.fill()}
  else if(s.k=='skull'){c.fillStyle='rgba(0,0,0,.3)';c.fillRect(x+4,y+h-4,w,10);c.fillStyle='#d8d4c0';c.beginPath();c.ellipse(x+w/2,y+h*.45,w/2,h*.48,0,0,6.3);c.fill();c.fillRect(x+w*.25,y+h*.7,w*.5,h*.3);c.fillStyle='#15100a';c.beginPath();c.ellipse(x+w*.33,y+h*.45,16,19,0,0,6.3);c.fill();c.beginPath();c.ellipse(x+w*.67,y+h*.45,16,19,0,0,6.3);c.fill();c.fillRect(x+w/2-12,y+h*.72,24,h*.28);c.fillStyle='#bdb8a2';for(let k=0;k<4;k++)c.fillRect(x+w*.3+k*(w*.4/4),y+h*.8,8,h*.2)}
  else if(s.k=='bld'){const b=s.b,rc=cf.rc||b.c;c.fillStyle=b.c[1];c.fillRect(x,y+h*.35,w,h*.65);c.fillStyle=rc[0];c.beginPath();c.moveTo(x-6,y+h*.4);c.lineTo(x+w/2,y-4);c.lineTo(x+w+6,y+h*.4);c.fill();c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.moveTo(x-6,y+h*.4);c.lineTo(x+w/2,y-4);c.lineTo(x+w/2+22,y+h*.18);c.lineTo(x+6,y+h*.4);c.fill();c.fillStyle='#3a2a1a';c.fillRect(x+w/2-8,y+h*.62,16,h*.38);c.fillStyle='#a8d8f0';c.fillRect(x+10,y+h*.5,12,10);c.fillRect(x+w-22,y+h*.5,12,10);c.font='20px sans-serif';c.textAlign='center';c.fillText(b.ic,x+w/2,y+h*.32);c.font='bold 11px sans-serif';c.fillStyle='#fff';c.strokeStyle='rgba(0,0,40,.8)';c.lineWidth=3;c.strokeText(b.n,x+w/2,y+h+14);c.fillText(b.n,x+w/2,y+h+14)}
  else if(s.k=='crater'){c.fillStyle='#4a2a22';c.beginPath();c.ellipse(x+w/2,y+h/2,w/2+10,h/2+8,0,0,6.3);c.fill();c.fillStyle='#e8541c';c.beginPath();c.ellipse(x+w/2,y+h/2,w/2-6,h/2-6,0,0,6.3);c.fill();c.fillStyle='#ffb020';c.beginPath();c.ellipse(x+w/2,y+h/2,w/3,h/3,0,0,6.3);c.fill();c.fillStyle='#fff2a0';c.beginPath();c.ellipse(x+w/2,y+h/2,w/7,h/7,0,0,6.3);c.fill()}
  else if(s.k=='temple'){c.fillStyle='#cfc2a0';c.fillRect(x,y+h*.3,w,h*.7);c.fillStyle='#b8aa86';for(let k=0;k<5;k++)c.fillRect(x+8+k*(w-24)/4,y+h*.3,10,h*.7);c.fillStyle='#a8321e';c.beginPath();c.moveTo(x-10,y+h*.34);c.lineTo(x+w/2,y-8);c.lineTo(x+w+10,y+h*.34);c.fill();c.fillStyle='#e0d6b8';for(let k=0;k<5;k++)c.fillRect(x+w*.2,y+h-4-k*3,w*.6,3);c.fillStyle='#2a1a0c';c.fillRect(x+w/2-12,y+h*.55,24,h*.45)}
  else{c.fillStyle='#7a5a3a';c.fillRect(x,y+20,w,h-20);c.fillStyle='#4a3420';c.fillRect(x+w/2-22,y+34,44,h-34);c.fillStyle='#15100a';c.fillRect(x+w/2-16,y+42,32,h-42);c.fillStyle='#6a4a2a';c.fillRect(x+w/2-26,y+30,52,6);c.fillStyle='#8a5a30';for(let k=0;k<5;k++)c.fillRect(x+k*(w/5)+4,y+8,14,14)}};
 
 const DRAWTR=([x,y,sd,rr],c)=>{const px=x*S2+8,py=y*S2+8;c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(px+2,py+8,11,5,0,0,6.3);c.fill();
  if(cf.tk=='rock'){c.fillStyle=rr<.5?'#8a6a5a':'#7a5a4a';c.beginPath();c.moveTo(px-11,py+8);c.lineTo(px-7,py-5);c.lineTo(px+2,py-9);c.lineTo(px+10,py-2);c.lineTo(px+11,py+8);c.fill();c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.moveTo(px-6,py-4);c.lineTo(px+2,py-8);c.lineTo(px+4,py-3);c.fill();if(rr>.8){c.fillStyle='#c0392b';c.fillRect(px-2,py-1,4,4)}}
  else if(cf.tk=='anchor'){c.strokeStyle='#4a4a52';c.lineWidth=4;c.beginPath();c.moveTo(px,py-12);c.lineTo(px,py+8);c.moveTo(px-7,py-6);c.lineTo(px+7,py-6);c.arc(px,py+2,9,0.1,3.04);c.stroke();c.beginPath();c.arc(px,py-14,3,0,6.3);c.stroke();c.strokeStyle='rgba(120,200,170,.5)';c.lineWidth=1.5;c.beginPath();c.arc(px,py-14,5,0,6.3);c.stroke()}
  else if(cf.tk=='coral'){const cl=rr<.5?'#6a3a8a':'#3a2a5a';c.strokeStyle=cl;c.lineWidth=3;for(let k=-2;k<=2;k++){c.beginPath();c.moveTo(px+k*3,py+8);c.quadraticCurveTo(px+k*5,py-2,px+k*6,py-11);c.stroke();c.fillStyle='#b060e0';c.beginPath();c.arc(px+k*6,py-11,1.8,0,6.3);c.fill()}}
  else if(cf.tk=='tent'){c.strokeStyle=rr<.5?'#5a2a6a':'#6a3a5a';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(px-3,py+9);c.quadraticCurveTo(px-9,py-2,px,py-9);c.quadraticCurveTo(px+5,py-13,px+9,py-9);c.stroke();c.lineCap='butt';c.fillStyle='#e8c0d8';for(let k=0;k<3;k++){c.beginPath();c.arc(px-5+k*3,py+2-k*3,1.4,0,6.3);c.fill()}}
  else if(cf.tk=='ice'){c.fillStyle='#5a4a3a';c.fillRect(px-2,py+2,4,7);c.fillStyle=rr<.5?'#3a6a6a':'#4a7a7a';for(let l=0;l<3;l++){c.beginPath();c.moveTo(px,py-12+l*6);c.lineTo(px-9+l,py-2+l*6);c.lineTo(px+9-l,py-2+l*6);c.fill()}c.fillStyle='#f4fafc';c.beginPath();c.moveTo(px,py-12);c.lineTo(px-5,py-6);c.lineTo(px+5,py-6);c.fill()}
  else if(cf.tk=='crystal'){c.fillStyle='rgba(0,0,0,.2)';c.fillRect(px-7,py+6,14,3);for(let k=-1;k<=1;k++){c.fillStyle=k?'#7ac8f0':'#bfeaff';c.beginPath();c.moveTo(px+k*5,py+7);c.lineTo(px+k*5-3,py-2);c.lineTo(px+k*5+1,py-(k?9:14));c.lineTo(px+k*5+4,py-2);c.fill()}}
  else if(cf.tk=='burnt'){c.strokeStyle='#1a1210';c.lineWidth=3;c.beginPath();c.moveTo(px,py+9);c.lineTo(px+1,py-8);c.moveTo(px+1,py-2);c.lineTo(px-7,py-9);c.moveTo(px+1,py-5);c.lineTo(px+7,py-11);c.stroke();if(rr>.6){c.fillStyle='#ff7a20';c.beginPath();c.arc(px-7,py-9,2.2,0,6.3);c.fill()}}
  else if(cf.tk=='cactus'){c.fillStyle='#3a8a3a';c.fillRect(px-3,py-12,6,21);c.fillRect(px-10,py-6,4,9);c.fillRect(px-10,py-6,10,3);c.fillRect(px+6,py-9,4,10);c.fillRect(px,py-9,10,3);c.fillStyle='#6ac86a';c.fillRect(px-1,py-12,2,21)}
  else if(cf.tk=='mangrove'){c.strokeStyle='#5a3a1a';c.lineWidth=2;for(let k=-2;k<=2;k++){c.beginPath();c.moveTo(px+k*3,py+9);c.quadraticCurveTo(px+k*2,py,px,py-4);c.stroke()}c.fillStyle=rr<.5?'#2e7a3e':'#3a8a44';c.beginPath();c.arc(px,py-8,11,0,6.3);c.fill();c.fillStyle='rgba(255,255,255,.12)';c.beginPath();c.arc(px-3,py-11,4,0,6.3);c.fill()}
  else if(cf.tk=='bamboo'){for(let k=-1;k<=1;k++){c.fillStyle=rr<.5?'#6fbf4a':'#5aa83e';c.fillRect(px+k*5-1,py-14+k*2,3,24);c.fillStyle='#3a7a2a';c.fillRect(px+k*5-1,py-6+k*2,3,1);c.fillRect(px+k*5-1,py+2+k*2,3,1)}c.fillStyle='#4aa83a';c.beginPath();c.ellipse(px,py-12,10,4,0,0,6.3);c.fill()}
  else if(cf.tk=='pine'){c.fillStyle='#5a3a1a';c.fillRect(px-2,py+2,4,7);c.fillStyle=rr<.5?'#2c6a4a':'#347a54';for(let k=0;k<3;k++){c.beginPath();c.moveTo(px-10+k*2,py+2-k*7);c.lineTo(px+10-k*2,py+2-k*7);c.lineTo(px,py-9-k*7);c.fill()}}
  else if(sd||cf.tk=='palm'){c.strokeStyle='#7a5a2a';c.lineWidth=3;c.beginPath();c.moveTo(px,py+8);c.lineTo(px+2,py-6);c.stroke();c.fillStyle='#2f9a4a';for(let k=0;k<6;k++){const a=k*1.05+rr*3;c.beginPath();c.ellipse(px+2+Math.cos(a)*7,py-7+Math.sin(a)*4,7,2.6,a,0,6.3);c.fill()}}
  else{c.fillStyle='#6b4a22';c.fillRect(px-2,py,4,8);c.fillStyle=rr<.5?'#2e8a3e':'#3a9a48';c.beginPath();c.arc(px,py-3,10,0,6.3);c.fill();c.fillStyle='rgba(255,255,255,.14)';c.beginPath();c.arc(px-3,py-6,4,0,6.3);c.fill()}};
 const items=[],A=ISART[cf.seed],sty=A?A[0]:'thatch',HDK=new Set(['rock','burnt','cactus','mangrove','bamboo','pine','palm']);
 D.huts.forEach((h,k)=>{const x=h[0]*S2,y=h[1]*S2,w=h[2]*S2,hh=h[3]*S2;items.push({y:y+hh,f:()=>isSpr(c,x-26,y-40,w+52,hh+54,y,y+hh,g=>hutHD(g,sty,x,y,w,hh,k+(cf.seed%5),cf.pal))})});
 for(const s of D.st){const x=s.x*S2,y=s.y*S2,w=s.w*S2,hh=s.h*S2;items.push({y:y+hh,f:()=>isSpr(c,x-130,y-110,w+260,hh+160,y,y+hh,g=>{const A2=ISART[cf.seed],ov=ISLM_OVR[cf.seed]!==undefined?ISLM_OVR[cf.seed]:(A2&&A2[1]),f=ov&&LM[ov],useLM=f&&!['bld','house','wreck','ruin','crater','temple'].includes(s.k)&&!((s.k=='skull'||s.k=='light')&&ISLM_OVR[cf.seed]===undefined)||(s.k=='lm'&&f);if(!useLM&&STHD[s.k])STHD[s.k](g,x,y,w,hh,s);else DRAWST(s,g)})})}
 const dkS=new Set(D.dock.map(q=>q[1]*IW+q[0]));
 for(const t of D.trees){const px=t[0]*S2+8,py=t[1]*S2+8,rr=t[3],sd=t[2];if(dkS.has(t[1]*IW+t[0])||!D.g[t[1]*IW+t[0]])continue;
  items.push({y:py+8,f:()=>isSpr(c,px-26,py-34,52,52,py-12,py+9,g=>{
   const tk=cf.tk;if(!tk||tk=='tree'||HDK.has(tk)||sd){g.save();isTreeHD(g,tk,px,py,rr,sd,pl);g.restore()}else DRAWTR(t,g)}),sh:[px+2,py+8,rr]})}
 items.sort((a,b)=>a.y-b.y);
 /* sombras suaves de los árboles primero, luego los sprites en orden de profundidad */
 for(const it of items)if(it.sh){const [x,y,rr]=it.sh;c.save();c.translate(x,y);c.scale(1,.34);const gr=c.createRadialGradient(0,0,0,0,0,11);gr.addColorStop(0,'rgba(8,10,24,.42)');gr.addColorStop(.6,'rgba(8,10,24,.2)');gr.addColorStop(1,'rgba(8,10,24,0)');c.fillStyle=gr;c.beginPath();c.arc(0,0,11,0,6.3);c.fill();c.restore()}
 for(const it of items)it.f();
 for(const s of D.st)if(s.k=='bld'&&s.b){const x=s.x*S2,y=s.y*S2,w=s.w*S2,hh=s.h*S2;c.save();c.font='bold 11px sans-serif';c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#fff';c.strokeStyle='rgba(0,0,40,.8)';c.lineWidth=3;c.strokeText(s.b.n,x+w/2,y+hh+14);c.fillText(s.b.n,x+w/2,y+hh+14);c.restore()}}

function isBuildHD(D){
 const cf=D.cf,pl=PAL[cf.pal],cv=document.createElement('canvas');cv.width=FW*ISS;cv.height=FH*ISS;const c=cv.getContext('2d');
 const M=isTerrHD(c,D,cf,pl);isDetHD(c,D,cf,pl,M);
 c.save();c.scale(ISS/16,ISS/16);c.translate(OX*16,OY*16);c.lineJoin='round';
 isObjHD(c,D,cf,pl);c.restore();
 cv.hd=1;return cv}

/* cristalera (invernadero de cristal) con marcos, reflejos y cúpula */
LM.glass=function(c,x,y,w,h){const cx=x+w/2;c.save();c.translate(cx,y+h-2);c.scale(1,.2);const sg=c.createRadialGradient(0,0,0,0,0,80);sg.addColorStop(0,'rgba(10,8,22,.44)');sg.addColorStop(1,'rgba(10,8,22,0)');c.fillStyle=sg;c.beginPath();c.arc(0,0,80,0,6.3);c.fill();c.restore();
 const R2=(col,a,b,cw,ch)=>{c.fillStyle=col;c.fillRect(a,b,cw,ch)};
 R2('#8a8a90',cx-76,y+h-12,152,12);R2('#b0b0b8',cx-76,y+h-12,152,3);
 const gr=c.createLinearGradient(0,y+34,0,y+h-12);gr.addColorStop(0,'rgba(200,238,250,.95)');gr.addColorStop(1,'rgba(120,196,222,.9)');c.fillStyle=gr;c.fillRect(cx-68,y+34,136,h-46);
 c.strokeStyle='rgba(60,100,120,.85)';c.lineWidth=2;for(let i=-4;i<=4;i++){c.beginPath();c.moveTo(cx+i*17,y+34);c.lineTo(cx+i*17,y+h-12);c.stroke()}for(let j=0;j<3;j++){c.beginPath();c.moveTo(cx-68,y+46+j*16);c.lineTo(cx+68,y+46+j*16);c.stroke()}
 c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.moveTo(cx-60,y+38);c.lineTo(cx-34,y+38);c.lineTo(cx-56,y+h-16);c.lineTo(cx-66,y+h-16);c.closePath();c.fill();
 const dg=c.createLinearGradient(0,y-4,0,y+36);dg.addColorStop(0,'rgba(236,250,255,.98)');dg.addColorStop(1,'rgba(150,214,236,.95)');c.fillStyle=dg;c.beginPath();c.moveTo(cx-72,y+36);c.quadraticCurveTo(cx-58,y-8,cx,y-12);c.quadraticCurveTo(cx+58,y-8,cx+72,y+36);c.closePath();c.fill();
 c.strokeStyle='rgba(60,100,120,.85)';c.lineWidth=1.6;c.stroke();for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(cx+i*10,y+36);c.quadraticCurveTo(cx+i*8,y+8,cx+i*2,y-10);c.stroke()}
 R2('#4a3a2a',cx-9,y+h-30,18,18);R2('#8ad0e8',cx-6,y+h-27,12,15)};
function isEnter(i,ret,shipId){if(ISM.on||DG.f||modal||UW.on||INT.on||UG.on)return;const cf=i.walk;if(!cf)return;const h=DGL.find(d=>d.id=='ab'&&d.w>=160&&d.h>=120)||DGL.find(d=>d.id!='uw'&&d.id!='co'&&d.w>=160&&d.h>=120);if(!h){toast('⚠️ La isla no está disponible en esta versión del mundo',3500);return}
 let ch=ISM.cache[i.id];if(!ch){const g0=isGen(cf);for(const q in ISM.cache){try{const o=ISM.cache[q];if(o&&o.cv&&o.cv!==ISM.cv)o.cv.width=o.cv.height=0}catch(e){}delete ISM.cache[q]}ch=ISM.cache[i.id]={g:g0,cv:isBuildHD(g0)}}
 ISM.g=ch.g;ISM.cv=ch.cv;ISM.cfg=cf;ISM.i=i;ISM.ship=shipId;ISM.ret=ret||{x:P.x,y:P.y};window.ISLR={x:ISM.ret.x,y:ISM.ret.y};
 const dd={id:'is',nm:i.n,n:1,rx:h.rx,ry:h.ry,w:FW,h:FH,ent:{tx:0,ty:0,x:ISM.ret.x,y:ISM.ret.y-70},sd:8801,rm:0,su:0,dn:0,exs:null,th:null};
 try{AW.path=null;AW.goal=null;AW.onArrive=null}catch(e){}try{FSH=null}catch(e){}
 dgUse(dd);dgSet(1,0,1,0);if(!ISM.on){window.ISLR=null;toast('No se pudo desembarcar',3000)}}
function isSetup(){const D=ISM.g,rx=DG.rx,ry=DG.ry;
 for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){M[ry+y][rx+x]=9;TREE[(ry+y)*W+rx+x]=0}
 for(let y=0;y<IH;y++)for(let x=0;x<IW;x++){M[ry+y+OY][rx+x+OX]=D.g[y*IW+x]==1?8:9}
 isSpawn();
 DG.f=1;DG.ups=[];DG.dns=[];DG.tl=null;DG.hiveKey=null;DG.fl=null;DG.lock=0;DG.ft=0;DG.amb=1e9;DG.lx=-1;
 P.x=(rx+OX+D.dockPt.x)*T+16;P.y=(ry+OY+D.dockPt.y-2)*T+16;P.dir='up';try{if(typeof MD!='undefined'){MD.x=P.x;MD.y=P.y+20}if(typeof PD!='undefined'){PD.x=P.x;PD.y=P.y+20}}catch(e){}
 ISM.on=1;isUI();try{dgReveal()}catch(e){}
 const lv=ISM.i.lv;toast(ISM.cfg.city?'🏙️ '+ISM.i.n+' · ciudad segura: tiendas, posada y templo. Habla con '+ISM.cfg.npc[0]:'🏝️ '+ISM.i.n+' · Nv '+lv[0]+'–'+lv[1]+' · habla con '+ISM.cfg.npc[0]+' en la aldea',5000);vib([20,20,20])}
function isMk(tx,ty,r,L){const cf=ISM.cfg,tot=cf.mobs.reduce((a,m)=>a+m[3],0);let k=r()*tot,m=cf.mobs[0];for(const q of cf.mobs){if((k-=q[3])<0){m=q;break}}
 const e={dg:1,chase:260,lz:340,isc:1,isr:1};placeE(e,DG.rx+OX+tx,DG.ry+OY+ty,m[1]);if(m[2])applyVar(e,m[2]);e.nm=m[0];dgScale(e,(L-1)/3.5);e.sp*=.9;E.push(e);return e}
function isSpawn(){if(ISM.cfg.city)return;const D=ISM.g,r=rng(5511+ISM.cfg.seed),lv=ISM.i.lv,fl=(x,y)=>D.g[y*IW+x]==1;
 for(const [x,y] of D.camps){const n=3+(r()<.4?1:0);for(let k=0;k<n;k++){let X=x,Y=y;if(k){for(let t=0;t<10;t++){const ox=x+Math.floor(r()*5)-2,oy=y+Math.floor(r()*5)-2;if(fl(ox,oy)&&!D.sand[oy*IW+ox]){X=ox;Y=oy;break}}}isMk(X,Y,r,lv[0]+Math.floor(r()*(lv[1]-lv[0]+1)))}}
 const c=D.camps[D.camps.length-1]||[50,20],m0=ISM.cfg.bs||ISM.cfg.mobs[0];dgElite(1,DG.rx+OX+c[0],DG.ry+OY+c[1],{ty:m0[1],v:m0[2]||null,nm:ISM.cfg.boss},{st:(lv[1]+4-1)/3.5},ISM.cfg.bh||9,2.4,3);const b=E[E.length-1];b.isc=1;b.isr=1;b.isk=1}
function sq(){const s=sv();if(!s.q)s.q={};const id=ISM.i.id;if(!s.q[id])s.q[id]={k:0,r:0};return s.q[id]}
/* ===== v518: RETOS DEL TESORO · 2 por isla (cofre / llave), SIN oro y con PROBABILIDAD (anti-RMT). 7 tipos de reto con reglas duras, tomados de otros MMORPG:
 Contrarreloj (World Quests de WoW), Duelo sin pociones (Dark Souls), Racha de cazador (Tibia/Slayer), Cazarrecompensas (Diablo bounties), Mapa del tesoro (Sea of Thieves / RuneScape clues), Presa rara (Monster Hunter), Supervivencia (dominios de Genshin).
 Cada reto se ACEPTA y es una sola expedición: si zarpas, caes (según el reto), se acaba el tiempo o usas poción, fallas y empiezas de cero. El grado del premio sube con la isla (poco común → mítico) y la probabilidad baja. ===== */
const TQT=['reloj','jefe0','racha','bounty','pistas','presa','tormenta'],TQCH=[0,.30,.18,.10,.06,.025];
const TQN={reloj:'⏱️ Contrarreloj',jefe0:'🗡️ Duelo sin pociones',racha:'🔥 Racha de cazador',bounty:'🎯 Cazarrecompensas',pistas:'🗺️ Mapa del tesoro',presa:'🦌 Presa rara',tormenta:'⛈️ Supervivencia'};
function tqRare(cf){const L=(cf.mobs||[]).slice().sort((a,b)=>a[3]-b[3]);return L.length>1?L[0][0]:null}
function tqDef(kind){const n=Math.max(0,Math.min(40,(+ISM.i.id.slice(1)||1)-1)),cf=ISM.cfg,tier=1+Math.min(4,Math.floor(n/8.2)),cofre=kind=='c';let ty=TQT[(n*3+(cofre?0:3))%7];const rare=tqRare(cf);if(ty=='presa'&&!rare)ty='racha';
 const boss=(cf.boss||'el jefe de la isla').replace('👑 ',''),tn=(typeof KNM!='undefined'?KNM[tier]:''),what=(cofre?'Cofre':'Llave')+' de la Ruta '+tn,qty=n>=34?2:1;
 const D={kind,n,tier,ty,qty,what,ch:TQCH[tier],star:1+Math.floor(n/8),lim:0,need:1,boss,rare};
 if(ty=='reloj'){D.need=14+Math.round(n*.9);D.lim=8;D.tx='«El cargamento se hunde con la marea. Derrota '+D.need+' criaturas de la isla en '+D.lim+' minutos o se pierde todo.»';D.rule='Tiempo límite '+D.lim+' min · si zarpas, fallas'}
 else if(ty=='jefe0'){D.need=1;D.tx='«'+boss+' no se vence con trucos. Abátelo sin beber NINGUNA poción de vida y sin caer: si fallas, empiezas de cero.»';D.rule='Sin pociones de vida · sin morir · si zarpas, fallas'}
 else if(ty=='racha'){D.need=10+Math.round(n*.6);D.tx='«Una racha limpia: '+D.need+' criaturas seguidas sin caer. Si caes, la cuenta vuelve a cero.»';D.rule='Si mueres, la racha vuelve a 0 · si zarpas, fallas'}
 else if(ty=='bounty'){D.mn=4+Math.floor(n/5);D.need=1+D.mn;D.tx='«Se busca a '+boss+' y a '+D.mn+(rare?' de su banda («'+rare+'»)':' de su banda')+'. Todo en UNA expedición: si zarpas o caes, se pierde el rastro.»';D.rule='Jefe + '+D.mn+(rare?' '+rare:' criaturas')+' · si mueres o zarpas, fallas'}
 else if(ty=='pistas'){D.need=3;D.lim=12-Math.floor(n/10);D.tx='«Tengo un mapa con 3 marcas. Sigue las pistas en orden y cava en cada una antes de '+D.lim+' minutos. Los guardianes de la isla no te lo pondrán fácil.»';D.rule='3 pistas en orden · '+D.lim+' min · si zarpas, fallas'}
 else if(ty=='presa'){D.need=3+Math.floor(n/4);D.tx='«Caza '+D.need+' «'+rare+'»: son escasos y esquivos. Y no puedes caer ni una vez en la cacería.»';D.rule='Solo cuenta «'+rare+'» · si mueres, fallas'}
 else{D.need=12+Math.round(n*.7);D.lim=6;D.tx='«Llega la tormenta. Derrota '+D.need+' criaturas en '+D.lim+' minutos sin beber ni una poción de vida.»';D.rule='Tiempo '+D.lim+' min · sin pociones · si zarpas, fallas'}
 return D}
function tqSt(kind){const s=sv(),k=kind=='c'?'q2':'q3';if(!s[k])s[k]={};const id=ISM.i.id;if(!s[k][id])s[k][id]={k:0,r:0};return s[k][id]}
function tqDay(){const s=sv(),d=new Date().toISOString().slice(0,10);if(!s.tc||s.tc.d!=d)s.tc={d,n:0};return s.tc}
function tqFail(kd,why){const q=tqSt(kd);if(!q.a)return;q.a=0;q.k=0;q.ok=0;q.sp=null;toast('💀 Reto '+(kd=='c'?'del cofre':'de la llave')+' fallido: '+why+'. Vuelve a aceptarlo con '+ISM.cfg.npc[0],4200);tqHud(1)}
function tqDone(kd){const q=tqSt(kd);q.a=0;q.ok=1;toast('🏆 ¡Reto '+(kd=='c'?'del cofre':'de la llave')+' superado! Habla con '+ISM.cfg.npc[0]+' para tirar por el premio',5000);vib([40,30,80]);tqHud(1)}
function tqKill(e){if(!ISM.on||ISM.cfg.city)return;for(const kd of ['c','k']){const q=tqSt(kd);if(!q.a)continue;const D=tqDef(kd);let g=0;
  if(D.ty=='reloj'||D.ty=='racha'||D.ty=='tormenta'){if(e.isr)g=e.isk?3:1}
  else if(D.ty=='jefe0'){if(e.isk)g=1}
  else if(D.ty=='bounty'){if(e.isk){if(!q.b){q.b=1;g=1}}else if(e.isr&&(!D.rare||e.nm==D.rare)&&(q.k-(q.b?1:0))<D.mn)g=1}
  else if(D.ty=='presa'){if(e.isr&&e.nm==D.rare&&!e.isk)g=1}
  if(g){q.k=Math.min(D.need,q.k+g);if(q.k>=D.need)tqDone(kd);else tqHud(1)}}}
function tqCheck(){if(!ISM.on||ISM.cfg.city)return;const now=Date.now();for(const kd of ['c','k']){const q=tqSt(kd);if(!q.a)continue;const D=tqDef(kd);
  if(D.lim&&now-q.t0>D.lim*6e4){tqFail(kd,'se acabó el tiempo');continue}
  if((D.ty=='jefe0'||D.ty=='tormenta')&&(P.st.pot|0)>q.pot0){tqFail(kd,'usaste una poción');continue}
  const dth=(P.st.dth|0)>q.dth0;
  if(dth){if(D.ty=='racha'){q.k=0;q.dth0=P.st.dth|0;toast('🔥 Caíste: la racha vuelve a 0',2500)}else if(D.ty=='jefe0'||D.ty=='bounty'||D.ty=='presa'){tqFail(kd,'caíste en combate');continue}else q.dth0=P.st.dth|0}
  if(D.ty=='pistas'&&q.sp){const t=q.sp[q.k];if(t){const X=(DG.rx+OX+t[0])*T+16,Y=(DG.ry+OY+t[1])*T+16;if(Math.hypot(P.x-X,P.y-Y)<44){q.k++;toast('⛏️ ¡Cavaste! Pista '+q.k+'/3'+(q.k<3?' · busca la siguiente':''),3000);if(q.k>=3)tqDone(kd);else tqHud(1)}}}}}
function tqStart(kd){const q=tqSt(kd),D=tqDef(kd);q.a=1;q.k=0;q.ok=0;q.b=0;q.t0=Date.now();q.pot0=P.st.pot|0;q.dth0=P.st.dth|0;q.sp=null;
 if(D.ty=='pistas'){const G=ISM.g,r=rng(7711+ISM.cfg.seed+Date.now()%997),pts=[];for(let t=0;t<600&&pts.length<3;t++){const x=8+Math.floor(r()*(IW-16)),y=8+Math.floor(r()*(IH-16));if(G.g[y*IW+x]!=1||G.sand[y*IW+x])continue;if(Math.hypot(x-G.dockPt.x,y-G.dockPt.y)<16)continue;if(pts.some(z=>Math.hypot(z[0]-x,z[1]-y)<14))continue;pts.push([x,y])}if(pts.length<3){tqFail(kd,'la isla no tiene sitios para cavar');return}q.sp=pts}
 toast('⚔️ Reto aceptado: '+TQN[D.ty]+'. ¡Suerte!',3000);tqHud(1)}
function tqHud(force){if(!ISM.on||ISM.cfg.city){const h=document.getElementById('tqhud');if(h)h.hidden=true;return}let h=document.getElementById('tqhud');if(!h){h=document.createElement('div');h.id='tqhud';h.style.cssText='position:fixed;left:8px;top:150px;z-index:58;max-width:230px;padding:6px 9px;border-radius:10px;background:rgba(10,30,50,.82);border:1px solid #ffd666;color:#fff;font:12px/1.35 sans-serif;pointer-events:none';document.body.appendChild(h)}
 const now=Date.now();let t='';for(const kd of ['c','k']){const q=tqSt(kd);if(!q.a)continue;const D=tqDef(kd);let ex='';if(D.lim){const left=Math.max(0,D.lim*60-Math.floor((now-q.t0)/1000));ex=' · ⏱️ '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')}
  if(D.ty=='pistas'&&q.sp&&q.sp[q.k]){const tt=q.sp[q.k],dx=(DG.rx+OX+tt[0])*T+16-P.x,dy=(DG.ry+OY+tt[1])*T+16-P.y,an=Math.atan2(dy,dx),dir=['E','SE','S','SO','O','NO','N','NE'][((Math.round(an/(Math.PI/4))%8)+8)%8],dist=Math.round(Math.hypot(dx,dy)/T);ex+=' · 📍 '+dir+' '+dist+' pasos'}
  t+='<div>'+(kd=='c'?'🧰':'🗝️')+' <b>'+TQN[D.ty]+'</b> '+Math.min(q.k,D.need)+'/'+D.need+ex+'</div>'}
 h.innerHTML=t;h.hidden=!t}
function tqHtml(){if(!ISM.on||ISM.cfg.city)return'';const T0=tqDay();let h='<div style="margin:10px 0 4px;padding:8px;border:1px solid #ffd66688;border-radius:10px"><b>🏴‍☠️ Retos del tesoro</b> <small>(sin oro · cobros hoy '+T0.n+'/6 · los retos son difíciles y el premio es por probabilidad)</small>';
 for(const kd of ['c','k']){const D=tqDef(kd),q=tqSt(kd),cd=q.r&&Date.now()-q.r<864e5;
  h+='<div style="margin-top:8px;padding-top:6px;border-top:1px dashed #ffffff30"><b>'+(kd=='c'?'🧰 Cofre':'🗝️ Llave')+'</b> · '+TQN[D.ty]+' <small>'+'★'.repeat(D.star)+'</small><br><small>'+D.tx+'</small><br><small>📜 '+D.rule+'</small><br><small>🎁 '+D.what+(D.qty>1?' ×'+D.qty:'')+' · probabilidad <b>'+(D.ch*100).toFixed(D.ch<.1?1:0)+'%</b> por reto superado</small><br>';
  if(cd)h+='<small>⏳ Vuelve en '+Math.ceil((864e5-(Date.now()-q.r))/36e5)+' h</small>';
  else if(q.ok)h+='<button data-tq="'+kd+'" data-a="roll" style="margin-top:4px;padding:8px 14px;border-radius:10px;border:2px solid #ffd666;background:#6a4a10;color:#fff;font-weight:700">🎲 Tirar por el premio</button>';
  else if(q.a)h+='<small>⚔️ En curso: '+Math.min(q.k,D.need)+'/'+D.need+'</small> <button data-tq="'+kd+'" data-a="stop" style="margin-top:4px;padding:6px 10px;border-radius:10px;border:1px solid #888;background:#333;color:#fff">Abandonar</button>';
  else h+='<button data-tq="'+kd+'" data-a="go" style="margin-top:4px;padding:8px 14px;border-radius:10px;border:2px solid #8ad0ff;background:#12486e;color:#fff;font-weight:700">Aceptar el reto</button>';h+='</div>'}
 return h+'</div>'}
function tqWire(d){d.querySelectorAll('button[data-tq]').forEach(b=>b.onclick=()=>{const kd=b.dataset.tq,a=b.dataset.a,D=tqDef(kd),q=tqSt(kd);
  if(a=='go'){if(q.r&&Date.now()-q.r<864e5)return;tqStart(kd);d.remove();return}
  if(a=='stop'){q.a=0;q.k=0;q.sp=null;tqHud(1);d.remove();return}
  if(a=='roll'){const T0=tqDay();if(T0.n>=6){toast('🏴‍☠️ Hoy ya cobraste los 6 retos de la Ruta. Vuelve mañana.',3500);return}if(!q.ok)return;T0.n++;q.ok=0;q.r=Date.now();q.k=0;
   if(Math.random()<D.ch){const key=(kd=='c'?'rc':'rk')+(D.tier+1);P.fd[key]=Math.min(999,(P.fd[key]|0)+D.qty);toast('🎉 ¡'+D.what+(D.qty>1?' ×'+D.qty:'')+'! Míralo en el menú 🗝️',7000);vib([60,40,120])}
   else{const xp=Math.round(xpNeed(Math.max(1,P.lv))*.01*(1+D.n/10));gainXpB(xp);const mt=MATS[ISM.cfg.mat];if(mt){P.fd[ISM.cfg.mat]=Math.min(9999,(P.fd[ISM.cfg.mat]|0)+4);}toast('🎲 Esta vez el botín no cayó ('+(D.ch*100).toFixed(D.ch<.1?1:0)+'%). Consuelo: +'+fmt(xp)+' XP'+(mt?' · +4 '+mt[1]:''),5500)}
   try{save()}catch(e){}d.remove()}})}
function isKill(e){if(!ISM.on)return;try{tqKill(e)}catch(x){}const q=sq(),cf=ISM.cfg,need=cf.q.n;if(e.isr){if(q.k<need){q.k+=e.isk?3:1;toast('⚔️ '+ISM.i.n+': '+Math.min(q.k,need)+'/'+need+(q.k>=need?' · ¡vuelve con '+cf.npc[0]+'!':''),2200)}}
 if(Math.random()<(e.isk?1:.2)){const n=e.isk?15:1,mt=MATS[cf.mat];P.fd[cf.mat]=Math.min(9999,(P.fd[cf.mat]|0)+n);toast(mt[0]+' +'+n+' '+mt[1],2200)}try{save()}catch(x){}}
function isUI(){if(ISM.ui)return;const u=document.createElement('div');u.id='isui';u.style.cssText='position:fixed;left:50%;top:92px;transform:translateX(-50%);z-index:60;display:flex;gap:10px;flex-direction:column;align-items:center;pointer-events:none';
 const mk=(id,t)=>{const b=document.createElement('button');b.id=id;b.hidden=true;b.textContent=t;b.style.cssText='pointer-events:auto;padding:11px 16px;border-radius:12px;border:2px solid #ffd666;background:rgba(20,50,80,.92);color:#fff;font-size:15px;font-weight:700';u.appendChild(b);return b};
 const z=mk('isz','⛵ Zarpar de nuevo'),t=mk('ist','💬 Hablar');z.onclick=()=>isLeave();t.onclick=()=>isTalk();document.body.appendChild(u);ISM.ui={u,z,t}}
function isTalk(){const cf=ISM.cfg;if(cf.city)return cityTalk();const q=sq(),need=cf.q.n,rdy=q.k>=need,cd=(q.r|0)&&Date.now()-q.r<432e5;const old=document.getElementById('istalk');if(old)old.remove();const d=document.createElement('div');d.id='istalk';d.style.cssText='position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55)';
 const msg=cd?'Gracias por ahora, forastero. Todo está tranquilo. Vuelve en unas horas: los problemas siempre regresan.':rdy?cf.q.ok:cf.q.say+' Llevas ('+Math.min(q.k,need)+'/'+need+').';
 d.innerHTML='<div style="max-height:88vh;overflow:auto;width:min(420px,92vw);padding:16px 18px;border-radius:16px;background:#0b2d44;border:2px solid #ffd666;color:#fff;line-height:1.45"><h2 style="margin:0 0 6px;font-size:20px">'+cf.npc[1]+' '+cf.npc[0]+' · '+ISM.i.n+'</h2><p style="margin:6px 0">'+msg+'</p>'+tqHtml()+'<div style="display:flex;gap:8px;margin-top:10px">'+(cf.forge?'<button id="isf" style="padding:10px 16px;border-radius:10px;border:2px solid #8ad0ff;background:#12486e;color:#fff;font-size:15px;font-weight:700">⚒️ Forja de la Ruta</button>':'')+(rdy&&!cd?'<button id="isc" style="padding:10px 16px;border-radius:10px;border:2px solid #ffd666;background:#6a4a10;color:#fff;font-size:15px;font-weight:700">Cobrar recompensa</button>':'')+'<button id="isx" style="padding:10px 16px;border-radius:10px;border:2px solid #4aa3ff;background:#123e5e;color:#fff;font-size:15px">Cerrar</button></div></div>';document.body.appendChild(d);
 tqWire(d);d.querySelector('#isx').onclick=()=>d.remove();const fb=d.querySelector('#isf');if(fb)fb.onclick=()=>{d.remove();forja()};const cb=d.querySelector('#isc');if(cb)cb.onclick=()=>{q.k=0;q.r=Date.now();const mt=MATS[cf.mat];P.gold+=cf.q.gold;P.fd[cf.mat]=Math.min(9999,(P.fd[cf.mat]|0)+10);let tx=fmt(cf.q.gold)+' 🪙 + 10 '+mt[1];if(cf.q.rw)for(const k in cf.q.rw){P.fd[k]=Math.min(99,(P.fd[k]|0)+cf.q.rw[k]);tx+=' + '+cf.q.rw[k]+' '+(RWN[k]||k)}toast(mt[0]+' Recompensa: '+tx,4500);try{save()}catch(e){}d.remove()}}
function cityTalk(){const cf=ISM.cfg,old=document.getElementById('istalk');if(old)old.remove();const d=document.createElement('div');d.id='istalk';d.style.cssText='position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55)';
 d.innerHTML='<div style="width:min(420px,92vw);padding:16px 18px;border-radius:16px;background:#0b2d44;border:2px solid #ffd666;color:#fff;line-height:1.45"><h2 style="margin:0 0 6px;font-size:20px">'+cf.npc[1]+' '+cf.npc[0]+' · '+ISM.i.n+'</h2><p style="margin:6px 0">'+cf.flavor+'</p><p style="margin:6px 0"><small>Aquí tienes todas las tiendas de la Ruta: pisa la puerta de cada edificio y aparece su botón.</small></p><button id="isx" style="padding:10px 16px;border-radius:10px;border:2px solid #4aa3ff;background:#123e5e;color:#fff;font-size:15px">Cerrar</button></div>';document.body.appendChild(d);d.querySelector('#isx').onclick=()=>d.remove()}
function cityNear(k){if(!ISM.on||!ISM.cfg.city)return false;const d=ISM.g.doors.find(z=>z.k==k);return !!d&&Math.hypot(P.x-((DG.rx+OX+d.x)*T+16),P.y-((DG.ry+OY+d.y)*T+16))<56}
function forja(){const old=document.getElementById('istalk');if(old)old.remove();const d=document.createElement('div');d.id='istalk';d.style.cssText='position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55)';
 const rows=FORJA.map((f,n)=>{const m=MATS[f[0]],ok=P.gold>=f[2]&&Object.keys(f[1]).every(k=>(P.fd[k]|0)>=f[1][k]);return '<div style="padding:8px;margin:6px 0;border:1px solid #4aa3ff88;border-radius:10px"><b>'+m[0]+' '+m[1]+'</b> <small>(tienes '+(P.fd[f[0]]|0)+')</small><br><small>'+Object.keys(f[1]).map(k=>MATS[k][0]+' '+MATS[k][1]+' '+Math.min(P.fd[k]|0,f[1][k])+'/'+f[1][k]).join(' · ')+' · '+fmt(f[2])+' 🪙</small><br><button data-n="'+n+'" '+(ok?'':'disabled style="opacity:.45;')+'" style="margin-top:6px;padding:8px 14px;border-radius:10px;border:2px solid #ffd666;background:#6a4a10;color:#fff">Forjar</button></div>'}).join('');
 d.innerHTML='<div style="width:min(440px,92vw);max-height:86vh;overflow:auto;padding:16px 18px;border-radius:16px;background:#0b2d44;border:2px solid #ffd666;color:#fff;line-height:1.4"><h2 style="margin:0 0 6px;font-size:20px">⚒️ Forja de la Ruta</h2><p style="margin:4px 0"><small>Mezcla materiales de varias regiones del mar. Lo forjado se comercia entre jugadores.</small></p>'+rows+'<button id="isx" style="margin-top:8px;padding:10px 16px;border-radius:10px;border:2px solid #4aa3ff;background:#123e5e;color:#fff;font-size:15px">Cerrar</button></div>';document.body.appendChild(d);
 d.querySelector('#isx').onclick=()=>d.remove();d.querySelectorAll('button[data-n]').forEach(b=>b.onclick=()=>{const f=FORJA[+b.dataset.n];if(P.gold<f[2]||!Object.keys(f[1]).every(k=>(P.fd[k]|0)>=f[1][k]))return;P.gold-=f[2];for(const k in f[1])P.fd[k]-=f[1][k];P.fd[f[0]]=Math.min(9999,(P.fd[f[0]]|0)+1);toast(MATS[f[0]][0]+' ¡Forjaste '+MATS[f[0]][1]+'!',3500);try{save()}catch(e){}forja()})}
function isTick(dt){if(!ISM.on)return;const D=ISM.g,rx=DG.rx,ry=DG.ry;if(P.x<rx*T-T||P.x>(rx+FW+1)*T||P.y<ry*T-T||P.y>(ry+FH+1)*T){dgSet(0,0,1,0);return}
 DG.ft=(DG.ft||0)-dt;if(DG.ft<=0){DG.ft=.5;try{dgReveal()}catch(e){}}
 ISM.tk-=dt;if(ISM.tk<=0){ISM.tk=.25;try{if(ISM.i&&ISM.i.g!==1&&!(ISM.cfg&&ISM.cfg.city)&&!LIC()&&(!ISM.lx||Date.now()-ISM.lx>9000)){ISM.lx=Date.now();toast('⏳ Tu licencia venció: vuelves al barco. Renueva tu VIP o Combo Cazador para explorar esta isla.',6000);setTimeout(()=>{try{isLeave()}catch(e){}},1800)}}catch(e){}try{tqCheck();tqHud()}catch(e){}const dx=P.x-(rx+OX+D.dockPt.x)*T-16,dy=P.y-(ry+OY+D.dockPt.y)*T-16,nd=Math.hypot(dx,dy)<110,nn=Math.hypot(P.x-(rx+OX+D.npc.x)*T-16,P.y-(ry+OY+D.npc.y)*T-16)<120;if(ISM.ui){ISM.ui.z.hidden=!nd||modal;ISM.ui.t.hidden=!nn||modal;ISM.ui.t.textContent='💬 Hablar con '+ISM.cfg.npc[0]}}}
function isLeave(){if(!ISM.on)return;ISM.toSea=1;dgSet(0,0,1,0)}
function isAfter(){try{for(const kd of ['c','k']){const q=tqSt(kd);if(q.a){q.a=0;q.k=0;q.sp=null;toast('🏴‍☠️ Zarpaste: el reto del tesoro se canceló',3000)}}const h=document.getElementById('tqhud');if(h)h.hidden=true}catch(e){}const ret=ISM.ret,ship=ISM.ship,i=ISM.i,sea=ISM.toSea;ISM.on=0;ISM.toSea=0;window.ISLR=null;if(ISM.ui){ISM.ui.z.hidden=true;ISM.ui.t.hidden=true}const o=document.getElementById('istalk');if(o)o.remove();
 if(ret){P.x=ret.x;P.y=ret.y;P.dir='down';try{if(typeof MD!='undefined'){MD.x=P.x;MD.y=P.y+20}if(typeof PD!='undefined'){PD.x=P.x;PD.y=P.y+20}}catch(e){}}
 if(sea&&ship&&i){setTimeout(()=>{try{open(ship,{x:i.x,y:i.y+i.R*1.1+90},ret)}catch(e){}},50)}else toast('🏠 Vuelves al puerto',2200);try{save()}catch(e){}}
function isBack(cx,cy,now){g.fillStyle=PAL[ISM.cfg.pal].w;g.fillRect(0,0,VW,VH);const cv=ISM.cv;if(!cv)return;const ox=DG.rx*T,oy=DG.ry*T,f=cv.hd?ISF:2,sx=Math.max(0,Math.floor((cx-ox)/f)),sy=Math.max(0,Math.floor((cy-oy)/f)),ex=Math.min(cv.width,Math.ceil((cx+VW-ox)/f)),ey=Math.min(cv.height,Math.ceil((cy+VH-oy)/f));if(ex>sx&&ey>sy){const s0=g.imageSmoothingEnabled;if(cv.hd){g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high'}catch(e){}}g.drawImage(cv,sx,sy,ex-sx,ey-sy,ox+sx*f-cx,oy+sy*f-cy,(ex-sx)*f,(ey-sy)*f);g.imageSmoothingEnabled=s0}
 g.fillStyle='rgba(255,255,255,.10)';for(let k=0;k<26;k++){const x=((k*137+now*18)%(VW+80))-40,y=((k*91+Math.sin(now*.7+k)*10)%(VH+40));g.fillRect(x,y,18,2)}
 const fx=ISM.cfg.fx;if(fx=='rain'){g.strokeStyle='rgba(200,225,255,.4)';g.lineWidth=1;g.beginPath();for(let k=0;k<90;k++){const x=((k*97+now*240)%(VW+60))-30,y=((k*57+now*620)%(VH+40))-20;g.moveTo(x,y);g.lineTo(x-4,y+14)}g.stroke();g.fillStyle='rgba(40,60,80,.12)';g.fillRect(0,0,VW,VH)}else if(fx=='ash'){g.fillStyle='rgba(60,40,36,.14)';g.fillRect(0,0,VW,VH);g.fillStyle='rgba(220,200,190,.55)';for(let k=0;k<70;k++){const x=((k*113+now*30+Math.sin(now+k)*20)%(VW+40))-20,y=((k*71+now*55)%(VH+30))-10;g.fillRect(x,y,2,2)}}else if(fx=='heat'){g.fillStyle='rgba(255,190,90,.10)';g.fillRect(0,0,VW,VH);g.fillStyle='rgba(255,255,255,.07)';for(let k=0;k<12;k++){const y=(k*59+now*20)%VH;g.fillRect(0,y+Math.sin(now*3+k)*3,VW,2)}}else if(fx=='snow'){g.fillStyle='rgba(200,225,245,.16)';g.fillRect(0,0,VW,VH);g.fillStyle='rgba(255,255,255,.85)';for(let k=0;k<110;k++){const x=((k*89+now*28+Math.sin(now*.8+k)*25)%(VW+40))-20,y=((k*61+now*70)%(VH+30))-10;g.fillRect(x,y,k%3?2:3,k%3?2:3)}}else if(fx=='gfog'){g.fillStyle='rgba(150,200,170,.26)';g.fillRect(0,0,VW,VH);for(let k=0;k<7;k++){const x=((k*190+now*12)%(VW+300))-150,y=(k*83)%VH;g.fillStyle='rgba(190,235,210,.15)';g.beginPath();g.ellipse(x,y,170,50,0,0,6.3);g.fill()}}else if(fx=='fog'){g.fillStyle='rgba(215,230,225,.28)';g.fillRect(0,0,VW,VH);for(let k=0;k<7;k++){const x=((k*190+now*14)%(VW+300))-150,y=(k*83)%VH;g.fillStyle='rgba(235,245,240,.16)';g.beginPath();g.ellipse(x,y,170,50,0,0,6.3);g.fill()}}
 const D=ISM.g,nx=(DG.rx+OX+D.npc.x)*T+16-cx,ny=(DG.ry+OY+D.npc.y)*T+16-cy;if(nx>-40&&nx<VW+40&&ny>-60&&ny<VH+40){const nm=ISM.cfg.npc;g.font='24px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(nm[1],nx,ny);g.font='bold 11px Georgia,serif';g.fillStyle='#000';g.fillText(nm[0],nx+1,ny-23);g.fillStyle='#ffe9a8';g.fillText(nm[0],nx,ny-24)}}
function land(i){if(!S)return;if(i.g!==1&&!LIC()&&!(S.lapR&&i.walk&&i.walk.city)){toast('🔒 Esta isla necesita licencia de navegación: VIP o Combo Cazador. Las islas del primer anillo (Nv 15–22) son gratis.',5000);return}const ret=RET||{x:P.x,y:P.y},ship=S.ship;close();isEnter(i,ret,ship)}
/* ============ v554 · MAPAMUNDI 2: Sericia ARRIBA · el mar EN MEDIO · Hrímland ABAJO ============
   · Los dos continentes salen con su mapa REAL (1400×900 casillas, mp-seda.webp y mp-hrim.webp): 1 casilla = 1 unidad del mapa.
   · El mar va girado 90°: en el juego se navega de oeste (puerto de zarpe) a este (costa de Hrímland); aquí ese rumbo va de ARRIBA a ABAJO
     y las 6 zonas son franjas horizontales (de la Costa de Jade, junto a Sericia, a los Hielos del Umbral, junto a Hrímland).
   · Ubicación EXACTA: cada isla, puerto, costa, ciudad y astillero está en su coordenada real (mar → ws(x,y); continente → wc(S,casilla)).
   · Las islas se dibujan con la misma forma, semilla y detalles que en el mar (se ven girados con él) y cada ficha dice lo que tiene. */
const WK=.3/F,WW=2000,WC1={x:300,y:330,w:1400,h:900},WSX=(WW-SHT*WK)/2,WSY=WC1.y+WC1.h+90,WCN={x:300,y:WSY+SWD*WK+90,w:1400,h:900},WH=WCN.y+WCN.h+330,WZ1=24;
const ws=(x,y)=>[WSX+(SHT-y)*WK,WSY+x*WK];
const wc=(S,tx,ty)=>[S.x+tx/1400*S.w,S.y+ty/900*S.h];
const CITY1=[["Chang'an",80,780],['Dunhuang',300,670],['Turfan',530,740],['Kashgar',730,560],['Bukhara',930,640],['Samarkand',1100,440],['Bagdad',1240,260],['Constantinopla',1330,100],['Lanzhou',175,500],['Lhasa',610,270],['Persépolis',1010,790],['Antioquía',1210,570]];
const CITYN=[['Puerto Drakkar',110,450],['Hrafnheim',330,190],['Fortaleza Valgrim',350,710],['Salón de Valhalla',640,430],['Valle de Jotunheim',700,770],['Skaldburgo',950,190],['Niflheim',1040,600],['Refugio de Ragnarök',1290,360]];
const AST1=[1252,832,'Astillero del Desierto','Puerto Espejismo · astillero y aldea pesquera',0],AST2=[800,612,'Astillero del Fiordo','Puerto Escarcha · varadero y aldea pesquera',1];
const WRG=(h,a)=>{const n=parseInt(h.slice(1),16);return'rgba('+(n>>16)+','+(n>>8&255)+','+(n&255)+','+a+')'};
/* ---- imágenes reales de los continentes (se cargan al abrir el mapamundi y se redibuja al llegar) ---- */
const WIMG=['mp-seda.webp','mp-hrim.webp'],WIM=[null,null],WIE=[0,0];
function wRedraw(){try{if(typeof MV!='undefined'&&MV.world&&typeof drawBig=='function')drawBig('bigmap2')}catch(e){}}
function wImg(k){let o=WIM[k];if(o)return o.ok?o.im:null;o=WIM[k]={ok:0,im:new Image()};o.im.onload=()=>{o.ok=1;wRedraw()};o.im.onerror=()=>{WIE[k]++;if(WIE[k]<4)setTimeout(()=>{WIM[k]=null;wRedraw()},2500*WIE[k])};o.im.src=WIMG[k]+'?v='+(typeof SR_V!='undefined'?SR_V:'');return null}
/* ---- v555 · silueta orgánica de cada continente (superelipse con borde irregular; recorta solo las esquinas del rectángulo real: ninguna ciudad queda fuera) ---- */
function wBlob(g,S,k){const cx=S.x+S.w/2,cy=S.y+S.h/2,a=S.w/2,b=S.h/2,N=160;g.beginPath();for(let q=0;q<N;q++){const t=q/N*Math.PI*2,c=Math.cos(t),s=Math.sin(t),n=6,r=Math.pow(Math.pow(Math.abs(c),n)+Math.pow(Math.abs(s),n),-1/n),w=1+.022*Math.sin(t*5+k*2)+.016*Math.sin(t*9+1+k)+.01*Math.sin(t*17+k*3),x=cx+Math.max(-1,Math.min(1,c*r*w*1.0))*a,y=cy+Math.max(-1,Math.min(1,s*r*w*1.0))*b;q?g.lineTo(x,y):g.moveTo(x,y)}g.closePath()}
/* ---- islotes decorativos (sin nombre ni ficha; solo dan aspecto de archipiélago; nunca encima de una isla real) ---- */
let WDEC=null;
function wDecor(){if(WDEC)return WDEC;const r=rng(555),L=[];let tries=0;while(L.length<0&&tries++<9000){const x=PORT.x+250+r()*(COAST-PORT.x-420),y=140+r()*(SHT-280);let ok=1;for(const i of IS){const d=Math.hypot(i.x-x,i.y-y);if(d<i.R*1.35+70){ok=0;break}}if(!ok)continue;for(const q of L)if(Math.hypot(q.x-x,q.y-y)<50){ok=0;break}if(!ok)continue;const R=9+r()*20,n=7,pts=[];for(let a=0;a<n;a++)pts.push(.65+r()*.6);L.push({x,y,R,pts,g:Math.max(1,Math.min(6,ringOf(x)))})}return WDEC=L}
/* ---- olas: una baldosa que se repite ---- */
let WPT=null;
function wPat(g){if(WPT)return WPT;const T=192,cv=document.createElement('canvas');cv.width=cv.height=T;const q=cv.getContext('2d'),r=rng(554);q.lineCap='round';
 for(let k=0;k<30;k++){const x=r()*T,y=r()*T,l=7+r()*11;q.strokeStyle='rgba(255,255,255,'+(.05+r()*.07).toFixed(3)+')';q.lineWidth=1.5+r()*1.3;for(const o of[[0,0],[T,0],[-T,0],[0,T],[0,-T]]){q.beginPath();q.moveTo(x-l+o[0],y+o[1]);q.quadraticCurveTo(x+o[0],y-5+o[1],x+l+o[0],y+o[1]);q.stroke()}}
 return WPT=g.createPattern(cv,'repeat')}
/* ---- isla del mapa: mismo contorno y semilla que en el mar (suavizado) + luz; se guarda reducida (.55) ---- */
const WIS={};
function wIslV(i){let o=WIS[i.id];if(o)return o;const q=.7,R=i.R,L=Math.ceil((R*1.5+40)*2),c=document.createElement('canvas');c.width=c.height=Math.ceil(L*q);
 const g=c.getContext('2d');g.scale(q,q);const m=L/2,rg=RING[i.g-1],r=rng(i.seed),n=i.pts.length,cf=i.walk||{},pal=(typeof PAL!='undefined'&&PAL[cf.pal])||{g:[rg.c,rg.c,rg.c],s:['#ecdca4','#e4d298'],w:'#1d7893'},art=(typeof ISART!='undefined'&&ISART[cf.seed])||['thatch',null,[]],tk=cf.tk||'tree';g.lineJoin='round';g.lineCap='round';
 const gc=k=>pal.g[k%pal.g.length];
 /* cuerpo: islotes pegados + cuerpo principal con playa; estilo plano e irregular */
 const mp=[];const NP=14;for(let a=0;a<NP;a++){const an=a/NP*Math.PI*2,v=(i.pts[a%n]||1)*(.9+r()*.2);mp.push([an,v])}
 const body=(k,cx,cy)=>{g.beginPath();mp.forEach(([an,v],a)=>{const x=(cx||m)+Math.cos(an)*R*v*k,y=(cy||m)+Math.sin(an)*R*v*k;a?g.lineTo(x,y):g.moveTo(x,y)});g.closePath()};
 const inside=(x,y,k)=>{let c2=false;const P=mp.map(([an,v])=>[m+Math.cos(an)*R*v*k,m+Math.sin(an)*R*v*k]);for(let a=0,b=P.length-1;a<P.length;b=a++){if((P[a][1]>y)!=(P[b][1]>y)&&x<(P[b][0]-P[a][0])*(y-P[a][1])/(P[b][1]-P[a][1])+P[a][0])c2=!c2}return c2};
 const sat=[];const ns=3+Math.floor(r()*4);for(let k=0;k<ns;k++){const an=r()*6.283,d=R*(1.0+r()*.5),rr=R*(.12+r()*.2);sat.push([m+Math.cos(an)*d,m+Math.sin(an)*d,rr])}
 for(const t of sat){g.beginPath();for(let a=0;a<8;a++){const an=a/8*6.283,rr=t[2]*(.8+r()*.4);a?g.lineTo(t[0]+Math.cos(an)*rr,t[1]+Math.sin(an)*rr):g.moveTo(t[0]+rr,t[1])}g.closePath();g.fillStyle=pal.s[0];g.fill();g.lineWidth=4;g.strokeStyle='rgba(255,255,255,.85)';g.stroke()}
 body(1.12);g.fillStyle=pal.s[0];g.fill();g.lineWidth=5;g.strokeStyle='rgba(255,255,255,.92)';g.stroke();
 body(.98);g.fillStyle=gc(0);g.fill();
 g.save();body(.98);g.clip();for(let k=0;k<5;k++){g.beginPath();const cx=m+(r()-.5)*R*.9,cy=m+(r()-.5)*R*.9,rr=R*(.22+r()*.3);for(let a=0;a<9;a++){const an=a/9*6.283,v=rr*(.75+r()*.5);a?g.lineTo(cx+Math.cos(an)*v,cy+Math.sin(an)*v):g.moveTo(cx+v,cy)}g.closePath();g.fillStyle=gc(1+k%2);g.globalAlpha=.55;g.fill()}g.globalAlpha=1;g.restore();
 /* colocación sin choques */
 const placed=[];const put=(x,y,rad)=>{placed.push([x,y,rad])};const free=(x,y,rad)=>{for(const p of placed)if(Math.hypot(p[0]-x,p[1]-y)<p[2]+rad)return false;return true};
 const spot=(rad,k)=>{for(let t=0;t<60;t++){const an=r()*6.283,d=Math.sqrt(r())*R*.95,x=m+Math.cos(an)*d,y=m+Math.sin(an)*d;if(inside(x,y,k||.82)&&free(x,y,rad)){put(x,y,rad);return[x,y]}}return null};
 const u=R/10;/* unidad: 1/10 del radio */
 const E2=(col,x,y,rx,ry,rot)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,rot||0,0,6.3);g.fill()};
 const SHD=(x,y,w)=>E2('rgba(0,0,0,.22)',x+u*.2,y+u*.35,w,w*.32);
 /* huecos fijos: aldea al centro-sur, monumento al norte */
 const vx=m,vy=m+R*.18;put(vx,vy,R*.34);const lmx=m,lmy=m-R*.38;put(lmx,lmy,R*.2);
 /* campos / agua / extras del tema */
 const fld=cf.fld;if(fld){for(let k=0;k<3;k++){const p=spot(u*3.4);if(!p)continue;g.save();g.translate(p[0],p[1]);g.rotate((r()-.5)*.6);const w=u*5.4,h=u*3.2;
   if(fld=='paddy'){g.fillStyle='#bfe27a';g.fillRect(-w/2,-h/2,w,h);g.strokeStyle='#7fb050';g.lineWidth=1.3;for(let y2=-h/2+u*.7;y2<h/2;y2+=u*.7){g.beginPath();g.moveTo(-w/2,y2);g.lineTo(w/2,y2);g.stroke()}g.strokeStyle='#8a6a2a';g.lineWidth=2;g.strokeRect(-w/2,-h/2,w,h)}
   else if(fld=='orchard'){g.fillStyle='rgba(90,60,30,.25)';g.fillRect(-w/2,-h/2,w,h);for(let y2=-h/2+u*.8;y2<h/2;y2+=u*1.3)for(let x2=-w/2+u*.8;x2<w/2;x2+=u*1.3){E2('#2f6a2f',x2,y2,u*.5,u*.5);E2(k%2?'#f2a03a':'#e05a3a',x2+u*.15,y2-u*.1,u*.2,u*.2)}}
   else if(fld=='tea'){g.strokeStyle='#2f6a3a';g.lineWidth=u*.75;for(let y2=-h/2+u*.6;y2<h/2;y2+=u*1.05){g.beginPath();g.moveTo(-w/2,y2);g.quadraticCurveTo(0,y2-u*.5,w/2,y2);g.stroke()}}
   else{g.fillStyle='rgba(90,160,70,.35)';g.fillRect(-w/2,-h/2,w,h);const fc=['#ff6aa8','#ffd84a','#ffffff','#b07aff'];for(let t=0;t<14;t++)E2(fc[t%4],(r()-.5)*w,(r()-.5)*h,u*.38,u*.38)}
   g.restore()}}
 for(let k=0;k<(cf.ponds|0);k++){const p=spot(u*1.6);if(!p)continue;E2('rgba(255,255,255,.55)',p[0],p[1],u*1.5,u*1.0);E2(pal.w,p[0],p[1],u*1.3,u*.85);if(tk=='mangrove'||cf.pal=='loto'){E2('#ff9ac8',p[0]-u*.3,p[1]-u*.1,u*.35,u*.25);E2('#8ad06a',p[0]+u*.4,p[1]+u*.2,u*.3,u*.2)}}
 const ex=cf.extra;
 if(ex=='lagoon'){const p=[m+R*.05,m-R*.05];E2(pal.s[0],p[0],p[1],R*.34,R*.22);E2(pal.w,p[0],p[1],R*.28,R*.17);E2('rgba(255,255,255,.35)',p[0]-R*.08,p[1]-R*.05,R*.1,R*.04)}
 if(ex=='crater'){E2('#3a2a2a',lmx,lmy+u,u*3.4,u*2.2);E2('#ff7a2a',lmx,lmy+u,u*2.3,u*1.4);E2('#ffd25a',lmx,lmy+u,u*1.1,u*.7)}
 if(ex=='mine'){E2('#2a1a12',lmx-u*2.2,lmy+u,u*2,u*1.4);E2('#d84a3a',lmx-u*2.2,lmy+u*.6,u*.5,u*.5);g.fillStyle='#8a5a2a';g.fillRect(lmx+u*.4,lmy,u*2,u*1.2);E2('#333',lmx+u*.9,lmy+u*1.3,u*.35,u*.35);E2('#333',lmx+u*2.1,lmy+u*1.3,u*.35,u*.35)}
 /* árboles / vegetación del tema */
 const nT=Math.round(R/5+(cf.td||.05)*R*1.4);
 const tree=(x,y,k,rr)=>{SHD(x,y,rr);
  if(k=='bamboo'){g.lineWidth=Math.max(1.6,rr*.28);for(let t=-1;t<=1;t++){g.strokeStyle=t?'#4f8f3a':'#6ab04c';g.beginPath();g.moveTo(x+t*rr*.55,y+rr*.4);g.lineTo(x+t*rr*.55+t*rr*.12,y-rr*1.9);g.stroke();g.strokeStyle='#c8e090';g.lineWidth=1;g.beginPath();g.moveTo(x+t*rr*.55-2,y-rr*.5);g.lineTo(x+t*rr*.55+2,y-rr*.5);g.stroke();g.lineWidth=Math.max(1.6,rr*.28)}}
  else if(k=='palm'){g.strokeStyle='#7a5a2a';g.lineWidth=rr*.34;g.beginPath();g.moveTo(x,y+rr*.4);g.quadraticCurveTo(x+rr*.3,y-rr*.7,x+rr*.1,y-rr*1.5);g.stroke();g.strokeStyle='#2f9a3a';g.lineWidth=rr*.5;for(let t=0;t<5;t++){const an=-1.2+t*.6;g.beginPath();g.moveTo(x+rr*.1,y-rr*1.5);g.quadraticCurveTo(x+rr*.1+Math.cos(an)*rr*.9,y-rr*1.5+Math.sin(an)*rr*.5-rr*.3,x+rr*.1+Math.cos(an)*rr*1.5,y-rr*1.5+Math.sin(an)*rr*.9);g.stroke()}}
  else if(k=='rock'||k=='anchor'){g.fillStyle=k=='anchor'?'#4a5a58':'#8a8a92';g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=1;g.beginPath();g.moveTo(x-rr,y+rr*.5);g.lineTo(x-rr*.6,y-rr*.7);g.lineTo(x+rr*.2,y-rr);g.lineTo(x+rr,y+rr*.1);g.lineTo(x+rr*.7,y+rr*.6);g.closePath();g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.25)';g.beginPath();g.moveTo(x-rr*.6,y-rr*.7);g.lineTo(x+rr*.2,y-rr);g.lineTo(x-rr*.1,y-rr*.1);g.closePath();g.fill()}
  else if(k=='pine'){g.fillStyle='#2f6a4a';for(let t=0;t<3;t++){g.beginPath();g.moveTo(x,y-rr*(1.9-t*.1)+t*rr*.55);g.lineTo(x-rr*(.6+t*.25),y-rr*.3+t*rr*.55);g.lineTo(x+rr*(.6+t*.25),y-rr*.3+t*rr*.55);g.closePath();g.fill()}g.fillStyle='#5a3a1a';g.fillRect(x-rr*.12,y+rr*.9,rr*.24,rr*.4)}
  else if(k=='mangrove'){g.strokeStyle='#5a4a2a';g.lineWidth=1.4;for(let t=-2;t<=2;t++){g.beginPath();g.moveTo(x+t*rr*.25,y-rr*.2);g.lineTo(x+t*rr*.5,y+rr*.7);g.stroke()}E2('#2f7a4a',x,y-rr*.55,rr*.95,rr*.7);E2('#3f9a5a',x-rr*.2,y-rr*.75,rr*.5,rr*.35)}
  else if(k=='burnt'){g.strokeStyle='#1a1210';g.lineWidth=rr*.28;g.beginPath();g.moveTo(x,y+rr*.5);g.lineTo(x,y-rr*1.1);g.moveTo(x,y-rr*.3);g.lineTo(x-rr*.7,y-rr*.9);g.moveTo(x,y-rr*.6);g.lineTo(x+rr*.6,y-rr*1.2);g.stroke();E2('rgba(255,120,30,.8)',x-rr*.7,y-rr*.9,rr*.18,rr*.18)}
  else if(k=='cactus'){g.strokeStyle='#3f8a3a';g.lineWidth=rr*.5;g.beginPath();g.moveTo(x,y+rr*.5);g.lineTo(x,y-rr*1.2);g.moveTo(x,y-rr*.1);g.lineTo(x-rr*.6,y-rr*.1);g.lineTo(x-rr*.6,y-rr*.7);g.moveTo(x,y-rr*.4);g.lineTo(x+rr*.6,y-rr*.4);g.lineTo(x+rr*.6,y-rr*.9);g.stroke()}
  else if(k=='coral'){const cc=['#ff6a8a','#ff9a4a','#c06aff'][Math.floor(r()*3)];g.strokeStyle=cc;g.lineWidth=rr*.3;g.beginPath();g.moveTo(x,y+rr*.5);g.lineTo(x,y-rr*.8);g.moveTo(x,y-rr*.1);g.lineTo(x-rr*.6,y-rr*.7);g.moveTo(x,y-rr*.3);g.lineTo(x+rr*.6,y-rr*.9);g.stroke()}
  else if(k=='tent'){g.fillStyle='#d9c58a';g.beginPath();g.moveTo(x,y-rr*1.3);g.lineTo(x-rr,y+rr*.5);g.lineTo(x+rr,y+rr*.5);g.closePath();g.fill();g.strokeStyle='#6a4a22';g.lineWidth=1;g.stroke()}
  else if(k=='ice'){g.fillStyle='#e8f6ff';g.strokeStyle='#8ab6d4';g.lineWidth=1.2;g.beginPath();g.moveTo(x-rr*.8,y+rr*.5);g.lineTo(x-rr*.3,y-rr*1.1);g.lineTo(x+rr*.2,y-rr*.2);g.lineTo(x+rr*.5,y-rr*.8);g.lineTo(x+rr*.9,y+rr*.5);g.closePath();g.fill();g.stroke()}
  else if(k=='crystal'){g.fillStyle='rgba(120,230,255,.9)';g.strokeStyle='#2a8ab8';g.lineWidth=1.2;for(const [dx,hh] of[[-.5,1.0],[0,1.5],[.5,.9]]){g.beginPath();g.moveTo(x+dx*rr,y+rr*.5);g.lineTo(x+dx*rr-rr*.3,y-rr*hh*.4);g.lineTo(x+dx*rr,y-rr*hh);g.lineTo(x+dx*rr+rr*.3,y-rr*hh*.4);g.closePath();g.fill();g.stroke()}}
  else{g.fillStyle='#6a4a22';g.fillRect(x-rr*.14,y,rr*.28,rr*.55);E2('#2f7a3e',x,y-rr*.3,rr*.85,rr*.8);E2('rgba(255,255,255,.18)',x-rr*.25,y-rr*.55,rr*.4,rr*.3)}};
 for(let t=0;t<nT;t++){const rr=u*(.75+r()*.5),p=spot(rr*1.25);if(!p)continue;tree(p[0],p[1],tk,rr)}
 /* aldea: 4 casas con el estilo de su tema */
 const hut=(x,y,w,sty,k)=>{SHD(x,y+w*.3,w*.7);const h=w*.8;
  if(sty=='pagoda'){g.fillStyle='#f1e4c0';g.fillRect(x-w*.4,y-h*.2,w*.8,h*.5);g.fillStyle=['#a8321e','#2f7a6a','#3a5a8a'][k%3];g.beginPath();g.moveTo(x-w*.62,y-h*.15);g.quadraticCurveTo(x,y-h*.55,x,y-h*.8);g.quadraticCurveTo(x,y-h*.55,x+w*.62,y-h*.15);g.closePath();g.fill();g.fillStyle='#8a2f1c';g.fillRect(x-w*.08,y+h*.02,w*.16,h*.28)}
  else if(sty=='thatch'||sty=='stilt'){if(sty=='stilt'){g.strokeStyle='#5a3a1a';g.lineWidth=1.6;for(const dx of[-.3,.3]){g.beginPath();g.moveTo(x+dx*w,y+h*.1);g.lineTo(x+dx*w,y+h*.45);g.stroke()}}g.fillStyle='#c9a46a';g.fillRect(x-w*.38,y-h*.15,w*.76,h*.4);g.fillStyle='#8a6030';g.beginPath();g.moveTo(x-w*.55,y-h*.12);g.lineTo(x,y-h*.7);g.lineTo(x+w*.55,y-h*.12);g.closePath();g.fill()}
  else if(sty=='stone'){g.fillStyle='#a8a8a0';g.fillRect(x-w*.4,y-h*.2,w*.8,h*.5);g.fillStyle='#5a5a62';g.beginPath();g.moveTo(x-w*.5,y-h*.15);g.lineTo(x-w*.3,y-h*.55);g.lineTo(x+w*.3,y-h*.55);g.lineTo(x+w*.5,y-h*.15);g.closePath();g.fill()}
  else if(sty=='tent'){g.fillStyle=['#e8d9a8','#d9744a','#e8d9a8'][k%3];g.beginPath();g.moveTo(x,y-h*.7);g.lineTo(x-w*.55,y+h*.3);g.lineTo(x+w*.55,y+h*.3);g.closePath();g.fill();g.fillStyle='#3a2a1a';g.beginPath();g.moveTo(x,y-h*.05);g.lineTo(x-w*.12,y+h*.3);g.lineTo(x+w*.12,y+h*.3);g.closePath();g.fill()}
  else if(sty=='ship'){g.fillStyle='#6a4a2a';g.beginPath();g.moveTo(x-w*.6,y);g.lineTo(x+w*.6,y);g.lineTo(x+w*.4,y+h*.35);g.lineTo(x-w*.4,y+h*.35);g.closePath();g.fill();g.strokeStyle='#3a2a1a';g.lineWidth=1.6;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-h*.8);g.stroke();g.fillStyle='rgba(235,225,200,.9)';g.beginPath();g.moveTo(x+1,y-h*.75);g.lineTo(x+w*.4,y-h*.2);g.lineTo(x+1,y-h*.2);g.closePath();g.fill()}
  else if(sty=='igloo'){g.fillStyle='#f4fbff';g.beginPath();g.arc(x,y+h*.25,w*.5,Math.PI,0);g.closePath();g.fill();g.strokeStyle='#9cc4dc';g.lineWidth=1.2;g.stroke();g.fillStyle='#4a6a8a';g.beginPath();g.arc(x,y+h*.25,w*.16,Math.PI,0);g.fill()}
  else{g.fillStyle='#e8eef4';g.fillRect(x-w*.4,y-h*.15,w*.8,h*.45);g.fillStyle='#3a6a9a';g.beginPath();g.moveTo(x-w*.55,y-h*.12);g.lineTo(x,y-h*.62);g.lineTo(x+w*.55,y-h*.12);g.closePath();g.fill()}};
 {const sty=art[0],pp=[[-2.6,-1.2],[2.6,-1.2],[-1.4,1.9],[1.5,1.9]];pp.forEach((p,k2)=>hut(vx+p[0]*u,vy+p[1]*u,u*2.5,sty,k2));E2('rgba(120,90,50,.45)',vx,vy+u*.3,u*.9,u*.35)}
 /* monumento / punto de interés del tema */
 {const lm=art[1],x=lmx,y=lmy+u*1.4;SHD(x,y+u*.6,u*1.8);
  const flag=(col)=>{g.strokeStyle='#4a3a2a';g.lineWidth=2;g.beginPath();g.moveTo(x,y+u*.6);g.lineTo(x,y-u*3);g.stroke();g.fillStyle=col;g.beginPath();g.moveTo(x,y-u*3);g.lineTo(x+u*1.6,y-u*2.5);g.lineTo(x,y-u*2);g.closePath();g.fill()};
  if(ex=='light'||lm=='icetower'||lm=='observ'){g.fillStyle='#f4f0e4';g.beginPath();g.moveTo(x-u*.9,y+u*.7);g.lineTo(x-u*.55,y-u*2.6);g.lineTo(x+u*.55,y-u*2.6);g.lineTo(x+u*.9,y+u*.7);g.closePath();g.fill();g.fillStyle='#c0392b';g.fillRect(x-u*.7,y-u*1.2,u*1.4,u*.7);g.fillStyle='#ffe066';g.fillRect(x-u*.5,y-u*3.4,u,u*.8);g.fillStyle='rgba(255,230,120,.35)';g.beginPath();g.moveTo(x,y-u*3);g.lineTo(x+u*4,y-u*4.2);g.lineTo(x+u*4,y-u*1.8);g.closePath();g.fill()}
  else if(lm=='mill'||lm=='mill2'){g.fillStyle='#d8c8a0';g.beginPath();g.moveTo(x-u*.8,y+u*.7);g.lineTo(x-u*.5,y-u*1.4);g.lineTo(x+u*.5,y-u*1.4);g.lineTo(x+u*.8,y+u*.7);g.closePath();g.fill();g.strokeStyle='#6a4a2a';g.lineWidth=2.2;for(let t=0;t<4;t++){const an=t*Math.PI/2+.5;g.beginPath();g.moveTo(x,y-u*1.4);g.lineTo(x+Math.cos(an)*u*2.2,y-u*1.4+Math.sin(an)*u*2.2);g.stroke()}}
  else if(lm=='forge'||lm=='brazier'||lm=='vents'){g.fillStyle='#4a4a52';g.fillRect(x-u*1.1,y-u*.2,u*2.2,u*1);E2('#ff7a2a',x,y-u*.6,u*.8,u*1.1);E2('#ffd25a',x,y-u*.4,u*.4,u*.6);if(lm=='vents'){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;for(const dx of[-1,0,1]){g.beginPath();g.moveTo(x+dx*u,y-u*1.2);g.quadraticCurveTo(x+dx*u+u*.5,y-u*2.2,x+dx*u,y-u*3);g.stroke()}}}
  else if(lm=='pyramid'){g.fillStyle='#e0c070';g.beginPath();g.moveTo(x,y-u*2.6);g.lineTo(x-u*2.2,y+u*.8);g.lineTo(x+u*2.2,y+u*.8);g.closePath();g.fill();g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.moveTo(x,y-u*2.6);g.lineTo(x+u*2.2,y+u*.8);g.lineTo(x,y+u*.8);g.closePath();g.fill()}
  else if(lm=='mirage'){g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2;for(let t=0;t<3;t++){g.beginPath();g.moveTo(x-u*2,y-u*t*.8);g.quadraticCurveTo(x,y-u*t*.8-u*.8,x+u*2,y-u*t*.8);g.stroke()}}
  else if(lm=='anchormon'||ex=='wrecks'){g.strokeStyle='#4a5a58';g.lineWidth=2.6;g.beginPath();g.moveTo(x,y-u*2.4);g.lineTo(x,y+u*.6);g.moveTo(x-u*1.3,y-u*.2);g.quadraticCurveTo(x,y+u*1.4,x+u*1.3,y-u*.2);g.moveTo(x-u*.8,y-u*1.8);g.lineTo(x+u*.8,y-u*1.8);g.stroke()}
  else if(lm=='coralarch'||lm=='icegate'||lm=='gate'||lm=='fortgate'||lm=='shellarch'){const cc=lm=='coralarch'?'#ff7a9a':lm=='shellarch'?'#f4e8d8':lm=='icegate'?'#cfeaff':'#9a8a7a';g.strokeStyle=cc;g.lineWidth=u*.9;g.beginPath();g.moveTo(x-u*1.6,y+u*.7);g.lineTo(x-u*1.6,y-u*1);g.quadraticCurveTo(x,y-u*3.4,x+u*1.6,y-u*1);g.lineTo(x+u*1.6,y+u*.7);g.stroke()}
  else if(lm=='totem'||lm=='runes'||lm=='jotun'||lm=='mermaid'){g.fillStyle=lm=='runes'?'#9a9aa8':lm=='mermaid'?'#8ad0d8':'#8a5a2a';g.fillRect(x-u*.5,y-u*2.6,u,u*3.2);g.fillStyle=lm=='totem'?'#d84a3a':'#3a3a42';g.fillRect(x-u*.9,y-u*2.2,u*1.8,u*.45);E2('#ffd25a',x,y-u*2.8,u*.5,u*.5)}
  else if(lm=='crystals'||lm=='bigigloo'||lm=='longship'||lm=='valhalla'){if(lm=='crystals')tree(x,y,'crystal',u*1.5);else if(lm=='longship')hut(x,y,u*3.4,'ship',0);else if(lm=='bigigloo')hut(x,y,u*3.4,'igloo',0);else{g.fillStyle='#8a6a3a';g.fillRect(x-u*2,y-u*.4,u*4,u*1.1);g.fillStyle='#5a3a1a';g.beginPath();g.moveTo(x-u*2.3,y-u*.3);g.lineTo(x,y-u*2.2);g.lineTo(x+u*2.3,y-u*.3);g.closePath();g.fill()}}
  else if(ex=='skull'||lm=='bigtent'||ex=='stalls'||ex=='temple'||lm=='shrine'||lm=='teahouse'||lm=='bampav'||lm=='lotuspav'||lm=='farm'||lm=='racks'||lm=='dam'||lm=='witch'||lm=='stiltbig'||lm=='glass'||lm=='minerd'||lm=='krakenmast'){
   if(ex=='skull'){E2('#efe8d8',x,y-u*.6,u*1.5,u*1.3);g.fillStyle='#2a2a30';g.beginPath();g.arc(x-u*.55,y-u*.7,u*.35,0,6.3);g.arc(x+u*.55,y-u*.7,u*.35,0,6.3);g.fill();g.fillRect(x-u*.9,y+u*.4,u*1.8,u*.4)}
   else if(lm=='krakenmast'){g.strokeStyle='#5a3a1a';g.lineWidth=2.4;g.beginPath();g.moveTo(x,y+u*.6);g.lineTo(x,y-u*3);g.stroke();g.strokeStyle='#7a5aa0';g.lineWidth=u*.5;g.beginPath();g.moveTo(x-u*1.8,y+u*.6);g.quadraticCurveTo(x-u*.5,y-u*1.8,x,y-u*3);g.stroke()}
   else if(lm=='bigtent'||ex=='stalls'){for(let t=-1;t<=1;t++){g.fillStyle=['#d8483a','#f0c040','#3a8ad0'][t+1];g.fillRect(x+t*u*1.5-u*.65,y-u*.5,u*1.3,u*.5);g.fillStyle='#fff';g.fillRect(x+t*u*1.5-u*.65,y,u*1.3,u*.5)}}
   else if(ex=='temple'||lm=='shrine'||lm=='teahouse'||lm=='bampav'||lm=='lotuspav'){g.fillStyle=ex=='temple'?'#f0c24a':'#a8321e';g.beginPath();g.moveTo(x-u*2,y-u*.3);g.quadraticCurveTo(x,y-u*1.4,x,y-u*2.2);g.quadraticCurveTo(x,y-u*1.4,x+u*2,y-u*.3);g.closePath();g.fill();g.fillStyle='#e8d8b0';g.fillRect(x-u*1.4,y-u*.3,u*.4,u*1.2);g.fillRect(x+u*1,y-u*.3,u*.4,u*1.2);g.fillRect(x-u*.2,y-u*.3,u*.4,u*1.2)}
   else if(lm=='farm'||lm=='racks'){g.strokeStyle='#8a6030';g.lineWidth=2;for(let t=-1;t<=1;t++){g.beginPath();g.moveTo(x+t*u*1.3,y+u*.5);g.lineTo(x+t*u*1.3,y-u*1.3);g.stroke()}g.beginPath();g.moveTo(x-u*1.8,y-u*1);g.lineTo(x+u*1.8,y-u*1);g.stroke()}
   else if(lm=='dam'){g.fillStyle='#8a8a92';g.fillRect(x-u*2,y-u*.4,u*4,u*.9);E2(pal.w,x,y+u*.9,u*2,u*.5)}
   else if(lm=='witch'){g.fillStyle='#3a5a3a';g.beginPath();g.moveTo(x-u*1.1,y+u*.6);g.lineTo(x-u*.8,y-u*.8);g.lineTo(x,y-u*2);g.lineTo(x+u*.8,y-u*.8);g.lineTo(x+u*1.1,y+u*.6);g.closePath();g.fill();E2('rgba(150,255,120,.7)',x,y-u*.1,u*.5,u*.5)}
   else if(lm=='glass'){g.fillStyle='rgba(180,230,255,.85)';g.beginPath();g.moveTo(x,y-u*2.2);g.lineTo(x-u*1.2,y+u*.5);g.lineTo(x+u*1.2,y+u*.5);g.closePath();g.fill();g.strokeStyle='#fff';g.lineWidth=1.2;g.stroke()}
   else if(lm=='minerd'){g.fillStyle='#5a3a2a';g.fillRect(x-u*1.2,y-u*.9,u*2.4,u*1.5);g.fillStyle='#1a1008';g.fillRect(x-u*.5,y-u*.2,u,u*.8)}
   else{hut(x,y,u*3.4,'stilt',0)}}
  else if(ex=='ruins'||lm==null&&(art[0]=='stone')){g.fillStyle='#b8b0a0';for(const dx of[-1.6,0,1.6]){const hh=u*(1.2+Math.abs(dx)*.4);g.fillRect(x+dx*u-u*.32,y-hh+u*.6,u*.64,hh)}}
  else flag(rg.lv[0]>0?'#e0503a':'#e0503a')}
 /* decoración menor del tema (arte[2]) */
 for(const dk of (art[2]||[])){for(let t=0;t<3;t++){const p=spot(u*1.0,.88);if(!p)continue;const x=p[0],y=p[1];
  if(dk=='flower'||dk=='lantern'||dk=='star'||dk=='starS'){E2(dk=='lantern'?'#ffcf4a':['#ff6aa8','#ffd84a','#ffffff'][t%3],x,y,u*.35,u*.35)}
  else if(dk=='shell'||dk=='pebble'||dk=='icesh'||dk=='snowm'){E2(dk=='snowm'?'#ffffff':dk=='shell'?'#f4e0d0':'#b8b8b0',x,y,u*.4,u*.3)}
  else if(dk=='ember'||dk=='wisp'||dk=='shimmer'){E2(dk=='ember'?'rgba(255,130,40,.9)':'rgba(190,240,255,.75)',x,y,u*.4,u*.4)}
  else if(dk=='bone'||dk=='skullS'){g.strokeStyle='#efe8d8';g.lineWidth=2;g.beginPath();g.moveTo(x-u*.5,y);g.lineTo(x+u*.5,y);g.stroke()}
  else if(dk=='crate'||dk=='sack'||dk=='plank'){g.fillStyle=dk=='sack'?'#d8c090':'#8a5a2a';g.fillRect(x-u*.4,y-u*.3,u*.8,u*.6)}
  else if(dk=='reed'||dk=='tuft'||dk=='leaf'||dk=='bamb'||dk=='lotus'||dk=='puddle'||dk=='mush'||dk=='bubble'){if(dk=='puddle'||dk=='bubble')E2(pal.w,x,y,u*.7,u*.4);else if(dk=='mush'){E2('#e8e0d0',x,y+u*.2,u*.12,u*.3);E2('#d84a3a',x,y,u*.4,u*.28)}else{g.strokeStyle='#3f8a3a';g.lineWidth=1.6;g.beginPath();g.moveTo(x,y+u*.3);g.lineTo(x,y-u*.5);g.moveTo(x+u*.2,y+u*.3);g.lineTo(x+u*.35,y-u*.3);g.stroke()}}
  else E2('rgba(80,60,40,.6)',x,y,u*.3,u*.25)}}
 return WIS[i.id]={c,L}}
/* v560: ARTE REAL de cada isla (el mismo que ves al desembarcar: terreno, árboles, aldea, templo/monumento, muelle). Se arma de a una por turno para no trabar; mientras tanto se ve el dibujo simple. */
const WRQ=[],WRD={};let WRB=0;

/* v561: ISLA PINTADA. Misma geometría real de la isla (isGen: costa, árboles, aldea, templo/monumento, muelle, campos), pero el terreno se suaviza y se pinta como el mapa de los continentes (manchas suaves, grano, relieve y espuma) y los objetos llevan sombra y volumen. */
function wIslS(i){const cf=i.walk;if(!cf||typeof isGen!='function')return null;const D=isGen(cf);const pal=(typeof PAL!='undefined'&&PAL[cf.pal])||{g:['#69b560','#5aa856','#62b05b'],s:['#ecdca4','#e4d298'],w:'#1d7893'},art=(typeof ISART!='undefined'&&ISART[cf.seed])||['thatch',null,[]],tk=cf.tk||'tree',rg=RING[i.g-1],ex=cf.extra;
 const hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)],P=a=>a.map(hx),G=P(pal.g),SD=P(pal.s),WT=hx(pal.w);
 let x0=IW,x1=0,y0=IH,y1=0;for(let y=0;y<IH;y++)for(let x=0;x<IW;x++)if(D.g[y*IW+x]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 const M=4,cx0=Math.max(0,x0-M),cy0=Math.max(0,y0-M),cx1=Math.min(IW-1,x1+M),cy1=Math.min(IH-1,y1+M),cw=cx1-cx0+1,ch=cy1-cy0+1,Wd=Math.min(620,Math.max(420,cw*7)),k=Wd/cw,Ht=Math.round(ch*k);
 const dock=new Set(D.dock.map(q=>q[1]*IW+q[0]));
 /* campos de celdas (cw×ch) y desenfoque */
 const mk=()=>new Float32Array(cw*ch),Lm=mk(),Sm=mk(),Pd=mk(),Lk=mk(),Pt=mk(),Pz=mk();
 for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const X=x+cx0,Y=y+cy0,q=Y*IW+X,o=y*cw+x;if(D.lake&&D.lake[q])Lm[o]=1;if(D.g[q]&&!dock.has(q)){Lm[o]=1;if(D.sand[q])Sm[o]=1;if(D.padM[q])Pd[o]=1;if(D.path[q])Pt[o]=1}if(D.lake&&D.lake[q])Lk[o]=1;if(X>=D.plaza.x0&&X<=D.plaza.x1&&Y>=D.plaza.y0&&Y<=D.plaza.y1&&!cf.city)Pz[o]=1}
 const blur=(a,n)=>{let s=a,t=new Float32Array(a.length);for(let it=0;it<n;it++){for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){let v=0,c=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=cw||Y>=ch)continue;const w=(dx&&dy)?1:(dx||dy)?2:4;v+=s[Y*cw+X]*w;c+=w}t[y*cw+x]=v/c}const z=s;s=t;t=z===a?new Float32Array(a.length):z}return s};
 const Lb=blur(Lm,2),Lb2=blur(Lm,5),Sb=blur(Sm,2),Pb=blur(Pd,1),Kb=blur(Lk,1),Tb=blur(Pt,1),Zb=blur(Pz,1);
 const samp=(a,fx,fy)=>{fx-=.5;fy-=.5;const x=Math.floor(fx),y=Math.floor(fy),tx=fx-x,ty=fy-y,g=(X,Y)=>(X<0||Y<0||X>=cw||Y>=ch)?0:a[Y*cw+X];return(g(x,y)*(1-tx)+g(x+1,y)*tx)*(1-ty)+(g(x,y+1)*(1-tx)+g(x+1,y+1)*tx)*ty};
 const sm=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
 const c=document.createElement('canvas');c.width=Wd;c.height=Ht;const g=c.getContext('2d'),im=g.createImageData(Wd,Ht),dd=im.data,rr0=rng(cf.seed+5),ph=[rr0()*6,rr0()*6,rr0()*6];
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
 for(let py=0,o=0;py<Ht;py++)for(let px=0;px<Wd;px++,o+=4){const fx=px/k,fy=py/k,a=samp(Lb,fx,fy),a2=samp(Lb2,fx,fy),land=sm(.36,.64,a);let r,gg,b,al;
  const nz=(Math.sin(fx*.35+ph[0])+Math.sin(fy*.43+fx*.17+ph[1])+Math.sin((fx+fy)*.23+ph[2]))/3,gr=((px*374761393+py*668265263)>>>7&15)/15-.5;
  if(land>0){const sa=sm(.25,.75,samp(Sb,fx,fy));let col=mix(mix(G[0],G[1],sm(-.4,.4,nz)),G[2%G.length],sm(.3,.9,Math.abs(nz)));
   const pd=sm(.35,.65,samp(Pb,fx,fy));if(pd>0){let fc;if(cf.fld=='paddy')fc=(Math.floor(py/(k*1.1))%2)?[140,205,95]:[120,190,80];else if(cf.fld=='tea')fc=(Math.floor((px+Math.sin(py*.1)*3)/(k*.9))%2)?[70,128,60]:[58,112,48];else if(cf.fld=='flor')fc=((px*7+py*13)%9<2)?[232,90,160]:[118,86,138];else fc=((px>>2)+(py>>2))%2?[142,106,60]:[128,96,54];col=mix(col,fc,pd*.85)}
   col=mix(col,mix(SD[0],SD[1],sm(-.3,.3,nz)),sa);
   const lw=sm(.3,.62,samp(Kb,fx,fy));if(lw>0){const wv=1+Math.sin(fx*2.1+fy*1.3)*.06;const lc=cf.lake=='lava'?[232,84+Math.sin(fx*1.7+fy*2.3)*40,28]:cf.lake?[200,200,48]:[Math.min(255,WT[0]*wv),Math.min(255,WT[1]*wv),Math.min(255,WT[2]*wv)];col=mix(col,lc,lw)}
   const pt=sm(.3,.6,samp(Tb,fx,fy));if(pt>0)col=mix(col,[206,176,122],pt*.9);const pz=sm(.4,.7,samp(Zb,fx,fy));if(pz>0){const grid=((px/k/3)%1<.06||(py/k/3)%1<.06)?-14:0;col=mix(col,[216+grid,188+grid,134+grid],pz*.92)}
   /* relieve: borde norte claro, sur oscuro; grano; contorno de tinta fino */
   const gy=samp(Lb,fx,fy+.9)-samp(Lb,fx,fy-.9),gx=samp(Lb,fx+.9,fy)-samp(Lb,fx-.9,fy);let f=1+nz*.07+gr*.06+(gy*.3-gx*.1);const ol=Math.exp(-Math.pow((a-.5)/.1,2));f*=1-.42*ol;
   r=Math.min(255,col[0]*f);gg=Math.min(255,col[1]*f);b=Math.min(255,col[2]*f);al=land*255}
  else{const glow=sm(.02,.3,a2),foam=Math.exp(-Math.pow((a-.28)/.09,2));r=150+105*foam*.8;gg=235+20*foam;b=240+15*foam;al=Math.min(255,255*(glow*.55*(1-land)+foam*.85))}
  dd[o]=r;dd[o+1]=gg;dd[o+2]=b;dd[o+3]=al}
 g.putImageData(im,0,0);
 /* objetos: muelle, sombras y volumen */
 const u=k*1.25,r=rng(cf.seed+17),E2=(col,x,y,rx,ry,rot)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,rot||0,0,6.3);g.fill()},SHD=(x,y,w)=>E2('rgba(0,0,0,.24)',x+u*.25,y+u*.4,w,w*.34);g.lineJoin='round';g.lineCap='round';
 const CX=cx=>(cx-cx0+.5)*k,CY=cy=>(cy-cy0+.5)*k;
 for(const [x,y] of D.dock){const X=(x-cx0)*k,Y=(y-cy0)*k;g.fillStyle=(y%2)?'#a8743a':'#b98246';g.fillRect(X,Y,k+.6,k+.6);g.fillStyle='rgba(60,30,10,.45)';g.fillRect(X,Y+k-1.5,k+.6,1.5)}
 g.fillStyle='#5a3a1a';for(let y=D.ymax+1;y<=D.ymax+7;y+=2){g.fillRect((48-cx0)*k-1,(y-cy0)*k,3,3);g.fillRect((52-cx0)*k-1,(y-cy0)*k,3,3)}
const tree=(x,y,k,rr)=>{SHD(x,y,rr);
  if(k=='bamboo'){g.lineWidth=Math.max(1.6,rr*.28);for(let t=-1;t<=1;t++){g.strokeStyle=t?'#4f8f3a':'#6ab04c';g.beginPath();g.moveTo(x+t*rr*.55,y+rr*.4);g.lineTo(x+t*rr*.55+t*rr*.12,y-rr*1.9);g.stroke();g.strokeStyle='#c8e090';g.lineWidth=1;g.beginPath();g.moveTo(x+t*rr*.55-2,y-rr*.5);g.lineTo(x+t*rr*.55+2,y-rr*.5);g.stroke();g.lineWidth=Math.max(1.6,rr*.28)}}
  else if(k=='palm'){g.strokeStyle='#7a5a2a';g.lineWidth=rr*.34;g.beginPath();g.moveTo(x,y+rr*.4);g.quadraticCurveTo(x+rr*.3,y-rr*.7,x+rr*.1,y-rr*1.5);g.stroke();g.strokeStyle='#2f9a3a';g.lineWidth=rr*.5;for(let t=0;t<5;t++){const an=-1.2+t*.6;g.beginPath();g.moveTo(x+rr*.1,y-rr*1.5);g.quadraticCurveTo(x+rr*.1+Math.cos(an)*rr*.9,y-rr*1.5+Math.sin(an)*rr*.5-rr*.3,x+rr*.1+Math.cos(an)*rr*1.5,y-rr*1.5+Math.sin(an)*rr*.9);g.stroke()}}
  else if(k=='rock'||k=='anchor'){g.fillStyle=k=='anchor'?'#4a5a58':'#8a8a92';g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=1;g.beginPath();g.moveTo(x-rr,y+rr*.5);g.lineTo(x-rr*.6,y-rr*.7);g.lineTo(x+rr*.2,y-rr);g.lineTo(x+rr,y+rr*.1);g.lineTo(x+rr*.7,y+rr*.6);g.closePath();g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.25)';g.beginPath();g.moveTo(x-rr*.6,y-rr*.7);g.lineTo(x+rr*.2,y-rr);g.lineTo(x-rr*.1,y-rr*.1);g.closePath();g.fill()}
  else if(k=='pine'){g.fillStyle='#2f6a4a';for(let t=0;t<3;t++){g.beginPath();g.moveTo(x,y-rr*(1.9-t*.1)+t*rr*.55);g.lineTo(x-rr*(.6+t*.25),y-rr*.3+t*rr*.55);g.lineTo(x+rr*(.6+t*.25),y-rr*.3+t*rr*.55);g.closePath();g.fill()}g.fillStyle='#5a3a1a';g.fillRect(x-rr*.12,y+rr*.9,rr*.24,rr*.4)}
  else if(k=='mangrove'){g.strokeStyle='#5a4a2a';g.lineWidth=1.4;for(let t=-2;t<=2;t++){g.beginPath();g.moveTo(x+t*rr*.25,y-rr*.2);g.lineTo(x+t*rr*.5,y+rr*.7);g.stroke()}E2('#2f7a4a',x,y-rr*.55,rr*.95,rr*.7);E2('#3f9a5a',x-rr*.2,y-rr*.75,rr*.5,rr*.35)}
  else if(k=='burnt'){g.strokeStyle='#1a1210';g.lineWidth=rr*.28;g.beginPath();g.moveTo(x,y+rr*.5);g.lineTo(x,y-rr*1.1);g.moveTo(x,y-rr*.3);g.lineTo(x-rr*.7,y-rr*.9);g.moveTo(x,y-rr*.6);g.lineTo(x+rr*.6,y-rr*1.2);g.stroke();E2('rgba(255,120,30,.8)',x-rr*.7,y-rr*.9,rr*.18,rr*.18)}
  else if(k=='cactus'){g.strokeStyle='#3f8a3a';g.lineWidth=rr*.5;g.beginPath();g.moveTo(x,y+rr*.5);g.lineTo(x,y-rr*1.2);g.moveTo(x,y-rr*.1);g.lineTo(x-rr*.6,y-rr*.1);g.lineTo(x-rr*.6,y-rr*.7);g.moveTo(x,y-rr*.4);g.lineTo(x+rr*.6,y-rr*.4);g.lineTo(x+rr*.6,y-rr*.9);g.stroke()}
  else if(k=='coral'){const cc=['#ff6a8a','#ff9a4a','#c06aff'][Math.floor(r()*3)];g.strokeStyle=cc;g.lineWidth=rr*.3;g.beginPath();g.moveTo(x,y+rr*.5);g.lineTo(x,y-rr*.8);g.moveTo(x,y-rr*.1);g.lineTo(x-rr*.6,y-rr*.7);g.moveTo(x,y-rr*.3);g.lineTo(x+rr*.6,y-rr*.9);g.stroke()}
  else if(k=='tent'){g.fillStyle='#d9c58a';g.beginPath();g.moveTo(x,y-rr*1.3);g.lineTo(x-rr,y+rr*.5);g.lineTo(x+rr,y+rr*.5);g.closePath();g.fill();g.strokeStyle='#6a4a22';g.lineWidth=1;g.stroke()}
  else if(k=='ice'){g.fillStyle='#e8f6ff';g.strokeStyle='#8ab6d4';g.lineWidth=1.2;g.beginPath();g.moveTo(x-rr*.8,y+rr*.5);g.lineTo(x-rr*.3,y-rr*1.1);g.lineTo(x+rr*.2,y-rr*.2);g.lineTo(x+rr*.5,y-rr*.8);g.lineTo(x+rr*.9,y+rr*.5);g.closePath();g.fill();g.stroke()}
  else if(k=='crystal'){g.fillStyle='rgba(120,230,255,.9)';g.strokeStyle='#2a8ab8';g.lineWidth=1.2;for(const [dx,hh] of[[-.5,1.0],[0,1.5],[.5,.9]]){g.beginPath();g.moveTo(x+dx*rr,y+rr*.5);g.lineTo(x+dx*rr-rr*.3,y-rr*hh*.4);g.lineTo(x+dx*rr,y-rr*hh);g.lineTo(x+dx*rr+rr*.3,y-rr*hh*.4);g.closePath();g.fill();g.stroke()}}
  else{g.fillStyle='#6a4a22';g.fillRect(x-rr*.14,y,rr*.28,rr*.55);E2('#2f7a3e',x,y-rr*.3,rr*.85,rr*.8);E2('rgba(255,255,255,.18)',x-rr*.25,y-rr*.55,rr*.4,rr*.3)}};

 const hut=(x,y,w,sty,k)=>{SHD(x,y+w*.3,w*.7);const h=w*.8;
  if(sty=='pagoda'){g.fillStyle='#f1e4c0';g.fillRect(x-w*.4,y-h*.2,w*.8,h*.5);g.fillStyle=['#a8321e','#2f7a6a','#3a5a8a'][k%3];g.beginPath();g.moveTo(x-w*.62,y-h*.15);g.quadraticCurveTo(x,y-h*.55,x,y-h*.8);g.quadraticCurveTo(x,y-h*.55,x+w*.62,y-h*.15);g.closePath();g.fill();g.fillStyle='#8a2f1c';g.fillRect(x-w*.08,y+h*.02,w*.16,h*.28)}
  else if(sty=='thatch'||sty=='stilt'){if(sty=='stilt'){g.strokeStyle='#5a3a1a';g.lineWidth=1.6;for(const dx of[-.3,.3]){g.beginPath();g.moveTo(x+dx*w,y+h*.1);g.lineTo(x+dx*w,y+h*.45);g.stroke()}}g.fillStyle='#c9a46a';g.fillRect(x-w*.38,y-h*.15,w*.76,h*.4);g.fillStyle='#8a6030';g.beginPath();g.moveTo(x-w*.55,y-h*.12);g.lineTo(x,y-h*.7);g.lineTo(x+w*.55,y-h*.12);g.closePath();g.fill()}
  else if(sty=='stone'){g.fillStyle='#a8a8a0';g.fillRect(x-w*.4,y-h*.2,w*.8,h*.5);g.fillStyle='#5a5a62';g.beginPath();g.moveTo(x-w*.5,y-h*.15);g.lineTo(x-w*.3,y-h*.55);g.lineTo(x+w*.3,y-h*.55);g.lineTo(x+w*.5,y-h*.15);g.closePath();g.fill()}
  else if(sty=='tent'){g.fillStyle=['#e8d9a8','#d9744a','#e8d9a8'][k%3];g.beginPath();g.moveTo(x,y-h*.7);g.lineTo(x-w*.55,y+h*.3);g.lineTo(x+w*.55,y+h*.3);g.closePath();g.fill();g.fillStyle='#3a2a1a';g.beginPath();g.moveTo(x,y-h*.05);g.lineTo(x-w*.12,y+h*.3);g.lineTo(x+w*.12,y+h*.3);g.closePath();g.fill()}
  else if(sty=='ship'){g.fillStyle='#6a4a2a';g.beginPath();g.moveTo(x-w*.6,y);g.lineTo(x+w*.6,y);g.lineTo(x+w*.4,y+h*.35);g.lineTo(x-w*.4,y+h*.35);g.closePath();g.fill();g.strokeStyle='#3a2a1a';g.lineWidth=1.6;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-h*.8);g.stroke();g.fillStyle='rgba(235,225,200,.9)';g.beginPath();g.moveTo(x+1,y-h*.75);g.lineTo(x+w*.4,y-h*.2);g.lineTo(x+1,y-h*.2);g.closePath();g.fill()}
  else if(sty=='igloo'){g.fillStyle='#f4fbff';g.beginPath();g.arc(x,y+h*.25,w*.5,Math.PI,0);g.closePath();g.fill();g.strokeStyle='#9cc4dc';g.lineWidth=1.2;g.stroke();g.fillStyle='#4a6a8a';g.beginPath();g.arc(x,y+h*.25,w*.16,Math.PI,0);g.fill()}
  else{g.fillStyle='#e8eef4';g.fillRect(x-w*.4,y-h*.15,w*.8,h*.45);g.fillStyle='#3a6a9a';g.beginPath();g.moveTo(x-w*.55,y-h*.12);g.lineTo(x,y-h*.62);g.lineTo(x+w*.55,y-h*.12);g.closePath();g.fill()}};

 const glyph=(lmx,lmy,LM1)=>{const lm=LM1,x=lmx,y=lmy+u*1.4;SHD(x,y+u*.6,u*1.8);
  const flag=(col)=>{g.strokeStyle='#4a3a2a';g.lineWidth=2;g.beginPath();g.moveTo(x,y+u*.6);g.lineTo(x,y-u*3);g.stroke();g.fillStyle=col;g.beginPath();g.moveTo(x,y-u*3);g.lineTo(x+u*1.6,y-u*2.5);g.lineTo(x,y-u*2);g.closePath();g.fill()};
  if(ex=='light'||lm=='icetower'||lm=='observ'){g.fillStyle='#f4f0e4';g.beginPath();g.moveTo(x-u*.9,y+u*.7);g.lineTo(x-u*.55,y-u*2.6);g.lineTo(x+u*.55,y-u*2.6);g.lineTo(x+u*.9,y+u*.7);g.closePath();g.fill();g.fillStyle='#c0392b';g.fillRect(x-u*.7,y-u*1.2,u*1.4,u*.7);g.fillStyle='#ffe066';g.fillRect(x-u*.5,y-u*3.4,u,u*.8);g.fillStyle='rgba(255,230,120,.35)';g.beginPath();g.moveTo(x,y-u*3);g.lineTo(x+u*4,y-u*4.2);g.lineTo(x+u*4,y-u*1.8);g.closePath();g.fill()}
  else if(lm=='mill'||lm=='mill2'){g.fillStyle='#d8c8a0';g.beginPath();g.moveTo(x-u*.8,y+u*.7);g.lineTo(x-u*.5,y-u*1.4);g.lineTo(x+u*.5,y-u*1.4);g.lineTo(x+u*.8,y+u*.7);g.closePath();g.fill();g.strokeStyle='#6a4a2a';g.lineWidth=2.2;for(let t=0;t<4;t++){const an=t*Math.PI/2+.5;g.beginPath();g.moveTo(x,y-u*1.4);g.lineTo(x+Math.cos(an)*u*2.2,y-u*1.4+Math.sin(an)*u*2.2);g.stroke()}}
  else if(lm=='forge'||lm=='brazier'||lm=='vents'){g.fillStyle='#4a4a52';g.fillRect(x-u*1.1,y-u*.2,u*2.2,u*1);E2('#ff7a2a',x,y-u*.6,u*.8,u*1.1);E2('#ffd25a',x,y-u*.4,u*.4,u*.6);if(lm=='vents'){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;for(const dx of[-1,0,1]){g.beginPath();g.moveTo(x+dx*u,y-u*1.2);g.quadraticCurveTo(x+dx*u+u*.5,y-u*2.2,x+dx*u,y-u*3);g.stroke()}}}
  else if(lm=='pyramid'){g.fillStyle='#e0c070';g.beginPath();g.moveTo(x,y-u*2.6);g.lineTo(x-u*2.2,y+u*.8);g.lineTo(x+u*2.2,y+u*.8);g.closePath();g.fill();g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.moveTo(x,y-u*2.6);g.lineTo(x+u*2.2,y+u*.8);g.lineTo(x,y+u*.8);g.closePath();g.fill()}
  else if(lm=='mirage'){g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2;for(let t=0;t<3;t++){g.beginPath();g.moveTo(x-u*2,y-u*t*.8);g.quadraticCurveTo(x,y-u*t*.8-u*.8,x+u*2,y-u*t*.8);g.stroke()}}
  else if(lm=='anchormon'||ex=='wrecks'){g.strokeStyle='#4a5a58';g.lineWidth=2.6;g.beginPath();g.moveTo(x,y-u*2.4);g.lineTo(x,y+u*.6);g.moveTo(x-u*1.3,y-u*.2);g.quadraticCurveTo(x,y+u*1.4,x+u*1.3,y-u*.2);g.moveTo(x-u*.8,y-u*1.8);g.lineTo(x+u*.8,y-u*1.8);g.stroke()}
  else if(lm=='coralarch'||lm=='icegate'||lm=='gate'||lm=='fortgate'||lm=='shellarch'){const cc=lm=='coralarch'?'#ff7a9a':lm=='shellarch'?'#f4e8d8':lm=='icegate'?'#cfeaff':'#9a8a7a';g.strokeStyle=cc;g.lineWidth=u*.9;g.beginPath();g.moveTo(x-u*1.6,y+u*.7);g.lineTo(x-u*1.6,y-u*1);g.quadraticCurveTo(x,y-u*3.4,x+u*1.6,y-u*1);g.lineTo(x+u*1.6,y+u*.7);g.stroke()}
  else if(lm=='totem'||lm=='runes'||lm=='jotun'||lm=='mermaid'){g.fillStyle=lm=='runes'?'#9a9aa8':lm=='mermaid'?'#8ad0d8':'#8a5a2a';g.fillRect(x-u*.5,y-u*2.6,u,u*3.2);g.fillStyle=lm=='totem'?'#d84a3a':'#3a3a42';g.fillRect(x-u*.9,y-u*2.2,u*1.8,u*.45);E2('#ffd25a',x,y-u*2.8,u*.5,u*.5)}
  else if(lm=='crystals'||lm=='bigigloo'||lm=='longship'||lm=='valhalla'){if(lm=='crystals')tree(x,y,'crystal',u*1.5);else if(lm=='longship')hut(x,y,u*3.4,'ship',0);else if(lm=='bigigloo')hut(x,y,u*3.4,'igloo',0);else{g.fillStyle='#8a6a3a';g.fillRect(x-u*2,y-u*.4,u*4,u*1.1);g.fillStyle='#5a3a1a';g.beginPath();g.moveTo(x-u*2.3,y-u*.3);g.lineTo(x,y-u*2.2);g.lineTo(x+u*2.3,y-u*.3);g.closePath();g.fill()}}
  else if(ex=='skull'||lm=='bigtent'||ex=='stalls'||ex=='temple'||lm=='shrine'||lm=='teahouse'||lm=='bampav'||lm=='lotuspav'||lm=='farm'||lm=='racks'||lm=='dam'||lm=='witch'||lm=='stiltbig'||lm=='glass'||lm=='minerd'||lm=='krakenmast'){
   if(ex=='skull'){E2('#efe8d8',x,y-u*.6,u*1.5,u*1.3);g.fillStyle='#2a2a30';g.beginPath();g.arc(x-u*.55,y-u*.7,u*.35,0,6.3);g.arc(x+u*.55,y-u*.7,u*.35,0,6.3);g.fill();g.fillRect(x-u*.9,y+u*.4,u*1.8,u*.4)}
   else if(lm=='krakenmast'){g.strokeStyle='#5a3a1a';g.lineWidth=2.4;g.beginPath();g.moveTo(x,y+u*.6);g.lineTo(x,y-u*3);g.stroke();g.strokeStyle='#7a5aa0';g.lineWidth=u*.5;g.beginPath();g.moveTo(x-u*1.8,y+u*.6);g.quadraticCurveTo(x-u*.5,y-u*1.8,x,y-u*3);g.stroke()}
   else if(lm=='bigtent'||ex=='stalls'){for(let t=-1;t<=1;t++){g.fillStyle=['#d8483a','#f0c040','#3a8ad0'][t+1];g.fillRect(x+t*u*1.5-u*.65,y-u*.5,u*1.3,u*.5);g.fillStyle='#fff';g.fillRect(x+t*u*1.5-u*.65,y,u*1.3,u*.5)}}
   else if(ex=='temple'||lm=='shrine'||lm=='teahouse'||lm=='bampav'||lm=='lotuspav'){g.fillStyle=ex=='temple'?'#f0c24a':'#a8321e';g.beginPath();g.moveTo(x-u*2,y-u*.3);g.quadraticCurveTo(x,y-u*1.4,x,y-u*2.2);g.quadraticCurveTo(x,y-u*1.4,x+u*2,y-u*.3);g.closePath();g.fill();g.fillStyle='#e8d8b0';g.fillRect(x-u*1.4,y-u*.3,u*.4,u*1.2);g.fillRect(x+u*1,y-u*.3,u*.4,u*1.2);g.fillRect(x-u*.2,y-u*.3,u*.4,u*1.2)}
   else if(lm=='farm'||lm=='racks'){g.strokeStyle='#8a6030';g.lineWidth=2;for(let t=-1;t<=1;t++){g.beginPath();g.moveTo(x+t*u*1.3,y+u*.5);g.lineTo(x+t*u*1.3,y-u*1.3);g.stroke()}g.beginPath();g.moveTo(x-u*1.8,y-u*1);g.lineTo(x+u*1.8,y-u*1);g.stroke()}
   else if(lm=='dam'){g.fillStyle='#8a8a92';g.fillRect(x-u*2,y-u*.4,u*4,u*.9);E2(pal.w,x,y+u*.9,u*2,u*.5)}
   else if(lm=='witch'){g.fillStyle='#3a5a3a';g.beginPath();g.moveTo(x-u*1.1,y+u*.6);g.lineTo(x-u*.8,y-u*.8);g.lineTo(x,y-u*2);g.lineTo(x+u*.8,y-u*.8);g.lineTo(x+u*1.1,y+u*.6);g.closePath();g.fill();E2('rgba(150,255,120,.7)',x,y-u*.1,u*.5,u*.5)}
   else if(lm=='glass'){g.fillStyle='rgba(180,230,255,.85)';g.beginPath();g.moveTo(x,y-u*2.2);g.lineTo(x-u*1.2,y+u*.5);g.lineTo(x+u*1.2,y+u*.5);g.closePath();g.fill();g.strokeStyle='#fff';g.lineWidth=1.2;g.stroke()}
   else if(lm=='minerd'){g.fillStyle='#5a3a2a';g.fillRect(x-u*1.2,y-u*.9,u*2.4,u*1.5);g.fillStyle='#1a1008';g.fillRect(x-u*.5,y-u*.2,u,u*.8)}
   else{hut(x,y,u*3.4,'stilt',0)}}
  else if(ex=='ruins'||lm==null&&(art[0]=='stone')){g.fillStyle='#b8b0a0';for(const dx of[-1.6,0,1.6]){const hh=u*(1.2+Math.abs(dx)*.4);g.fillRect(x+dx*u-u*.32,y-hh+u*.6,u*.64,hh)}}
  else flag(rg.lv[0]>0?'#e0503a':'#e0503a')}


 /* lista de objetos ordenada por fila para que se tapen bien */
 const items=[];
 for(const t of D.trees)items.push([t[1],'t',t]);
 D.huts.forEach((h,j)=>items.push([h[1]+h[3],'h',h,j]));
 for(const st of D.st)items.push([st.y+st.h,'s',st]);
 if(ex=='stalls')items.push([D.plaza.y0+2,'p']);
 items.sort((p,q)=>p[0]-q[0]);
 const LMX=(typeof ISLM_OVR!='undefined'&&ISLM_OVR[cf.seed]!==undefined)?ISLM_OVR[cf.seed]:art[1];
 for(const it of items){
  if(it[1]=='t'){const t=it[2],x=CX(t[0]),y=CY(t[1]);tree(x,y,tk,u*(.95+t[3]*.35))}
  else if(it[1]=='h'){const h=it[2];hut(CX(h[0]+h[2]/2),CY(h[1]+h[3]/2),u*4.2,art[0],it[3])}
  else if(it[1]=='p'){glyph(CX(50),CY(D.plaza.y0),null)}
  else{const s=it[2],x=CX(s.x+s.w/2),y=CY(s.y+s.h/2);
   if(s.k=='lm'){if(LMX)glyph(x,y-u*.6,LMX)}
   else if(s.k=='light'||s.k=='temple'||s.k=='skull'){glyph(x,y-u*.6,LMX)}
   else if(s.k=='crater'){E2('#3a2a2a',x,y,s.w*k*.52,s.h*k*.5);E2('#ff7a2a',x,y,s.w*k*.4,s.h*k*.38);E2('#ffd25a',x,y,s.w*k*.24,s.h*k*.22);E2('#fff2a0',x,y,s.w*k*.1,s.h*k*.1)}
   else if(s.k=='mine'){E2('#2a1a12',x-u,y,u*2.6,u*1.7);E2('#d84a3a',x-u*1.3,y-u*.3,u*.55,u*.55);g.fillStyle='#8a5a2a';g.fillRect(x+u*.8,y-u*.5,u*2,u*1.2);E2('#333',x+u*1.2,y+u*.9,u*.38,u*.38);E2('#333',x+u*2.4,y+u*.9,u*.38,u*.38)}
   else if(s.k=='wreck'){hut(x,y,u*5,'ship',1)}
   else if(s.k=='ruin'){g.fillStyle='#b8b0a0';for(let q=0;q<Math.max(2,s.w);q++){const hh=u*(1.2+((q*7+s.x)%3)*.5);g.fillRect(x-s.w*k/2+q*k*1.1,y+u*.4-hh,u*.55,hh);g.fillStyle='#d0c8b8';g.fillRect(x-s.w*k/2+q*k*1.1,y+u*.4-hh,u*.55,2);g.fillStyle='#b8b0a0'}}}}
 return{c,real:1,cw:x1-x0+1,kw:cw/(x1-x0+1)}}
function wReal(i){const cf=i.walk;if(!cf||typeof isGen!='function'||typeof isBuild!='function')return null;const D=isGen(cf);let x0=IW,x1=0,y0=IH,y1=0;for(let y=0;y<IH;y++)for(let x=0;x<IW;x++)if(D.g[y*IW+x]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 const M=3,cx0=Math.max(0,x0-M),cy0=Math.max(0,y0-M),cx1=Math.min(IW-1,x1+M),cy1=Math.min(IH-1,y1+M),cw=cx1-cx0+1,ch=cy1-cy0+1,cv=isBuild(D),S=16,W=520,k=W/cw,H=Math.round(ch*k);
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(cv,(OX+cx0)*S,(OY+cy0)*S,cw*S,ch*S,0,0,W,H);
 /* recorte: solo la tierra y su espuma (2 casillas), el resto del mar queda transparente */
 const mk0=document.createElement('canvas');mk0.width=W;mk0.height=H;const m=mk0.getContext('2d');m.fillStyle='#000';
 for(let y=cy0;y<=cy1;y++)for(let x=cx0;x<=cx1;x++){let near=0;for(let dy=-2;dy<=2&&!near;dy++)for(let dx=-2;dx<=2;dx++){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<IW&&Y<IH&&D.g[Y*IW+X]){near=1;break}}if(near)m.fillRect((x-cx0)*k-.5,(y-cy0)*k-.5,k+1,k+1)}
 const mk=document.createElement('canvas');mk.width=W;mk.height=H;const m2=mk.getContext('2d');try{m2.filter='blur('+Math.max(1,Math.round(k*.9))+'px)'}catch(e){}m2.drawImage(mk0,0,0);g.globalCompositeOperation='destination-in';g.drawImage(mk,0,0);g.globalCompositeOperation='source-over';
 return{c,real:1,cw:x1-x0+1,kw:cw/(x1-x0+1)}}
function wPump(){WRB=0;const i=WRQ.shift();if(!i)return;try{const r=wIslS(i)||wReal(i);if(r){WIS[i.id]=r}WRD[i.id]=1}catch(e){WRD[i.id]=1;try{console.warn('isla real',i.n,e&&e.message)}catch(x){}}
 if(WRQ.length){WRB=setTimeout(wPump,30)}wRedraw()}
function wIsl(i){const o=WIS[i.id];if(o)return o;const v=wIslV(i);if(!WRD[i.id]&&WRQ.indexOf(i)<0){WRQ.push(i);if(!WRB)WRB=setTimeout(wPump,30)}return v}
/* ---- lienzo a resolución completa (nítido) mientras se ve el mundo; wLeave lo devuelve al modo del mapa normal ---- */
function wFit(c){const d=Math.min(2,window.devicePixelRatio||1),cw=c.clientWidth,ch=c.clientHeight;if(cw>60&&ch>60){const a=Math.round(cw*d),b=Math.round(ch*d);if(c.width!=a||c.height!=b){c.width=a;c.height=b}}c.style.imageRendering='auto';return c.width/Math.max(1,c.clientWidth||c.width)}
let WOPEN=1;
function worldLeave(c){WOPEN=1;try{if(!c)return;c.style.imageRendering='';c.width=Math.max(320,Math.floor(c.clientWidth/2))||360;c.height=Math.max(180,Math.floor(c.clientHeight/2))||200}catch(e){}}
/* ---- puntos del mapa (para tocar y para dibujar) ---- */
let WLAY=null;
function wLayout(){const o=[];
 CITY1.forEach(([n,x,y])=>{const p=wc(WC1,x,y);o.push({k:'c',n,x:p[0],y:p[1],tx:x,ty:y,m:0})});
 CITYN.forEach(([n,x,y])=>{const p=wc(WCN,x,y);o.push({k:'c',n,x:p[0],y:p[1],tx:x,ty:y,m:1})});
 [AST1,AST2].forEach(a=>{const p=wc(a[4]?WCN:WC1,a[0],a[1]);o.push({k:'a',n:'⚓ '+a[2],x:p[0],y:p[1],tx:a[0],ty:a[1],a,m:a[4]})});
 {const p=ws(PORT.x,PORT.y);o.push({k:'p',n:'⚓ Puerto de zarpe',x:p[0],y:p[1]});const q=ws(COAST,PORT.y);o.push({k:'q',n:'🧊 Costa de Hrímland',x:q[0],y:q[1]})}
 IS.forEach((i,k)=>{const p=ws(i.x,i.y);o.push({k:'i',n:i.n,x:p[0],y:p[1],r:i.R*WK*F*1.3,i,idx:k+1})});
 return o}
/* ---- ficha de cada punto ---- */
const WSHIP=()=>Object.keys(SHP).map(k=>SHP[k]);
function wInfoIsl(i,d){const rg=RING[i.g-1],sh=WSHIP().find(s=>s.reach>=i.g)||WSHIP()[3],dist=Math.hypot(i.x-(PORT.x+130),i.y-PORT.y),sec=Math.max(1,Math.round(dist/sh.sp));
 let nb=null,nd=1e9;for(const j of IS){if(j===i)continue;const dd=Math.hypot(j.x-i.x,j.y-i.y)-(i.R+j.R)*1.1;if(dd<nd){nd=dd;nb=j}}
 const vs=d['v'+i.id],kn=d[i.id];
 return 'Zona '+i.g+' · '+rg.n+' · mobs Nv '+i.lv[0]+'–'+i.lv[1]+' · '+i.th+'. Material: '+i.mat+'. Misión: '+i.q+'. Llegas con '+sh.ic+' '+sh.n+' (≈'+sec+' s desde el puerto) · vecina más cercana: '+nb.n+' a ≈'+(Math.max(.5,Math.round(nd/sh.sp*2)/2))+' s · '+(vs?'✓ visitada':kn?'descubierta':'sin descubrir')}
function wInfo(o,env){const d=env.disc||{};
 if(o.k=='i')return wInfoIsl(o.i,d);
 if(o.k=='c')return 'Ciudad segura · '+(o.m?'Hrímland':'Ruta de la Seda')+' · casilla ('+o.tx+', '+o.ty+')';
 if(o.k=='a')return o.a[3]+' · casilla ('+o.tx+', '+o.ty+') · de aquí se zarpa hacia el Puerto de zarpe del mar';
 if(o.k=='p')return 'Aquí empieza el mar: muelle y aguas tranquilas. De aquí navegas hacia el sur ↓ por las 6 zonas hasta la Costa de Hrímland (en la pantalla del mar, de izquierda a derecha)';
 return 'El paso está sellado hasta que tengas la 🗝️ Llave de hielo (Isla Puerta Helada) y solo llega el 🏴‍☠️ Galeón. Desde aquí se entra a Hrímland (Puerto Drakkar)'}
/* dónde estás: continente (casilla exacta), dentro de una cueva/edificio (la entrada), isla o ciudad del mar */
function wMe(env){env=env||{};let isl=null;try{if(ISM.on&&ISM.i)isl=ISM.i}catch(e){}
 if(isl){let p=null,nm=isl.n;if(IS.indexOf(isl)>=0)p=ws(isl.x,isl.y);else{const c=CITYN.find(q=>q[0]==isl.n);if(c)p=wc(WCN,c[1],c[2]);else p=ws(COAST,PORT.y)}return{x:p[0],y:p[1],n:nm,sea:1}}
 const S=env.w2m?WCN:WC1,tx=env.dg?env.dg.x:env.px,ty=env.dg?env.dg.y:env.py,p=wc(S,Math.max(0,Math.min(1400,tx)),Math.max(0,Math.min(900,ty)));return{x:p[0],y:p[1],n:'',sea:0,S}}
function worldHome(V,env){const m=wMe(env);V.hm=m.sea?{x:m.x,y:m.y,w:760,h:560}:{x:m.S.x+m.S.w/2,y:m.S.y+m.S.h/2,w:m.S.w+260,h:m.S.h+300}}
function worldMe(V,env){const m=wMe(env);V.hm={x:m.x,y:m.y,w:m.sea?560:520,h:m.sea?420:380,keep:1}}

/* v558 · ESTÉTICA DE MAPA ANTIGUO: pergamino, tinta, orillas quemadas */
let WPARC=null;
function wPar(g){if(!WPARC){const N=700,c=document.createElement('canvas');c.width=c.height=N;const q=c.getContext('2d'),r=rng(58);
 let b=q.createLinearGradient(0,0,N,N);b.addColorStop(0,'#ead7a8');b.addColorStop(.5,'#e0c48f');b.addColorStop(1,'#d8b982');q.fillStyle=b;q.fillRect(0,0,N,N);
 const wrap=(fn,x,y,R)=>{for(const dx of[-N,0,N]){if(dx<0&&x>R||dx>0&&x<N-R)continue;for(const dy of[-N,0,N]){if(dy<0&&y>R||dy>0&&y<N-R)continue;fn(dx,dy)}}};
 for(let k=0;k<26;k++){const x=r()*N,y=r()*N,R=60+r()*140,a=.035+r()*.05,col=r()<.5?'120,72,24':'170,120,50';wrap((dx,dy)=>{const gg=q.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,R);gg.addColorStop(0,'rgba('+col+','+a+')');gg.addColorStop(1,'rgba('+col+',0)');q.fillStyle=gg;q.fillRect(x+dx-R,y+dy-R,R*2,R*2)},x,y,R)}
 for(let k=0;k<500;k++){const x=r()*N,y=r()*N,l=4+r()*16,an=r()*6.3;q.strokeStyle='rgba('+(r()<.6?'110,70,25':'255,245,215')+','+(.05+r()*.07)+')';q.lineWidth=.6+r();q.beginPath();q.moveTo(x,y);q.lineTo(x+Math.cos(an)*l,y+Math.sin(an)*l);q.stroke()}
 for(let k=0;k<5;k++){const x=r()*N,y=r()*N,R=16+r()*30;wrap((dx,dy)=>{q.strokeStyle='rgba(100,60,20,.10)';q.lineWidth=2;q.beginPath();q.arc(x+dx,y+dy,R,0,7);q.stroke();q.fillStyle='rgba(120,75,25,.05)';q.fill()},x,y,R+2)}
 WPARC=g.createPattern(c,'repeat')}return WPARC}
let WBC=null;
function wBurn(G,w,h,U){if(!WBC||WBC.w!=w||WBC.h!=h||WBC.U!=U){const c=document.createElement('canvas');c.width=w;c.height=h;wBurn0(c.getContext('2d'),w,h,U);WBC={w,h,U,c}}G.drawImage(WBC.c,0,0)}
function wBurn0(g,w,h,U){const r=rng(77),n1=[],n2=[];for(let k=0;k<6;k++){n1.push([r()*6.3,.004+r()*.012]);n2.push([r()*6.3,.02+r()*.05])}
 const dep=(t)=>{let v=0;for(const q of n1)v+=Math.sin(t*q[1]+q[0]);let z=0;for(const q of n2)z+=Math.sin(t*q[1]+q[0]);return(9+3.2*(v+3)+2.2*(z+3)+(Math.sin(t*.9)>.93?9:0))*U};
 const pts=[],st=7*U;let t=0;
 for(let x=0;x<=w;x+=st,t+=st)pts.push([x,dep(t)]);for(let y=0;y<=h;y+=st,t+=st)pts.push([w-dep(t),y]);for(let x=w;x>=0;x-=st,t+=st)pts.push([x,h-dep(t)]);for(let y=h;y>=0;y-=st,t+=st)pts.push([dep(t),y]);
 const path=(nb)=>{if(!nb)g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()};
 g.save();g.beginPath();g.rect(0,0,w,h);path(1);g.clip('evenodd');
 g.fillStyle='#120802';g.fillRect(0,0,w,h);g.restore();
 g.save();g.beginPath();g.rect(0,0,w,h);g.clip();path();g.lineJoin='round';
 g.shadowColor='rgba(255,100,15,.95)';g.shadowBlur=14*U;g.strokeStyle='rgba(255,120,25,.75)';g.lineWidth=3.2*U;g.stroke();g.shadowBlur=0;
 g.strokeStyle='rgba(255,215,120,.45)';g.lineWidth=1.1*U;g.stroke();
 g.strokeStyle='rgba(55,25,4,.22)';g.lineWidth=46*U;g.stroke();g.strokeStyle='rgba(40,18,3,.30)';g.lineWidth=20*U;g.stroke();g.restore()}
/* dibujos a tinta de adorno: serpiente marina y velero */
function wSerp(g,x,y,u){g.save();g.translate(x,y);g.scale(u,u);g.strokeStyle='rgba(60,35,12,.8)';g.fillStyle='rgba(60,35,12,.16)';g.lineWidth=2.2/u*u*0.5+1;g.lineCap='round';g.beginPath();g.moveTo(-34,8);g.bezierCurveTo(-30,-12,-18,-12,-14,8);g.bezierCurveTo(-10,-14,2,-14,6,8);g.bezierCurveTo(10,-18,22,-22,26,-8);g.bezierCurveTo(30,-2,24,2,30,-1);g.stroke();
 g.beginPath();g.arc(27,-9,2.4,0,7);g.fill();g.stroke();g.beginPath();g.moveTo(-40,10);g.lineTo(40,10);g.setLineDash([4,3]);g.stroke();g.setLineDash([]);g.restore()}
function wShip(g,x,y,u){g.save();g.translate(x,y);g.scale(u,u);g.strokeStyle='rgba(60,35,12,.85)';g.fillStyle='rgba(250,238,205,.85)';g.lineWidth=1.3;g.lineJoin='round';g.beginPath();g.moveTo(-18,6);g.lineTo(18,6);g.lineTo(12,15);g.lineTo(-13,15);g.closePath();g.fillStyle='rgba(95,58,20,.7)';g.fill();g.stroke();g.beginPath();g.moveTo(0,6);g.lineTo(0,-24);g.stroke();
 g.fillStyle='rgba(250,238,205,.9)';g.beginPath();g.moveTo(2,-22);g.quadraticCurveTo(18,-10,14,3);g.lineTo(2,3);g.closePath();g.fill();g.stroke();g.beginPath();g.moveTo(-2,-18);g.quadraticCurveTo(-13,-8,-10,3);g.lineTo(-2,3);g.closePath();g.fill();g.stroke();
 g.beginPath();g.moveTo(-26,18);g.quadraticCurveTo(-18,13,-10,18);g.moveTo(10,19);g.quadraticCurveTo(18,14,26,19);g.stroke();g.restore()}
/* ---- dibujo ---- */
function worldDraw(c,V,env){env=env||{};V.env=env;const U=wFit(c),g=c.getContext('2d'),w=c.width,h=c.height;if(!WLAY)WLAY=wLayout();
 const fit=Math.min(w/WW,(h-124*U)/(WH-660));
 if(WOPEN){WOPEN=0;if(!V.hm&&w>h*1.1){const m0=wMe(env);V.hm={x:m0.x,y:m0.y,w:WW*1.02,h:1}}}/* v558: en pantalla horizontal el mundo es una tira: al abrir llena el ancho y te centra */
 if(V.hm){const m=V.hm;V.hm=null;const zw=Math.max(1,Math.min(WZ1,Math.min(w/m.w,h/m.h)/fit));V.z=m.keep?Math.max(V.z||1,zw):zw;V.x=m.x;V.y=m.y}
 V.z=Math.max(1,Math.min(WZ1,V.z||1));
 const sc=fit*V.z,vw=w/sc,vh=h/sc;V.x=Math.max(Math.min(vw/2,WW/2),Math.min(WW-Math.min(vw/2,WW/2),V.x));V.y=Math.max(Math.min(vh/2,WH/2),Math.min(WH-Math.min(vh/2,WH/2),V.y));
 const ox=w/2-V.x*sc,oy=h/2-V.y*sc;V.sc=sc;V.ox=ox;V.oy=oy;V.U=U;
 const X0=V.x-vw/2,X1=V.x+vw/2,Y0=V.y-vh/2,Y1=V.y+vh/2,vis=(x,y,r)=>x+r>=X0&&x-r<=X1&&y+r>=Y0&&y-r<=Y1,P1=U/sc,now=Date.now();
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#d9bd86';g.fillRect(0,0,w,h);g.setTransform(sc,0,0,sc,ox,oy);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 const F=(px,b)=>(b?'bold ':'')+Math.max(1,px*U/sc)+'px Georgia,serif',tx=(t,x,y,px,col,b,al)=>{g.font=F(px,b);g.textAlign=al||'center';g.lineJoin='round';g.lineWidth=3.2*P1;g.strokeStyle='rgba(2,14,26,.88)';g.strokeText(t,x,y);g.fillStyle=col;g.fillText(t,x,y)};
 const ti=(t,x,y,px,col,b,al,mw)=>{g.font=F(px,b);if(mw){const ww_=g.measureText(t).width;if(ww_>mw){px*=Math.max(.55,mw/ww_);g.font=F(px,b)}}g.textAlign=al||'center';g.lineJoin='round';g.lineWidth=3.4*P1;g.strokeStyle='rgba(240,222,172,.92)';g.strokeText(t,x,y);g.fillStyle=col;g.fillText(t,x,y)};
 const rr=(x,y,ww,hh,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+ww,y,x+ww,y+hh,r);g.arcTo(x+ww,y+hh,x,y+hh,r);g.arcTo(x,y+hh,x,y,r);g.arcTo(x,y,x+ww,y,r);g.closePath()};
 /* océano abierto: frío junto a Hrímland, cálido junto a Sericia; olas */
 if(sc/U>1.1){g.save();g.setTransform(1,0,0,1,0,0);const tx0=ox%700,ty0=oy%700;g.translate(tx0,ty0);g.fillStyle=wPar(g);g.fillRect(-tx0,-ty0,w,h);g.restore()}else{g.fillStyle=wPar(g);g.fillRect(X0-2,Y0-2,vw+4,vh+4)}
 g.strokeStyle='rgba(95,58,20,.10)';g.lineWidth=P1;for(let x=Math.max(0,Math.floor(X0/125)*125);x<=Math.min(WW,X1);x+=125){g.beginPath();g.moveTo(x,0);g.lineTo(x,WH);g.stroke()}for(let y=Math.max(0,Math.floor(Y0/125)*125);y<=Math.min(WH,Y1);y+=125){g.beginPath();g.moveTo(0,y);g.lineTo(WW,y);g.stroke()}
 /* marco de tinta del mapa y marcas de grados */
 g.strokeStyle='rgba(60,35,12,.7)';g.lineWidth=3*P1;g.strokeRect(22,22,WW-44,WH-44);g.lineWidth=1.2*P1;g.strokeRect(34,34,WW-68,WH-68);for(let x=34;x<=WW-34;x+=60){if(x<X0-60||x>X1+60)continue;g.beginPath();g.moveTo(x,22);g.lineTo(x,34);g.moveTo(x,WH-34);g.lineTo(x,WH-22);g.stroke()}for(let y=34;y<=WH-34;y+=60){if(y<Y0-60||y>Y1+60)continue;g.beginPath();g.moveTo(22,y);g.lineTo(34,y);g.moveTo(WW-34,y);g.lineTo(WW-22,y);g.stroke()}
 /* olas a tinta en el pergamino */
 {g.save();const rw=rng(31);g.strokeStyle='rgba(70,45,18,.38)';g.lineWidth=1.2*P1;g.lineCap='round';for(let k=0;k<150;k++){const x=60+rw()*(WW-120),y=60+rw()*(WH-120);if(!vis(x,y,40))continue;if(x>WSX-30&&x<WSX+SHT*WK+30&&y>WSY-30&&y<WSY+SWD*WK+30)continue;if((x>WC1.x-20&&x<WC1.x+WC1.w+20&&y>WC1.y-20&&y<WC1.y+WC1.h+20)||(x>WCN.x-20&&x<WCN.x+WCN.w+20&&y>WCN.y-20&&y<WCN.y+WCN.h+20))continue;const l=14+rw()*14;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*.25,y-5,x+l*.5,y);g.quadraticCurveTo(x+l*.75,y+5,x+l,y);g.stroke()}g.restore()}
 /* serpiente marina y velero de adorno, en el margen izquierdo, entre los rótulos de alcance */
 {const zy0=WSY+R0*WK,u=.55*P1;wSerp(g,70,zy0+3*RW*WK,u);wShip(g,70,zy0+5*RW*WK,u)}
 /* el mar navegable: degradado continuo de zona en zona */
 const sw=SHT*WK,sh=SWD*WK,zx=WSX,zy=WSY;
 const gz=g.createLinearGradient(0,zy,0,zy+sh);gz.addColorStop(0,'#3fb0c2');RING.forEach((rg,k)=>gz.addColorStop(Math.min(.99,(R0+(k+.5)*RW)/SWD),WRG(rg.w,1)));gz.addColorStop(1,'#a9d8ea');
 g.save();rr(zx,zy,sw,sh,46);g.clip();g.fillStyle=gz;g.globalAlpha=.82;g.fillRect(zx,zy,sw,sh);g.globalAlpha=1;g.fillStyle=wPat(g);g.fillRect(zx,zy,sw,sh);
 RING.forEach((rg,k)=>{const y=zy+(R0+k*RW)*WK;g.fillStyle=WRG(rg.s,.13);g.fillRect(zx,y,sw,RW*WK)});
 /* hielo de la costa de Hrímland (borde irregular) */
 {const yb=zy+(COAST+60)*WK;g.fillStyle='rgba(190,235,250,.5)';g.beginPath();g.moveTo(zx,zy+sh);g.lineTo(zx,yb);for(let x=0;x<=sw+10;x+=10)g.lineTo(zx+x,yb+Math.sin(x*.045)*5+Math.sin(x*.013)*8);g.lineTo(zx+sw,zy+sh);g.closePath();g.fill();
  const gi=g.createLinearGradient(0,yb,0,zy+sh);gi.addColorStop(0,'rgba(255,255,255,.55)');gi.addColorStop(1,'rgba(255,255,255,.95)');g.fillStyle=gi;g.beginPath();g.moveTo(zx,zy+sh);g.lineTo(zx,yb+14);for(let x=0;x<=sw+10;x+=10)g.lineTo(zx+x,yb+14+Math.sin(x*.045+1)*5);g.lineTo(zx+sw,zy+sh);g.closePath();g.fill();
  const rk=rng(9);g.fillStyle='rgba(120,170,205,.15)';for(let k=0;k<80;k++){const x=zx+rk()*sw,y=yb+34+rk()*(zy+sh-yb-44);g.beginPath();g.ellipse(x,y,6+rk()*18,2+rk()*4,rk()*3,0,7);g.fill()}
  g.strokeStyle='rgba(120,170,205,.32)';g.lineWidth=1.3*P1;g.lineJoin='round';for(let k=0;k<14;k++){let x=zx+rk()*sw,y=yb+26+rk()*70;g.beginPath();g.moveTo(x,y);for(let j=0;j<5;j++){x+=(rk()-.5)*54;y+=12+rk()*20;g.lineTo(x,y)}g.stroke()}
  g.fillStyle='rgba(235,248,255,.55)';for(let k=0;k<26;k++){const x=zx+rk()*sw,y=yb-26+rk()*34;g.beginPath();g.ellipse(x,y,7+rk()*15,3+rk()*5,rk()*3,0,7);g.fill()}}
 g.restore();
 rr(zx,zy,sw,sh,46);g.lineWidth=14*P1;g.strokeStyle='rgba(80,50,18,.14)';g.stroke();g.lineWidth=4.2*P1;g.strokeStyle='rgba(60,35,12,.9)';g.stroke();g.setLineDash([14*P1,10*P1]);g.lineWidth=1.5*P1;g.strokeStyle='rgba(60,35,12,.7)';rr(zx+10,zy+10,sw-20,sh-20,38);g.stroke();g.setLineDash([]);
 /* separadores y nombres grandes de las 6 zonas (letras espaciadas, muy tenues) */
 g.setLineDash([12*P1,10*P1]);g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=1.3*P1;for(let k=0;k<=6;k++){const y=zy+(R0+k*RW)*WK;g.beginPath();g.moveTo(zx+8,y);g.lineTo(zx+sw-8,y);g.stroke()}g.setLineDash([]);
 g.save();g.font='bold 40px Georgia,serif';g.textBaseline='middle';g.fillStyle='rgba(255,255,255,.12)';RING.forEach((rg,k)=>{const y=zy+(R0+(k+.5)*RW)*WK,t=rg.n.toUpperCase(),a=[...t].map(ch=>g.measureText(ch).width),tot=a.reduce((p,q)=>p+q,0)+11*(t.length-1);let xx=zx+sw/2-tot/2;g.textAlign='left';[...t].forEach((ch,j)=>{g.fillText(ch,xx,y);xx+=a[j]+11})});g.restore();
 /* muelle del puerto de zarpe (la misma huella que en el mar: 1040×300, con los 9 pilotes hacia el agua) */
 {const a=ws(PORT.x,PORT.y),px0=a[0]-520*WK*F,py0=zy+20*WK*F,pw=1040*WK*F,ph=300*WK*F;
  g.save();g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=10*U;g.shadowOffsetY=3*U;rr(px0,py0,pw,ph,8);g.fillStyle='#caa46a';g.fill();g.restore();
  const gp=g.createLinearGradient(0,py0,0,py0+ph);gp.addColorStop(0,'#e6cb92');gp.addColorStop(1,'#b98f55');rr(px0,py0,pw,ph,8);g.fillStyle=gp;g.fill();
  g.strokeStyle='rgba(90,55,20,.30)';g.lineWidth=P1;for(let y=py0+8;y<py0+ph-2;y+=8){g.beginPath();g.moveTo(px0+3,y);g.lineTo(px0+pw-3,y);g.stroke()}
  g.fillStyle='#8a6a3a';for(let k=-4;k<=4;k++)g.fillRect(a[0]+k*50*WK*F-8*WK*F,zy+300*WK*F-6,16*WK*F,70*WK*F+6);
  rr(px0,py0,pw,ph,8);g.strokeStyle='rgba(60,35,10,.6)';g.lineWidth=1.4*P1;g.stroke()}
 /* islas: sombra, dibujo girado con el mar y aro dorado si ya las visitaste */
 const d=env.disc||{};
 for(const d_ of wDecor()){const P=ws(d_.x,d_.y);if(!vis(P[0],P[1],d_.R*WK*F*3))continue;const rg=RING[d_.g-1],n=d_.pts.length;g.beginPath();for(let a=0;a<=n;a++){const an=a/n*Math.PI*2,rr=d_.R*WK*F*1.3*d_.pts[a%n];a?g.lineTo(P[0]+Math.cos(an)*rr,P[1]+Math.sin(an)*rr):g.moveTo(P[0]+rr,P[1])}g.closePath();g.fillStyle='rgba(232,217,166,.55)';g.fill();g.save();g.translate(P[0],P[1]);g.scale(.72,.72);g.translate(-P[0],-P[1]);g.beginPath();for(let a=0;a<=n;a++){const an=a/n*Math.PI*2,rr=d_.R*WK*F*1.3*d_.pts[a%n];a?g.lineTo(P[0]+Math.cos(an)*rr,P[1]+Math.sin(an)*rr):g.moveTo(P[0]+rr,P[1])}g.closePath();g.fillStyle=rg.c;g.globalAlpha=.7;g.fill();g.restore();g.globalAlpha=1}
 for(const o of WLAY){if(o.k!='i')continue;const i=o.i,rm=i.R*WK*F*1.65,bs=Math.min(5,Math.max(1,4.2*U/(rm*sc)));o.bs=bs;if(!vis(o.x,o.y,rm*bs*2))continue;const sp=wIsl(i),kn=d[i.id],vs=d['v'+i.id];
  {const sx=o.x+3*bs,sy=o.y+6*bs,sr=rm*bs*1.05,gr=g.createRadialGradient(sx,sy,sr*.35,sx,sy,sr);gr.addColorStop(0,'rgba(0,22,40,.20)');gr.addColorStop(.7,'rgba(0,22,40,.08)');gr.addColorStop(1,'rgba(0,22,40,0)');g.fillStyle=gr;g.beginPath();g.arc(sx,sy,sr,0,7);g.fill()}
  g.save();g.translate(o.x,o.y);g.globalAlpha=kn||vs?1:.66;if(sp.real){const dw=2.3*rm*bs*sp.kw,dh=dw*sp.c.height/sp.c.width;g.drawImage(sp.c,-dw/2,-dh/2,dw,dh)}else{const S2=sp.L*WK*bs*1.5;g.drawImage(sp.c,-S2/2,-S2/2,S2,S2)}g.restore();
  if(vs){g.strokeStyle='rgba(255,224,138,.95)';g.lineWidth=2.2*P1;g.beginPath();g.arc(o.x,o.y,rm*bs*1.45,0,7);g.stroke()}
  else if(!kn){g.strokeStyle='rgba(255,255,255,.35)';g.setLineDash([4*P1,4*P1]);g.lineWidth=1.2*P1;g.beginPath();g.arc(o.x,o.y,rm*bs*1.45,0,7);g.stroke();g.setLineDash([])}}
 /* rutas: del Astillero del Desierto al puerto de zarpe, y de la costa de Hrímland a Puerto Drakkar */
 const A=wc(WC1,AST1[0],AST1[1]),B=ws(PORT.x,PORT.y),C=ws(COAST,PORT.y),D=wc(WCN,CITYN[0][1],CITYN[0][2]);
 const route=(p,q,c1,c2)=>{g.beginPath();g.moveTo(p[0],p[1]);g.bezierCurveTo(p[0]+c1[0],p[1]+c1[1],q[0]+c2[0],q[1]+c2[1],q[0],q[1])};
 for(const pass of[0,1]){g.lineCap='round';if(!pass){g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=5.5*P1;g.setLineDash([])}else{g.strokeStyle='rgba(255,226,150,.95)';g.lineWidth=2.6*P1;g.setLineDash([10*P1,8*P1])}
  route(A,B,[0,150],[0,-110]);g.stroke();route(C,D,[0,170],[0,-200]);g.stroke()}g.setLineDash([]);
 /* continentes: silueta orgánica con sombra, mapa real recortado y costa de arena */
 for(const k of[0,1]){const S=k?WCN:WC1,im=wImg(k);
  g.save();g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=28*U;g.shadowOffsetY=8*U;wBlob(g,S,k);g.fillStyle='#3a2a18';g.fill();g.restore();
  for(const q of[[70,.08],[44,.13],[22,.2]]){wBlob(g,S,k);g.lineWidth=q[0];g.strokeStyle='rgba(95,58,20,'+(q[1]*1.1)+')';g.stroke()}
  const live=env.mm&&((k==1)==!!env.w2m);
  g.save();wBlob(g,S,k);g.clip();
  if(im||live){g.imageSmoothingEnabled=sc/U<1.6;if(im)g.drawImage(im,S.x,S.y,S.w,S.h);if(live)g.drawImage(env.mm,S.x,S.y,S.w,S.h);g.imageSmoothingEnabled=true}
  else{g.fillStyle='#16283a';g.fillRect(S.x,S.y,S.w,S.h);tx('⏳ Cargando el mapa…',S.x+S.w/2,S.y+S.h/2,14,'#cfe8f5',1)}
  g.restore();
  wBlob(g,S,k);g.lineWidth=9;g.strokeStyle='#e8d9a6';g.stroke();g.lineWidth=3.2;g.strokeStyle='#3d2208';g.stroke()}
 /* ciudades y astilleros en su casilla exacta */
 const bigC=1400*sc/U>=380;
 for(const o of WLAY){if(o.k!='c'&&o.k!='a'&&o.k!='p'&&o.k!='q')continue;if(!vis(o.x,o.y,80))continue;const gold=o.k=='a'||o.k=='p';
  g.fillStyle=gold?'#ffd666':'#fff';g.strokeStyle='#08121c';g.lineWidth=1.6*P1;const pr=Math.max(2.6,Math.min(4.6,1400*sc/U/110));g.beginPath();g.arc(o.x,o.y,(o.k=='c'?pr:pr+.8)*P1,0,7);g.fill();g.stroke()}
 /* tú: el marcador va por debajo de los nombres para no taparlos */
 {const m=wMe(env),pu=3+Math.abs(Math.sin(now/250))*3;g.strokeStyle='#ff4d4d';g.lineWidth=2.4*P1;g.beginPath();g.arc(m.x,m.y,(pu+5)*P1*1.3,0,7);g.stroke();g.fillStyle='#f2a900';g.strokeStyle='#000';g.lineWidth=1.2*P1;g.beginPath();g.arc(m.x,m.y,4.2*P1*1.3,0,7);g.fill();g.stroke()}
 for(const o of WLAY){if(o.k!='c'&&o.k!='a'&&o.k!='p'&&o.k!='q')continue;if(!vis(o.x,o.y,80))continue;
  if(o.k=='c'&&bigC)tx(o.n,o.x,o.y-9*P1,10.5,'#ffe9a8',1);else if(o.k=='a'&&bigC)tx(o.n,o.x,o.y-9*P1,10,'#ffd666',1);else if(o.k=='p'&&sc/U>.1)tx('Puerto de zarpe',o.x,o.y-12*P1,10,'#ffe9a8',1);else if(o.k=='q'&&sc/U>.1)tx('Costa de Hrímland',o.x,o.y-12*P1,10,'#e8f8ff',1)}
 /* nombres de islas (y su material y nivel cuando te acercas) */
 for(const o of WLAY){if(o.k!='i')continue;const i=o.i,bs=o.bs||1,rm=i.R*WK*F*1.65;if(!vis(o.x,o.y,rm*bs*2.5))continue;const rpx=rm*bs*sc/U,kn=d[i.id],vs=d['v'+i.id];
  if(rpx>=24){const bx=o.x+rm*bs*.78,by=o.y-rm*bs*.7,br=Math.max(7*P1,rm*bs*.26);g.fillStyle='rgba(30,16,4,.78)';g.beginPath();g.arc(bx,by,br,0,7);g.fill();g.strokeStyle='#f0d890';g.lineWidth=1.4*P1;g.stroke();g.font=Math.round(br*1.25)+'px serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(i.mat.split(' ')[0],bx,by+br*.06);g.textBaseline='alphabetic'}
  const ly=o.y+rm*bs*1.55+12*P1;
  if(rpx>=8){tx((vs?'✓ ':'')+i.n,o.x,ly,rpx>=26?11.5:9.5,vs?'#ffe08a':kn?'#fff':'#a9c3d1',1);if(rpx>=26)tx('Nv '+i.lv[0]+'–'+i.lv[1]+' · '+i.th,o.x,ly+14*P1,9,'#bff0ff',0)}
  }
 /* zonas (a la izquierda) y alcance de cada barco (a la derecha) */
 if(sc/U>.07){const one=RW*WK*sc/U<36;RING.forEach((rg,k)=>{const y=zy+(R0+(k+.5)*RW)*WK;const mwR=WW-40-(zx+sw+10*P1);if(one){ti(rg.n+' · Nv '+rg.lv[0]+'–'+rg.lv[1],zx+sw+10*P1,y+3*P1,9.5,'#3d2208',1,'left',mwR);return}ti(rg.n,zx+sw+10*P1,y-2*P1,11,'#3d2208',1,'left',mwR);ti('Zona '+(k+1)+' · Nv '+rg.lv[0]+'–'+rg.lv[1],zx+sw+10*P1,y+12*P1,8.5,'#6b4a1e',0,'left',mwR)});
  [[2,'🛶 Bote'],[4,'⛵ Velero'],[6,'🚢 Carabela']].forEach(q=>{const y=zy+(R0+q[0]*RW)*WK;ti(q[1]+' llega hasta aquí',zx-10*P1,y+3*P1,8.5,'#5a3a14',0,'right',zx-10*P1-38)});
  ti('🏴‍☠️ Galeón llega hasta la costa',zx-10*P1,zy+COAST*WK+17*P1,8.5,'#5a3a14',0,'right',zx-10*P1-38)}
 /* títulos de los continentes (tamaño fijo en pantalla, pegados al marco) */
 {const tp=Math.min(30,Math.max(12,70*sc/U)),sp=Math.max(8.5,tp*.4);ti('MAPA DEL MUNDO CONOCIDO',WC1.x+WC1.w/2,WC1.y-(12+sp+8+tp+8)*P1,Math.max(8,sp),'#6b4a1e',0);ti('Sericia · primer continente · 12 ciudades',WC1.x+WC1.w/2,WC1.y-12*P1,sp,'#4a2c0c',0);ti('RUTA DE LA SEDA',WC1.x+WC1.w/2,WC1.y-(12+sp+8)*P1,tp,'#3d2208',1);
  ti('HRÍMLAND',WCN.x+WCN.w/2,WCN.y+WCN.h+(14+tp)*P1,tp,'#3d2208',1);ti('Continente nórdico · 8 ciudades',WCN.x+WCN.w/2,WCN.y+WCN.h+(14+tp+8+sp)*P1,sp,'#4a2c0c',0);
  {const TT=['MAR DE LA RUTA MARÍTIMA · 41 islas','MAR · 41 islas','41 islas'],av=sw/2-156-24*P1;g.font=F(10.5,1);let tt=TT[2];for(const q of TT)if(g.measureText(q).width<=av){tt=q;break}tx(tt,zx+16*P1,zy+22*P1,10.5,'#d6f6ff',1,'left')}}
 /* selección y tú */
 if(V.pk){g.strokeStyle='#fff';g.lineWidth=2.4*P1;g.setLineDash([6*P1,5*P1]);g.beginPath();g.arc(V.pk.x,V.pk.y,(V.pk.r||12*P1)+8*P1,0,7);g.stroke();g.setLineDash([])}
 {const m=wMe(env);tx(m.sea&&m.n?'Tú · '+m.n:'Tú',m.x,m.y+24*P1,11,'#ffd24a',1)}
 /* viñeta */
 g.setTransform(1,0,0,1,0,0);const vg=g.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.hypot(w,h)*.62);vg.addColorStop(0,'rgba(60,30,6,0)');vg.addColorStop(1,'rgba(60,30,6,.5)');g.fillStyle=vg;g.fillRect(0,0,w,h);wBurn(g,w,h,U);
 /* rosa de los vientos: FIJA en la pantalla (arriba a la derecha); el norte de los continentes es arriba y el del mar queda a la derecha */
 {const r=17*U,cx=w-46*U,cy=52*U;g.save();g.translate(cx,cy);g.fillStyle='rgba(235,214,160,.92)';g.beginPath();g.arc(0,0,r+13*U,0,7);g.fill();g.strokeStyle='rgba(60,35,12,.9)';g.lineWidth=2*U;g.stroke();g.strokeStyle='rgba(90,55,20,.9)';g.lineWidth=1.5*U;g.beginPath();g.arc(0,0,r,0,7);g.stroke();
  for(let a=0;a<8;a++){const L=a%2?r*.62:r*.98,an=a*Math.PI/4-Math.PI/2;g.fillStyle=a%2?'#7a5a2c':'#8a1f12';g.beginPath();g.moveTo(Math.cos(an)*L,Math.sin(an)*L);g.lineTo(Math.cos(an+.3)*r*.2,Math.sin(an+.3)*r*.2);g.lineTo(Math.cos(an-.3)*r*.2,Math.sin(an-.3)*r*.2);g.closePath();g.fill()}
  g.fillStyle='#3d2208';g.font='bold '+(10*U)+'px Georgia,serif';g.textAlign='center';g.fillText('N',0,-r-3*U);g.restore()}
 /* escala: cuánto se tarda en cruzar el mar (velero 200 px/s); el bote tarda ×1,33 y el galeón ×0,71 */
 {const nar=w/U<520,cand=[.5,1,2,5,10,20,30],unit=200*WK*sc/U;let S=cand[0];for(const q of cand)if(q*unit<=(nar?64:150))S=q;const L=S*unit*U,x0=12*U,y0=nar?26*U:h-30*U;
  g.fillStyle='rgba(4,22,36,.72)';g.beginPath();g.rect(x0-8*U,y0-(nar?16:22)*U,L+16*U+(nar?56:86)*U,(nar?32:44)*U);g.fill();g.strokeStyle='#ffe9a8';g.lineWidth=2*U;g.beginPath();g.moveTo(x0,y0-5*U);g.lineTo(x0,y0+5*U);g.moveTo(x0,y0);g.lineTo(x0+L,y0);g.moveTo(x0+L,y0-5*U);g.lineTo(x0+L,y0+5*U);g.stroke();
  g.fillStyle='#fff';g.font='bold '+(11*U)+'px Georgia,serif';g.textAlign='left';g.fillText('⛵ '+S+' s',x0+L+10*U,y0+4*U);if(!nar){g.font=(9*U)+'px Georgia,serif';g.fillStyle='#bff0ff';g.fillText('escala del mar (en velero)',x0,y0+19*U)}}}
function worldPick(V,sx,sy){if(!WLAY)WLAY=wLayout();const env=V.env||{},wx=(sx-V.ox)/V.sc,wy=(sy-V.oy)/V.sc,tol=26*(V.U||1)/V.sc;let b=null,bd=1e9;
 for(const o of WLAY){const dd=Math.hypot(o.x-wx,o.y-wy)-(o.r||0);if(dd<bd&&dd<tol){bd=dd;b=o}}
 if(b){V.pk={x:b.x,y:b.y,r:b.r||0};try{if(typeof drawBig=='function')drawBig('bigmap2')}catch(e){}return{n:b.n,t:wInfo(b,env)}}
 V.pk=null;
 const inR=S=>wx>=S.x&&wx<=S.x+S.w&&wy>=S.y&&wy<=S.y+S.h;
 if(inR(WC1))return{n:'Ruta de la Seda (Sericia)',t:'Primer continente: 12 ciudades, desiertos, cordilleras y el Astillero del Desierto · casilla ('+Math.round((wx-WC1.x)/WC1.w*1400)+', '+Math.round((wy-WC1.y)/WC1.h*900)+')'};
 if(inR(WCN))return{n:'Hrímland',t:'Continente nórdico: 8 ciudades, fiordos, tundra y glaciares. Se llega por mar (Costa de Hrímland) · casilla ('+Math.round((wx-WCN.x)/WCN.w*1400)+', '+Math.round((wy-WCN.y)/WCN.h*900)+')'};
 if(wx>=WSX&&wx<=WSX+SHT*WK&&wy>=WSY&&wy<=WSY+SWD*WK){const sxp=(wy-WSY)/WK,r=ringOf(sxp);
  if(r==0)return{n:'🌊 Aguas del puerto',t:'Mar tranquilo junto al muelle: sin islas ni peligro'};
  if(r>=7)return{n:'🧊 Aguas de la costa',t:'Último tramo antes de Hrímland: solo llega el 🏴‍☠️ Galeón'};
  const rg=RING[r-1],sh=WSHIP().find(s=>s.reach>=r);return{n:'🌊 '+rg.n,t:'Zona '+r+' · mobs Nv '+rg.lv[0]+'–'+rg.lv[1]+' · clima '+rg.mod+' · llegas con '+sh.ic+' '+sh.n}}
 return null}
window.SEAW={k:WK,H:SHT,isl:()=>IS.map(i=>[i.n,i.x,i.y,i.R,i.g]),pend:()=>WRQ.length+(WRB?0:0),real:()=>Object.keys(WRD).length,draw:worldDraw,pick:worldPick,home:worldHome,me:worldMe,leave:worldLeave,w:WW,h:WH,zr:[1,WZ1]};
window.SEA={v:484,hd:{isSpr,hutHD,STHD,LM},ion:()=>ISM.on,isSetup,isTick,isAfter,isBack,isKill,land,open,close,islands:IS,cont:CONT,ism:()=>ISM,cities:CITIES,cityNear,cont2:CONT2,cont3:CONT3,cont4:CONT4,forja,ships:SHP,openTs:Date.UTC(2027,6,21,16,0,0)};
})();
