/* v619 · ESCALA 620 · una sola fuente de verdad para el tope de nivel y para reubicar lo que estaba por encima de 620.
   El servidor la carga con require('./escala.js'); el cliente lleva EXACTAMENTE el mismo bloque (entre las dos marcas) pegado en play.html:
   una prueba compara los dos textos letra por letra.
   Reglas (todas «sin estado»: aplicarlas dos veces da lo mismo que aplicarlas una vez, y nunca suben el nivel que pide un objeto):
   · Piezas de set (ranura 0 a 6, tramo li 6 a 9): el nivel viejo del tramo pasa al nuevo (500→380, 700→460, 1000→540, 1200→620).
   · Joyería (ranura 7 a 9): el nivel viejo pasa al nuevo del MISMO escalón (300→260, 450→330, 600→400, 800→470, 1000→540, 1200→620).
   · Cualquier otro objeto que pidiera más de 620 (el arma del Dragón Ancestral pedía 700) pasa a pedir 620.
   Los valores nuevos no coinciden con ningún valor viejo de otro escalón, por eso se puede aplicar mil veces sin dañar nada. */
/*ESC620-BEGIN*/
const ESC620=Object.freeze({LV:620,
 EQ0:Object.freeze([50,75,100,150,200,300,500,700,1000,1200]),EQ:Object.freeze([50,75,100,150,200,300,380,460,540,620]),
 JW0:Object.freeze([10,25,50,75,100,150,200,300,450,600,800,1000,1200]),JW:Object.freeze([10,25,50,75,100,150,200,260,330,400,470,540,620])});
function escMig(it){
 if(!it||typeof it!=='object'||it.pg!=null||typeof it.rl!=='number')return 0;
 let c=0;const sl=it.sl,li=it.li,rl=it.rl;
 if(sl>=7&&sl<=9){const i=ESC620.JW0.indexOf(rl);if(i>=0&&ESC620.JW[i]!==rl){it.rl=ESC620.JW[i];c=1}}
 else if(sl>=0&&sl<=6&&li>=6&&li<=9&&rl===ESC620.EQ0[li]){it.rl=ESC620.EQ[li];c=1}
 if(it.rl>ESC620.LV){it.rl=ESC620.LV;c=1}
 if(typeof it.lvx==='number'&&it.lvx>ESC620.LV){it.lvx=ESC620.LV;c=1}
 if(typeof it.n==='string'&&it.n.indexOf('Nv 700')>=0){it.n=it.n.replace(/Nv 700/g,'Nv 620');c=1}
 return c}
function escWalk(o,d,st){
 st=st||{n:0,c:0};d=d|0;
 if(!o||typeof o!=='object'||d>8||st.n>(st.max||300000))return st.c;
 st.n++;
 if(Array.isArray(o)){for(let i=0;i<o.length;i++){const v=o[i];if(v&&typeof v==='object')escWalk(v,d+1,st)}return st.c}
 if(typeof o.sl==='number'&&typeof o.rl==='number')st.c+=escMig(o);
 for(const k in o){const v=o[k];if(v&&typeof v==='object')escWalk(v,d+1,st)}
 return st.c}
/*ESC620-END*/
if(typeof module!=='undefined'&&module.exports)module.exports={ESC620,escMig,escWalk};
