const V='sr-v601';
/* v537: service worker de caché para la app instalada (PWA). Hace que el juego abra mucho más rápido:
   · imágenes/sonidos/fuentes → de la caché al instante y se refrescan por detrás (stale-while-revalidate)
   · html / js / css / json → siempre lo más nuevo de la red (con respaldo en caché si no hay conexión)
   · 'Instalar app' en la página de inicio le pide a este archivo que descargue todo con una barra de progreso. */
const CACHE='kv-static';
const FILES=/*FILES*/[["apple-touch-icon.png",46857],["astillero.js",36619],["caleta-geo.js",19583],["fx598.js",135456],["caleta.js",65469],["inf-mundo.webp",62868],["inf-islas.webp",88476],["inf-puerto.webp",68676],["inf-aldea.webp",85678],["inf-altar.webp",102178],["inf-pacto.webp",136482],["inf-jefe.webp",49426],["inf-clase.webp",58496],["celest.js",15456],["audio/battle.mp3",612765],["audio/city.mp3",523125],["audio/dungeon.mp3",595485],["audio/explore.mp3",607005],["audio/karavan-caravana-de-oro.mp3",3466843],["dz-hielo.png",936324],["escenarios.js",33296],["favicon-32.png",2763],["i_0f10ccc716.png",312150],["i_10df0e1983.png",271621],["i_11128fea57.png",697496],["i_20aa46d4b2.png",127738],["i_48bb60f520.png",63402],["i_6a8d384401.png",62682],["i_786331dbb4.png",136606],["i_808bd146c0.png",382811],["i_c8c8e5edb9.png",167993],["i_e5559af24f.png",299829],["i_e9b64b5bdc.png",90599],["i_ee47442d3e.png",87076],["i_ff08e976d2.png",100658],["icon-192.png",52140],["icon-512-maskable.png",77264],["icon-512.png",84251],["kv-ancestrales.png",203056],["kv-artico.png",254961],["kv-cinzel-700.woff2",15184],["kv-cinzel-900.woff2",14804],["kv-corm-600.woff2",23396],["kv-corm-600i.woff2",23784],["kv-corm-700.woff2",22340],["kv-ico.png",376601],["kv-mobs.png",177804],["kv-nord.png",473714],["kv-spr.png",81360],["kv.css",115718],["kv.js",27141],["kz_bot.png",88077],["kz_car.png",78681],["kz_cer.png",87277],["kz_fun.png",83225],["kz_man.png",87427],["kz_pos.png",95453],["kz_rel.png",95045],["kz_tin.png",85990],["kz_town.png",123698],["mapa2.js",274455],["menu-bg.webp",297636],["mp-hrim.webp",260768],["mp-seda.webp",54402],["play.html",6659828],["ug_bg.png",487681],["world-client.js",536859]]/*END*/;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{try{for(const k of await caches.keys())if(k!==CACHE)await caches.delete(k)}catch(x){}try{await self.clients.claim()}catch(x){}})()));
const STATIC=/\.(png|jpe?g|webp|gif|svg|woff2?|mp3|ogg|wav)$/i;
function timeout(ms){return new Promise((_,j)=>setTimeout(()=>j('timeout'),ms))}
async function netFirst(r){const c=await caches.open(CACHE);try{const res=await Promise.race([fetch(r),timeout(20000)]);if(res&&res.ok&&r.method==='GET')c.put(r,res.clone()).catch(()=>{});return res}catch(x){const m=await c.match(r)||await c.match(r,{ignoreSearch:true});if(m)return m;if(r.mode==='navigate'){const p=await c.match('play.html')||await c.match('index.html');if(p)return p}return fetch(r)}}
async function swr(r){const c=await caches.open(CACHE);const m=await c.match(r);const f=fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone()).catch(()=>{});return res}).catch(()=>null);if(m)return m;const res=await f;return res||Response.error()}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.headers.has('range'))return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 if(/(^|\/)(sw\.js|reload\.json|compensaciones\.json|karavan\.apk)$/.test(u.pathname)||/^\/(api|ws|socket|\.well-known)/.test(u.pathname))return;
 e.respondWith(STATIC.test(u.pathname)?swr(r):netFirst(r))});
let PRE=null;
function tell(o){return self.clients.matchAll({includeUncontrolled:true}).then(cs=>cs.forEach(x=>x.postMessage(o)))}
async function pre(){if(PRE)return PRE;PRE=(async()=>{const c=await caches.open(CACHE);const tot=FILES.reduce((a,f)=>a+f[1],0)||1;let done=0,bad=0,n=0;const q=FILES.slice();
 await tell({t:'prog',p:0,bad:0,total:tot});
 const w=async()=>{while(q.length){const f=q.shift();try{if(!await c.match(f[0])){const res=await fetch(f[0],{cache:'no-cache'});if(res.ok)await c.put(f[0],res);else bad++}}catch(x){bad++}done+=f[1];n++;if(n%2==0)await tell({t:'prog',p:Math.min(.99,done/tot),bad,total:tot})}};
 await Promise.all([w(),w(),w(),w()]);await tell({t:'prog',p:1,bad,total:tot,fin:1})})().finally(()=>{PRE=null});return PRE}
self.addEventListener('message',e=>{if(e.data&&e.data.t==='pre')e.waitUntil(pre());if(e.data&&e.data.t==='ping')tell({t:'pong',v:V})});
