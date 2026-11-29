/* v543: DIAGNOSTICO. No cambia la jugabilidad. Anota qué pasa al cargar y por qué se recarga el juego.
   - Guarda un registro corto en localStorage (sr_diag, máx. 60 líneas).
   - Si la sesión anterior terminó hace menos de 3 min, muestra un cuadro arriba con las últimas líneas y un botón Copiar. */
(function(){
  'use strict';
  var KEY='sr_diag', MAX=60, T0=Date.now();
  function read(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return []}}
  function write(a){try{localStorage.setItem(KEY,JSON.stringify(a.slice(-MAX)))}catch(e){}}
  function SRD(msg){
    try{var a=read();a.push({t:Date.now(),s:Math.round((Date.now()-T0)/100)/10,m:String(msg).slice(0,300)});write(a)}catch(e){}
  }
  window.SRD=SRD;

  /* 1) Quedó algo de la sesión anterior? Lo guardo para mostrarlo al cargar la pantalla */
  var prev=read(), prevRecent=prev.length&&(Date.now()-prev[prev.length-1].t)<180000;
  SRD('=== ARRANQUE v543 === '+(window.matchMedia&&matchMedia('(display-mode: standalone)').matches?'app':'navegador')+
      ' · RAM '+(navigator.deviceMemory||'?')+'GB · '+(navigator.hardwareConcurrency||'?')+' nucleos · red '+((navigator.connection&&navigator.connection.effectiveType)||'?'));

  /* 2) Errores de JavaScript (un error durante la carga puede dejar el mundo vacío) */
  addEventListener('error',function(e){SRD('ERROR '+(e.message||'?')+' @'+String(e.filename||'').split('/').pop()+':'+(e.lineno||0)+':'+(e.colno||0))});
  addEventListener('unhandledrejection',function(e){var r=e.reason;SRD('PROMESA '+String((r&&(r.message||r))||'?').slice(0,200))});

  /* 3) Cortes de WebSocket (solo escucha, no toca el comportamiento) */
  try{
    var WS=window.WebSocket;
    if(WS&&!WS.__srd){
      var W2=function(u,p){var w=(p===undefined)?new WS(u):new WS(u,p);
        try{var h=String(u).replace(/^wss?:\/\//,'').split('/')[0];
          w.addEventListener('open',function(){SRD('ws abierto '+h)});
          w.addEventListener('close',function(e){SRD('ws cerrado '+h+' codigo='+e.code+' motivo='+(e.reason||'-'))});
          w.addEventListener('error',function(){SRD('ws error '+h)})}catch(e){}
        return w};
      W2.prototype=WS.prototype;
      ['CONNECTING','OPEN','CLOSING','CLOSED'].forEach(function(k){try{W2[k]=WS[k]}catch(e){}});
      W2.__srd=1;window.WebSocket=W2;
    }
  }catch(e){}

  /* 4) Quién pide recargar: la Navigation API da la pila de llamadas de quien llamó a location.reload()/replace() */
  try{
    if(window.navigation&&navigation.addEventListener){
      navigation.addEventListener('navigate',function(e){
        try{
          if(e.navigationType==='reload'||e.navigationType==='replace'||e.navigationType==='push'){
            var st=(new Error().stack||'').split('\n').slice(1).filter(function(l){return l.indexOf('diag.js')<0}).slice(0,3).map(function(l){return l.trim().replace(/^at /,'').replace(/https?:\/\/[^\/]+\//,'')}).join(' < ');
            SRD('RECARGA '+e.navigationType+' · '+st);
          }
        }catch(x){}
      });
    }
  }catch(e){}
  addEventListener('pagehide',function(e){SRD('pagehide'+(e.persisted?' (cache)':''))});
  document.addEventListener('visibilitychange',function(){SRD('visibilidad: '+document.visibilityState)});

  /* 5) Tareas largas: si el celular se queda "pensando", la pantalla de carga no avanza */
  var longMax=0,longSum=0;
  try{new PerformanceObserver(function(l){l.getEntries().forEach(function(x){longSum+=x.duration;if(x.duration>longMax)longMax=x.duration})}).observe({entryTypes:['longtask']})}catch(e){}

  /* 6) Estado de la carga a los 3, 8, 15, 25 y 40 s */
  function stage(sec){
    try{
      var info=[];
      info.push('P='+(typeof P!=='undefined'?(P&&P.chosen?'jugando':'sin personaje'):'no existe'));
      info.push('canvas='+(document.querySelector('canvas')?'si':'no'));
      info.push('mundo='+(typeof E!=='undefined'?(E&&E.length):'?')+' mobs');
      info.push('tarea larga max='+Math.round(longMax)+'ms total='+Math.round(longSum)+'ms');
      var pm=performance&&performance.memory;if(pm)info.push('JS='+Math.round(pm.usedJSHeapSize/1048576)+'MB');
      info.push('cubierta='+(document.getElementById('srcb')?('si '+document.getElementById('srcb').style.width):'no'));
      SRD('t+'+sec+'s '+info.join(' · '));
    }catch(e){SRD('t+'+sec+'s (no se pudo leer)')}
  }
  [3,8,15,25,40].forEach(function(s){setTimeout(function(){stage(s)},s*1000)});

  /* 7) Cuadro con lo de la sesión anterior (solo si terminó hace menos de 3 min) */
  function showPrev(){
    if(!prevRecent||!document.body)return;
    try{
      var last=prev.slice(-9);
      var txt=last.map(function(x){var d=new Date(x.t);return d.toLocaleTimeString()+' '+x.m}).join('\n');
      var b=document.createElement('div');
      b.style.cssText='position:fixed;left:6px;right:6px;top:6px;z-index:2147483647;background:rgba(10,12,20,.94);color:#cfe;border:1px solid #567;border-radius:8px;padding:8px;font:11px/1.35 monospace;max-height:46vh;overflow:auto;white-space:pre-wrap';
      b.textContent='Diagnostico (sesion anterior)\n'+txt;
      var c=document.createElement('button');c.textContent='Copiar todo';c.style.cssText='margin:6px 6px 0 0;padding:6px 10px';
      c.onclick=function(){var all=read().map(function(x){return new Date(x.t).toLocaleTimeString()+' '+x.m}).join('\n');
        try{navigator.clipboard.writeText(all);c.textContent='Copiado'}catch(e){c.textContent='No se pudo copiar'}};
      var x=document.createElement('button');x.textContent='Cerrar';x.style.cssText='margin-top:6px;padding:6px 10px';x.onclick=function(){b.remove()};
      b.appendChild(document.createElement('br'));b.appendChild(c);b.appendChild(x);
      document.body.appendChild(b);
      setTimeout(function(){try{b.remove()}catch(e){}},45000);
    }catch(e){}
  }
  if(document.readyState==='loading')addEventListener('DOMContentLoaded',showPrev);else showPrev();
})();
