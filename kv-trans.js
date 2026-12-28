/* Karavan Online · v615 · VENTANA DE TRANSPARENCIA DEL TOKEN KARAVAN
   Una tarjeta flotante (con X) + un botón fijo «Token KARAVAN · Transparencia» + un panel completo con todo lo verificable:
   mint (con botón copiar), reparto, candado del equipo (con su imagen), carteras, pool de liquidez y enlaces para comprobarlo en la cadena.
   - Es solo información: no pide wallet, no firma nada, no llama a ningún servidor (todo está escrito aquí).
   - Se carga en index.html (la tarjeta aparece sola, una vez por semana) y en wiki.html (solo el botón fijo).
   - Vive dentro de un Shadow DOM: sus estilos no chocan con los de la página ni al revés.
   PARA CAMBIAR UN DATO edita SOLO el objeto D de aquí abajo (y la copia en la wiki, página «Reparto, bloqueos y tesorería»). */
(function(){
'use strict';
if(window.KVTrans)return;
var D={
  mint:'HMDM7p5Dt7BEqnVyooMrd5oLqn4xGos48x6idgb9G5Jt',
  pool:'HHoTNALSbV62wdzzB7uwXduW823S575B2sscyMngTYdL',
  creador:'6wCCrmjyzSSkp7AvyGk8qMFXV7Z1Qp4ZXV3qTBJctDXm',
  marketing:'DX6ZPhjwfUXfx5L2QtLj8RH2bKnWBELXgAU7e8zQWWae',
  equipo:'77AcSYpVokM3FUH9dyWoZsLmLMUoSXjbo6WQD6zARzix',
  tesoreria:'A4CqsoimvtDJxMUPKEnoTHkEjHZsNWQdiGbDEMFwPFwc',
  /* Página pública del candado «Equipo KARAVAN» en Jupiter Lock (la sacó Rick de lock.jup.ag › Locks You Created › Equipo KARAVAN el 27 dic 2026). Si algún día se crea otro candado, cambia SOLO esta línea (y el enlace de la wiki, sección «Calendario del candado del equipo»). */
  lock:'https://lock.jup.ag/escrow/AYPPLh3haQLJFwDSj5Woh6RzDfmt8r3z9SZC4XZ6g2T1',
  jup:'https://jup.ag/',
  guia:'wiki.html#/kvcomprar',
  wiki:'wiki.html#/kvreparto',
  img:'kv-candado-equipo.webp',
  logo:'kv-token-sm.webp'
};
var SCAN='https://solscan.io/token/'+D.mint, ACC='https://solscan.io/account/', POOLURL='https://app.meteora.ag/dammv2/'+D.pool;
var KEY='kvTransSeen615', WEEK=7*864e5, FREE_END=1803787200000;
var AVISO='Esto es información, no asesoría financiera. No prometemos precios ni ganancias.';
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function mono(a){return '<span class="mono">'+esc(a)+'</span>'}
function cp(a,l){return '<button type="button" class="cp" data-cp="'+esc(a)+'" aria-label="Copiar '+esc(l||'dirección')+'">Copiar</button>'}
function ext(u,t){return '<a class="ex" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+t+' ↗</a>'}
function wal(ic,t,d,a){return '<div class="wal"><b>'+ic+' '+t+'</b><small>'+d+'</small><div class="ad">'+mono(a)+'</div><div class="ac">'+cp(a,'la dirección de '+t)+ext(ACC+a,'Ver en Solscan')+'</div></div>'}

var CSS=''
+':host{all:initial}*{box-sizing:border-box}'
+'.kvt{--g:#ffd34d;--g2:#ffb21e;--ink:#f6edd4;--mut:#b9c3d6;--bg:#0c1a2e;--bg2:#13243c;--ln:rgba(255,211,77,.28);--ok:#4fe3a1;font:16px/1.45 "Cormorant Garamond",Georgia,serif;color:var(--ink)}'
+'button{font:inherit;color:inherit;cursor:pointer}a{color:var(--g)}'
+':focus-visible{outline:3px solid #7fdcff;outline-offset:2px}'
/* botón fijo */
+'.pill{position:fixed;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));z-index:2147483000;display:flex;align-items:center;gap:8px;min-height:46px;padding:6px 16px 6px 8px;border-radius:999px;border:1.5px solid var(--ln);background:linear-gradient(180deg,#16304f,#0b1a2e);color:var(--ink);box-shadow:0 6px 22px rgba(0,0,0,.5);font:700 15px/1.1 Cinzel,Georgia,serif;letter-spacing:.02em}'
+'.pill img{width:32px;height:32px;border-radius:50%;display:block}.pill small{display:block;font:600 12px/1.1 "Cormorant Garamond",Georgia,serif;color:var(--mut);letter-spacing:0;margin-top:2px}.pill:hover{border-color:var(--g)}'
/* tarjeta flotante */
+'.card{position:fixed;left:max(12px,env(safe-area-inset-left));bottom:calc(max(12px,env(safe-area-inset-bottom)) + 58px);z-index:2147483001;width:min(380px,calc(100vw - 24px));max-height:calc(100vh - 90px);overflow:auto;border-radius:16px;border:1.5px solid var(--ln);background:linear-gradient(180deg,#152c49,#0b1a2e);box-shadow:0 14px 44px rgba(0,0,0,.6);padding:16px 16px 14px;animation:up .45s ease both}'
+'@keyframes up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){.card{animation:none}}'
+'.x{position:absolute;top:8px;right:8px;width:44px;height:44px;border-radius:50%;border:1px solid var(--ln);background:rgba(255,255,255,.06);font-size:22px;line-height:1}.x:hover{background:rgba(255,255,255,.14)}'
+'.hd{display:flex;gap:12px;align-items:center;padding-right:44px}.hd img{width:54px;height:54px;border-radius:50%;flex:none}'
+'h2,h3{font-family:Cinzel,Georgia,serif;margin:0;color:var(--g);letter-spacing:.03em}h2{font-size:19px;line-height:1.15}h3{font-size:16px;margin:0 0 8px}'
+'.sub{margin:2px 0 0;color:var(--mut);font-size:15px}'
+'.mnt{margin:12px 0 8px;padding:10px;border-radius:12px;background:rgba(0,0,0,.28);border:1px solid var(--ln)}.mnt .l{font:700 12px/1 Cinzel,Georgia,serif;letter-spacing:.08em;color:var(--mut);text-transform:uppercase;margin-bottom:6px}'
+'.mono{font:13px/1.35 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;word-break:break-all;user-select:all;color:#fff}'
+'.cp{min-height:40px;padding:6px 14px;border-radius:10px;border:1px solid var(--g);background:rgba(255,211,77,.12);color:var(--g);font:700 14px/1 "Cormorant Garamond",Georgia,serif}.cp.ok{background:var(--ok);border-color:var(--ok);color:#052a1a}'
+'.ac{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px}.ex{min-height:40px;display:inline-flex;align-items:center;font-weight:700;font-size:15px}'
+'.pts{margin:8px 0 10px;padding:0;list-style:none;display:grid;gap:6px}.pts li{display:flex;gap:8px;font-size:16px}.pts b{color:#fff}'
+'.btn{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:10px 18px;border-radius:12px;border:1.5px solid var(--g);background:linear-gradient(180deg,#ffd34d,#ffb21e);color:#2a1a00;font:900 14px/1.1 Cinzel,Georgia,serif;letter-spacing:.03em;text-decoration:none;text-align:center}.btn.s{background:rgba(255,255,255,.06);color:var(--g)}'
+'.row{display:flex;gap:10px;flex-wrap:wrap}.row>*{flex:1 1 150px}'
+'.av{margin:10px 0 0;font-size:14px;color:var(--mut)}.av b{color:#ffd9a0}'
+'.fp{margin:10px 0 0;padding:8px 10px;border-radius:12px;background:linear-gradient(180deg,#0f6a4a,#093528);border:1.5px solid #4fe3a1;color:#eafff4;font-weight:700;font-size:16px;line-height:1.25;text-align:center;box-shadow:0 0 16px rgba(79,227,161,.4)}.fp b{color:#fff3b0}.fp a{color:#fff3b0}'
/* panel completo */
+'.bg{position:fixed;inset:0;z-index:2147483002;background:rgba(3,8,16,.78);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:max(10px,env(safe-area-inset-top)) 10px 24px;-webkit-overflow-scrolling:touch}'
+'.pn{position:relative;width:min(860px,100%);margin:auto;border-radius:18px;border:1.5px solid var(--ln);background:linear-gradient(180deg,#13294a,#0b1a2e 220px);box-shadow:0 20px 70px rgba(0,0,0,.7);padding:20px 18px 18px}'
+'.pn h2{font-size:24px;padding-right:48px}.pn .sub{font-size:17px;max-width:62ch}'
+'.nav{display:flex;gap:6px;flex-wrap:wrap;margin:14px 0 4px;position:sticky;top:0;z-index:2;padding:8px 0;background:linear-gradient(#0f2140,#0f2140ee)}.nav a{padding:7px 12px;border-radius:999px;border:1px solid var(--ln);text-decoration:none;color:var(--ink);font:700 13px/1 Cinzel,Georgia,serif;min-height:36px;display:inline-flex;align-items:center}.nav a:hover{border-color:var(--g)}'
+'section{margin:18px 0 0;padding-top:4px}section p{margin:6px 0}table{width:100%;border-collapse:collapse;margin:8px 0;font-size:16px}td,th{padding:8px 10px;border-bottom:1px solid rgba(255,255,255,.1);text-align:left;vertical-align:top}th{width:34%;color:var(--mut);font-weight:700}'
+'.ok2{color:var(--ok);font-weight:700}.wl{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(250px,1fr))}.wal{padding:12px;border-radius:12px;border:1px solid var(--ln);background:rgba(0,0,0,.22)}.wal small{display:block;color:var(--mut);margin:2px 0 6px}'
+'.bar{display:flex;height:16px;border-radius:9px;overflow:hidden;margin:8px 0;border:1px solid var(--ln)}.bar i{display:block;height:100%}'
+'.sw{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:6px}'
+'.img{display:block;width:100%;height:auto;border-radius:12px;border:1px solid var(--ln);margin:10px 0 4px;background:#0a1626}.cap{font-size:14px;color:var(--mut)}'
+'.warn{margin:12px 0 0;padding:10px 12px;border-radius:12px;background:rgba(255,120,80,.12);border:1px solid rgba(255,150,100,.45);font-size:15px}'
/* celular: botón más chico y tarjeta compacta pegada abajo (no tapa «Jugar ahora» ni la insignia del Premium gratis) */
+'@media(max-width:560px){.pill small{display:none}.pill{min-height:42px;gap:6px;padding:5px 12px 5px 6px;font-size:13px}.pill img{width:28px;height:28px}'
+'.card{left:8px;right:8px;width:auto;bottom:max(8px,env(safe-area-inset-bottom));padding:10px 12px;border-radius:14px}.card .pts,.card .sub,.card .mnt,.card .fp{display:none}.card .hd{gap:10px;padding-right:50px}.card .hd img{width:40px;height:40px}.card h2{font-size:17px}.card .x{top:6px;right:6px}'
+'.card .row{margin-top:10px;flex-wrap:nowrap}.card .row>*{flex:1 1 0;min-height:44px;padding:8px;font-size:12.5px}.card .av{font-size:12.5px;line-height:1.3;margin:8px 0 0}'
+'.pn{padding:16px 12px 14px;border-radius:14px}.pn h2{font-size:20px}table{font-size:15px}th{width:38%}td,th{padding:7px 6px}}';

function cardHtml(){return ''
+'<button type="button" class="x" data-close aria-label="Cerrar">×</button>'
+'<div class="hd"><img src="'+D.logo+'" alt="" width="54" height="54"><div><h2 id="kvt-t">KARAVAN ya está en Solana</h2><p class="sub">Todo se puede verificar tú mismo en la cadena.</p></div></div>'
+(Date.now()<FREE_END?'<div class="fp">🎁 <b>Premium GRATIS</b> para todos hasta el <b>27 de febrero de 2027</b></div>':'')
+'<div class="mnt"><div class="l">Dirección oficial (mint)</div>'+mono(D.mint)+'<div class="ac">'+cp(D.mint,'la dirección oficial del token')+ext(SCAN,'Ver en Solscan')+'</div></div>'
+'<ul class="pts"><li>🔢 <span>Suministro <b>fijo</b>: 841.380.000.000.000</span></li><li>🔒 <span>Nadie puede crear más ni congelar cuentas</span></li><li>👥 <span>20&nbsp;% del equipo <b>bloqueado</b> (primer pago: 27 dic 2027)</span></li><li>💧 <span>Liquidez del pool <b>bloqueada para siempre</b></span></li></ul>'
+'<div class="row"><button type="button" class="btn" data-open>Ver toda la transparencia</button><a class="btn s" href="'+D.guia+'">Cómo comprar</a></div>'
+'<p class="av"><b>'+AVISO+'</b></p>';}

function panelHtml(){return ''
+'<div class="pn" role="dialog" aria-modal="true" aria-labelledby="kvt-pt"><button type="button" class="x" data-close aria-label="Cerrar">×</button>'
+'<h2 id="kvt-pt">🪙 KARAVAN · Transparencia</h2><p class="sub">Los datos oficiales del token, escritos para que cualquiera los compruebe en la cadena de Solana. No tienes que creernos: puedes mirar.</p>'
+'<div class="warn"><b>'+AVISO+'</b> Un token puede subir, bajar o perder todo su valor.</div>'
+'<nav class="nav" aria-label="Secciones"><a href="#" data-go="tk">Token</a><a href="#" data-go="rp">Reparto</a><a href="#" data-go="cd">Candado del equipo</a><a href="#" data-go="cr">Carteras</a><a href="#" data-go="pl">Pool</a><a href="#" data-go="cm">Cómo comprar</a></nav>'
+'<section id="tk"><h3>1 · El token</h3><div class="mnt"><div class="l">Dirección oficial (mint)</div>'+mono(D.mint)+'<div class="ac">'+cp(D.mint,'la dirección oficial del token')+ext(SCAN,'Ver en Solscan')+'</div></div>'
+'<table><tr><th>Nombre y símbolo</th><td>KARAVAN · KARAVAN</td></tr><tr><th>Red</th><td>Solana · token SPL clásico · 4 decimales</td></tr><tr><th>Suministro total</th><td><b>841.380.000.000.000</b> KARAVAN (fijo)</td></tr>'
+'<tr><th>Crear más tokens</th><td><span class="ok2">Imposible</span> · la autoridad de creación (mint) está <b>revocada</b></td></tr><tr><th>Congelar cuentas</th><td><span class="ok2">Imposible</span> · la autoridad de congelar (freeze) está <b>revocada</b></td></tr>'
+'<tr><th>Nombre, logo y enlaces</th><td>La cartera Creador conserva el permiso de actualizarlos. Ese permiso no sirve para crear tokens ni para tocar el saldo de nadie.</td></tr></table>'
+'<p class="cap">Estos datos son los que informa el estudio; compruébalos en Solscan con el botón de arriba.</p></section>'
+'<section id="rp"><h3>2 · Reparto: 60 % · 20 % · 20 %</h3>'
+'<div class="bar" role="img" aria-label="60 por ciento pool, 20 por ciento equipo, 20 por ciento marketing"><i style="width:60%;background:#35c7ff"></i><i style="width:20%;background:#ffd34d"></i><i style="width:20%;background:#ff8a5c"></i></div>'
+'<table><tr><th><span class="sw" style="background:#35c7ff"></span>60 % Pool de liquidez</th><td><b>504.820.000.000.000</b> KARAVAN dentro del pool de Meteora. Otros 8.000.000.000 quedaron en la cartera Creador por un ajuste técnico al crear el pool (menos de 1 USD al precio de arranque).</td></tr>'
+'<tr><th><span class="sw" style="background:#ffd34d"></span>20 % Equipo</th><td><b>168.276.000.000.000</b> KARAVAN <b>bloqueados</b> en Jupiter Lock (detalle abajo). El sueldo del equipo sale de los ingresos del juego; el bloqueo existe para dar confianza.</td></tr>'
+'<tr><th><span class="sw" style="background:#ff8a5c"></span>20 % Marketing y eventos</th><td><b>168.276.000.000.000</b> KARAVAN destinados a la cartera Marketing, para premios de eventos y marketing.</td></tr></table></section>'
+'<section id="cd"><h3>3 · El candado del equipo</h3>'
+'<table><tr><th>Cantidad bloqueada</th><td><b>168.276.000.000.000</b> KARAVAN en Jupiter Lock</td></tr><tr><th>Hasta el 27 dic 2027</th><td>No se libera <b>nada</b></td></tr><tr><th>Desde el 27 dic 2027</th><td>Se libera el 10 % del paquete (16.827.600.000.000) y luego otro 10 % cada 6 meses (cada 2 trimestres de Jupiter)</td></tr><tr><th>Último pago</th><td>26 jun 2032 (10 pagos en total)</td></tr><tr><th>Cancelar o cambiar destinatario</th><td>Sin opción de cancelar y sin opción de cambiar el destinatario (dato del estudio)</td></tr></table>'
+'<img class="img" src="'+D.img+'" alt="Captura de Jupiter Lock: candado «Equipo KARAVAN» con 168.276.000.000.000 KARAVAN bloqueados, 16.827.600.000.000 al llegar el 27 de diciembre de 2027 y el mismo monto cada 2 trimestres hasta el 26 de junio de 2032" width="1252" height="280" loading="lazy">'
+'<p class="cap">Captura del candado en Jupiter Lock (27 dic 2026). La prueba real es la página del candado, que se actualiza sola.</p>'
+'<div class="ac">'+ext(D.lock,'Ver el candado en Jupiter Lock')+'</div></section>'
+'<section id="cr"><h3>4 · Carteras oficiales</h3><p>Solo estas carteras son del proyecto. Si alguien te pide enviar algo a otra dirección diciendo que es «oficial», desconfía.</p><div class="wl">'
+wal('🛠️','Creador','Creó el token y abrió el pool.',D.creador)
+wal('👥','Equipo (bloqueado)','Recibe lo que libere el candado.',D.equipo)
+wal('🎁','Marketing y eventos','Premios de eventos y marketing.',D.marketing)
+wal('🏦','Tesorería del juego','Recibe lo que se paga con KARAVAN dentro del juego y la comisión del Mercado.',D.tesoreria)
+'</div></section>'
+'<section id="pl"><h3>5 · El pool de liquidez</h3><div class="mnt"><div class="l">Dirección del pool</div>'+mono(D.pool)+'<div class="ac">'+cp(D.pool,'la dirección del pool')+ext(POOLURL,'Ver el pool en Meteora')+'</div></div>'
+'<table><tr><th>Dónde</th><td>Meteora DAMM v2 · par KARAVAN / USDC</td></tr><tr><th>Liquidez</th><td><span class="ok2">Bloqueada para siempre</span> (100 % bloqueada de forma permanente): nadie puede retirarla, tampoco el estudio. Dato del estudio; se comprueba en Meteora.</td></tr>'
+'<tr><th>Cómo nació</th><td>De un solo lado: solo se puso KARAVAN. <b>El pool arrancó sin dólares</b>; el dinero (USDC) lo ponen quienes compran.</td></tr>'
+'<tr><th>Precio de arranque</th><td>0,000000000118852 USDC por KARAVAN (unos 8.400 millones de KARAVAN por 1 USDC). Con todo el suministro, eso equivale a una valoración inicial de unos <b>100.000 USD</b>: es una cuenta teórica, <b>no es dinero depositado</b> en el pool.</td></tr>'
+'<tr><th>Piso</th><td>Dentro de este pool, el precio no baja de ese valor de arranque.</td></tr><tr><th>Comisión</th><td>2 % por cada compra o venta</td></tr></table>'
+'<p class="cap">El precio cambia con cada compra y venta; nadie puede asegurar cuánto valdrá.</p></section>'
+'<section id="cm"><h3>6 · Cómo comprar</h3><p>Se compra en <b>Jupiter</b> con SOL (Jupiter busca la ruta SOL → USDC → KARAVAN). Pega siempre el mint oficial de arriba: cualquiera puede crear un token con el mismo nombre.</p>'
+'<div class="row"><a class="btn" href="'+D.guia+'">Guía paso a paso</a><a class="btn s" href="'+esc(D.jup)+'" target="_blank" rel="noopener noreferrer">Abrir Jupiter ↗</a><a class="btn s" href="'+D.wiki+'">Más detalle en la wiki</a></div></section>'
+'<p class="av"><b>'+AVISO+'</b> El equipo nunca te pedirá tu frase secreta ni tus claves.</p></div>';}

var host,root,pill,card,modal,lastFocus=null,built=0;
function store(get,v){try{if(get)return +localStorage.getItem(KEY)||0;localStorage.setItem(KEY,String(v))}catch(e){return 0}}
function build(){
  if(built)return;built=1;
  host=document.createElement('div');host.id='kvTransHost';
  root=host.attachShadow?host.attachShadow({mode:'open'}):host;
  var st=document.createElement('style');st.textContent=CSS;root.appendChild(st);
  var w=document.createElement('div');w.className='kvt';root.appendChild(w);
  pill=document.createElement('button');pill.type='button';pill.className='pill';pill.setAttribute('aria-haspopup','dialog');
  pill.innerHTML='<img src="'+D.logo+'" alt="" width="32" height="32"><span>Token KARAVAN<small>Transparencia</small></span>';
  w.appendChild(pill);
  pill.addEventListener('click',function(){openPanel()});
  w.addEventListener('click',onClick);
  document.body.appendChild(host);
  host._w=w;
}
function onClick(e){
  var t=e.target.closest?e.target.closest('[data-cp],[data-close],[data-open],[data-go]'):null;if(!t)return;
  if(t.hasAttribute('data-cp')){copy(t.getAttribute('data-cp'),t);return}
  if(t.hasAttribute('data-open')){closeCard(true);openPanel();return}
  if(t.hasAttribute('data-go')){e.preventDefault();var s=root.getElementById?root.getElementById(t.getAttribute('data-go')):root.querySelector('#'+t.getAttribute('data-go'));if(s)s.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(t.hasAttribute('data-close')){if(modal&&modal.contains(t))closePanel();else closeCard(true)}
}
function copy(txt,btn){
  var done=function(){var o=btn.textContent;btn.textContent='¡Copiado!';btn.classList.add('ok');setTimeout(function(){btn.textContent=o;btn.classList.remove('ok')},1600)};
  var fb=function(){try{var ta=document.createElement('textarea');ta.value=txt;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;opacity:0;top:0';document.body.appendChild(ta);ta.select();ta.setSelectionRange(0,txt.length);var ok=document.execCommand('copy');document.body.removeChild(ta);if(ok)done();else btn.textContent='Selecciona y copia'}catch(x){btn.textContent='Selecciona y copia'}};
  if(navigator.clipboard&&navigator.clipboard.writeText&&window.isSecureContext)navigator.clipboard.writeText(txt).then(done,fb);else fb();
}
function openCard(){
  build();if(card||modal)return;
  card=document.createElement('div');card.className='card';card.setAttribute('role','dialog');card.setAttribute('aria-labelledby','kvt-t');card.innerHTML=cardHtml();
  host._w.appendChild(card);
  window.addEventListener('scroll',onScroll,{passive:true});cardT=setTimeout(function(){closeCard(true)},30000);
}
var cardT=0;function onScroll(){if(card&&(window.pageYOffset||document.documentElement.scrollTop)>380)closeCard(true)}
function closeCard(remember){if(card){card.remove();card=null}clearTimeout(cardT);window.removeEventListener('scroll',onScroll);if(remember)store(false,Date.now())}
function openPanel(sec){
  build();closeCard(true);if(modal)return;
  lastFocus=document.activeElement;
  modal=document.createElement('div');modal.className='bg';modal.innerHTML=panelHtml();
  host._w.appendChild(modal);
  modal.addEventListener('mousedown',function(e){if(e.target===modal)closePanel()});
  modal.addEventListener('keydown',trap);
  document.documentElement.style.overflow='hidden';
  var x=modal.querySelector('.x');if(x)x.focus({preventScroll:true});
  if(sec){var s=modal.querySelector('#'+sec);if(s)setTimeout(function(){s.scrollIntoView({block:'start'})},30)}
}
function closePanel(){if(!modal)return;modal.remove();modal=null;document.documentElement.style.overflow='';if(lastFocus&&lastFocus.focus)try{lastFocus.focus({preventScroll:true})}catch(e){}}
function trap(e){
  if(e.key!=='Tab'||!modal)return;
  var f=[].slice.call(modal.querySelectorAll('a[href],button,[tabindex]:not([tabindex="-1"])')).filter(function(n){return n.offsetParent!==null||n===document.activeElement});
  if(!f.length)return;var a=root.activeElement||document.activeElement,i=f.indexOf(a);
  if(e.shiftKey&&(i<=0)){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&(i===f.length-1)){e.preventDefault();f[0].focus()}
}
document.addEventListener('keydown',function(e){if(e.key==='Escape'){if(modal)closePanel();else if(card)closeCard(true)}});
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-kvt-open]');if(t){e.preventDefault();openPanel(t.getAttribute('data-kvt-open')||undefined)}});

/* La tarjeta sola solo sale si la pantalla tiene espacio de sobra (no en celulares cortos ni en horizontal): ahí queda el botón fijo y no se tapa «Jugar ahora». */
function roomy(){var w=window.innerWidth||0,h=window.innerHeight||0;return w<=560?h>=700:h>=560}
function start(auto){
  build();
  if(/[#&?]transparencia\b/.test(location.hash+location.search)){openPanel();return}
  if(auto&&roomy()){var seen=store(true);if(!seen||Date.now()-seen>WEEK)setTimeout(function(){if(!modal)openCard()},2600)}
}
window.KVTrans={open:openPanel,card:openCard,close:closePanel,data:D};
window.addEventListener('hashchange',function(){if(/[#&?]transparencia\b/.test(location.hash))openPanel()});
var me=document.currentScript,auto=!!(me&&me.getAttribute('data-auto')==='1');
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){start(auto)});else start(auto);
})();
