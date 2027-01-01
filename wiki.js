/* Karavan Online · Wiki · v404
   Se genera con los datos reales del juego (wiki-data.js, wiki-lore.js y wiki-items.js, extraídos del juego en vivo). */
(function(){
'use strict';
const W=window.WIKI,L=window.LORE,I=window.KVI,KV=window.KV;
const $=s=>document.querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=KV.esc,dc=KV.dc,fmt=n=>{n=+n;return Number.isInteger(n)?String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.'):n.toLocaleString('es',{maximumFractionDigits:2})};
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const CG=KV.CG;
const BIO={g:'Llanura',f:'Bosque',s:'Estepa',m:'Montaña',d:'Desierto',w:'Hielo',r:'Cañón',a:'Cenizas'};
const RC=['','r1','r2','r3'];
const RN=['Común','Raro','Épico','Legendario'];            /* rarezas de objetos (como en el juego) */
const RCOL=['#b9b9b9','#4aa3ff','#c46bff','#ffb020'];
const TCOL=['#b9b9b9','#4aa3ff','#c46bff','#ffb020','#ff4a6a'];  /* color por rango de poder (nivel del set) */
const SN=['Arma','Pechera','Casco','Guantes','Pantalón','Calzado','Secundario','Anillo','Amuleto','Pendientes'];
const SNI=['⚔️','🦺','⛑️','🧤','👖','👢','🛡️','💍','📿','✨'];
const ELI=I.misc.eli;
const money=n=>fmt(n)+' 🪙';
const tbl=(h,rows,num)=>'<div class="tbl"><table><thead><tr>'+h.map((x,i)=>'<th'+(num&&num.includes(i)?' class="num"':'')+'>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((x,i)=>'<td'+(num&&num.includes(i)?' class="num"':'')+'>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const spr=(c,t,k)=>'<span class="spr" style="--c:'+c+';--t:'+t+';--k:'+(k||4)+'"></span>';
const pill=(t,c)=>'<span class="pill '+(c||'')+'">'+t+'</span>';
const note=(t,w)=>'<div class="note'+(w?' warn':'')+'">'+t+'</div>';
const gem=n=>'<b>'+n+'</b> 💎';
const SP=(n,k)=>KV.sp(n,k,'data-an="'+n.replace(/-\d$/,'')+'"');         /* sprite animado del juego */
const SPS=(n,k)=>KV.sp(n,k);                                              /* sprite quieto */
const CNAME=c=>W.classes[c].n;

/* ---------- navegación (cada grupo tiene su color) ---------- */
const NAV=[
 ['Empezar','#21d6c4',[['inicio','🏠','Inicio'],['guia','🧭','Guía del recién llegado'],['lore','📜','La Gran Ruta (lore)'],['plataformas','📱','Jugar en PC, Android y iOS'],['ligero','⚡','Modo TikTok (ultra ligero)']]],
 ['Héroes','#ffc83d',[['clases','⚔️','Las 8 clases'],['skills','✨','Habilidades'],['combos','🔗','Combos y sinergias'],['estrella','🌟','La Estrella de las Ocho Sendas'],['entrenamiento','🕯️','Entrenamiento'],['mascotas','🐎','Mascotas y monturas']]],
 ['Objetos','#b27bff',[['objetos','🎒','Catálogo de objetos'],['equipo','🛡️','Rarezas y sets de clase'],['forja','🔨','Potenciación y forja']]],
 ['El mundo','#46a8ff',[['mundo','🗺️','Tierras y ciudades'],['cuevas','🕳️','Cuevas y la Torre'],['caleta','🏚️','La Caleta de San Braulio'],['submundo','🔥','El Submundo'],['monstruos','👹','Monstruos y jefes'],['celestiales','🌠','Celestiales y dragones'],['clima','🌦️','Clima y estaciones']]],
 ['Progreso y oro','#ff9d1c',[['farmeo','💰','Farmeo, oro y botín'],['misiones','📋','Misiones diarias'],['carpas','🏕️','Carpas y edificios'],['premium','💎','Servicios premium'],['mercados','🏪','Mercados y tiendas'],['gremios','🏰','Gremios y territorios']]],
 ['Token KARAVAN','#14f195',[['karavan','🪙','El token KARAVAN'],['kvreparto','📊','Reparto, bloqueos y tesorería'],['kvcomprar','🛒','Cómo comprar KARAVAN con SOL'],['kvpagar','💳','Pagar con KARAVAN'],['kvmercado','🏪','Mercado entre jugadores y VIP'],['kvpremium','🎁','Premium gratis hasta el 27 feb'],['kvriesgos','⚠️','Riesgos y seguridad']]],
 ['Más','#34d27b',[['eventos','🎃','Eventos y estaciones'],['informe','📋','Informe de actualizaciones'],['novedades','🆕','Novedades'],['arte','🎨','Arte y fondos'],['creditos','ℹ️','Créditos']]]
];
const FLAT=NAV.flatMap(g=>g[2].map(x=>x.concat([g])));
const GOF=r=>(NAV.find(g=>g[2].some(x=>x[0]==r))||NAV[0]);
let CURG=NAV[0];
const head=(t,s,k)=>'<header class="pg-h"><div class="k">'+esc(k||CURG[0])+'</div><h1>'+t+'</h1>'+(s?'<p>'+s+'</p>':'')+'</header>';

const P={};


/* =====================================================================
   OBJETOS · catálogo completo (datos extraídos del juego en vivo)
   ===================================================================== */
const cl=(v,a,b)=>Math.max(a,Math.min(b,v|0));
const EQ=(k,li,sl)=>I.eq[(k*10+li)*7+sl];           /* 8 clases × 10 sets × 7 piezas */
const BS=(k,i,sl)=>I.bas[(k*10+i)*7+sl];            /* 8 clases × 10 niveles de Armería × 7 piezas */
const LVS=[1,10,20,30,40,50,60,70,80,90];
const SKA=k=>W.classes[k].skill_area;
const VAL=k=>(I.val[k]||[])[2];
const ST_DEF=[['dm','⚔️','% daño'],['hp','❤️',' vida'],['sp','👟','% vel.'],['gd','🪙','% oro'],['mp','💧',' MP']];
/* líneas de atributos de una variante, tal como las muestra el juego */
function stLines(v,k){
  const s=v.st||{},o=[];
  ST_DEF.forEach(d=>{if(s[d[0]])o.push(d[1]+' +'+s[d[0]]+d[2])});
  if(v.res)o.push(ELI[v.res[0]]+' −'+v.res[1]+'% daño de '+v.res[0]);
  if(v.sk&&k!=null)o.push('✨ +'+v.sk+' pts de '+SKA(k));
  return o;
}
/* resumen «común → legendario» para las etiquetas de las tarjetas */
function rngTags(vs){
  const a=vs[0].st||{},b=vs[3].st||{},o=[];
  ST_DEF.forEach(d=>{if(b[d[0]])o.push(d[1]+' '+(a[d[0]]||0)+'–'+b[d[0]]+(d[2].charAt(0)=='%'?'%':''))});
  return o.slice(0,2);
}
const rcell=(v,k,extra)=>'<div style="--rc:'+RCOL[v.r]+'">'+KV.ic(v.ic,1.6)+'<b>'+RN[v.r]+'</b>'+stLines(v,k).map(x=>'<span>'+x+'</span>').join('')+(extra||'')+'</div>';
const kvl=rows=>'<dl class="kvl">'+rows.filter(Boolean).map(r=>'<div><dt>'+r[0]+'</dt><dd>'+r[1]+'</dd></div>').join('')+'</dl>';
const iconOf=e=>e.ic!=null?KV.ic(e.ic,e.k||1,'',''):'<span class="em" style="font-size:'+(24*(e.k||1))+'px">'+e.em+'</span>';

/* ---------- entradas por categoría ---------- */
function eqEntry(r){
  return{id:String(r.sl),v:'sets/'+r.k+'/'+r.li,n:r.n,ic:r.v[0].ic,sub:SN[r.sl]+' · nivel '+fmt(r.rl),tags:rngTags(r.v),c:TCOL[r.t],
   dlg:()=>'<div class="rr">'+r.v.map(v=>rcell(v,r.k)).join('')+'</div>'
    +kvl([['Conjunto',esc(I.setn[r.k][r.li])],['Clase',SPS('c'+r.k+'-down-1',1.5)+' '+esc(CNAME(r.k))],['Ranura',SNI[r.sl]+' '+SN[r.sl]],['Nivel requerido',fmt(r.rl)],['Rarezas','Común · Raro · Épico · Legendario']])
    +note('Los atributos de las cuatro rarezas son ×1, ×1,6, ×2,4 y ×3,5 del valor base. Se pueden <a href="#/forja">potenciar hasta +12</a> y encantar con un hechizo.')
    +(r.v[0].res?note('Esta pieza da <b>resistencia elemental</b> y puntos de habilidad ✨ extra para tu clase.'):'')
    +note('Pertenece a '+esc(CNAME(r.k))+'. Si la lleva otra clase, sus bonos <b>restan un 60 %</b> en vez de sumar.',1)};
}
function bsEntry(r,i){
  return{id:String(r.sl),v:'armeria/'+r.k+'/'+i,n:r.n,ic:r.v[0].ic,sub:SN[r.sl]+' · nivel '+r.L,tags:[money(r.v[0].pr)+' – '+money(r.v[3].pr)],c:TCOL[Math.min(4,i>>1)],
   dlg:()=>'<div class="rr">'+r.v.map(v=>rcell(v,r.k,'<span class="px">'+money(v.pr)+'</span>')).join('')+'</div>'
    +kvl([['Se compra en','🛡️ Armería (todas las ciudades)'],['Clase',SPS('c'+r.k+'-down-1',1.5)+' '+esc(CNAME(r.k))],['Ranura',SNI[r.sl]+' '+SN[r.sl]],['Nivel requerido',fmt(r.L)],['Rarezas','Común · Raro · Épico · Legendario']])
    +note('Equipo básico a la venta: sus atributos son el 70 % de los de un set de botín del mismo rango. El precio sube con la rareza (×1, ×1,6, ×2,4 y ×3,5).')
    +note('Pertenece a '+esc(CNAME(r.k))+'. Si la lleva otra clase, sus bonos <b>restan un 60 %</b> en vez de sumar.',1)};
}
const jwTier=i=>Math.min(4,Math.floor(i/3));
function jwEntry(r){
  return{id:r.i+'_'+r.sl,v:'joyas/'+r.sl,n:r.n,ic:r.v[0].ic,sub:SN[r.sl]+' · nivel '+fmt(r.rl),tags:rngTags(r.v),c:TCOL[jwTier(r.i)],
   dlg:()=>'<div class="rr">'+r.v.map(v=>rcell(v,null)).join('')+'</div>'
    +kvl([['Ranura',SNI[r.sl]+' '+SN[r.sl]],['Nivel requerido',fmt(r.rl)],['Clase','Todas (sus bonos suman completos)'],['Rarezas','Común · Raro · Épico · Legendario']])
    +note('Las joyas no son de ninguna clase: sirven a cualquier héroe y se pueden <a href="#/forja">potenciar</a> como el resto del equipo.')};
}
const POTL={h:['Pociones de vida','❤️','Todas las clases'],m:['Pociones de maná','💧','Todas las clases'],g:['Brebajes de guerra','🛡️','Caballero y Enana Guerrera'],a:['Esencias arcanas','🔮','Mago, Sanador y Elfa Druida']};
function potEntry(p){
  const mp=p.mp;
  return{id:p.l+p.t,v:'pociones',n:p.n,ic:p.ic,sub:'Nivel '+fmt(p.lv)+' · '+(mp?'recupera maná':'recupera vida'),tags:[(mp?'💧 +':'❤️ +')+fmt(p.amt)],c:p.col,
   dlg:()=>kvl([['Efecto',(mp?'💧 Recupera <b>'+fmt(p.amt)+'</b> de maná':'❤️ Recupera <b>'+fmt(p.amt)+'</b> de vida')],['Nivel requerido',fmt(p.lv)],['Clases',POTL[p.l][2]],['Precio (1 unidad)',money(p.pr)],['Precio (paquete de 5)',money(p.pr5)],['Se compra en','🧪 Botica (todas las ciudades)']])
    +note('Con el servicio <a href="#/premium">Poción automática</a> el juego bebe una sola cuando tu vida baja del 30 %. Las pociones de loot se pasan a la mochila de uso desde 🎒 Objetos.')};
}
const FOODN={carne:'Cruda',car2:'Cruda',car3:'Cruda',car4:'Cruda',car5:'Cruda',cocida:'Cocida',coc2:'Cocida',coc3:'Cocida',coc4:'Cocida',coc5:'Cocida'};
const FOODD={
 pasto:['Alimento de monturas: los herbívoros (caballo, camello, corcel…) comen pasto.','🐎'],hierba:['Cura a tu mascota (5 % de su vida) y le quita la enfermedad. La vende un Mercader.','🌿'],
 lazo:['Se fabrican en el Gremio de Cazadores y sirven para domar.','🪢'],hil:['Se gasta 1 por lanzamiento de caña. Se comercia entre jugadores.','🧵']};
function foodEntry(p){
  const k=p.k,v=I.val[k]||[],raw=/^(carne|car\d|fi\d)$/.test(k),cook=/^(cocida|coc\d|fc\d)$/.test(k),fish=/^f[ic]\d$/.test(k);
  const eff=FOODD[k]?FOODD[k][0]:raw?(fish?'Se cocina en la Carpa del Cocinero. Cuanto más grande el pez, mejor la comida.':'Se cocina en la Carpa del Cocinero (o se la das cruda a tu mascota carnívora).'):'Recupera <b>vida y maná</b> poco a poco durante varios minutos (de 2 % cada 5 s la común hasta 6 % la legendaria).';
  return{id:k,v:'comida',n:p.n,ic:p.ic,sub:(raw?'Ingrediente':cook?'Comida preparada':'Útil'),tags:v[2]?[money(v[2])]:[],c:cook?'#ff9d1c':raw?'#ff6a5a':'#34d27b',
   dlg:()=>kvl([['Qué hace',eff],v[2]?['Valor base',money(v[2])]:null,['Se vende en','Carpa del Cocinero y Mercaderes'],cook?['Dónde se hace','🍖 Carpa del Cocinero (suroeste de cada ciudad)']:null])
    +(cook||raw?note('El <b>Nivel de Caza</b> mejora la calidad de la carne que obtienes. Ver <a href="#/farmeo">Farmeo, oro y botín</a>.'):'')};
}
function minEntry(m){
  const g=m.g;
  return{id:'m_'+m.k,v:'materiales',n:m.n,ic:m.ic2,sub:(g?'Gema':'Mineral')+' · pico nivel '+m.req,tags:[money(m.px)],c:m.c,
   dlg:()=>kvl([['Tipo',g?'💎 Gema (se vende o se usa en la potenciación)':'⛏️ Mineral'],['Herramienta mínima','Pico nivel '+m.req+' ('+I.tool[Math.min(3,m.req-1)].n+')'],['Zonas donde aparece','Peligro '+m.tw[0]+' a '+m.tw[1]],['Frecuencia relativa',fmt(m.w)],['Valor base',money(m.px)]])
    +note('Se extrae de las vetas del mapa con un <a href="#/objetos/herramientas">pico</a> y se usa para <a href="#/forja">potenciar equipo</a>.')};
}
function xmEntry(m){
  const rn=['Común','Poco común','Raro','Épico','Legendario','Mítico'];
  return{id:'x_'+m.k,v:'materiales',n:m.n,ic:m.ic,sub:m.dr?'Material de dragón':'Submundo · '+rn[m.rar],tags:[money(m.px)],c:m.c,
   dlg:()=>kvl([['Rareza',rn[m.rar]],m.dr?['Dónde se consigue','🐉 Dragones del mes (Ignarax y Glacius)']:['Dónde se consigue','🔥 Monstruos del Submundo desde el nivel '+m.mn],m.dr?null:['Frecuencia relativa',fmt(m.w)],['Valor base',money(m.px)]])
    +note(m.dr?'Los materiales de dragón se piden en las potenciaciones más altas (+11 y +12). Ver <a href="#/forja">Potenciación y forja</a>.':'Los materiales del Submundo se gastan en la <a href="#/forja">Forja encantada</a>. Ver <a href="#/submundo">El Submundo</a>.')};
}
const OTH=[
 ['fe','Chatarra','Material de la Herrería para forjar piezas. También sale al desguazar objetos.',150,'⛓️',I.mat.find(x=>x.k=='fe')],
 ['cu','Cuero','Material de la Herrería para forjar piezas. También sale al desguazar objetos.',120,'🧶',I.mat.find(x=>x.k=='cu')],
 ['mad','Madera','Se tala con un hacha; sirve para antorchas, flechas y construcciones de gremio.',VAL('mad'),'🪵',I.mat.find(x=>x.k=='mad')],
 ['tel','Tela de araña','La sueltan las arañas. Se usa en el Refuerzo Arácnido y en las antorchas.',VAL('tel'),'🕸️',I.mat.find(x=>x.k=='tel')],
 ['cur','Piel de lobo','La sueltan los lobos. Sirve para fabricar antorchas y equipo.',VAL('cur'),'🟫',I.mat.find(x=>x.k=='cur')],
 ['pat','Pata de araña','La sueltan las arañas. Se usa en el Refuerzo Arácnido.',VAL('pat'),'🕷️',null],
 ['ant','Antorcha de estaca','Ilumina de noche y en cuevas y te protege del frío. Se gasta con el tiempo.',VAL('ant'),'🔥',I.torch.find(x=>x.k=='ant')]];
function othEntry(o){
  return{id:'o_'+o[0],v:'materiales',n:o[1],ic:o[5]?o[5].ic:null,em:o[4],sub:'Material',tags:o[3]?[money(o[3])]:[],c:'#c9a35a',
   dlg:()=>kvl([['Qué es',o[2]],o[3]?['Valor base',money(o[3])]:null])};
}
function toolEntry(t){
  const pick=t.kd!='hacha',kd={pico:'⛏️ Pico',pala:'🪏 Pala',hacha:'🪓 Hacha'}[t.kd];
  const tiers=['Madera/Piedra','Hierro','Acero','Mitril'];
  const dur=pick?I.sys.TLD[t.t]:t.pw,pr=pick?I.sys.TLP[t.kd][t.t]:t.pr;
  return{id:'t_'+t.kd+t.t,v:'herramientas',n:t.n,ic:t.ic,sub:kd+' · nivel '+(t.t+1),tags:[money(pr)],c:TCOL[Math.min(4,t.t+1)],
   dlg:()=>kvl([['Tipo',kd],['Nivel de herramienta',(t.t+1)+' de 4 ('+tiers[t.t]+')'],['Usos antes de romperse',fmt(dur)],['Precio',money(pr)],['Se compra en','🏪 Tienda de herramientas / Herrería']])
    +note(t.kd=='pico'?'Cada mineral pide un nivel mínimo de pico. Ver <a href="#/objetos/materiales">minerales y gemas</a>.':t.kd=='pala'?'La pala sirve para cavar tesoros y sellos enterrados.':'Con el hacha talas árboles para conseguir madera.')};
}
function arrowEntry(a){
  const f=I.sys.WFR[a.i],mn=f?(I.sys.MNBn[f[0]]||f[0]):'',p=VAL('ar'+a.i);
  return{id:'a_'+a.i,v:'herramientas',n:a.n,ic:a.ic,sub:'🏹 Flecha del Arquero',tags:['×'+fmt(I.sys.WFM[a.i])+' daño'],c:a.col,
   dlg:()=>kvl([['Multiplicador de daño','×'+fmt(I.sys.WFM[a.i])],p?['Valor base (1 flecha)',money(p)]:null,f?['Receta por lote (×20 flechas)','1 '+esc(mn.toLowerCase())+' (punta) + '+f[2]+' madera + '+fmt(f[3])+' 🪙']:['Receta','No se fabrica: es la flecha que viene con el arco'],f?['Probabilidad de éxito del lote',Math.round(f[4]*100)+' %']:null])
    +note('Las flechas se gastan al disparar. Se fabrican en la <b>Fletchería</b> de la Herrería (un lote malo pierde la punta, la madera y la tarifa) y también se comercian entre jugadores.')};
}
function bagEntry(b){
  const bn=['Común','Poco común','Rara','Épica','Legendaria','Mítica'];
  const how=b.cap<=40?'Cae como botín.':b.cap==65?'Cae como botín, sobre todo en el Submundo (máximo 2 en tu poder).':'Se consigue como recompensa de misiones y de jefes.';
  return{id:'b_'+b.cap,v:'mochilas',n:b.n,ic:b.ic,sub:b.cap+' espacios · '+bn[b.t],tags:['🎒 '+b.cap],c:TCOL[Math.min(4,Math.max(0,b.t-1))],
   dlg:()=>kvl([['Capacidad','<b>'+b.cap+'</b> espacios'],['Rareza',bn[b.t]],['Cómo se consigue',how]])
    +note('Las mochilas y las bolsas de loot pueden ser de cualquier capacidad. Los bolsos se equipan desde 🎒 Objetos.')};
}
function keyEntry(k,isChest){
  const kn=['Común','Poco común','Rara','Épica','Legendaria','Mítica'][k.i-1],vk=VAL((isChest?'cf':'kl')+k.i);
  return{id:(isChest?'c':'k')+k.i,v:'cofres',n:(isChest?'Cofre ':'Llave ')+kn.toLowerCase(),ic:isChest?k.cf:k.kl,sub:isChest?'Cofre · se abre con su llave':'Llave · abre su cofre',tags:vk?[money(vk)]:[],c:k.c,
   dlg:()=>kvl([['Rareza',kn],['Tipo',isChest?'📦 Cofre':'🗝️ Llave'],['Combina con',isChest?'Llave '+kn.toLowerCase():'Cofre '+kn.toLowerCase()],vk?['Valor base',money(vk)]:null])
    +note('Las llaves salen como premio de las misiones difíciles y de las cacerías; abren cofres de la misma rareza con equipo y objetos. Ver <a href="#/misiones">misiones diarias</a>.')};
}
function skinEntry(s){
  const rn=W.rar[s.t];
  return{id:'s_'+s.id,v:'apariencias',n:s.n,ic:s.ic,sub:esc(CNAME(s.c))+' · '+rn,tags:['💎 '+s.g],c:TCOL[Math.min(4,s.t+1)],
   dlg:()=>'<div class="rr" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">'
     +[['🛡️ Armadura',s.ar],['🔰 Defensa',s.df+'%'],['⚡ Resist. elemental',s.er],['🎯 Penetración',s.pr],['💥 Golpe',s.hit],['✴️ Crítico',s.cr+'%']].map(x=>'<div style="--rc:'+TCOL[Math.min(4,s.t+1)]+'"><b>'+x[0]+'</b><span style="font-size:20px">'+x[1]+'</span></div>').join('')+'</div>'
    +kvl([['Clase',SPS('c'+s.c+'-down-1',1.5)+' '+esc(CNAME(s.c))],['Rareza',rn],['Elemento',(ELI[s.el]||'')+' '+esc(s.el)],['Estilo de combate',esc(s.st)],['Precio','<b>'+s.g+'</b> 💎'],['Se compra en','👘 Boutique de apariencias (dentro del 🎫 Canje)']])
    +note('Cada apariencia cambia el aspecto de tu héroe y da bonos permanentes. Solo cuenta la de tu clase, y los bonos tienen tope: no se acumulan con otras apariencias.')};
}
const TJL={dm:'⚔️ Daño',hp:'❤️ Vida',df:'🛡️ Defensa',mp:'💧 MP máx.',mr:'🔮 MP de la comida',cr:'💥 Crítico',sp:'👟 Velocidad'};
function trajEntry(q){
  const rn=['','Rara','Épica','Legendaria'][q.t];
  return{id:'j_'+q.id,v:'apariencias',n:q.n,em:'👘',k:1.2,sub:esc(CNAME(q.c))+' · Traje '+rn.toLowerCase(),tags:['💎 '+q.g],c:q.au,
   dlg:()=>'<div style="text-align:center;margin:6px 0 12px"><span style="display:inline-block;filter:'+q.f+' drop-shadow(0 6px 0 rgba(0,0,0,.4)) drop-shadow(0 0 18px '+q.au+')">'+SPS('c'+q.c+'-down-1',8)+'</span></div>'
    +kvl([['Clase',esc(CNAME(q.c))],['Rareza',rn],['Bono',TJL[q.bn[0]]+' <b>+'+q.bn[1]+'%</b>'],['Precio','<b>'+q.g+'</b> 💎'],['Se compra en','👘 Boutique de apariencias › Trajes (dentro del 🎫 Canje)']])
    +note('Hay 3 trajes por héroe, con bono de poder de +2 %, +3 % y +4 %. Solo cuenta el traje de tu clase y no se acumula con otras apariencias.')};
}

/* ---------- piezas de interfaz del catálogo ---------- */
const flt=segs=>'<div class="flt">'+segs.map(s=>'<div class="seg"><span>'+s[0]+'</span>'+s[1]+'</div>').join('')+'</div>';
const itCard=e=>'<a class="it" href="#/objetos/'+e.v+'~'+esc(e.id)+'" data-e="'+esc(e.id)+'" style="--rc:'+e.c+'"><span class="ib">'+iconOf(e)+'</span><span><b>'+esc(e.n)+'</b><small>'+e.sub+'</small>'+(e.tags&&e.tags.length?'<span class="tg">'+e.tags.map(t=>'<span>'+t+'</span>').join('')+'</span>':'')+'</span></a>';
const itg=es=>'<div class="itg">'+es.map(itCard).join('')+'</div>';
const VIEWS_LIST=[['sets','⚔️','Sets de clase'],['armeria','🛡️','Armería'],['joyas','💍','Joyas'],['pociones','🧪','Pociones'],['comida','🍖','Comida y pesca'],['materiales','⛏️','Materiales'],['herramientas','🪓','Herramientas'],['mochilas','🎒','Mochilas'],['cofres','📦','Cofres y llaves'],['apariencias','👘','Apariencias']];
const catTabs=cur=>'<div class="flt tabs" aria-label="Categorías del catálogo">'+'<a class="cb'+(cur?'':' on')+'" href="#/objetos">🎒 Todo</a>'+VIEWS_LIST.map(v=>'<a class="cb'+(v[0]==cur?' on':'')+'" href="#/objetos/'+v[0]+'">'+v[1]+' '+v[2]+'</a>').join('')+'</div>';
const crumbs=(...p)=>'<nav class="crumbs" aria-label="Ruta"><a href="#/objetos">Catálogo</a>'+p.map(x=>' <i>›</i> '+x).join('')+'</nav>';
const clsChips=(k,mk)=>W.classes.map(c=>'<a class="cb'+(c.id==k?' on':'')+'" style="--cc:'+CG[c.id]+'" href="'+mk(c.id)+'">'+SPS('c'+c.id+'-down-1',1.4)+esc(c.n)+'</a>').join('');
const lvChips=(cur,vals,cols,mk)=>vals.map((v,i)=>'<a class="cb'+(i==cur?' on':'')+'" style="--cc:'+cols[i]+'" href="'+mk(i)+'">'+v+'</a>').join('');

/* ---------- vistas ---------- */
const VIEWS={};
VIEWS.sets=a=>{
  const k=cl(+a[0]||0,0,7),li=cl(a[1]==null||a[1]===''?0:+a[1],0,9),rows=[0,1,2,3,4,5,6].map(sl=>EQ(k,li,sl)),r0=rows[0],set=I.setn[k][li],ents=rows.map(eqEntry);
  const rl=[...Array(10).keys()].map(i=>fmt(EQ(k,i,0).rl)),cols=[...Array(10).keys()].map(i=>TCOL[EQ(k,i,0).t]);
  return{title:'Sets de clase',sub:'Diez conjuntos de siete piezas por clase, de nivel 50 a 620. Toca una pieza para ver sus cuatro rarezas.',ents,
   html:crumbs('Sets de clase',esc(CNAME(k))+' · nivel '+rl[li])
    +flt([['Clase',clsChips(k,c=>'#/objetos/sets/'+c+'/'+li)],['Nivel del set',lvChips(li,rl,cols,i=>'#/objetos/sets/'+k+'/'+i)]])
    +'<div class="setbar" style="--tc:'+TCOL[r0.t]+'"><div class="sb-i">'+SPS('c'+k+'-down-1',4)+'</div><div><small>Conjunto de nivel '+fmt(r0.rl)+' · '+esc(CNAME(k))+'</small><h3>'+esc(set)+'</h3></div><div class="sb-n"><b>7</b><small>piezas</small></div><div class="sb-n"><b>4</b><small>rarezas</small></div></div>'
    +itg(ents)+'<p class="cnt">Siete piezas × cuatro rarezas = 28 objetos en este set. Mira también el <a href="#/objetos/armeria/'+k+'/0">equipo básico de la Armería</a> de esta clase.</p>'};
};
VIEWS.armeria=a=>{
  const k=cl(+a[0]||0,0,7),i=cl(a[1]==null||a[1]===''?0:+a[1],0,9),rows=[0,1,2,3,4,5,6].map(sl=>BS(k,i,sl)),ents=rows.map(r=>bsEntry(r,i));
  const cols=[...Array(10).keys()].map(j=>TCOL[Math.min(4,j>>1)]);
  const tot=rows.reduce((s,r)=>s+r.v[0].pr,0);
  return{title:'Armería',sub:'Equipo básico que se compra con oro en cualquier ciudad, para cada clase y cada tramo de nivel.',ents,
   html:crumbs('Armería',esc(CNAME(k))+' · nivel '+LVS[i])
    +flt([['Clase',clsChips(k,c=>'#/objetos/armeria/'+c+'/'+i)],['Nivel',lvChips(i,LVS,cols,j=>'#/objetos/armeria/'+k+'/'+j)]])
    +'<div class="setbar" style="--tc:'+TCOL[Math.min(4,i>>1)]+'"><div class="sb-i">'+SPS('c'+k+'-down-1',4)+'</div><div><small>Equipo básico de nivel '+LVS[i]+' · '+esc(CNAME(k))+'</small><h3>Armería de '+esc(CNAME(k))+'</h3></div><div class="sb-n"><b>'+fmt(tot)+'</b><small>🪙 el set común</small></div><div class="sb-n"><b>4</b><small>rarezas</small></div></div>'
    +itg(ents)+'<p class="cnt">Precios de la rareza Común. Cada rareza superior cuesta ×1,6, ×2,4 y ×3,5. Las Armerías de las ciudades tienen los mismos precios.</p>'};
};
VIEWS.joyas=a=>{
  const f=a[0]=='7'||a[0]=='8'||a[0]=='9'?+a[0]:0,rows=I.jw.filter(r=>!f||r.sl==f),ents=rows.map(jwEntry);
  const chips=[['Todas',0],['💍 Anillos',7],['📿 Amuletos',8],['✨ Pendientes',9]].map(x=>'<a class="cb'+(x[1]==f?' on':'')+'" href="#/objetos/joyas'+(x[1]?'/'+x[1]:'')+'">'+x[0]+'</a>').join('');
  return{title:'Joyas',sub:'Anillos, amuletos y pendientes: trece niveles de poder que sirven a cualquier clase.',ents,
   html:crumbs('Joyas')+flt([['Ranura',chips]])+itg(ents)+'<p class="cnt">'+ents.length+' joyas × 4 rarezas. Un héroe lleva dos anillos, un amuleto y unos pendientes a la vez.</p>'};
};
VIEWS.pociones=a=>{
  const ents=I.pot.map(potEntry);
  const sec=l=>'<h2>'+POTL[l][1]+' '+POTL[l][0]+'</h2><p>'+POTL[l][2]+'.</p>'+itg(ents.filter(e=>e.id[0]==l));
  return{title:'Pociones',sub:'Cuatro líneas de siete rangos: de la poción menor (nivel 1) a la divina (nivel 400).',ents,
   html:crumbs('Pociones')+sec('h')+sec('m')+sec('g')+sec('a')+note('Los <b>brebajes de guerra</b> curan un 50 % más que una poción de vida del mismo rango y son para las clases de cuerpo a cuerpo con más vida; las <b>esencias arcanas</b> devuelven un 60 % más de maná y son para los lanzadores de hechizos.')};
};
VIEWS.comida=a=>{
  const g=ks=>I.prov.filter(p=>ks.includes(p.k)).map(foodEntry),G=[['🥩 Carne cruda',g(['carne','car2','car3','car4','car5'])],['🍖 Carne cocida',g(['cocida','coc2','coc3','coc4','coc5'])],['🐟 Pescado',g(['fi1','fi2','fi3','fi4'])],['🍤 Pescado cocinado',g(['fc1','fc2','fc3','fc4'])],['🌾 Para tus mascotas y la pesca',g(['pasto','hierba','lazo','hil'])]];
  const ents=G.flatMap(x=>x[1]);
  return{title:'Comida y pesca',sub:'Lo que cazas y pescas se cocina en la Carpa del Cocinero para recuperar vida y maná.',ents,
   html:crumbs('Comida y pesca')+G.map(x=>'<h2>'+x[0]+'</h2>'+itg(x[1])).join('')+note('La carne y el pescado tienen cinco y cuatro calidades. Cocinados dan un efecto de recuperación durante 6 minutos y hasta es posible alimentar a tus mascotas.')};
};
VIEWS.materiales=a=>{
  const mi=I.min.filter(m=>!m.g).map(minEntry),gm=I.min.filter(m=>m.g).map(minEntry),dr=I.xmat.filter(m=>m.dr).map(xmEntry),sb=I.xmat.filter(m=>m.sub).map(xmEntry),ot=OTH.map(othEntry);
  const ents=[].concat(mi,gm,dr,sb,ot);
  return{title:'Minerales y materiales',sub:'Todo lo que se extrae, se caza o se talla: desde la piedra hasta la Lágrima de Lete.',ents,
   html:crumbs('Materiales')+'<h2>⛏️ Minerales</h2><p>Se sacan de las vetas del mapa con el pico. Cuanto más valioso, más difícil de encontrar.</p>'+itg(mi)
    +'<h2>💎 Gemas</h2><p>Aparecen en vetas de peligro medio y alto y se usan en potenciaciones avanzadas.</p>'+itg(gm)
    +'<h2>🐲 Materiales de dragón</h2><p>Solo los sueltan Ignarax y Glacius en los eventos mensuales.</p>'+itg(dr)
    +'<h2>🔥 Materiales del Submundo</h2><p>Trece materiales que caen de los monstruos del Submundo según su nivel: cuanto más profundo, más raros. Se gastan en la forja encantada.</p>'+itg(sb)
    +'<h2>🧰 Otros materiales</h2>'+itg(ot)};
};
VIEWS.herramientas=a=>{
  const ts=I.tool.map(toolEntry),ar=I.arrow.map(arrowEntry),ents=ts.concat(ar);
  return{title:'Herramientas y flechas',sub:'Picos para minar, palas para cavar, hachas para talar y flechas para el Arquero.',ents,
   html:crumbs('Herramientas')+'<h2>⛏️ Picos</h2>'+itg(ts.filter(e=>e.id.startsWith('t_pico')))+'<h2>🪏 Palas</h2>'+itg(ts.filter(e=>e.id.startsWith('t_pala')))+'<h2>🪓 Hachas</h2>'+itg(ts.filter(e=>e.id.startsWith('t_hacha')))+'<h2>🏹 Flechas</h2>'+itg(ar)
    +note('Las herramientas se desgastan con cada uso. Comprar otra del mismo tipo reemplaza la que tienes.')};
};
VIEWS.mochilas=a=>{
  const ents=I.bag.map(bagEntry);
  return{title:'Mochilas y bolsos',sub:'De 25 a 500 espacios: mochila de uso y bolsa de botín.',ents,
   html:crumbs('Mochilas')+itg(ents)+note('Solo la mochila de 40 y el Bolso de Fuego de 65 espacios caen como botín; las demás se entregan por misiones y jefes.')};
};
VIEWS.cofres=a=>{
  const ents=[].concat(I.key.map(k=>keyEntry(k,0)),I.key.map(k=>keyEntry(k,1)));
  return{title:'Cofres y llaves',sub:'Seis rarezas de llaves y cofres: la llave siempre abre un cofre de su rareza.',ents,
   html:crumbs('Cofres y llaves')+'<h2>🗝️ Llaves</h2>'+itg(ents.filter(e=>e.id[0]=='k'))+'<h2>📦 Cofres</h2>'+itg(ents.filter(e=>e.id[0]=='c'))
    +note('Las llaves salen de las misiones Difíciles, Muy difíciles y Brutales y de las cacerías. También existen los <b>Sellos</b> (Alba, Cuervo, Ocaso y Luna) de la <a href="#/cuevas">Cámara de los Cuatro Sellos</a>.')};
};
VIEWS.apariencias=a=>{
  const c=a[0]==null||a[0]===''?-1:cl(+a[0],0,7),sk=I.skin.filter(s=>c<0||s.c==c).map(skinEntry),tj=I.traj.filter(s=>c<0||s.c==c).map(trajEntry),ents=sk.concat(tj);
  const chips='<a class="cb'+(c<0?' on':'')+'" href="#/objetos/apariencias">Todas</a>'+clsChips(c,x=>'#/objetos/apariencias/'+x);
  return{title:'Apariencias y trajes',sub:'Cuatro apariencias de clase y tres trajes por héroe, con bonos permanentes.',ents,
   html:crumbs('Apariencias')+flt([['Clase',chips]])+'<h2>🧙 Apariencias de clase</h2>'+itg(sk)+'<h2>👘 Trajes</h2>'+itg(tj)
    +note('Las apariencias se compran con 💎 en la boutique. Los bonos solo cuentan para tu clase y tienen tope.')};
};

/* ---------- portada del catálogo ---------- */
function hub(){
  const cnt={sets:560*4,armeria:560*4,joyas:39*4,pociones:28,comida:I.prov.length,materiales:I.min.length+I.xmat.length+OTH.length,herramientas:I.tool.length+I.arrow.length,mochilas:I.bag.length,cofres:12,apariencias:I.skin.length+I.traj.length};
  const total=Object.values(cnt).reduce((a,b)=>a+b,0)+I.pets.length;
  const SAMP={sets:[EQ(0,9,0),EQ(1,9,1),EQ(2,9,0),EQ(3,9,0),EQ(4,9,0),EQ(5,9,0)].map(r=>r.v[3].ic),armeria:[BS(0,9,0),BS(1,9,1),BS(2,9,2),BS(3,9,0),BS(4,9,3),BS(5,9,5)].map(r=>r.v[3].ic),
   joyas:I.jw.filter(r=>r.i>=10).map(r=>r.v[3].ic).slice(0,6),pociones:[0,1,2,3,4,5,6].map(t=>I.pot[t].ic),comida:I.prov.slice(10,16).map(p=>p.ic),materiales:I.min.map(m=>m.ic2).slice(4,10),
   herramientas:[I.tool[3].ic,I.tool[7].ic,I.tool[11].ic,I.arrow[7].ic,I.arrow[5].ic],mochilas:I.bag.slice(5).map(b=>b.ic),cofres:I.key.slice(2).map(k=>k.cf).concat(I.key.slice(4).map(k=>k.kl)),apariencias:I.skin.filter(s=>s.t==3).map(s=>s.ic).slice(0,6)};
  const DESC={sets:'Diez conjuntos de siete piezas para cada clase, de nivel 50 a 620.',armeria:'Equipo básico a la venta en cada ciudad, con su precio.',joyas:'Anillos, amuletos y pendientes de trece niveles.',pociones:'Vida, maná, brebajes de guerra y esencias arcanas.',comida:'Carne, pescado y todo lo que se cocina.',materiales:'Minerales, gemas, escamas de dragón y materiales del Submundo.',herramientas:'Picos, palas, hachas y flechas.',mochilas:'De 25 a 500 espacios.',cofres:'Seis rarezas de llaves y cofres.',apariencias:'Apariencias de clase y trajes con bonos.'};
  const COL={sets:'#ffb020',armeria:'#4aa3ff',joyas:'#c46bff',pociones:'#ff5a5a',comida:'#ff9d1c',materiales:'#21d6c4',herramientas:'#c9a35a',mochilas:'#34d27b',cofres:'#ff4a6a',apariencias:'#b27bff'};
  return head('Catálogo de objetos','Todo el botín de Karavan Online, con sus sprites reales del juego y sus cuatro rarezas.','Objetos')
   +'<div class="stats hubn"><div class="stat"><label>Objetos y variantes<b>'+fmt(total)+'</b></label></div><div class="stat"><label>Piezas de equipo<b>'+fmt(560+560+39)+'</b></label></div><div class="stat"><label>Rarezas<b>4</b></label></div><div class="stat"><label>Categorías<b>'+VIEWS_LIST.length+'</b></label></div></div>'
   +'<div class="isrch"><input id="iq" type="search" placeholder="Buscar un objeto: espada, poción, mitril, anillo…" autocomplete="off" aria-label="Buscar objetos"><div id="ires" class="itg" hidden></div></div>'
   +'<div class="catg">'+VIEWS_LIST.map(v=>'<a class="cat" href="#/objetos/'+v[0]+'" style="--cc:'+COL[v[0]]+'"><span class="cat-ic">'+(SAMP[v[0]]||[]).slice(0,6).map(i=>KV.ic(i,1.4)).join('')+'</span><b>'+v[1]+' '+v[2]+'</b><small>'+DESC[v[0]]+'</small><em>'+fmt(cnt[v[0]])+' objetos</em></a>').join('')
   +'<a class="cat" href="#/mascotas" style="--cc:#34d27b"><span class="cat-ic">'+['dog','wolf','falcon','horse','camel','scorp'].map(k=>SPS('an-'+k+'-1',2)).join('')+'</span><b>🐎 Mascotas y monturas</b><small>Compañeros de combate y monturas veloces.</small><em>'+I.pets.length+' criaturas</em></a></div>'
   +note('<b>Cómo leer las rarezas:</b> cada pieza existe en <span style="color:#b9b9b9"><b>Común</b></span>, <span style="color:#4aa3ff"><b>Raro</b></span>, <span style="color:#c46bff"><b>Épico</b></span> y <span style="color:#ffb020"><b>Legendario</b></span>. Los atributos se multiplican ×1, ×1,6, ×2,4 y ×3,5. Más detalles en <a href="#/equipo">Rarezas y sets de clase</a>.');
}
P.objetos=(view,...a)=>{
  if(!view||!VIEWS[view]){ENTS=[];return hub()}
  const r=VIEWS[view](a);ENTS=r.ents||[];
  return head(r.title,r.sub,'Objetos')+catTabs(view)+r.html;
};
let ENTS=[];

/* búsqueda de objetos (portada del catálogo y buscador lateral) */
let OIDX=null;
function buildOIdx(){
  OIDX=[];const add=(t,s,r,ic,em)=>OIDX.push({t,s,r,ic,em,n:norm(t+' '+s)});
  I.eq.forEach(r=>add(r.n,'Set · '+CNAME(r.k)+' · '+SN[r.sl]+' nv '+fmt(r.rl),'#/objetos/sets/'+r.k+'/'+r.li+'~'+r.sl,r.v[0].ic));
  I.bas.forEach(r=>add(r.n,'Armería · '+CNAME(r.k)+' · '+SN[r.sl]+' nv '+r.L,'#/objetos/armeria/'+r.k+'/'+LVS.indexOf(r.L)+'~'+r.sl,r.v[0].ic));
  I.jw.forEach(r=>add(r.n,'Joya · '+SN[r.sl]+' nv '+fmt(r.rl),'#/objetos/joyas/'+r.sl+'~'+r.i+'_'+r.sl,r.v[0].ic));
  I.pot.forEach(p=>add(p.n,'Poción · nivel '+p.lv,'#/objetos/pociones~'+p.l+p.t,p.ic));
  I.prov.forEach(p=>add(p.n,'Comida y pesca','#/objetos/comida~'+p.k,p.ic));
  I.min.forEach(m=>add(m.n,(m.g?'Gema':'Mineral'),'#/objetos/materiales~m_'+m.k,m.ic2));
  I.xmat.forEach(m=>add(m.n,m.dr?'Material de dragón':'Material del Submundo','#/objetos/materiales~x_'+m.k,m.ic));
  OTH.forEach(o=>add(o[1],'Material','#/objetos/materiales~o_'+o[0],o[5]?o[5].ic:null,o[4]));
  I.tool.forEach(t=>add(t.n,'Herramienta','#/objetos/herramientas~t_'+t.kd+t.t,t.ic));
  I.arrow.forEach(t=>add(t.n,'Flecha','#/objetos/herramientas~a_'+t.i,t.ic));
  I.bag.forEach(b=>add(b.n,'Mochila · '+b.cap+' espacios','#/objetos/mochilas~b_'+b.cap,b.ic));
  I.key.forEach(k=>{const kn=['Común','Poco común','Rara','Épica','Legendaria','Mítica'][k.i-1].toLowerCase();add('Llave '+kn,'Llave','#/objetos/cofres~k'+k.i,k.kl);add('Cofre '+kn,'Cofre','#/objetos/cofres~c'+k.i,k.cf)});
  I.skin.forEach(s=>add(s.n,'Apariencia · '+CNAME(s.c),'#/objetos/apariencias/'+s.c+'~s_'+s.id,s.ic));
  I.traj.forEach(q=>add(q.n,'Traje · '+CNAME(q.c),'#/objetos/apariencias/'+q.c+'~j_'+q.id,null,'👘'));
}
function searchItems(q,lim){
  if(!OIDX)buildOIdx();const ks=norm(q.trim()).split(/\s+/).filter(Boolean);if(!ks.length)return[];
  const r=[];for(const x of OIDX){if(ks.every(k=>x.n.includes(k))){r.push(x);if(r.length>=lim)break}}return r;
}

/* ---------- ventana de detalle de un objeto ---------- */
let DLG=null,DLGE=null,DLGF=null;
function dlgBuild(){
  DLG=document.createElement('div');DLG.className='dlg';DLG.hidden=true;
  DLG.innerHTML='<div class="bg"></div><div class="bx" role="dialog" aria-modal="true" aria-label="Detalle del objeto"></div>';document.body.appendChild(DLG);
  DLG.addEventListener('click',e=>{
    if(e.target.classList.contains('bg')||e.target.closest('.x')){dlgClose(true);return}
    const n=e.target.closest('[data-dn]');if(n)dlgStep(+n.dataset.dn);
  });
  addEventListener('keydown',e=>{
    if(DLG.hidden)return;
    if(e.key==='Escape'){dlgClose(true)}else if(e.key==='ArrowRight')dlgStep(1);else if(e.key==='ArrowLeft')dlgStep(-1);
    else if(e.key==='Tab'){const f=$$('button,a[href]',DLG).filter(x=>x.offsetParent!==null);if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
  });
  let sx=0,sy=0;
  DLG.addEventListener('touchstart',e=>{const t=e.changedTouches[0];sx=t.clientX;sy=t.clientY},{passive:true});
  DLG.addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.abs(dx)>80&&Math.abs(dx)>Math.abs(dy)*1.8)dlgStep(dx<0?1:-1)},{passive:true});
}
function dlgOpen(e,keep){
  if(!DLG)dlgBuild();
  const i=ENTS.indexOf(e),bx=DLG.querySelector('.bx');
  bx.style.setProperty('--rc',e.c);
  bx.innerHTML='<button class="x" aria-label="Cerrar">✕</button><div class="big">'+iconOf(Object.assign({},e,{k:3}))+'</div><h3>'+esc(e.n)+'</h3><div class="sub">'+e.sub+'</div>'+e.dlg()
   +(ENTS.length>1?'<div class="dnav"><button data-dn="-1" aria-label="Anterior">‹ Anterior</button><span>'+(i+1)+' / '+ENTS.length+'</span><button data-dn="1" aria-label="Siguiente">Siguiente ›</button></div>':'');
  bx.scrollTop=0;
  if(!DLGE||DLG.hidden)DLGF=document.activeElement;
  DLGE=e;DLG.hidden=false;document.body.classList.add('hv-open');
  if(!keep){const x=bx.querySelector('.x');x&&x.focus()}
  try{history.replaceState(null,'','#/objetos/'+e.v+'~'+e.id)}catch(_){}
}
function dlgStep(d){if(!DLGE||!ENTS.length)return;const i=(ENTS.indexOf(DLGE)+d+ENTS.length)%ENTS.length;dlgOpen(ENTS[i],true)}
function dlgClose(restore){
  if(!DLG||DLG.hidden)return;DLG.hidden=true;document.body.classList.remove('hv-open');
  if(restore&&DLGE){try{history.replaceState(null,'','#/objetos/'+DLGE.v)}catch(_){}}
  DLGE=null;try{DLGF&&DLGF.focus&&DLGF.focus()}catch(_){}
}
const dlgById=id=>{const e=ENTS.find(x=>String(x.id)===String(id));if(e)dlgOpen(e);return !!e};
document.addEventListener('click',ev=>{
  const a=ev.target.closest&&ev.target.closest('a.it[data-e]');if(!a||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.button)return;
  const e=ENTS.find(x=>String(x.id)===a.dataset.e);if(!e)return;ev.preventDefault();dlgOpen(e);
});

/* ---- bloques conservados de la wiki anterior (datos reales del juego) ---- */
P.guia=()=>head('Guía del recién llegado','Tus primeros pasos en la Ruta')
 +'<h2>Tutorial del juego</h2><ul>'+W.tuto.map(t=>'<li>'+esc(t)+'.</li>').join('')+'</ul>'
 +'<h2>Consejos rápidos</h2><ul>'
 +'<li><b>Elige clase según cómo quieras jugar:</b> tanque (Caballero, Enana), mucho daño (Mago, Arquero), apoyo (Sanador), técnico (Monje, Elfa) o negocios (Mercader). <a href="#/clases">Ver clases</a>.</li>'
 +'<li><b>El nivel solo sube vida y maná.</b> Tu poder de combate (daño, defensa y agilidad) sale de las 3 skills que entrenas en la Carpa. <a href="#/entrenamiento">Cómo entrenar</a>.</li>'
 +'<li><b>Toca 🎁 para recoger el botín</b> o activa el servicio de loot automático. <a href="#/premium">Servicios</a>.</li>'
 +'<li><b>Los monstruos no sueltan oro:</b> véndele equipo al NPC (25 %) o a otros jugadores, haz misiones y derrota jefes. <a href="#/farmeo">Cómo conseguir oro</a>.</li>'
 +'<li><b>Si mueres pierdes XP y casi todo tu botín.</b> La Bendición te deja conservar mochila, carga y oro.</li>'
 +'<li><b>Cocina tu carne y pescado</b> en la Carpa del Cocinero (suroeste de la ciudad) para recuperar vida y maná.</li>'
 +'<li><b>Las ciudades están a salvo.</b> Los enemigos más duros viven lejos: sigue el camino de Chang\'an hacia el oeste. <a href="#/mundo">Mapa y tierras</a>.</li></ul>'
 +note('Los niveles recomendados de las tierras suben de 1 hasta 29 en el mapa base; los jefes, cuevas y la Torre del Lago van mucho más allá.');

const skillHtml=s=>'<div class="skill"><div class="i">'+s.ic+'</div><div><h4>'+esc(s.n)+'</h4><p>'+esc(dc(s.d))+'</p><div class="m">'+(s.lv?pill('Nivel '+s.lv):'')+pill('💧 '+s.mp+' MP')+pill('⏱ '+fmt(+(s.cd*.75).toFixed(1))+' s')+'</div></div></div>';
const setHtml=s=>'<div class="set"><div class="lv">'+fmt(s.lv)+'<small>NIVEL</small></div><div class="pcs"><b>'+esc(s.p[0])+'</b> · '+s.p.slice(1).map(esc).join(' · ')+'</div></div>';

P.skills=(cid)=>{
  cid=+cid||0;const c=W.classes[cid];
  return head('Habilidades','Cada clase empieza con 12 habilidades que se desbloquean por nivel, y va ganando habilidades nuevas (zonas de fuego, hielo, tornado…) que se quedan en el piso y siguen dañando.')
  +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 22px">'+W.classes.map(x=>'<a class="btn" style="padding:9px 14px;font-size:12px;'+(x.id==cid?'background:rgba(230,182,79,.3)':'')+'" href="#/skills/'+x.id+'">'+x.ic+' '+x.n+'</a>').join('')+'</div>'
  +'<h2>'+c.ic+' '+c.n+'</h2><div class="sk">'+c.skills.map(skillHtml).join('')+'</div>'
  +note('Los valores de MP son los del nivel 1. El costo y la recarga de MP crecen junto con tu reserva a medida que subes de nivel, así que el maná siempre pesa.');
};

/* ---------- v604 · Combos y sinergias (los datos salen de fx598.js · FXM.CB: así el juego y la Wiki dicen lo mismo) ---------- */
P.combos=()=>{
 const X=W.cbx;if(!X)return head('Combos y sinergias','Esta página se está preparando.');
 const C=X.cb,F=C.cfg,E={};C.elm.forEach(e=>E[e.k]=e);
 const CAR={steel:['⚔️','Acero'],chi:['🧘','Chi'],coin:['🪙','Oro']},CL8=[0,1,2,3,4,5,6,7];
 const nm=k=>E[k]?E[k].ic+' '+esc(E[k].n):CAR[k]?CAR[k][0]+' '+CAR[k][1]:esc(k);
 const nd=x=>String(x).replace('.',','),pc=x=>Math.round(x*100);
 const ex=r=>{const a=[];if(r.bm)a.push('golpe de apertura ×'+nd(r.bm));if(r.heal)a.push('❤️ cura '+pc(r.heal)+' % de vida por pulso');if(r.em)a.push('💥 al terminar estalla ×'+r.em);return a.join(' · ')||'—'};
 const rows=l=>l.map(r=>[nm(r.e1)+' + '+nm(r.e2),'<b>'+r.ic+' '+esc(r.n)+'</b>','×'+nd(r.m),nd(r.tk)+' s',r.nt,ex(r),esc(r.d)]);
 const sig=C.rx.filter(r=>!['fusion','reson','implode'].includes(r.art)),fus=C.rx.filter(r=>r.art==='fusion'),res=C.rx.filter(r=>r.art==='reson');
 const H=['Elementos','Reacción','Daño por pulso','Cada','Enemigos','Extra','Qué pasa'];
 const zsk=(c,n)=>(X.zs[c]||[]).find(z=>z.n===n);
 const react=(a,b)=>{const ca=!!CAR[a],cb=!!CAR[b];if(ca||cb){const d=C.car[(ca?a:b)+'+'+(ca?b:a)];return d?d.n:'—'}const o=C.rx.find(r=>r.k===[a,b].sort().join('+'));return o?o.n:'—'};
 const EJ=[[2,'Tornado',1,'Espada de fuego'],[2,'Ventisca',6,'Lluvia sanadora'],[3,'Flecha del rayo',4,'Fuente de vida'],[4,'Círculo sagrado',6,'Raíces enredadas'],[2,'Noche eterna',4,'Pilar de luz'],[7,'Yunque ardiente',2,'Nube tóxica'],[7,'Coladas de magma',2,'Grieta sísmica'],[3,'Trampa explosiva',6,'Espinas gigantes'],[5,'Palma de trueno',2,'Tornado'],[2,'Singularidad',1,'Espada de fuego'],[1,'Filo giratorio',2,'Llamarada'],[2,'Llamarada',7,'Yunque ardiente']];
 const ejR=EJ.map(e=>{const a=zsk(e[0],e[1]),b=zsk(e[2],e[3]);if(!a||!b)return null;return[W.classes[e[0]].ic+' '+esc(CNAME(e[0]))+' · <b>'+esc(a.n)+'</b> <small>(Nv '+a.ul+')</small> '+nm(a.el),W.classes[e[2]].ic+' '+esc(CNAME(e[2]))+' · <b>'+esc(b.n)+'</b> <small>(Nv '+b.ul+')</small> '+nm(b.el),'<b>'+esc(react(a.el,b.el))+'</b>']}).filter(Boolean);
 const aw=(c,k)=>{const n=C.cls[c].n[k],w=C.cls[c].w;return n.indexOf(w+' ')===0?n.slice(w.length+1):n};
 const arm=tbl(['Elemento'].concat(CL8.map(c=>W.classes[c].ic+' '+esc(CNAME(c))+'<br><small style="opacity:.8">'+esc(C.cls[c].w)+'…</small>')),C.elm.map(e=>[nm(e.k)].concat(CL8.map(c=>'<span title="'+esc(C.cls[c].n[e.k])+'">'+esc(aw(c,e.k))+'</span>'+(C.cls[c].fav.includes(e.k)?' <b style="color:#ffd23a">★</b>':'')))));
 const car=tbl(['Elemento','⚔️ Acero','🧘 Chi','🪙 Oro'],C.elm.map(e=>[nm(e.k),'<b>'+esc(C.car['steel+'+e.k].n)+'</b>','<b>'+esc(C.car['chi+'+e.k].n)+'</b>','<b>'+esc(C.car['coin+'+e.k].n)+'</b>']));
 const zon=CL8.map(c=>'<h3>'+W.classes[c].ic+' '+esc(CNAME(c))+' <small style="opacity:.75">· elementos favoritos: '+C.cls[c].fav.map(nm).join(' · ')+'</small></h3>'+tbl(['Habilidad','Nivel','Elemento','Tipo'],(X.zs[c]||[]).map(z=>['<b>'+esc(z.ic+' '+z.n)+'</b>',z.ul,nm(z.el),CAR[z.el]?'portadora (se carga de otros elementos)':z.mv?'pura · se mueve (absorbe)':'pura']),[1])).join('');
 return head('Combos y sinergias','Dos héroes, dos elementos: cuando sus zonas se tocan nace una reacción. Y quien pisa la zona de un aliado se lleva su elemento en el arma.')
 +note('<b>Todo esto es entre aliados.</b> Las reacciones y las armas infundidas solo cuentan con <b>tus zonas</b> y las de <b>tu grupo (party)</b>. Las zonas de jugadores que no están en tu grupo no reaccionan contigo. Quien arma el combo lo ve y lo oye en pantalla; tu grupo ve exactamente lo mismo.')
 +'<h2 id="reacciones">🔗 Reacciones de zonas</h2><p>Cada habilidad de zona tiene un <b>elemento</b> (fuego, hielo, rayo, viento, tierra, agua, luz, sombra, naturaleza, veneno o arcano). Cuando dos zonas amigas de <b>elementos distintos</b> se tocan —hace falta que se solapen al menos un <b>'+pc(F.minOv)+' %</b> del radio de la más pequeña— nace una <b>reacción</b> justo en el solape: tiene su propio dibujo, su aviso «¡COMBO!» y su sonido, y <b>pega a los enemigos que estén dentro de las dos zonas a la vez</b> (hasta 8 en el golpe de apertura).</p>'
 +'<p><b>Cada dueño pega con su propio daño</b>: una reacción entre dos héroes pega el doble que una entre dos zonas de un mismo héroe, así que formar grupo y coordinarse paga. Hay un máximo de <b>'+F.maxRx+'</b> reacciones a la vez. La reacción dura mientras las zonas sigan tocándose.</p>'
 +'<h2 id="arma">⚔️ Arma infundida</h2><p>Si estás <b>dentro de la zona elemental de un aliado</b> de tu grupo, tu arma se enciende con ese elemento. Dura <b>'+F.dur+' segundos desde que sales</b> (si sigues dentro se mantiene): <b>+'+F.imb+' % de daño</b> en todo lo que hagas —ataque básico, habilidades, tus propias zonas y reacciones— y <b>+'+F.fav+' %</b> si es uno de los elementos <b>favoritos de tu héroe</b> (★). Verás el brillo, las chispas y la estela del elemento en tu arma, el nombre del arma bajo tus pies y el tiempo que queda; tus aliados lo ven igual. Tus propias zonas no te infunden: hace falta un compañero.</p>'
 +'<style>.wkarm th{padding:10px 6px;letter-spacing:.05em;font-size:10.5px;white-space:normal;line-height:1.35}.wkarm td{padding:8px 6px;font-size:16px;line-height:1.3}.wkarm .tbl table{min-width:0}</style><div class="wkarm">'+arm+'</div>'+note('★ = elemento favorito del héroe (+'+F.fav+' % en vez de +'+F.imb+' %). El caballero con la Llamarada de un mago: «Espada flamígera». El arquero en el Tornado de otro: «Flechas huracanadas».')
 +'<h2 id="absorcion">🌀 Absorción y portadores</h2><p>Las zonas que <b>se mueven</b> (Tornado, Flecha huracán, Halcón fantasma, Maremoto, Carga de caballería…) y las zonas <b>portadoras</b> de <b>acero, chi y oro</b> se cargan del elemento de la zona amiga que cruzan: se ven distintas (hojas ardientes, puños de fuego, monedas heladas…), golpean rápido a hasta 6 enemigos y <b>pegan +'+F.absorb+' %</b>. Estas son las 33 variantes:</p>'+car
 +'<h2 id="parejas">🧪 Parejas para probar</h2><p>Algunos ejemplos reales entre las habilidades de zona de cada clase (el nivel es el que pide cada habilidad):</p>'+tbl(['Un héroe pone…','…y otro pone…','Reacción'],ejR)
 +'<h2 id="todas">📖 Todas las reacciones</h2><p>Daño por pulso = multiplicador sobre <b>tu daño</b> (el mismo que usan tus habilidades). Con 11 elementos hay 66 parejas: 17 reacciones con dibujo propio, 28 fusiones, 11 resonancias y la implosión del Arcano.</p>'
 +'<h3>Reacciones con dibujo propio</h3>'+tbl(H,rows(sig),[2,3,4])
 +'<h3>Fusiones</h3><p>Los demás pares de elementos distintos se funden con los colores de los dos elementos y un orbe de luz sobre el solape.</p>'+tbl(H,rows(fus),[2,3,4])
 +'<h3>Resonancias (dos zonas del mismo elemento)</h3>'+tbl(H,rows(res),[2,3,4])
 +'<h3>Implosión (Arcano + cualquier elemento)</h3><p>Lo arcano colapsa: un agujero negro atrae y daña sin parar y, al terminar, <b>implota con ×2</b>. Sale de unir cualquier elemento con el Arcano (por ejemplo, la Singularidad del mago).</p>'
 +'<h2 id="zonas">✨ Zonas de cada clase</h2><p>Estas son las habilidades de zona que dan elemento a cada héroe. Combinar bien los elementos de tu grupo es la clave:</p>'+zon
 +note('<b>Consejos:</b> junta en el grupo héroes con elementos que combinen · el fuego y el viento hacen la mejor tormenta · el agua conduce el rayo · luz y sombra dan el golpe de apertura más fuerte · luz y naturaleza curan a todo el grupo · pon la zona y deja que tu compañero entre: su arma sube de daño.');
};

/* ---------- v605 · La Estrella de las Ocho Sendas ---------- */
P.estrella=()=>{
 const CL=['Mercader','Caballero','Mago','Arquero','Sanador','Monje','Druida','Guerrera'],CC=['#ffd23a','#c8d4e4','#b46bff','#8be04a','#ff9ec7','#4db3ff','#2fcf7a','#ff6a3a'];
 const dots=CL.map((n,i)=>'<span style="color:'+CC[i]+'">● '+n+'</span>').join(' · ');
 return head('La Estrella de las Ocho Sendas','El ataque cooperativo definitivo: una esfera que carga tu grupo y que deja el suelo ardiendo.')
 +'<h2 id="invocar">🌟 Cómo se invoca</h2><p>Cualquier héroe de una <b>party</b> con al menos <b>otro miembro cerca</b> (unos 600 píxeles) puede invocarla con el botón 🌟 que aparece junto al mapa. No hace falta que sean clases distintas: <b>dos héroes cualesquiera bastan</b>. Los demás miembros ven el aviso y pulsan 🌟 para sumarse. Solo en el mundo abierto (no en ciudades, mazmorras ni la arena) y <b>una vez cada 30 minutos por party</b>.</p>'
 +'<h2 id="variedad">🎭 La variedad es el poder</h2><p>Magia es magia, pero la fuerza verdadera nace de las ocho sendas: '+dots+'. El <b>primer héroe de cada clase aporta el 100 %</b>; cada héroe repetido de una clase aporta <b>solo un 8 %</b>, casi nada. Con las ocho clases distintas el poder es máximo (×1,6). Ocho magos juntos no se acercan a ocho clases distintas.</p>'
 +'<h2 id="mana">🔮 Maná y tiempo</h2><p>Mientras canalizas gastas <b>MP sin parar</b> (cerca del 1 % de tu MP máximo por segundo; con más nivel cuesta más, pero también aportas más energía). Si te quedas sin MP, mueres o te alejas de la esfera, <b>pierdes tu aporte, pero la esfera conserva lo acumulado</b>. La carga llega al máximo a los <b>5 minutos</b> con las ocho clases; si el invocador cae, la esfera pasa a otro héroe activo. El invocador decide cuándo lanzarla: <b>cuanta más energía, más daño, más radio y más tiempo de devastación</b>.</p>'
 +'<h2 id="dano">💥 Daño y devastación</h2><ul><li>Al caer, hiere a todos los monstruos del radio con un <b>porcentaje de su vida máxima</b>: los normales hasta el 100 %, los jefes hasta el 25 % (a plena carga).</li><li>El golpe cae al centro; hacia el borde pega la mitad.</li><li>Deja un <b>cráter ardiente</b> que sigue dañando cada segundo (más tiempo cuanto más energía: de unos 20 s a casi 3 minutos).</li><li>El mérito de cada muerte se reparte entre quienes aportaron, según su aporte, y el botín se comparte como siempre en la party.</li></ul>'
 +note('<b>Consejo:</b> reúnan las ocho clases, cuiden el MP con pociones y lancen sobre una manada o un jefe cuando la barra esté llena. El nombre viene del Templo de las Ocho Sendas.');
};

P.entrenamiento=()=>head('Entrenamiento','La Carpa de Entrenamiento: donde se forja tu poder')
 +note('<b>Regla de oro:</b> el nivel (máximo '+fmt(W.train_skill.lvmax)+') solo sube tu <b>vida y tu maná</b>. Tu <b>poder</b> (daño, defensa y agilidad) sale de tres skills que se entrenan en la Carpa, cada una hasta el nivel '+W.train_skill.max+'.')
 +'<h2>Las tres skills</h2><div class="stats">'+['Ataque','Defensa','Agilidad'].map((n,i)=>'<div class="stat"><label>'+W.train_skill.icons[i]+' '+n+'<b>hasta '+W.train_skill.max+'</b></label><div class="bar"><i style="width:100%"></i></div></div>').join('')+'</div>'
 +'<h2>Los tres ritos</h2><p>Haces una ofrenda de oro <b>por cada hora</b> de entrenamiento y tu héroe pelea solo contra espíritus que renacen sin parar. Cada rito sirve para un rango de skill.</p>'
 +tbl(['Rito','Ofrenda por hora','Enemigos','Puntos por hora','Skill (mín–máx)','Rival'],W.train.map(t=>[t.ic+' '+esc(t.n),fmt(t.of)+' 🪙',t.N,fmt(t.pph),t.min+' – '+t.cap,esc(t.d)]),[1,2,3])
 +'<h2>Puntos para subir cada skill</h2>'+tbl(['De la skill','Puntos para pasar a la siguiente'],W.train_skill.need.map(x=>[x[0],fmt(x[1])]),[0,1])
 +note('La dificultad crece un 7% por cada nivel de skill. Entrenar los primeros niveles es rápido; los últimos hasta '+W.train_skill.max+' son una maratón reservada para los jugadores más dedicados.')
 +'<h2>Área de skill por clase</h2>'+tbl(['Clase','Se entrena como'],W.classes.map(c=>[c.ic+' '+c.n,esc(c.skill_area)]));

P.farmeo=()=>{
  const f=W.farm;
  return head('Farmeo, oro y botín','Los monstruos ya no sueltan oro: aquí está de dónde sale y en qué se gasta')
  +note('<b>Los monstruos ya no llevan dinero encima.</b> Lo que sueltan es <b>equipo, pociones, carne y materiales</b>. El oro entra por vender equipo, las misiones, el comercio de caravanas y los mercados de jugadores.')
  +'<h2>XP y botín por tipo de enemigo</h2><p>Los valores son <b>base</b>: se multiplican por tus bonos de equipo y los servicios que actives. Los enemigos de élite y de horda dan más.</p>'
  +tbl(['Enemigo','Nivel ref.','XP base','Equipo','Poción de vida','Poción de maná','Carne'],f.map(x=>[x.ic+' '+esc(x.n),x.lv,x.xp,Math.round(x.pi*100)+'%',Math.round(x.pp*100)+'%',Math.round(x.pm*100)+'%',x.pc?Math.round(x.pc*100)+'%':'—']),[1,2,3,4,5,6])
  +'<h2>Cuántas muertes cuesta cada nivel</h2><p>Contra enemigos de tu mismo nivel y sin bonos, subir un nivel cuesta aproximadamente:</p>'
  +tbl(['Tu nivel','Muertes por nivel'],[['1 a 5','≈ 30 a 55'],['8','≈ 100'],['10','≈ 140'],['20','≈ 360'],['30','≈ 590'],['50','≈ 920'],['100','≈ 1.420'],['200','≈ 1.910'],['300','≈ 2.220'],['600','≈ 2.820'],['620','≈ 2.850']],[1])
  +note('<b>Después del nivel 8 subir cuesta más.</b> Hasta el 8 cuesta como siempre; desde el 9 cada nivel pide más muertes que antes y la diferencia crece poco a poco: +21 % en el nivel 20, +42 % en el 50, +58 % en el 100, +74 % en el 200 y el doble (+100 %) en el 620. Llegar al nivel 50 pide unas 23.000 muertes (antes ≈ 17.000), al 100 unas 82.000 (antes ≈ 56.000) y al 620 unas 1.279.000 (antes ≈ 699.000).')
  +'<p>Un enemigo de <b>más nivel</b> que tú da hasta un 40 % extra (4 % por cada nivel de diferencia) y uno muy por debajo de tu nivel da cada vez menos. Los enemigos de élite y de horda dan más, y con tu equipo y tus servicios la cuenta baja.</p>'
  +'<p>El <b>equipo</b> de los monstruos se vende al NPC o a otros jugadores. Los enemigos de élite pueden soltar equipo de verdad, y los jefes y la Torre del Lago, el mejor.</p>'
  +'<h2>De dónde sale el oro</h2><ul>'
  +'<li><b>Vender equipo:</b> el NPC paga el <b>25 %</b> del valor de la pieza (<b>45 %</b> con la Licencia de Mercader). En la 🛡️ Armería puedes marcarlas una a una o usar <b>💰 Vender todo el loot</b> (conserva lo épico, legendario y mejorado). A otros jugadores puedes pedirles lo que quieras en el Mercado.</li>'
  +'<li><b>Misiones, Cacería y jefes:</b> las recompensas en oro vienen de aquí. <a href="#/misiones">Ver misiones</a>.</li>'
  +'<li><b>Comercio:</b> el Mercader abre su tienda ambulante y las caravanas llevan mercancía entre ciudades.</li></ul>'
  +'<h2>En qué se gasta</h2>'+tbl(['Gasto','Cuánto cuesta'],[['🙏 Bendición de la Iglesia','1.500 × 1,17 elevado al nivel (con tope en el nivel 30; después suma 1.500 por cada nivel más)'],['🔧 Reparar en la Herrería','35 % del valor de lo perdido'],['🕯️ Ritos de entrenamiento','8.000 · 80.000 · 400.000 🪙 por hora, según el rito'],['⬆️ Subir de nivel','Pide un 25 % más de XP que antes (a nivel 100: 492.000 XP)']],[])
  +'<h2>Cómo farmear mejor</h2><ul>'
  +'<li><b>Activa el loot automático</b> para no perder botín mientras peleas. <a href="#/premium">Ver servicios</a>.</li>'
  +'<li><b>Sube a zonas de más peligro cuando tu equipo aguante:</b> el equipo que sueltan es de más nivel y se vende mejor.</li>'
  +'<li><b>Saquea los cuerpos con 💰</b> antes de que pasen 60 segundos. <a href="#/monstruos">Cómo funcionan</a>.</li>'
  +'<li><b>Repártete por el mapa:</b> cada celda tiene una batería de reapariciones que se recarga en 90 días, y las vetas, los árboles y los peces del mundo se agotan para todos. Tope por cuenta y día: 60 vetas, 120 árboles y 150 peces.</li>'
  +'<li><b>Caza presas y cocina:</b> la carne cocida recupera vida y maná (2% cada 5 s la común, hasta 6% la legendaria) durante 6 minutos.</li>'
  +'<li><b>Usa las misiones diarias</b> para sumar XP y oro extra. <a href="#/misiones">Ver misiones</a>.</li>'
  +'<li><b>El Mercader es una tienda ambulante:</b> compra y vende objetos a otros jugadores desde su carruaje (ya no comercia bienes).</li></ul>'
  +'<h2>Nivel de Caza</h2><p>Cada presa cuenta para tu Nivel de Caza, que mejora la calidad de la carne.</p>'+tbl(['Nivel de Caza','Presas necesarias'],W.hz.map((n,i)=>[i+1,fmt(n)]),[0,1]);
};

P.misiones=()=>head('Misiones diarias','Objetivos que se renuevan cada día')
 +tbl(['','Misión',...W.dqd],W.dq.map(q=>[q.ic,esc(q.n),...q.tg.map(t=>t?fmt(t):'—')]),[2,3,4,5])
 +'<p><small>Las cantidades son la meta según la dificultad de la misión. Cuanto más difícil, mayor la recompensa.</small></p>';

P.carpas=()=>head('Carpas y edificios','Los servicios que encuentras en cada ciudad')
 +'<div class="grid g3">'+W.bld.map(b=>'<div class="card"><span class="ico">'+b.ic+'</span><h3>'+esc(b.n)+'</h3><p>'+esc(b.d)+'</p></div>').join('')+'</div>';

P.premium=()=>head('Servicios premium','Se pagan con gemas. Mejoran la comodidad, no la fuerza')
 +note('<b>👑 Lo más sencillo: un plan.</b> El <b>Plan Jugador</b> (7 💎 por 30 días, 4 💎 por 15) trae loot automático, poción automática, comercio y Mercado, Licencia de Cazador y distintivo. El <b>Plan Mercader</b> (10 💎 por 30 días, 6 💎 por 15; solo clase Mercader) incluye <b>todo el Plan Jugador</b> y además Escolta de caravana y Licencia de Mercader: <b>no se pagan dos VIP</b> (por separado costaría 20 💎). Los servicios sueltos de la tabla siguen disponibles, pero el plan sale más barato.')
 +tbl(['','Servicio','Qué hace','Duración y precio'],W.prem.map(p=>[p.ic,'<b>'+esc(p.n)+'</b>',esc(p.d),p.dur.map((d,i)=>d+' días: '+gem(p.p[i])).join('<br>')]))
 +note('Máximo 90 días acumulados por servicio. Todas las gemas valen para todo: servicios, apariencias, Bonus, boletos y gremios, vengan de una recarga, del Mercado de Gemas o de otro jugador.')
 +note('<b>🌐 Traducción del chat:</b> 10 💎 por 30 días. Pulsa 🌐 junto a cualquier mensaje de otro idioma para leerlo en el tuyo. Elegir tu idioma es gratis.');

P.gremios=()=>head('Gremios y territorios','Une a tus amigos y reclama tu pedazo de la Ruta')
 +'<div class="stats"><div class="stat"><label>Fundar un gremio<b>'+W.guild.gems+' 💎</b></label></div><div class="stat"><label>Miembros máximos<b>'+W.guild.max+'</b></label></div><div class="stat"><label>Etiqueta<b>2 a 4 letras</b></label></div><div class="stat"><label>Nombre<b>3 a 20 letras</b></label></div></div>'
 +'<h2>Territorios</h2><p>Los gremios pueden construir en el mundo con madera, piedra y hierro:</p><p>'+Object.values(W.terr).map(x=>pill(esc(x))).join(' ')+'</p>'
 +'<h2>Lo que cuesta</h2>'+tbl(['Concepto','Gemas','Detalle'],[['🏰 Fundar el gremio','10 💎','Se paga <b>una sola vez</b>. No hay mensualidad ni mantenimiento.'],['🛡️ Territorio pequeño','8 💎','Desde 5 miembros · 100.000 🪙 del tesoro · tributo semanal: el mayor entre 2.500 🪙 y el 2 % del tesoro ÷ 4'],['🛡️ Territorio mediano','20 💎','Desde 50 miembros · 400.000 🪙 del tesoro · tributo semanal: el mayor entre 10.000 🪙 y el 3 % del tesoro ÷ 4'],['🛡️ Territorio grande','45 💎','Desde 150 miembros · 1.200.000 🪙 del tesoro · tributo semanal: el mayor entre 30.000 🪙 y el 5 % del tesoro ÷ 4'],['📐 Planos de construcción','Muralla 3 · Puerta 2 · Torre 5 · Casa 8','Se compran <b>una sola vez por gremio</b>; después se construye con madera, piedra y hierro.']],[])
 +note('El <b>territorio es opcional</b>. Tras reclamarlo, el <b>primer mes no se paga tributo</b>; después sale del <b>tesoro del gremio</b>, no de las gemas de nadie.')
 +note('Define el mensaje del día, la descripción y el modo de entrada desde los Ajustes del gremio.');

P.eventos=()=>{const M=['','enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  return head('Eventos y estaciones','El mundo cambia con el calendario')
  +'<h2>Eventos</h2>'+tbl(['','Evento','Fechas'],W.events.map(e=>[e.ic,esc(e.n),e.a?e.a[1]+' de '+M[e.a[0]]+' – '+e.b[1]+' de '+M[e.b[0]]:'Según el calendario lunar']))
  +note('Si dos eventos coinciden en fechas, ese día cuenta uno solo: el <b>Año Nuevo Lunar</b> cede ante los demás. Por ejemplo, en 2027 el Año Nuevo Lunar va del 4 al 20 de febrero y, del 10 al 15, manda <b>Amor y Amistad</b>.')
  +'<h2>Estaciones</h2><div class="hits cols">'+W.seasons.map((s,i)=>'<a class="hit" href="#/clima" style="--hc:'+['#8fd4ff','#ff9ed2','#ffd24a','#ff9a3d'][i]+'"><b>'+s.ic+' '+s.n+'</b><small>'+['Diciembre – Febrero','Marzo – Mayo','Junio – Agosto','Septiembre – Noviembre'][i]+' · ver el clima</small></a>').join('')+'</div>'
  +'<p>La estación cambia la apariencia del mundo según el mes. Durante Noche de Brujas aparecen enemigos y tesoros especiales.</p>'
  +'<h2>Dragones</h2><p>Tres veces al mes baja <b>Ignarax</b> o <b>Glacius</b>. Ver <a href="#/celestiales">Celestiales y dragones</a>.</p>';};

/* ---------- clima (datos tomados de la lógica real del juego) ---------- */
const WX=[
 ['clear','☀️','Despejado','Sin efectos. Ideal para farmear tranquilo.',[]],
 ['rain','🌧️','Lluvia','Los caminos se embarran con charcos y tu antorcha se gasta 40% más rápido.',['Visión 85%','Antorcha ×1,4','Empuje leve','−3°']],
 ['storm','⛈️','Tormenta','Caen rayos ⚡ que golpean a los enemigos cercanos… y a ti si estás debajo y sin refugio (12% de tu vida máxima, nunca te matan).',['Visión 75%','Antorcha ×1,8','Viento fuerte','−4°']],
 ['snow','🌨️','Nevada','La nieve se acumula y te frena hasta 28%. Los caminos que pisas se despejan.',['Visión 85%','Antorcha ×1,2','−5°']],
 ['blizzard','❄️','Ventisca','El viento te empuja, casi no ves y la nieve se acumula rápido. Busca refugio en una ciudad.',['Visión 50%','Antorcha ×2,4','Empuje máximo','−12% velocidad extra','−11°']],
 ['wind','🍂','Vendaval','Vuelan hojas. El viento desvía tus flechas y hechizos, y empuja al jugador.',['Visión 92%','Antorcha ×1,5','Desvía proyectiles','−2°']],
 ['heat','🥵','Ola de calor','Correr te cansa mucho más rápido (gasto de energía ×1,6) si hace más de 34°.',['Energía ×1,6','+9°']],
 ['sand','🏜️','Tormenta de arena','Poca visibilidad y el viento te empuja. Solo en el desierto (fuera de él se vuelve vendaval).',['Visión 55%','Antorcha ×1,3','Energía ×1,2','−12% velocidad extra','+3°']],
 ['fog','🌫️','Niebla','Ves poco, pero los enemigos también a ti.',['Visión 50%','−2°']],
 ['petal','🌸','Brisa de pétalos','Solo adorna: pétalos en el aire, sin penalizaciones.',[]]
];
const SZN=[['inv','❄️','Invierno','Diciembre – Febrero',2,[['snow',4],['clear',3],['blizzard',2],['fog',1]],'Nevadas y ventiscas. La nieve se acumula y se derrite lento.'],
 ['pri','🌸','Primavera','Marzo – Mayo',18,[['clear',4],['rain',3],['petal',2],['storm',1],['fog',1]],'Lluvias, tormentas con rayos y pétalos en el aire.'],
 ['ver','☀️','Verano','Junio – Agosto',30,[['clear',4],['heat',3],['storm',1],['sand',1],['rain',1]],'Olas de calor y tormentas de arena. Cuida tu energía.'],
 ['oto','🍂','Otoño','Septiembre – Noviembre',20,[['clear',3],['rain',3],['wind',3],['fog',2],['storm',1]],'Vendavales de hojas, lluvia y niebla.']];
const WXN={};WX.forEach(w=>WXN[w[0]]=w);
P.clima=()=>head('Clima y estaciones','El mundo cambia: lluvia, rayos, nieve que se acumula, calor y tormentas de arena. Es el mismo clima para todos los jugadores.')
 +note('<b>Cómo funciona:</b> la estación sigue el calendario real. Cada <b>8 minutos</b> el servidor sortea el clima según la estación (igual para todos) y el terreno lo adapta: en el desierto la lluvia se vuelve arena; en las montañas y el hielo, nieve. Las <b>ciudades, templos, cuevas y mazmorras</b> te protegen de todo.')
 +'<h2>Las cuatro estaciones</h2><div class="grid g4">'+SZN.map(s=>{const tot=s[5].reduce((a,x)=>a+x[1],0);return '<div class="card"><span class="ico">'+s[1]+'</span><h3>'+s[2]+'</h3><small style="color:var(--mute)">'+s[3]+' · base '+s[4]+'°</small><p style="margin:8px 0">'+s[6]+'</p><div style="display:grid;gap:5px">'+s[5].map(x=>'<div class="hst" style="font-size:14px"><label>'+WXN[x[0]][1]+' '+WXN[x[0]][2]+'<b>'+Math.round(100*x[1]/tot)+'%</b></label><div class="bar"><i style="width:'+(100*x[1]/tot)+'%"></i></div></div>').join('')+'</div></div>'}).join('')+'</div>'
 +'<h2>Tipos de clima y sus efectos</h2>'+tbl(['Clima','Qué hace','Detalles'],WX.map(w=>[w[1]+' <b>'+w[2]+'</b>',w[3],w[4].map(x=>pill(x)).join(' ')||'—']))
 +'<h2>El terreno cambia el clima</h2>'+tbl(['Terreno','Qué pasa','Temperatura'],[
   ['🏜️ Desierto','Lluvia, tormenta y ventisca se vuelven <b>tormenta de arena</b>; nieve, niebla y pétalos desaparecen.','+6° (y oscila ±7° entre día y noche)'],
   ['⛰️ Montaña','Lluvia → nieve, tormenta → ventisca, sin calor. Siempre hay algo de nieve en el suelo.','−9°'],
   ['🧊 Hielo / Pamir','Igual que la montaña, pero con nieve permanente y mucho más frío.','−18°'],
   ['🌲 Bosque','Clima normal, un poco más fresco.','−2°'],
   ['🌾 Estepa','Clima normal; la arena se vuelve vendaval.','−1°'],
   ['🏞️ Cañón','Clima normal; la arena se vuelve vendaval.','+2°'],
   ['🟢 Llanura / Cenizas','Clima normal.','0°']
 ])
 +'<h2>Temperatura</h2><p>Temperatura = base de la estación + terreno + clima + un vaivén de día y noche (más caliente a media tarde, más frío de madrugada).</p>'
 +tbl(['Efecto','Cuándo','Consecuencia'],[
   ['🥶 Mucho frío','Menos de −4° y sin antorcha encendida','Vas 8% más lento y recuperas solo 60% del MP. <b>Enciende tu antorcha 🔦 o llamas 🔥.</b>'],
   ['🥵 Mucho calor','Más de 34° al aire libre','Correr gasta 60% más energía.']
 ])
 +'<h2>El suelo recuerda</h2><ul>'
 +'<li><b>Nieve acumulada:</b> crece mientras nieva (más rápido con ventisca) y se derrite con el calor. Frena hasta 28% tu velocidad.</li>'
 +'<li><b>Huellas:</b> al caminar sobre la nieve despejas el camino y te frena menos; si nieva de nuevo, se vuelve a cubrir.</li>'
 +'<li><b>Charcos:</b> con lluvia el suelo se moja y brillan los charcos; la movilidad baja un 8%. Los caminos se oscurecen con el barro.</li>'
 +'<li><b>Ciudades:</b> los techos se cubren de nieve y gotean cuando llueve.</li></ul>'
 +'<h2>Rayos de la tormenta</h2><p>Durante una tormenta caen rayos cada pocos segundos (más seguido si es intensa). Cada rayo hace un daño fuerte a los enemigos en su zona, y si te cae al lado sin refugio te quita el 12% de tu vida máxima (nunca te deja en 0). Se ven y se oyen: el trueno llega después según la distancia.</p>'
 +'<h2>Consejos</h2><ul><li>Entra a una ciudad o templo para esperar una ventisca, o aprovecha: los enemigos también te ven menos con niebla.</li><li>Lleva antorcha siempre en invierno y en cuevas frías.</li><li>Arqueros y magos: con vendaval tus proyectiles se desvían, acércate un poco más.</li><li>Cuando llueve o hay tormenta, farmea cerca de una ciudad para refugiarte.</li></ul>'
 +'<p>Los eventos especiales (Noche de Brujas, Navidad, Nowruz…) también cambian el ambiente: mira <a href="#/eventos">Eventos y estaciones</a>.</p>';

P.submundo=()=>head('El Submundo del Templo de los Celestiales','Un mundo entero bajo las ruinas griegas · mobs míticos nv 40–350 · Portón de Fuego y Balor')
 +note('<b>Cómo se entra:</b> en el centro del <b>Templo de los Celestiales</b>, un templo griego en ruinas sobre una meseta, queda la boca del Submundo, rodeada por las estatuas del León, el Caballo y el Buey Celestiales. Hace falta el servicio <b>VIP de 7 '+'💎</b> o el <b>Combo Cazador de 3 '+'💎</b> activo. Si el servicio se acaba mientras estás abajo, te devuelve al templo.')
 +'<p>El Submundo tiene el mismo tamaño que el mapa de arriba, pero está hecho de cuevas y galerías: caminos que se abren, se cruzan y se pierden. Todo lo que ves son ruinas, ríos de lava y criaturas de la mitología.</p>'
 +'<h2>Zonas y monstruos</h2><p>Cuanto más lejos del inicio, más fuertes son los monstruos: <b>nivel 40 al empezar y hasta 350</b> cerca del final. Su vida, su daño y lo que dan al morir suben con su nivel.</p>'
 +tbl(['Zona','Qué te encuentras'],[
  ['Galerías de Hades','Trasgos, orcos del Tártaro, arácnidos de Aracne, escorpiones, hoplitas esqueleto'],
  ['Laberinto del Minotauro','Minotauros, cíclopes, sátiros abisales, autómatas de Hefesto, carneros dorados'],
  ['Nido de las Lamias','Lamias, medusas, cocodrilos del Estigia, náyades corruptas'],
  ['Campos de Asfódelos','Centauros caídos, nigromantes de Hécate, psicopompos, sombras de Caronte'],
  ['Ríos de Fuego','Diablos del Flegetonte, demonios de brasas, súcubos, titanes sangrientos, Cerbero'],
  ['Puertas del Tártaro','Demonios ardientes, arcángeles caídos, archidemonios, grandes demonios, titanes de piedra']])
 +'<h3>Criaturas míticas que verás</h3><div class="mons">'+[['mn-mino','Minotauro','Laberinto del Minotauro'],['mn-medu','Medusa','Nido de las Lamias'],['mn-lami','Lamia','Nido de las Lamias'],['mn-croc','Cocodrilo del Estigia','Nido de las Lamias'],['mn-wormg','Gusano de la galería','Submundo'],['mn-were','Hombre lobo','Submundo']].map(m=>'<div class="mon">'+spBase(m[0],3.6,1)+'<span><b>'+m[1]+'</b><small>'+m[2]+'</small></span></div>').join('')+'</div>'
 +'<h2>El Refugio</h2><p>En el camino, antes del final, queda un <b>pequeño pueblo destruido y disperso</b>. No hay gente por las calles: los vendedores están escondidos y no salen, pero atienden en sus puertas.</p>'
 +'<ul><li><b>Zona segura:</b> nadie te puede atacar dentro del Refugio.</li><li><b>Punto de reaparición:</b> si mueres en el Submundo, vuelves al Refugio.</li><li><b>Servicios:</b> Posada, Iglesia, Herrería, Armería, Botica, Materiales, Carpa del Almacén y Carpa del Cocinero. Todo en pequeño.</li></ul>'
 +'<h2>La cueva del Portón de Fuego</h2><p>Al fondo del Submundo hay una cueva con un <b>portón enorme, rodeado de fuego</b>, cerrado a cal y canto. Delante del portón hay <b>8 placas</b> en el suelo.</p>'
 +'<ul><li>El portón solo se abre cuando <b>8 héroes están a la vez sobre las 8 placas</b>. Da igual si van en party o no.</li><li>Si alguien se baja, el portón se vuelve a cerrar.</li></ul>'
 +'<h2>Balor, Señor del Portón</h2><div class="stats"><div class="stat"><label>Nivel<b>400</b></label></div><div class="stat"><label>Vida<b>20.000.000</b></label></div><div class="stat"><label>Elemento<b>🔥 Fuego</b></label></div></div>'
 +'<p>Balor usa un sprite propio y se mueve libre por su zona. Tiene <b>6 ataques</b> que se repiten en ciclos de ~4 segundos: onda de fuego, <b>espiral de bolas de fuego</b> (cada una te quita 7 % de vida), anillo con huecos, <b>cruz infernal</b> (8 rayos que se marcan en el suelo y estallan dos veces, 20 % de vida cada tanda), meteoros y rayos giratorios. Cuando le queda menos del 50 % de vida entra en <b>modo furia</b>: aura roja, más proyectiles y más meteoros.</p>'
 +'<h3>🌸 Tras la caída de Balor</h3><p>Quienes participaron en su derrota pueden cruzar el <b>portal</b> que se abre en su cámara. Del otro lado no hay desolación ni fuego: hay un <b>jardín de primavera</b> con bosques, flores, ríos, puentes y montañas nevadas, sin monstruos comunes. Es la zona <b>Jardín de la Ilusión</b>, con un arco para volver al Portón.</p><p><i>Pero esto sigue siendo el Submundo… y no todo es lo que parece. Presta atención a los pétalos, al río y a las flores. Bajo el gran cerezo del norte espera <b>Empusa, la Señora del Espejismo</b>: mini jefe de pelea abierta (todos los jugadores del jardín le pegan a la vez, la vida es compartida). Es un <b>jefe diario</b>: tiene el triple de vida que Balor, 3 fases —la mujer hermosa, el espejismo que se quiebra y su forma verdadera— y magia oscura (Marca de la Muerte, Susurro mortal con refugio, rayos, torbellino y más) que hay que esquivar. Al derrotarla <b>la ilusión termina y el infierno se desata en el jardín</b>; el jefe reaparece 12 horas después. <b>Botín por participante:</b> 5% uno de sus 3 objetos exclusivos Nv 150 (arma de tu clase, sombrero/casco de tu clase o Mochila de Escolta de 210 espacios), 3% Lágrima del Espejismo (token), 40% equipo común Nv 110, 30% pociones.</i></p>'
 +'<p>Al abrirse el portón sale <b>Balor</b>, un demonio enorme. Su vida es <b>compartida</b> entre todos los que lo pelean, y es un jefe de paso: <b>solo da experiencia y oro</b>, con mucha más experiencia que oro. Al derrotarlo queda abierto el camino al <b>Infierno</b>.</p>'
 +note('El Infierno (lava, ríos de fuego, demonios y goblins más fuertes) es el mapa de la <b>temporada 2</b>. Por ahora el portal al final de la cueva todavía no lleva a ningún sitio.')
 +'<h2>Botín del Submundo</h2>'+tbl(['Qué','Probabilidad','Detalle'],[
  ['Equipo común','12%','Nivel 30, 50 o 60 al azar; sus estadísticas suben con el nivel'],
  ['🔥 Bolso de Fuego','5%','Mochila o bolsa de loot de <b>65 espacios</b>. Máximo 2 en tu poder'],
   ['Experiencia','siempre','Lo que cuesta subir el nivel del monstruo ÷ las muertes por nivel de la tabla de Farmeo (×0,7 en espíritus, hasta ×1,4 en titanes y cerberos)']],[1])
 +'<p>Ejemplos de experiencia por monstruo (dureza normal): nivel 40 → 73 · nivel 100 → 346 · nivel 200 → 1.630 · nivel 300 → 4.355 · nivel 350 → 6.379.</p>';


/* =====================================================================
   PÁGINAS
   ===================================================================== */
const spBase=(b,k,an)=>{const n=KV.spXY(b+'-down-1')?b+'-down-1':b+'-1';return an?SP(n,k):SPS(n,k)};
const fig=(src,cap,sub,cls)=>'<figure class="shot'+(cls?' '+cls:'')+'"><img src="'+src+'" alt="'+esc(cap)+'" loading="lazy" decoding="async"><figcaption>'+esc(cap)+(sub?'<small>'+esc(sub)+'</small>':'')+'</figcaption></figure>';
const NEWS=[]; /* se rellena más abajo */

/* ---------- Inicio ---------- */
P.inicio=()=>{
  const groups=NAV.map(g=>'<div class="gcard" style="--gc:'+g[1]+'"><h3>'+g[0]+'</h3>'+g[2].filter(x=>x[0]!='inicio').map(x=>'<a href="#/'+x[0]+'"><span>'+x[1]+'</span>'+x[2]+'</a>').join('')+'</div>').join('');
  const facts=[['⚔️','8','clases'],['🎒','+4.800','objetos'],['🗺️','16','tierras'],['🏛️','12','ciudades-oasis'],['🕳️','12','mazmorras y cuevas'],['🐎',I.pets.length,'mascotas y monturas']];
  return '<section class="wkh"><img class="wkl" src="kv-logo.webp" alt="Karavan Online" width="1500" height="696"><div class="wkt"><span class="eyebrow">Wiki oficial</span><h1>Todo sobre el reino de las caravanas</h1><p>Clases, objetos con sus sprites reales, mapas, cuevas, mascotas y secretos, sacados directamente de los datos del juego.</p>'
   +'<div class="wk-s"><input id="q2" type="search" placeholder="Buscar: Mago, mitril, Torre del Lago…" autocomplete="off" aria-label="Buscar en la wiki"></div>'
   +'<div class="wk-b"><a class="btn btn-gold btn-sm" href="play.html">⚔ Jugar ahora</a><a class="btn btn-sm" href="#/guia">🧭 Guía del recién llegado</a><a class="btn btn-sm" href="#/objetos">🎒 Catálogo de objetos</a></div></div></section>'
   +'<div class="stats wk-f">'+facts.map(f=>'<div class="stat"><label><span>'+f[0]+' '+f[2]+'</span><b>'+f[1]+'</b></label></div>').join('')+'</div>'
   +'<div class="quote">'+esc(L.world.quote)+'</div>'
   +'<h2>Explora por tema</h2><div class="gg">'+groups+'</div>'
   +'<h2>Los 8 héroes</h2><p>Toca una carta para ver a tu héroe tal como se ve en el juego, con su historia y sus habilidades.</p><div class="hgrid hg2">'+W.classes.map(c=>KV.heroCard(c.id)).join('')+'</div>'
   +'<h2>Lo más nuevo</h2><div class="hits cols">'+NEWS.slice(0,3).map(n=>'<a class="hit" href="#/novedades" style="--hc:'+n.c+'"><b>'+n.ic+' '+n.t+'</b><small>'+n.v+' · '+n.s+'</small></a>').join('')+'</div>';
};

/* ---------- Lore ---------- */
P.lore=()=>head(L.world.title,'El mundo de Karavan Online')
 +'<div class="lore">'+L.world.p.map(t=>'<p>'+t+'</p>').join('')+'</div>'
 +'<div class="quote">'+L.world.quote+'</div>'
 +'<h2>Las Bestias Celestiales</h2><div class="stage-row" style="--gc:#b27bff">'+['nhorse','cow','lion'].map(b=>'<div class="sr-i">'+SP('an-'+b+'-1',6)+'<small>'+({nhorse:'Caballo Celestial',cow:'Buey Celestial',lion:'León Celestial Dorado'})[b]+'</small></div>').join('')+'</div><div class="lore"><p>'+L.celest.p.join('</p><p>')+'</p></div>'
 +'<h2>Los dragones del mes</h2><div class="stage-row" style="--gc:#ff4a62">'+W.dragons.map(d=>'<div class="sr-i">'+(DRG[d.k]||'')+'<small>'+esc(d.n)+'</small></div>').join('')+'</div><div class="lore"><p>'+L.dragon.p[0]+'</p></div>'
 +'<h2>Leyendas de cada clase</h2><div class="hits cols">'+W.classes.map(c=>'<a class="hit" href="#/clase/'+c.id+'" style="--hc:'+CG[c.id]+'"><b>'+c.ic+' '+c.n+'</b> · '+esc(L.classes[c.id].titulo)+'<small>'+esc(L.classes[c.id].lema)+'</small></a>').join('')+'</div>';
/* v617: los dos dragones del evento con su dibujo real (vista de frente, recortada de las hojas del propio juego) */
const DRI=(f,w,h,alt,gl)=>'<img src="'+f+'" width="'+w+'" height="'+h+'" alt="'+alt+'" loading="lazy" decoding="async" style="max-width:100%;height:auto;filter:drop-shadow(0 8px 0 rgba(0,0,0,.45)) drop-shadow(0 0 18px '+gl+')">';
const DRG={fire:DRI('wk-dragon-fuego.png',222,134,'Dragón de fuego del evento','rgba(255,74,98,.8)'),ice:DRI('wk-dragon-hielo.png',215,132,'Dragón de hielo del evento','rgba(90,175,255,.8)')};

/* ---------- Plataformas ---------- */
const KB=t=>'<kbd>'+t+'</kbd>';
P.plataformas=()=>head('Jugar en PC, Android y iOS','Karavan Online corre en el navegador: sin descargas, sin instalar nada y con tu progreso guardado en tu cuenta.')
 +'<div class="trio">'
 +'<div class="plc" style="--pc:#46a8ff">'+fig('kv-dev-pc.jpg','Karavan Online en PC','Pantalla completa con F11')+'<h3>💻 PC y portátil</h3><p>Windows, macOS, Linux y Chromebook, con <b>Chrome, Edge, Firefox o Safari</b> actualizados.</p><ul><li>Entra a <b>karavanonline.com</b> y pulsa <b>⚔ Jugar</b>.</li><li>Teclado y ratón; el clic derecho sobre otro jugador abre su menú.</li><li>Pulsa <b>F11</b> para pantalla completa.</li></ul></div>'
 +'<div class="plc" style="--pc:#34d27b">'+fig('kv-dev-and.jpg','Karavan Online en Android','En horizontal y a pantalla completa')+'<h3>🤖 Android</h3><p>Cualquier móvil o tablet con <b>Chrome</b> (recomendado), Edge o Firefox.</p><ul><li>Gira el teléfono en <b>horizontal</b>.</li><li>Menú ⋮ → <b>Añadir a pantalla de inicio</b> para tener el icono.</li><li>Mueve con el joystick de la izquierda y ataca con los botones de la derecha.</li></ul></div>'
 +'<div class="plc" style="--pc:#ff9d1c">'+fig('kv-dev-ios.jpg','Karavan Online en iPhone y iPad','Safari · Añadir a inicio')+'<h3>🍎 iPhone y iPad</h3><p>Usa <b>Safari</b> en iOS o iPadOS.</p><ul><li>Toca <b>Compartir</b> (□↑) → <b>Añadir a pantalla de inicio</b>: se abre a pantalla completa como una app.</li><li>Activa el sonido con el interruptor lateral y juega en horizontal.</li></ul></div></div>'
 +'<h2>Controles en PC</h2>'+tbl(['Tecla','Acción'],[
   [KB('W')+' '+KB('A')+' '+KB('S')+' '+KB('D')+' o '+KB('←')+' '+KB('↑')+' '+KB('↓')+' '+KB('→'),'Mover al héroe'],
   [KB('Espacio'),'Atacar al enemigo más cercano'],[KB('E'),'Hablar con un NPC, entrar a edificios y abrir el menú'],[KB('I'),'Abrir el menú del héroe: equipo, mochila, habilidades y mapa'],
   [KB('Q'),'Beber una poción'],[KB('F')+' · '+KB('1')+' '+KB('2')+' '+KB('3'),'Botones rápidos de hechizo y objeto'],[KB('4')+' … '+KB('9')+' '+KB('0')+' '+KB('-')+' '+KB('='),'Hechizos de la 4.ª a la 12.ª habilidad'],
   [KB('V'),'Cambiar entre los planos A y B de botones rápidos'],[KB('M'),'Montar o desmontar'],[KB('C'),'📣 Orden a tu mascota: lanza su instinto (o la Marca +10 % de daño)'],[KB('R'),'Alternar correr'],[KB('G'),'Recoger el botín cercano'],[KB('B'),'Guardia gratis (🛡️): recibes menos daño unos segundos; no puedes atacar y te mueves más lento'],[KB('Esc'),'Cerrar ventanas'],[KB('F11'),'Pantalla completa del navegador']])
 +'<h2>Controles en móvil</h2><div class="howto"><div><b>🕹️ Mover:</b> toca y arrastra en la mitad izquierda de la pantalla.</div><div><b>⚔️ Atacar:</b> botón de espada a la derecha; los hechizos están junto a él.</div><div><b>🎁 Botín:</b> toca el botón del regalo para recoger lo que cae.</div><div><b>🎒 Menú:</b> mochila, equipo, habilidades, mapa y tiendas.</div></div>'
 +'<h2>Consejos para jugar mejor</h2><ul><li><b>Tu progreso es tuyo:</b> crea una cuenta y entra con ella desde cualquier dispositivo; tus personajes se guardan en la nube.</li><li><b>Pantalla completa:</b> en Ajustes del juego, el botón ⛶ la activa; en iPhone usa Compartir → Añadir a pantalla de inicio.</li><li><b>Botones a tu gusto:</b> en Ajustes puedes mover los botones de la pantalla (✋ Mover botones) y recuperar los ocultos (🎮 Restaurar botones ocultos).</li><li><b>Actualizar:</b> cuando salga una versión nueva y el juego se vea raro, pulsa <b>Ctrl + F5</b> en PC o recarga la página con fuerza en el móvil.</li><li><b>Sonido:</b> la música de esta web se silencia con el botón 🎵 de abajo a la derecha; el juego tiene su propio volumen en Ajustes.</li></ul>'
 +note('<b>¿Y una app para Google Play o App Store?</b> Por ahora Karavan Online se juega solo desde el navegador; así no hace falta esperar a ninguna tienda para recibir las novedades: entras y estás al día.');

/* ---------- Clases ---------- */
P.clases=()=>head('Las 8 clases','Cada una con su estilo, su lore y su propia lista de habilidades. Toca una carta para ver su leyenda.')
 +'<div class="hgrid hg2">'+W.classes.map(c=>KV.heroCard(c.id)).join('')+'</div>'
 +'<h2>Comparativa</h2>'+tbl(['Clase','Vida base','MP base','Daño','Velocidad','Alcance','Daño recibido','Habilidad insignia'],W.classes.map(c=>['<a href="#/clase/'+c.id+'">'+SPS('c'+c.id+'-down-1',1.5)+c.ic+' '+c.n+'</a>',c.hp,c.mp,'×'+fmt(c.dm),c.sp,c.rg?c.rg+' px':'Cuerpo a cuerpo','×'+fmt(c.df),c.sig]),[1,2,3,4]);

const setRow=(k,li)=>{
  const r0=EQ(k,li,0),tc=TCOL[r0.t];
  return '<a class="setrow" href="#/objetos/sets/'+k+'/'+li+'" style="--tc:'+tc+'"><span class="lv">'+fmt(r0.rl)+'<small>NIVEL</small></span><span class="snm"><b>'+esc(I.setn[k][li])+'</b><small>'+[0,1,2,3,4,5,6].map(s=>esc(EQ(k,li,s).n)).join(' · ')+'</small></span><span class="pcs">'+[0,1,2,3,4,5,6].map(s=>KV.ic(EQ(k,li,s).v[3].ic,1)).join('')+'</span></a>';
};
P.clase=(id)=>{
  id=cl(+id||0,0,7);const c=W.classes[id],lo=L.classes[id],cg=CG[id];
  const mx=k=>Math.max(...W.classes.map(x=>x[k]));
  const st=(lab,val,txt,k)=>'<div class="stat" style="--cc:'+cg+'"><label>'+lab+'<b>'+txt+'</b></label><div class="bar"><i style="width:'+Math.max(6,Math.min(100,100*val/mx(k)))+'%"></i></div></div>';
  const ob=I.skin.filter(s=>s.c==id);
  let h='<section class="clsban" style="--cg:'+cg+'"><span class="fx"><i></i><i></i><i></i><i></i><i></i><i></i></span><div class="cb-fig">'+SP('c'+id+'-down-1',10)+'</div><div class="cb-t"><div class="ttl">'+esc(lo.titulo)+'</div><h1>'+c.ic+' '+esc(c.n)+'</h1><div class="lema">'+esc(lo.lema)+'</div><div class="cb-p">'+pill('❤️ Vida '+c.hp)+pill('⚔️ Daño ×'+fmt(c.dm))+pill('👟 Vel. '+c.sp)+pill(c.rg?'🎯 '+c.rg+' px':'🗡️ Cuerpo a cuerpo')+'</div><p style="margin-top:14px"><button type="button" class="btn btn-sm" data-hero="'+id+'">🔍 Ver al héroe como en el juego</button></p></div></section>';
  h+='<div class="lore">'+lo.p.map(t=>'<p>'+t+'</p>').join('')+'</div>'+note('<b>'+esc(lo.ideal)+'</b><br>'+esc(dc(c.d)));
  h+='<h2>Atributos</h2><div class="stats">'
   +st('Vida base',c.hp,c.hp,'hp')+st('Vida por nivel',c.hl||1,'+'+(c.hl||0),'hl')+st('MP base',c.mp,c.mp,'mp')+st('Daño',c.dm,'×'+fmt(c.dm),'dm')+st('Velocidad',c.sp,c.sp,'sp')+st('Rango de ataque',c.rg||20,c.rg?c.rg+' px':'Cuerpo a cuerpo','rg')
   +'<div class="stat"><label>Daño recibido<b>×'+fmt(c.df)+'</b></label><div class="bar"><i style="width:'+Math.min(100,c.df*60)+'%;--cc:#b02a30"></i></div></div>'
   +'<div class="stat"><label>Cadencia de golpe<b>'+fmt(c.cd)+' s</b></label><div class="bar"><i style="width:'+Math.min(100,100*(1-c.cd/1.1))+'%"></i></div></div></div>';
  h+='<p>Área de skill: <b>'+esc(c.skill_area)+'</b> · Habilidad insignia: <b>'+esc(c.sig)+'</b> (recarga '+fmt(+(c.scd*.75).toFixed(1))+' s)</p>';
  h+='<h2>Apariencias de clase</h2><p>Cuatro rarezas que cambian tu aspecto y suman armadura y bonos. <a href="#/objetos/apariencias/'+id+'">Ver las fichas completas</a>.</p><div class="tiers">'
   +c.skins.map((s,t)=>'<a class="tier" href="#/objetos/apariencias/'+id+'~s_'+(ob[t]?ob[t].id:'')+'" style="--tg:'+cg+'44">'+spr(id,t,7)+'<h4>'+esc(s.n)+'</h4><small>'+pill(W.rar[t],RC[t])+' '+pill(esc(s.el))+'</small><small>Armadura '+s.ar+' · Def '+s.df+'% · Crít '+s.cr+'%</small><small>'+gem(s.g)+'</small></a>').join('')+'</div>';
  if(c.trajes.length)h+='<h2>Trajes</h2>'+tbl(['Traje','Rareza','Bono','Precio'],c.trajes.map(t=>[esc(t.n),pill(W.rar[t.t]||'',RC[t.t]),(TJL[t.bn[0]]||esc(t.bn[0]))+' <b>+'+t.bn[1]+'%</b>',gem(t.g)]));
  h+='<h2>Habilidades</h2><div class="sk">'+c.skills.map(s=>skillHtml(s)).join('')+'</div>';
  h+='<h2>Sets de equipo</h2><p>Diez conjuntos de siete piezas, de nivel '+fmt(W.eqlv[0])+' a '+fmt(W.eqlv[9])+'. Toca uno para ver todas sus piezas y rarezas.</p><div class="setrows">'+[0,1,2,3,4,5,6,7,8,9].map(li=>setRow(id,li)).join('')+'</div>';
  h+='<p style="display:flex;justify-content:space-between;margin-top:34px;gap:10px;flex-wrap:wrap"><a class="btn" href="#/clase/'+((id+7)%8)+'">← '+W.classes[(id+7)%8].n+'</a><a class="btn" href="#/clase/'+((id+1)%8)+'">'+W.classes[(id+1)%8].n+' →</a></p>';
  return h;
};

/* ---------- Rarezas y sets de clase ---------- */
P.equipo=(cid)=>{
  return head('Rarezas y sets de clase','Siete piezas por set, cuatro rarezas y diez niveles de poder, de la Maza de Comerciante a las armas del Génesis.')
  +'<h2>Las cuatro rarezas</h2><div class="rr">'+RN.map((n,i)=>'<div style="--rc:'+RCOL[i]+'">'+KV.ic(EQ(0,0,0).v[i].ic,1.6)+'<b>'+n+'</b><span>Atributos ×'+fmt(W.rm[i])+'</span><span>'+['El punto de partida','Más fuerte y más rara','Pocas veces la verás','La mejor de cada pieza'][i]+'</span></div>').join('')+'</div>'
  +'<p>Una misma pieza existe en las cuatro rarezas y se ve igual: lo que cambia son sus atributos. Un <b>Legendario</b> vale 3,5 veces lo que un Común del mismo nivel.</p>'
  +'<h2>Las siete piezas de un set</h2><div class="hits cols">'+SN.slice(0,7).map((s,i)=>'<a class="hit" href="#/objetos/sets/0/9~'+i+'" style="--hc:#b27bff"><span class="hi">'+KV.ic(EQ(0,9,i).v[3].ic,1.3)+'</span><b>'+s+'</b><small>'+['Daño','Vida','Daño y vida','Daño y vida','Vida','Velocidad','Vida, maná u oro según tu clase'][i]+'</small></a>').join('')+'</div><p class="cnt">Los iconos son las piezas del set Mítico del Mercader; toca una para ver sus cuatro rarezas.</p>'
  +'<h2>Los diez niveles de poder</h2><p>Cada clase tiene diez sets. Se consiguen derrotando jefes, en las cuevas y en la Torre del Lago; los más altos son botín de la Torre y del Submundo.</p>'
  +'<div class="ladder">'+W.eqlv.map((lv,li)=>'<a class="lad" href="#/objetos/sets/0/'+li+'" style="--tc:'+TCOL[EQ(0,li,0).t]+'"><b>'+fmt(lv)+'</b><small>nivel</small></a>').join('')+'</div>'
  +'<h2>Elige tu clase</h2><div class="hits cols">'+W.classes.map(c=>'<a class="hit" href="#/objetos/sets/'+c.id+'/9~0" style="--hc:'+CG[c.id]+'"><span class="hi">'+KV.ic(EQ(c.id,9,0).v[3].ic,1.4)+'</span><b>'+c.ic+' '+c.n+'</b><small>'+esc(EQ(c.id,9,0).n)+'</small></a>').join('')+'</div>'
  +'<h2>Reglas del equipo</h2><ul>'
  +'<li><b>Equipo de otra clase:</b> sus bonos <b>restan un 60 %</b> en lugar de sumar. Solo las joyas sirven a todos.</li>'
  +'<li><b>Resistencia elemental:</b> algunas piezas de armadura (niveles 50, 75 y desde 110) reducen un 5 %, 7 % o 9 % el daño de fuego, hielo o tierra, según tu clase.</li>'
  +'<li><b>Puntos de habilidad ✨:</b> cada pieza de armadura de tu clase suma puntos a tu área de skill (el 20 % de su nivel, ×1,25 si tiene resistencia).</li>'
  +'<li><b>Durabilidad:</b> el equipo se desgasta al combatir, y más despacio cuanto mayor es su nivel. Solo las piezas <b>Comunes</b> pueden romperse: a 0 % dejan de dar bonos hasta que las reparas. Las de rareza <b>Raro, Épico y Legendario nunca se rompen</b>: al desgastarse pierden efectividad hasta un mínimo del 40 % y el Herrero las restaura. Reparar cuesta el <b>35 %</b> del valor de lo perdido.</li>'
  +'<li><b>Potenciación y encantamiento:</b> hasta +12 (+10 % por nivel) y hasta 5 niveles de hechizo. <a href="#/forja">Ver la forja</a>.</li>'
  +'<li><b>Vender:</b> el NPC paga solo el <b>25 %</b> del valor de la pieza (<b>45 %</b> si tienes la Licencia de Mercader). Para sacarle más provecho, negocia el equipo bueno con otros jugadores en el Mercado.</li></ul>'
  +'<h2>Familias de material</h2><p>El equipo forjado se agrupa en cinco familias de material: <b>'+W.tiers.ta.map(esc).join(', ')+'</b>.</p>'
  +note('Además de los sets existe la <a href="#/objetos/armeria">Armería</a> (equipo básico a la venta), las <a href="#/objetos/joyas">joyas</a>, las <a href="#/objetos/pociones">pociones</a> y mucho más en el <a href="#/objetos">catálogo completo</a>.');
};

/* ---------- Potenciación y forja ---------- */
const MATI=k=>{const m=I.min.find(x=>x.k==k);if(m)return KV.ic(m.ic2,.9)+' ';const x=I.xmat.find(y=>y.k==k);return x?KV.ic(x.ic,.9)+' ':''};
const MATN=k=>I.sys.MNBn[k]||k;
const matList=m=>Object.keys(m).map(k=>MATI(k)+m[k]+'× '+esc(MATN(k))).join('<br>');
const ARCC=[null,{pat:6,tel:3,p:1},{pat:12,tel:6,p:1},{pat:20,tel:10,p:.85},{pat:32,tel:16,p:.7},{pat:50,tel:25,p:.55}];
P.forja=()=>{
  const U=I.sys.UPCC,FG=I.sys.FGV,FQ=I.sys.FGQ,FM=I.sys.FGM,FX=I.sys.FGX,FN=I.misc.fgn,FI=I.misc.fgi;
  return head('Potenciación y forja','Mejora tu equipo con minerales, pata de araña y hechizos. Si falla, pierdes los materiales pero tu objeto está a salvo.')
  +'<h2>✨ Potenciación (+1 a +12)</h2><p>Cada nivel de potenciación suma un <b>10 %</b> más de los bonos base de la pieza. Se hace en la Herrería con oro y minerales; a partir del +4 hay riesgo de que falle.</p>'
  +tbl(['Nivel','Bonus total','Oro','Materiales','Éxito'],U.map((u,i)=>u?['<b>+'+i+'</b>','+'+(i*10)+' %',money(u.g),matList(u.m),'<b style="color:'+(u.p>=.8?'#34d27b':u.p>=.4?'#ffc83d':'#ff4a62')+'">'+Math.round(u.p*100)+' %</b>']:null).filter(Boolean),[2])
  +note('El <b>+11</b> y el <b>+12</b> piden escamas y corazones de dragón: se consiguen en los <a href="#/celestiales">dragones del mes</a>.')
  +'<h2>🕷️ Refuerzo Arácnido (1 a 5)</h2><p>Un refuerzo independiente de la potenciación: suma un <b>8 %</b> por nivel a los bonos de la pieza. Se paga con patas y telas de araña que sueltan las arañas de las cuevas.</p>'
  +tbl(['Nivel','Bonus','🕷️ Patas de araña','🕸️ Telas de araña','Éxito'],ARCC.map((a,i)=>a?['<b>🕷️ '+i+'</b>','+'+(i*8)+' %',a.pat,a.tel,Math.round(a.p*100)+' %']:null).filter(Boolean),[1,2,3,4])
  +'<h2>🔮 Forja encantada: hechizos en el equipo</h2><p>Con materiales del <a href="#/submundo">Submundo</a> se puede encantar una pieza con uno de ocho hechizos. Cada hechizo da su propio bono y sube hasta el nivel 5.</p>'
  +'<div class="enc">'+FN.slice(1).map((n,i)=>'<div class="en"><span class="eic">'+FI[i+1]+'</span><b>'+esc(n)+'</b><small>+ '+esc(FX[i+1])+'</small><span class="em3">'+FM[i+1].map(k=>MATI(k)+esc(MATN(k))).join('<br>')+'</span></div>').join('')+'</div>'
  +'<h3>Coste de cada nivel de encantamiento</h3>'+tbl(['Nivel','Material A','Material B','Material C','Lágrima de Lete','Oro','Éxito'],FG.map((f,i)=>f?['<b>Nv '+i+'</b>',f.a+'×',f.b?f.b+'×':'—',f.x?f.x+'×':'—',f.l?f.l+'×':'—',money(f.g),Math.round(f.p*100)+' %']:null).filter(Boolean),[1,2,3,4,5,6])
  +'<p>Cada hechizo usa tres materiales distintos (A, B y C, en el orden de la lista de arriba). El nivel 5 también pide <b>Lágrima de Lete</b>, el material más raro del juego.</p>'
  +'<h2>⚒️ Forja mágica: equipo ya encantado</h2><p>Para quien no quiere arriesgar: la forja mágica fabrica directamente una pieza de tu clase con un hechizo ya puesto, <b>sin riesgo de fallo</b>.</p>'
  +tbl(['Calidad','Rareza','Hechizo inicial','Material A','Material B','Material C','Oro'],FQ.map((q,i)=>q?['<b>'+q.n+'</b>',pill(RN[q.r],RC[q.r]),'Nivel '+q.el,q.a+'×',q.b?q.b+'×':'—',q.x?q.x+'×':'—',money(q.g)]:null).filter(Boolean),[3,4,5,6])
  +'<h2>🏪 Qué hay en la Herrería</h2><div class="hits cols">'+[['🔧','Reparar','Devuelve la durabilidad del equipo.'],['✨','Potenciar','De +1 a +12 con minerales.'],['🕷️','Refuerzo arácnido','Patas y telas de araña.'],['🔮','Forja mágica','Equipo con hechizo, sin riesgo.'],['🪄','Encantar','Pon un hechizo en tu pieza.'],['💎','Submundo','Materiales del Submundo.'],['🏹','Fletchería','Flechas por lotes de 20.'],['🔥','Antorchas','Antorchas de estaca.']].map(x=>'<div class="hit" style="--hc:#ff9d1c"><b>'+x[0]+' '+x[1]+'</b><small>'+x[2]+'</small></div>').join('')+'</div>'
  +note('Los materiales se ven con sus iconos reales en el <a href="#/objetos/materiales">catálogo de materiales</a>.');
};

/* ---------- Mundo ---------- */
const TILE=(i,cls)=>'<span class="tile'+(cls?' '+cls:'')+'" style="background-position:'+((i%4)*100/3)+'% '+(Math.floor(i/4)*100/6)+'%" role="img" aria-label="Captura del juego"></span>';
const TILEP=(f,cls)=>'<span class="tile pic'+(cls?' '+cls:'')+'" style="background-image:url('+f+')" role="img" aria-label="Captura del juego"></span>';
P.mundo=()=>head('Tierras y ciudades','Un mapa de '+fmt(W.world.w)+' × '+fmt(W.world.h)+' casillas con 16 tierras, 12 ciudades-oasis y más de '+fmt(Math.floor(W.world.mobs/100)*100)+' enemigos.')
 +'<h2>Las 16 tierras</h2><p>Cada tierra tiene un nivel de peligro (de 0 a 8) y un tipo de paisaje. Las capturas son del juego real.</p>'
 +'<div class="rgs">'+W.regions.map((r,i)=>{const lv=[1,5,8,12,15,19,22,26,29][r.t];return '<div class="rg" style="--gc:'+['#34d27b','#2fbf71','#9acd32','#d6b04a','#9db3c9','#e3b45a','#d9a441','#9fd4ff','#c9a24a','#d2693a','#c97b3a','#a0522d','#8a6a9a','#6e5a6a','#8d7f96','#c4a24a'][i]+'">'+TILE(i)+'<div class="rg-t"><b>'+esc(r.n)+'</b><small>'+BIO[r.b]+' · ('+r.x+', '+r.y+')</small><span>'+pill('Peligro '+r.t,RC[Math.min(3,Math.floor(r.t/3))])+' '+pill('Nivel ref. '+lv)+'</span></div></div>'}).join('')+'</div>'
 +'<h2>Las 12 ciudades-oasis</h2><p>Las ciudades son zonas seguras con todos los servicios: posada, herrería, armería, botica, establo, almacén y más.</p>'
 +'<div class="hg-c">'+W.cities.map((c,i)=>'<div class="cty"><span class="ci">'+['🏯','🛕','🕌','🕌','🏰','🕌','🕌','⛪','🏯','🛕','🏛️','🏛️'][i]+'</span><b>'+esc(c.n)+'</b><small>'+c.tx+', '+c.ty+'</small></div>').join('')+'</div>'
 +'<div class="ctw">'+TILE(10,'wide')+TILE(12,'wide')+'</div><p class="cnt" style="text-align:center">Plazas de las ciudades en el juego: el mercado, la herrería, la posada, el establo y la iglesia a un paso.</p>'
 +'<h3>Edificios de cada ciudad</h3><div class="grid g4" style="margin-top:10px">'+W.bld.map(b=>'<div class="card" style="padding:14px 16px"><span class="ico">'+b.ic+'</span><h3 style="font-size:15px;margin:0 0 4px">'+esc(b.n)+'</h3></div>').join('')+'</div>'
 +'<p>Detalles de cada servicio en <a href="#/carpas">Carpas y edificios</a>.</p>'
 +'<h2>Puntos de interés</h2><p>'+W.landmarks.length+' lugares repartidos por el mapa que se descubren caminando: oasis, ruinas, templos, torres, altares, criptas, miradores, fortalezas, santuarios y tumbas. Cada uno aparece en tu mapa cuando te acercas.</p>'
 +'<h2>Zonas malditas</h2><p>Doce zonas marcadas con ☠ en el mapa, llenas de muertos vivientes y élites. Se descubren caminando cerca.</p><p>'+W.zones_cursed.map(z=>pill('☠ '+esc(z),'d')).join(' ')+'</p>'
 +note('Ver también <a href="#/clima">clima y estaciones</a>: el terreno cambia la temperatura, la lluvia y la nieve de cada tierra.');

/* ---------- Cuevas ---------- */
const DGX={ /* información extra por mazmorra (datos verificados en el juego) */
 'ar':['Telarañas por todas partes. Las arañas son más fuertes cuanto más bajas.','Arañas'],
 'es':['Esqueletos, zombis y fantasmas entre montones de huesos.','Catacumbas'],
 'se':['Serpientes y escorpiones en un pantano medio hundido.','Pantano'],
 'ab':['Un pozo de lodo humeante que parece no tener fondo.','Abismo'],
 'to':['La Torre del Lago: 600 pisos y su botín de equipo es exclusivo. Se dice que nadie ha visto el final.','Torre'],
 'co':['Un coliseo romano con taquillas. Todos contra todos, 6 minutos, nivel e items igualados: no pierdes nada.','Coliseo'],
 'mi':['Una mina con rieles y vetas: túneles de cobre, cámaras de amatista y el trono de la Reina Tejedora.','Mina'],
 'lw':['Aullidos en una cueva fría entre las montañas: hombres lobo de ocho colores.','Lobos'],
 'cs':['Una puerta de piedra con cuatro huecos. Hacen falta <b>cuatro jugadores</b>, cada uno con un sello distinto (🌅 Alba, 🐦‍⬛ Cuervo, 🌇 Ocaso y 🌙 Luna) que se desentierran en cuatro puntos del mapa y se pueden comerciar.','Sellos'],
 'rn':['Madriguera enorme de ratas gigantes: cada dos pisos, otro jefe distinto.','Ratas'],
 'dr':['Una montaña enorme del noroeste con la entrada sellada: se abre desde el <b>nivel 35</b> y baja nueve pisos. Ocho dragones elementales, uno por piso, y al fondo el <b>Dragón Ancestral</b>. <a href="#/celestiales~santuario">Ver el Santuario</a>.','Santuario'],
 'uw':['Un mundo entero bajo el Templo de los Celestiales. Ver la página del Submundo.','Submundo'],
 '':['La primera cripta del camino: ideal para estrenar tu héroe.','Cripta']};
P.cuevas=()=>head('Cuevas, mazmorras y la Torre','Trece lugares con sus guardianes, sus rumores y sus pisos sin fin: cuevas, minas, la Torre del Lago, el Coliseo, el Santuario de los Dragones y el Submundo.')
 +'<p>Las cuevas se generan piso a piso. <b>Cada piso trae un 20 % más de monstruos, y más fuertes, que el anterior</b>, así que el nivel recomendado sube a medida que bajas. Hay un tope de monstruos por cueva para que el juego vaya fluido.</p>'
 +'<div class="dgs">'+I.dg.map(d=>{
   const x=DGX[d.id]||DGX[''],isTw=d.id=='to',isUw=d.id=='uw',isCo=d.id=='co';
   return '<article class="dgc" id="dg-'+(d.id||'cr')+'">'+(d.id=='dr'?TILEP('kv-dr.jpg'):TILE(16+d.i))+'<div class="dg-b"><h3>'+esc(d.nm)+'</h3>'
    +(d.rumor?'<p class="rum"><i>Se rumorea: '+esc(d.rumor)+'.</i></p>':'')+'<p>'+x[0]+'</p>'
    +'<div class="dg-s">'+(isUw?'':'<span>🏗️ <b>'+fmt(d.n)+'</b> '+(d.n==1?'piso':'pisos')+'</span>')+(d.lv?'<span>⚔️ <b>'+esc(d.lv)+'</b></span>':'')+(d.gd?'<span>👑 '+esc(d.gd)+'</span>':'')+(d.mbd?'<span>🛡️ '+esc(d.mbd)+'</span>':'')+'<span>📍 '+d.tx+', '+d.ty+'</span></div></div></article>'}).join('')+'</div>'
 +note('La <b>Torre del Lago</b> llega al nivel 9.916 y su botín de equipo es exclusivo. Los jefes de cada cueva sueltan mejor botín que el mundo abierto.')
 +note('Las bocas de las cuevas quedan lejos de las ciudades (130 casillas o más) y las montañas bloquean el paso: solo se entra por la entrada. Lleva pociones y antorchas.')
 +'<h2>Criaturas de las cuevas</h2><div class="mons">'+[['spx1','Araña saltarina'],['spx2','Tarántula de cueva'],['spx3','Viuda de las cavernas'],['spx6','Reina de las Arañas'],['skel','Esqueleto'],['zomb','Zombi'],['ghost','Fantasma'],['bat','Murciélago'],['mn-were','Hombre lobo'],['rat','Rata gigante'],['snake','Víbora'],['reap','Segador']].map(m=>'<div class="mon">'+spBase(m[0],3.6,1)+'<span><b>'+m[1]+'</b></span></div>').join('')+'</div>';

/* ---------- Monstruos ---------- */
/* v617 · jefes de Hrímland (el norte): los mismos números que el juego */
const NORD=[
 {n:'Hrimthurs, Gigante de Escarcha',lv:300,z:'Picos del Aullido',hp:1500000,dm:147,spd:48,it:'Martillo de Escarcha'},
 {n:'Fenrir, Cría del Lobo Gris',lv:340,z:'Campos de Hielo',hp:3000000,dm:176,spd:58,it:'Colmillo de Fenrir'},
 {n:'Rey Draugr de Valgrim',lv:380,z:'Cañones de Escarcha',hp:6000000,dm:205,spd:46,it:'Égida del Rey Draugr'},
 {n:'Surt, Jötunn de Fuego',lv:420,z:'Fiordos Rotos',hp:12000000,dm:237,spd:60,it:'Arco de Brasa de Surt'},
 {n:'Níðhöggr, Roedor de Raíces',lv:470,z:'Ventisca Eterna',hp:25000000,dm:272,spd:46,it:'Capa de Raíces de Níðhöggr'},
 {n:'Hel, Reina de Niflheim',lv:520,z:'Desierto Blanco',hp:50000000,dm:307,spd:62,it:'Velo de Hel'},
 {n:'Jörmungandr, Serpiente del Mundo',lv:570,z:'Abismo Helado',hp:90000000,dm:346,spd:46,it:'Escamas de Jörmungandr'},
 {n:'Ragnarök, Devorador de Mundos',lv:620,z:'Corazón del Invierno',hp:250000000,dm:520,spd:64,it:'Gungnir, Lanza del Fin'}];
/* hoja wk-jefes-norte.png: 4 columnas × 2 filas de 216 px, dibujada con el propio código del juego; se muestra al 80 % */
const NSI=i=>'<i role="img" aria-label="'+esc(NORD[i].n)+'" style="--k:.8;display:inline-block;flex:none;width:calc(216px*var(--k));height:calc(216px*var(--k));background:url(wk-jefes-norte.png) no-repeat;background-size:calc(864px*var(--k)) calc(432px*var(--k));background-position:calc(-216px*var(--k)*'+(i%4)+') calc(-216px*var(--k)*'+Math.floor(i/4)+');filter:drop-shadow(0 8px 0 rgba(0,0,0,.45)) drop-shadow(0 0 18px rgba(127,200,255,.55))"></i>';
const BSP={'Coloso de Hierro':'iron-golem','Elemental de Fuego':'fire-elemental','Coloso de Agonita':'agonite-golem','Señor de Sangre':'blood-lord','Coloso de Dungio':'dungium-golem','Sombra Abismal':'adumbral-large','Coloso de Noctis':'noctis-golem','Rey Faraón':'pharaoh'};
const FSP=['rat','snake','bandit','goblin','mummy','orc','orc-berserker','vampire','pharaoh'];
const LSP={dog:'an-dog',hawk:'an-falcon',owl:'an-owl',wolf:'an-wolfw'};
P.monstruos=()=>head('Monstruos y jefes','Los nueve enemigos del camino, los jefes del mundo y los del norte, las guaridas de bestias y los mini-jefes de los santuarios. Los sprites son los del juego.')
 +'<h2>Los 9 enemigos del camino</h2><p>Cada tierra tiene su enemigo: cuanto más lejos de Chang\'an, más duro es. Se mueven en escuadras, así que casi nunca estarás solo contra uno.</p><div class="mons">'+W.farm.map((f,i)=>'<div class="mon mb" style="--c:'+TCOL[Math.min(4,Math.floor(f.t/2))]+'">'+KV.mb(i,1.25)+'<span><b>'+esc(f.n)+'</b><small>Nivel '+f.lv+' · '+fmt(f.cnt)+' en el mapa</small><small class="mz">'+esc(f.z)+'</small><p>'+esc(f.d)+'</p></span></div>').join('')+'</div>'
 +tbl(['Enemigo','Dónde vive','Peligro','Nivel de ref.','En el mapa'],W.farm.map(f=>[f.ic+' '+esc(f.n),esc(f.z),pill('Peligro '+f.t,RC[Math.min(3,Math.floor(f.t/3))]),f.lv,fmt(f.cnt)]),[3,4])
 +'<h2>Cómo pelean</h2><ul>'
 +'<li><b>Escuadras con líder:</b> los enemigos pelean en escuadras, pero <b>no todos a la vez</b>: atacan como máximo <b>6</b> a la vez los tres primeros enemigos, <b>7</b> los tres siguientes y <b>8</b> los tres últimos (nunca más de uno por casilla alrededor de ti). Los demás esperan en reserva y entran cuando cae uno. El más fuerte lleva la marca <b>🚩 Líder</b> y, cuando cae un compañero, grita <b>📯 ¡Refuerzos!</b>. <b>Si abates al líder, la escuadra rompe filas:</b> los que te rodean huyen unos 3,5 segundos y durante 5 segundos no llegan refuerzos, así que tienes un respiro para rematar. Desde el cuarto enemigo, algunos te rodean en arco para flanquearte.</li>'
 +'<li><b>Aviso local:</b> cada monstruo te ve por su cuenta (cono de visión y obstáculos) y solo avisa a los compañeros que tiene a unos 200 píxeles. Se quedan cerca de su «casa»: a veces patrullan entre dos o tres puntos y, si te alejas, vuelven y se curan.</li>'
 +'<li><b>Cadáveres que se pueden saquear:</b> al morir dejan su cuerpo sobre una mancha durante <b>60 segundos</b>. Si muestra 💰, acércate (menos de unos 75 píxeles) y pulsa <b>G</b> en PC o <b>Tomar</b> en el móvil: el primero que llegue se lo lleva. Sale una poción (30 %), equipo común del nivel del monstruo +5 (18 %) y, muy rara vez, equipo poco común (0,006 %). Solo cuenta en el mundo abierto.</li>'
 +'<li><b>Reapariciones limitadas:</b> el mapa se divide en 305 celdas y cada una tiene su batería de reapariciones: solo el 45 % de los monstruos está despierto y, cuando muere uno, despierta otro y gasta 1 de batería. Sin batería no hay monstruos; se recarga en 90 días. Por eso conviene repartirse por el mapa.</li></ul>'
 +'<h2>Jefes del mundo</h2><p>Ocho colosos y señores con guaridas fijas en el mapa.</p><div class="mons">'+W.bosses.map(b=>'<div class="mon boss">'+spBase(BSP[b.n]||'iron-golem',4.4,1)+'<span><b>'+esc(b.n)+'</b><small>Nivel '+b.lv+' · '+fmt(b.hp)+' de vida</small></span></div>').join('')+'</div>'
 +tbl(['Jefe','Nivel','Vida','Daño','Velocidad'],W.bosses.map(b=>['👑 '+esc(b.n),b.lv,fmt(b.hp),fmt(b.dm),fmt(b.spd)]),[1,2,3,4])
 +'<h2>Jefes del norte (Hrímland)</h2><p>Ocho señores del continente helado, cada uno en su guarida. <b>Duermen hasta que tienes su nivel</b> (de 300 a 620): mientras no llegues verás el candado 🔒. Como los jefes de Sericia, aprenden de tus ataques. La experiencia que dan está garantizada y no sueltan oro: solo objetos.</p>'
 +'<div class="stage-row" style="--gc:#7fc8ff">'+NORD.map((b,i)=>'<div class="sr-i">'+NSI(i)+'<small>'+esc(b.n.split(',')[0])+'</small></div>').join('')+'</div>'
 +tbl(['Jefe','Nivel','Zona','Vida','Daño','Velocidad','Botín único'],NORD.map(b=>['👑 '+esc(b.n),b.lv,esc(b.z),fmt(b.hp),fmt(b.dm),fmt(b.spd),'⭐ '+esc(b.it)]),[1,3,4,5])
 +note('<b>Ragnarök, Devorador de Mundos</b> es un jefe de raid: tiene <b>cinco fases</b>, recibe menos daño de lo normal, se desata si el combate pasa de <b>25 minutos</b> y reaparece cada <b>2 horas</b>. Los otros siete reaparecen a los 10 minutos. En el juego, la pantalla <b>👑 Jefes de área</b> muestra lo que da cada uno.')
 +'<h2>Guaridas de bestias</h2><div class="mons">'+W.lairs.map(l=>'<div class="mon">'+spBase(LSP[l.k]||'an-dog',3.6,1)+'<span><b>'+esc(l.n)+'</b><small>'+fmt(l.hp)+' de vida · peligro mín. '+l.tmin+'</small></span></div>').join('')+'</div>'
 +'<h2>Jefes de horda</h2><p>Cada tipo de enemigo tiene su jefe de horda, que aparece con su manada.</p>'+tbl(['Jefe','Vida','Daño'],W.hordes.map(h=>[esc(h.n),fmt(h.hp),fmt(h.dm)]),[1,2])
 +'<h2>Criaturas míticas del Submundo</h2><div class="mons">'+[['mn-mino','Minotauro'],['mn-medu','Medusa'],['mn-lami','Lamia'],['mn-croc','Cocodrilo del Estigia'],['mn-wormg','Gusano de la galería'],['mn-were','Hombre lobo']].map(m=>'<div class="mon">'+spBase(m[0],3.6,1)+'<span><b>'+m[1]+'</b></span></div>').join('')+'</div>'
 +'<h2>Mini-jefes de los santuarios</h2><p>Tres criaturas que viven en su propio <b>territorio</b>: un pueblo encantado, una llanura maldita y un bosque de colmillos. En cada uno hay un personaje que te encarga <b>tres misiones</b> para descubrir su <b>santuario</b>, monstruos propios algo más débiles que el jefe, materiales para fabricar la <b>ofrenda</b> que abre la puerta y un <b>equipo exclusivo</b>.</p>'
 +'<div class="mons">'+(window.MJW||[]).map(m=>'<div class="mon mj" style="--c:'+m.col+'"><img alt="'+esc(m.n)+'" src="'+m.im.u+'" width="'+Math.round(m.im.w*.6)+'" height="'+Math.round(m.im.h*.6)+'"><span><b>'+m.ic+' '+esc(m.n)+'</b><small>Desde el nivel <strong>'+m.min+'</strong> · jefe de nivel <strong>'+m.lv+'</strong></small><small class="mz">'+esc(m.terr)+' · '+m.r+'</small><p>'+esc(m.d)+'</p></span></div>').join('')+'</div>'
 +tbl([''].concat((window.MJW||[]).map(m=>m.ic+' '+esc(m.n))),[['Nivel de acceso','min'],['Nivel del jefe','lv'],['Arena','arena'],['Combate','st'],['Habla con','npc'],['Monstruos del territorio','mob'],['Ofrenda','of'],['Ficha','tk'],['Equipo exclusivo','eq']].map(r=>['<b>'+r[0]+'</b>'].concat((window.MJW||[]).map(m=>esc(String(m[r[1]]))))))
 +'<h2>Cómo se descubre un santuario</h2><ol class="mjw-steps">'
 +'<li><b>Busca el territorio.</b> Aparece con un contorno punteado en el 🗺️ mapa del mundo cuando te acercas a su nivel. Al entrar, el ambiente cambia: niebla, color, decorado y criaturas propias.</li>'
 +'<li><b>Habla con su personaje.</b> Te da tres misiones: investigar con el botón 🔍 (el termómetro avisa si estás 🔥 caliente o ❄️ frío), derrotar monstruos del territorio y reunir materiales. Todo queda en el 📖 <b>Diario de aventuras</b>.</li>'
 +'<li><b>Recibe tu primera ofrenda.</b> Al terminar la última misión el personaje te la entrega y el 🕯️ <b>santuario</b> queda descubierto para siempre en ese personaje.</li></ol>'
 +'<ul><li>La <b>ofrenda</b> nunca la suelta el jefe. Para conseguir otra, el personaje del lugar te da un encargo repetible: reúne los materiales del territorio y la fabrica.</li>'
 +'<li>Ofrendas, fichas y materiales son <b>materiales de cuenta</b>: se pueden comerciar con otros jugadores en el mercado.</li>'
 +'<li>Los monstruos del territorio son de un nivel <b>menor que el del jefe</b>: sirven para prepararte, no para farmear sin fin.</li></ul>'
 +'<h2>⚔️ El combate contra la Banshee</h2><p>La <b>Mansión Embrujada</b> se levanta sobre una isla en medio de un <b>lago negro</b>, en el Pueblo de los Lamentos, y ya está abierta: es la primera arena de mini-jefe. Tiene <b>cuatro pisos</b> y la Banshee espera en el <b>sótano</b>. Es de nivel <b>45</b> y se puede enfrentar <b>en solitario o en Party</b>. Necesitas el nivel 35, el santuario descubierto y un <b>Medallón de la Viuda</b>.</p>'
 +'<h3>La mansión por dentro</h3>'
 +'<ul><li><b>Cuatro pisos:</b> el <b>Altillo</b>, el <b>Primer piso</b>, la <b>Planta baja</b> y, bajo tierra, el <b>Sótano</b>. Cada piso tiene varias habitaciones y se recorren por las escaleras. Se llega por un muelle de tablones sobre el lago: el agua que rodea la isla no se puede pisar.</li>'
 +'<li>Al tocar <b>🚪 Entrar a la Mansión Embrujada</b>, junto a la puerta, el interior ocupa <b>toda la pantalla</b>.</li>'
 +'<li><b>Criaturas de la Banshee:</b> espectros del lamento, fantasmas y esqueletos en la planta baja; espectros sangrientos, zombis y esqueletos gélidos en el primer piso; murciélagos vampiro, arañas de cueva y un segador abisal en el altillo. Te atacan en cualquier momento: <b>dentro de la mansión no hay zona segura</b>, y si una criatura te derrota es una <b>muerte normal del juego</b> (pierdes experiencia y oro como siempre y reapareces en la ciudad más cercana). Solo durante la pelea contra la Banshee caer no cuesta nada.</li>'
 +'<li>En el <b>sótano</b> está el <b>🕯️ altar de la ofrenda</b>, un lugar helado de pilares de mármol donde la Banshee te espera.</li>'
 +'<li>Cada piso es una escena distinta: los compañeros de Party que estén en otro piso no se ven entre sí.</li></ul>'
 +'<h3>Cómo se pelea</h3>'
 +'<ol class="mjw-steps">'
 +'<li><b>Baja al sótano y pide turno.</b> Entra a la mansión, baja hasta el sótano y acércate al altar: toca <b>🕯️ Altar de la ofrenda</b> para abrir el 📖 Diario y pulsa <b>⚔️ Pedir turno</b>. La ofrenda se hace en el altar, no desde fuera. En Party lo pide solo el <b>líder</b>, pero <b>cada miembro paga su propia ofrenda</b> y debe cumplir el nivel, tener el santuario descubierto, no tener recarga activa y estar en el territorio o dentro de la mansión.</li>'
 +'<li><b>Combate abierto.</b> Si ya hay alguien peleando, pulsa <b>⚔️ Unirme al combate</b> en el Diario y entras a la misma pelea, sin cola, pagando tu propia ofrenda: todos atacan juntos (hasta 30 combatientes; la vida del jefe sube con cada uno). Si todavía no empezó, te pones en cola desde el mismo altar (ves tu posición y puedes salir de ella cuando quieras); aunque haya una pelea en curso puedes bajar al sótano a esperar, y no ves lo que pasa en ella. Cuando te toca tienes un minuto para pulsar <b>Entrar</b> y la pelea te lleva sola al sótano, estés donde estés dentro del territorio. En Party la pelea empieza cuando todos confirman o se acaba el minuto: si el líder no confirmó se pierde el turno (sin gastar nada) y quien no confirme se queda fuera de esa pelea.</li>'
 +'<li><b>La ofrenda se gasta al empezar,</b> cuando el servidor confirma el combate. Si algo falla antes, no la pierdes.</li>'
 +'<li><b>Pelea.</b> La Banshee ataca por turnos y cada ataque se marca en el suelo antes de golpear: muévete para esquivarlo. La vida del jefe es <b>compartida</b> por todo el grupo. Mientras dura la pelea las escaleras del sótano <b>se sellan</b>: se sale al terminar o con el botón 🚪.</li>'
 +'<li><b>Fase 2.</b> Al bajar al 25 % de su vida se enfurece: ataca más rápido y suma el <b>Último Lamento</b> con combinaciones de sus otros ataques.</li>'
 +'<li><b>Fin del combate.</b> Si el jefe cae, ganas. Si caen todos los participantes, gana la Banshee (la ofrenda ya estaba gastada).</li></ol>'
 +'<h3>Sus habilidades</h3>'
 +'<ul><li><b>📢 Chillido del Lamento.</b> Flota hacia el centro del sótano, toma aire y <b>chilla</b>: un sonido agudo y desagradable que se oye en toda la mansión, seguido de una <b>onda de choque</b> circular que barre la sala. <i>Los pilares de mármol frenan la onda: detrás de cada uno queda una sombra segura, que el aviso dibuja en azul con un escudo antes de soltarla. Escóndete tras un pilar.</i></li><li><b>👥 Ecos Fantasmales.</b> Se divide en tres figuras; al final todas lanzan un orbe, pero solo hiere el de la <b>verdadera</b>. <i>Las ilusiones se ven más transparentes y sus orbes parpadean: apártate del orbe sólido.</i></li><li><b>🌫️ Paso entre Sombras.</b> Desaparece y reaparece en otro punto de la sala con una explosión circular. <i>Un remolino marca dónde aparecerá: no te quedes ahí.</i></li><li><b>🌪️ Danza del Vendaval.</b> Una corriente de viento la acompaña por la sala y hiere poco a poco a quien esté dentro. <i>Mantente fuera de la corriente.</i></li><li><b>💀 Último Lamento</b> (solo en fase 2). Una gran explosión roja cubre el centro de la sala tras un aviso, y a veces combina otros ataques: ilusiones que chillan, sombra y chillido, vendaval con orbes y un triple chillido. <i>Aléjate del centro cuando se marque el círculo y, si oyes el chillido, busca la sombra azul de un pilar.</i></li></ul>'
 +'<h3>Si caes</h3><ul><li><b>Caer no cuesta nada:</b> no pierdes experiencia, oro ni objetos. Te quedas mirando y, al salir, tu vida se restaura (al menos al 60 %).</li><li><b>🚪 Salir:</b> si quieres irte antes, el botón 🚪 de la barra del jefe (pide confirmar con un segundo toque) te saca al instante. Quien abandona <b>no cuenta para el botín ni recibe recarga</b>.</li><li>Si recargas la página o se corta la conexión en plena pelea, <b>vuelves al mismo punto</b> (hasta 90 segundos sin conexión).</li><li>Lo que pasa en el sótano durante tu pelea solo lo ven tú y tu Party: quien espera turno en la misma sala no ve al jefe ni sus ataques.</li></ul>'
 +'<h3>Recompensa y recarga</h3><p>Al ganar se hace <b>una sola tirada</b> por combate:</p>'
 +'<ul><li><b>45 %</b> · 🧪 Pociones de vida y de maná</li><li><b>5 %</b> · ⚔️ Equipo exclusivo: Espada del Lamento (arma de Caballero)</li><li><b>3 %</b> · 🌬️ Esencia del Viento Espectral (ficha)</li><li><b>47 %</b> · Nada esta vez</li></ul>'
 +'<ul><li>La tirada es para <b>un</b> participante elegido al azar entre los que no abandonaron y siguen conectados (también los que cayeron peleando); no depende de quién pegó más y todos ven quién se la lleva.</li><li>La <b>recarga es individual</b>: 12 horas desde tu victoria (con el reloj del servidor) para volver a enfrentar a ese jefe.</li><li>La ofrenda nunca la suelta el jefe y no hay experiencia por ganar: el premio es solo el botín de la tirada.</li></ul>'
 +'<h2>⚔️ El combate contra el Necromancer</h2><p>El <b>Castillo Maldito</b> se alza sobre un risco en la <b>Llanura de los Condenados</b>, un terreno seco y quemado con un camino de piedra y braseros de fuego verde, obeliscos, espejos rotos y círculos rituales. Se ve desde muy lejos: según te acercas el cielo se oscurece con sombras de nubes y relámpagos y, mientras aún no lo tienes a la vista, un halo verde y violeta en el borde de la pantalla apunta hacia él. Tiene <b>cuatro pisos</b> y el Necromancer espera en el más hondo, el <b>Salón de los Espejos</b>. Es de nivel <b>75</b> y se puede enfrentar <b>en solitario o en Party</b>. Necesitas el nivel 65, el santuario descubierto y una <b>Cruz del Ritual Prohibido</b>.</p>'
 +'<h3>El castillo por dentro</h3>'
 +'<ul><li><b>Cuatro pisos:</b> el <b>Gran Vestíbulo</b> (la entrada), la <b>Biblioteca Prohibida</b> y la <b>Torre del Hechicero</b> hacia arriba y, escalera abajo desde el vestíbulo, el <b>Salón de los Espejos</b>. Cada piso tiene varias salas y se recorren por las escaleras.</li>'
 +'<li>Al tocar <b>🏰 Entrar al Castillo Maldito</b>, junto a la puerta, el interior ocupa <b>toda la pantalla</b>.</li>'
 +'<li><b>Criaturas del castillo</b> (nivel 60 a 70): guardianes malditos, esqueletos gélidos, zombis pútridos y guardianes de cripta en el vestíbulo; espectros sangrientos, caballeros esqueleto, vampiros ancestrales, segadores abisales y guardianes carmesí en la biblioteca; vampiros cazadores, murciélagos vampiro y esqueletos sangrientos en la torre. Te atacan en cualquier momento: <b>dentro del castillo no hay zona segura</b>, y si una criatura te derrota es una <b>muerte normal del juego</b> (pierdes experiencia y oro como siempre y reapareces en la ciudad más cercana). Solo durante la pelea contra el Necromancer caer no cuesta nada.</li>'
 +'<li>El <b>Salón de los Espejos</b> no tiene criaturas: solo el Necromancer, que duerme en su trono junto al <b>🕯️ altar de la ofrenda</b>, entre columnas, un gran círculo ritual en el suelo, luz verde y violeta y <b>cuatro espejos mágicos</b>, dos a cada lado de la sala.</li>'
 +'<li>Cada piso es una escena distinta: los compañeros de Party que estén en otro piso no se ven entre sí.</li></ul>'
 +'<h3>Cómo se pelea contra el Necromancer</h3>'
 +'<ol class="mjw-steps">'
 +'<li><b>Baja al Salón y pide turno.</b> Entra al castillo, baja hasta el Salón de los Espejos y acércate al altar: toca <b>🕯️ Altar de la ofrenda</b> para abrir el 📖 Diario y pulsa <b>⚔️ Pedir turno</b>. La ofrenda se hace en el altar, no desde fuera. En Party lo pide solo el <b>líder</b>, pero <b>cada miembro paga su propia ofrenda</b> y debe cumplir el nivel, tener el santuario descubierto, no tener recarga activa y estar en el territorio o dentro del castillo.</li>'
 +'<li><b>Combate abierto.</b> Si ya hay alguien peleando, pulsa <b>⚔️ Unirme al combate</b> en el Diario y entras a la misma pelea, sin cola, pagando tu propia ofrenda: todos atacan juntos (hasta 30 combatientes; la vida del jefe sube con cada uno). Si todavía no empezó, te pones en cola desde el mismo altar (ves tu posición y puedes salir de ella cuando quieras); aunque haya una pelea en curso puedes bajar al Salón a esperar, y no ves lo que pasa en ella. Cuando te toca tienes un minuto para pulsar <b>Entrar</b> y la pelea te lleva sola al Salón, estés donde estés dentro del territorio. En Party la pelea empieza cuando todos confirman o se acaba el minuto: si el líder no confirmó se pierde el turno (sin gastar nada) y quien no confirme se queda fuera de esa pelea.</li>'
 +'<li><b>La ofrenda se gasta al empezar,</b> cuando el servidor confirma el combate. Si algo falla antes, no la pierdes.</li>'
 +'<li><b>Pelea.</b> El Necromancer ataca por turnos y cada ataque se avisa antes de golpear: muévete para esquivarlo. La vida del jefe es <b>compartida</b> por todo el grupo. Mientras dura la pelea la escalera del Salón <b>queda sellada por una barrera de sombras</b>: se sale al terminar o con el botón 🚪.</li>'
 +'<li><b>Fase 2.</b> Al bajar al 25 % de su vida invoca el <b>Pacto de las Sombras</b>: despiertan todos los espejos que seguían dormidos y ataca más rápido, combinando esferas, círculos, saltos y condenados.</li>'
 +'<li><b>Fin del combate.</b> Si el jefe cae, ganas. Si caen todos los participantes, gana el Necromancer (la ofrenda ya estaba gastada).</li></ol>'
 +'<h3>Los espejos</h3>'
 +'<ul><li>El Necromancer no camina: <b>sale de un espejo, ataca y se disuelve en él</b>, y vuelve a salir por otro. <b>Solo se le puede dañar cuando está fuera del cristal.</b></li>'
 +'<li><b>El espejo por el que va a salir brilla en verde</b> un momento antes y se oye un tintineo desde su lado de la sala. Si queda fuera de pantalla, una <b>flecha verde</b> en el borde te indica hacia dónde mirar, y una <b>flecha violeta</b> señala al jefe cuando no lo ves. Tras usarlo, el espejo se apaga un instante.</li>'
 +'<li>En la fase 1 solo usa <b>dos de los cuatro espejos</b> (los otros duermen, apagados); en la fase 2 despiertan todos los que sigan enteros.</li>'
 +'<li><b>💥 Romper espejo.</b> Junto a un espejo aparece el botón (pasados unos segundos de pelea). Puedes romper hasta <b>2 espejos por combate</b>, contando los de todo el grupo: el Necromancer tendrá menos salidas, sobre todo en la fase 2, que usa todos los que queden. Pero el espejo <b>estalla en una descarga de energía</b> unos segundos después de romperlo: un círculo rojo en el suelo marca hasta dónde llega y hiere a quien esté dentro. <i>Rómpelo y aléjate enseguida.</i></li></ul>'
 +'<h3>Sus habilidades</h3>'
 +'<ul><li><b>💀 Proyectil de la Muerte.</b> Sale del espejo y lanza dos esferas oscuras, una tras otra, y una línea punteada avisa a quién apunta. Las esferas te <b>persiguen</b>, pero giran despacio. <i>Rodea una columna: la esfera se rompe contra ella.</i></li><li><b>🦴 Legión Condenada.</b> Unas runas se abren junto al espejo y se levantan hasta <b>2 condenados</b> que te persiguen cuerpo a cuerpo; caen con unos 6 golpes, duran poco y no invocan más. En Party, cada jugador se las ve con los suyos. <i>Acaba con ellos antes de que te rodeen, o rodea una columna.</i></li><li><b>🌀 Salto Dimensional.</b> Se disuelve en un remolino y reaparece en otro espejo, y después en un tercero; cada llegada suelta una pulsación de energía alrededor del espejo. <i>El aro del suelo marca dónde aparecerá: no te quedes ahí.</i></li><li><b>⭕ Círculo de Condena.</b> Marca en el suelo, bajo ti y a tu alrededor, tres círculos de runas que se llenan uno tras otro y estallan en una columna de luz. <i>Sal del círculo antes de que se llene.</i></li><li><b>🕯️ Pacto de las Sombras</b> (solo en fase 2). Se coloca en el centro del Salón, los espejos despiertan lanzando rayos y estalla una gran nova ritual; después encadena combinaciones de esferas, círculos, saltos y legión. <i>Corre a las esquinas, fuera del círculo grande.</i></li></ul>'
 +'<h3>Si caes</h3><ul><li><b>Caer no cuesta nada:</b> no pierdes experiencia, oro ni objetos. Te quedas mirando y, al salir, tu vida se restaura (al menos al 60 %). Mientras estás caído no puedes romper espejos.</li><li><b>🚪 Salir:</b> si quieres irte antes, el botón 🚪 de la barra del jefe (pide confirmar con un segundo toque) te saca al instante. Quien abandona <b>no cuenta para el botín ni recibe recarga</b>.</li><li>Si recargas la página o se corta la conexión en plena pelea, <b>vuelves al mismo punto</b> (hasta 90 segundos sin conexión) y los espejos que ya se rompieron siguen rotos.</li><li>Lo que pasa en el Salón durante tu pelea solo lo ven tú y tu Party: quien espera turno en la misma sala no ve al jefe ni sus ataques.</li></ul>'
 +'<h3>Recompensa y recarga del Necromancer</h3><p>Al ganar se hace <b>una sola tirada</b> por combate:</p>'
 +'<ul><li><b>45 %</b> · 🧪 Pociones de vida y de maná</li><li><b>5 %</b> · 🎩 Equipo exclusivo: Sombrero del Señor Oscuro (casco de Mago)</li><li><b>3 %</b> · 🔮 Núcleo de las Sombras (ficha)</li><li><b>47 %</b> · Nada esta vez</li></ul>'
 +'<ul><li>La tirada es para <b>un</b> participante elegido al azar entre los que no abandonaron y siguen conectados (también los que cayeron peleando); no depende de quién pegó más y todos ven quién se la lleva.</li><li>La <b>recarga es individual</b>: 12 horas desde tu victoria (con el reloj del servidor) para volver a enfrentar a ese jefe. No afecta a la de la Banshee.</li><li>La ofrenda nunca la suelta el jefe y no hay experiencia por ganar: el premio es solo el botín de la tirada.</li></ul>'
 +'<h2>⚔️ El combate contra el Velociraptor</h2><p>El <b>Bosque de los Colmillos</b> es un bosque vivo: árboles que no se pueden atravesar, senderos de tierra pisada y claros de hierba alta. Se entra por el <b>Portal de los Colmillos</b>, un muro de roca cubierto de musgo y raíces con dos colmillos gigantes que se cruzan sobre una boca oscura, un cráneo de raptor con ojos ámbar y un nido en la cornisa. Tiene <b>cuatro zonas</b> y el Velociraptor reina en la más ancha de todas, el <b>Claro del Depredador</b>. Es de nivel <b>120</b> y se puede enfrentar <b>en solitario o en Party</b>. Necesitas el nivel 100, el santuario descubierto y un <b>Huevo del Depredador Ancestral</b>.</p>'
 +'<h3>El bosque por dentro</h3>'
 +'<ul><li><b>Cuatro zonas:</b> la <b>Senda de los Colmillos</b> (la entrada y el cruce de caminos), que lleva por un lado a la <b>Cañada de los Nidos</b> y de ahí a la <b>Colina de las Huellas</b>, y por el otro al <b>Claro del Depredador</b>. Cada cruce entre zonas tiene su rótulo con el nombre del lugar al que lleva.</li>'
 +'<li>Al tocar <b>🌲 Entrar al Bosque de los Colmillos</b>, junto al portal, el interior ocupa <b>toda la pantalla</b>. La hierba alta se agita a tu paso, hay luciérnagas entre los troncos y las copas de los árboles pasan por encima de quien camina detrás (se vuelven translúcidas para que no pierdas de vista a nadie).</li>'
 +'<li><b>Criaturas del bosque</b> (nivel 95 a 110): raptores jóvenes, lobos nocturnos, víboras verdes y viudas de las cavernas en la Senda; cobras negras, tejedoras pálidas, lobos alfa y anacondas del pantano en la Cañada; leones sombríos, arañas de cueva y corales rojos en la Colina. Te atacan en cualquier momento: <b>dentro del bosque no hay zona segura</b>, y si una criatura te derrota es una <b>muerte normal del juego</b> (pierdes experiencia y oro como siempre y reapareces en la ciudad más cercana). Solo durante la pelea contra el Velociraptor caer no cuesta nada.</li>'
 +'<li>El <b>Claro del Depredador</b> no tiene criaturas: solo el Velociraptor, un depredador de casi el doble de tu altura. En el centro está el <b>🕯️ nido-altar de la ofrenda</b>, con huevos, huesos y huellas, y alrededor hay rocas, troncos caídos y <b>seis manchones de hierba alta</b>.</li>'
 +'<li>Cada zona es una escena distinta: los compañeros de Party que estén en otra zona no se ven entre sí.</li></ul>'
 +'<h3>Cómo se pelea contra el Velociraptor</h3>'
 +'<ol class="mjw-steps">'
 +'<li><b>Ve al Claro y pide turno.</b> Entra al bosque, cruza la Senda hasta el Claro del Depredador y acércate al nido-altar: toca <b>🕯️ Nido-altar de la ofrenda</b> para abrir el 📖 Diario y pulsa <b>⚔️ Pedir turno</b>. La ofrenda se hace en el altar, no desde fuera. En Party lo pide solo el <b>líder</b>, pero <b>cada miembro paga su propia ofrenda</b> y debe cumplir el nivel, tener el santuario descubierto, no tener recarga activa y estar en el territorio o dentro del bosque.</li>'
 +'<li><b>Combate abierto.</b> Si ya hay alguien peleando, pulsa <b>⚔️ Unirme al combate</b> en el Diario y entras a la misma pelea, sin cola, pagando tu propia ofrenda: todos atacan juntos (hasta 30 combatientes; la vida del jefe sube con cada uno). Si todavía no empezó, te pones en cola desde el mismo altar (ves tu posición y puedes salir de ella cuando quieras); aunque haya una pelea en curso puedes ir al Claro a esperar, y no ves lo que pasa en ella. Cuando te toca tienes un minuto para pulsar <b>Entrar</b> y la pelea te lleva sola al Claro, estés donde estés dentro del territorio. En Party la pelea empieza cuando todos confirman o se acaba el minuto: si el líder no confirmó se pierde el turno (sin gastar nada) y quien no confirme se queda fuera de esa pelea.</li>'
 +'<li><b>La ofrenda se gasta al empezar,</b> cuando el servidor confirma el combate. Si algo falla antes, no la pierdes.</li>'
 +'<li><b>Pelea.</b> El Velociraptor ataca por turnos y cada ataque se avisa antes de golpear: muévete para esquivarlo. La vida del jefe es <b>compartida</b> por todo el grupo. Mientras dura la pelea la senda de salida del Claro <b>queda cerrada por una muralla de zarzas</b>: se sale al terminar o con el botón 🚪.</li>'
 +'<li><b>Fase 2.</b> Al bajar al 25 % de su vida despierta el <b>Instinto Alfa</b>: se mueve más rápido, embosca más veces, descansa menos entre ataques y los encadena (carga y barrido, emboscada y barrido, garras y carga, doble carga).</li>'
 +'<li><b>Fin del combate.</b> Si el jefe cae, ganas. Si caen todos los participantes, gana el Velociraptor (la ofrenda ya estaba gastada).</li></ol>'
 +'<h3>La hierba alta y la emboscada</h3>'
 +'<ul><li>El Velociraptor <b>se esconde en la hierba alta y salta sobre uno de los héroes</b>. Antes de saltar delata dónde está: <b>la hierba se agita</b> y se dobla hacia donde corre, aparecen <b>huellas y polvo</b> y se oyen <b>pasos entre la maleza</b>, con el sonido del lado donde está. Al fijar a su presa, un <b>círculo en el suelo</b> marca dónde va a caer: sal de él antes del salto.</li>'
 +'<li><b>🐾 Rastrear</b> (todas las clases). Durante unos segundos ves su escondite, a quién persigue y dónde saltaría. Dura 5 segundos (<b>9 para el Arquero y la Elfa Druida</b>) y se recarga en 14.</li>'
 +'<li><b>🔥 Quemar hierba</b> (solo el Mago). Junto a un manchón de hierba alta, el Mago puede quemarlo: el fuego es <b>local</b> (solo ese manchón), <b>temporal</b> (queda ceniza unos 16 segundos y la hierba rebrota) y <b>limitado</b> (como mucho dos manchones quemados a la vez y una recarga de 9 segundos por Mago). Si el Velociraptor estaba escondido ahí, sale chamuscado y rugiendo sin saltar; y no puede esconderse en un manchón quemado, así que tiene menos emboscadas posibles. El fuego no hiere a tus compañeros.</li>'
 +'<li>Las demás clases no necesitan fuego: con Rastrear, las señales de la hierba y el círculo de caída se esquiva igual. <i>Mantente fuera de los manchones cuando oigas pasos.</i></li></ul>'
 +'<h3>Sus habilidades</h3>'
 +'<ul><li><b>💨 Carga del Depredador.</b> Se agacha, gruñe y se lanza en línea recta; un <b>carril rojo</b> en el suelo marca por dónde pasará. Si choca con una roca o un tronco queda <b>aturdido</b> un momento. <i>Sal del carril de lado, o ponte detrás de una roca para que se estrelle.</i></li><li><b>🌿 Emboscada de la Maleza.</b> Corre hasta un manchón de hierba alta, se esconde y salta sobre el héroe que eligió. <i>Mira la hierba, escucha los pasos y no te quedes en el círculo.</i></li><li><b>🌀 Barrido de Cola.</b> Se acerca, se gira y barre con la cola en un <b>anillo</b> a su alrededor. <i>Aléjate de él cuando levante la cola.</i></li><li><b>🩸 Combo de Garras.</b> Tres zarpazos seguidos, cada uno en una dirección distinta, que el aviso dibuja en el suelo como abanicos. <i>Sal hacia un lado antes del primero.</i></li><li><b>🐺 Instinto Alfa</b> (solo en fase 2). Ruge y suelta una gran <b>onda</b> a su alrededor; después encadena ataques con menos descanso. <i>Sal del círculo del rugido y no te confíes cuando parezca que descansa.</i></li></ul>'
 +'<h3>Si caes</h3><ul><li><b>Caer no cuesta nada:</b> no pierdes experiencia, oro ni objetos. Te quedas mirando y, al salir, tu vida se restaura (al menos al 60 %). Mientras estás caído no puedes quemar hierba.</li><li><b>🚪 Salir:</b> si quieres irte antes, el botón 🚪 de la barra del jefe (pide confirmar con un segundo toque) te saca al instante. Quien abandona <b>no cuenta para el botín ni recibe recarga</b>.</li><li>Si recargas la página o se corta la conexión en plena pelea, <b>vuelves al mismo punto</b> (hasta 90 segundos sin conexión) y la hierba que ya ardió sigue quemada.</li><li>Lo que pasa en el Claro durante tu pelea solo lo ven tú y tu Party: quien espera turno en la misma zona no ve al jefe ni sus ataques.</li></ul>'
 +'<h3>Recompensa y recarga del Velociraptor</h3><p>Al ganar se hace <b>una sola tirada</b> por combate:</p>'
 +'<ul><li><b>45 %</b> · 🧪 Pociones de vida y de maná</li><li><b>5 %</b> · 🪖 Equipo exclusivo: Casco de Piel Ancestral (casco de la clase de quien gane la tirada)</li><li><b>3 %</b> · 🌿 Corazón de la Naturaleza Salvaje (ficha)</li><li><b>47 %</b> · Nada esta vez</li></ul>'
 +'<ul><li>La tirada es para <b>un</b> participante elegido al azar entre los que no abandonaron y siguen conectados (también los que cayeron peleando); no depende de quién pegó más y todos ven quién se la lleva.</li><li>La <b>recarga es individual</b>: 12 horas desde tu victoria (con el reloj del servidor) para volver a enfrentar a ese jefe. No afecta a la de la Banshee ni a la del Necromancer.</li><li>La ofrenda nunca la suelta el jefe y no hay experiencia por ganar: el premio es solo el botín de la tirada.</li></ul>'
 +note('Ver <a href="#/submundo">El Submundo</a> para los monstruos de nivel 40 a 350 y a <a href="#/farmeo">Farmeo, oro y botín</a> para lo que sueltan.');

/* ---------- Celestiales y dragones ---------- */
P.celestiales=()=>head('Celestiales y dragones','Las criaturas legendarias de la Ruta')
 +'<h2>Las Bestias Celestiales</h2><div class="stage-row" style="--gc:#b27bff">'+[['nhorse','Caballo Celestial'],['cow','Buey Celestial'],['lion','León Celestial Dorado']].map(b=>'<div class="sr-i">'+SP('an-'+b[0]+'-1',6)+'<small>'+b[1]+'</small></div>').join('')+'</div><div class="lore"><p>'+L.celest.p.join('</p><p>')+'</p></div>'
 +tbl(['Bestia','Vida','Maná','Dónde'],W.celest.map(z=>['🌠 '+esc(z.n),fmt(z.hp),fmt(z.mp),'Esquina '+z.dir+' del mapa']),[1,2])
 +note('Derrotar a una Celestial te da su montura como premio: el <b>Corcel Dorado</b> o el <b>Buey Robusto</b>. No se venden en ninguna tienda. El <b>León Rojo</b> es la tercera montura de premio. Ver <a href="#/mascotas">Mascotas y monturas</a>.')
 +'<h2>Los dragones del mes</h2><div class="stage-row" style="--gc:#ff4a62">'+W.dragons.map(d=>'<div class="sr-i">'+(DRG[d.k]||'')+'<small>'+esc(d.n)+'</small></div>').join('')+'</div><div class="lore"><p>'+L.dragon.p[0]+'</p></div>'
 +tbl(['Dragón','Elemento'],W.dragons.map(d=>[esc(d.n),d.k=='fire'?'🔥 Fuego':'❄️ Hielo']))
 +note('Hay tres eventos de dragón por mes. La fecha, la hora y el dragón son iguales para todos los jugadores. Los dragones <b>no sueltan oro</b>: cuando uno cae, todos los que pelearon reciben experiencia y <a href="#/objetos/materiales">escamas de dragón</a>, y el servidor <b>sortea el ❤️‍🔥 Corazón de dragón</b> entre ellos. Gana uno solo, con la misma probabilidad para todos (cada jugador cuenta una vez, aunque tenga varios personajes). Para entrar al sorteo hay que haber hecho al menos el 0,2 % de la vida del dragón y llevar peleando desde 1 minuto antes de su caída; para recibir tu parte, al menos el 0,05 %. Si estabas desconectado cuando cayó, el premio te espera en tus entregas.')
 +note('<b>Los centinelas del Zodíaco despiertan con las réplicas del Gran Temblor.</b> Duermen hasta el Gran Temblor (21 de julio de 2027, a mediodía, hora de RD). Desde esa misma noche despierta <b>uno cada mes, siempre a las 9:00 p. m. (hora de RD)</b>, la hora con más jugadores conectados, y pelea durante 4 horas, hasta la 1:00 a. m. Leo despierta con la primera réplica, la noche del terremoto; después siguen, uno por mes y en el orden del zodíaco, Sagitario, Capricornio, Acuario, Aries, Tauro y Géminis, y vuelve a empezar con Leo (hoy solo existen esos siete; los demás siguen dormidos hasta que lleguen sus mapas). Es la misma fecha y la misma hora para todos los jugadores. Siguen la misma regla de los dragones: al caer, el servidor sortea un <b>cofre mítica</b> entre los que pelearon (gana uno solo) y todos los demás reciben un <b>cofre rara</b> y experiencia. Tampoco sueltan oro. El chat global anuncia quién ganó.')
 +'<h3>Los primeros doce despertares</h3>'+tbl(['Fecha (9:00 p. m., hora de RD)','Celestial','Dónde'],[['21 de julio de 2027','🌠 Leo','Círculo Zodiacal (mapa principal)'],['18 de agosto de 2027','🌠 Sagitario','Círculo Zodiacal (mapa principal)'],['20 de septiembre de 2027','🌠 Capricornio','Hrímland (norte)'],['22 de octubre de 2027','🌠 Acuario','Hrímland (norte)'],['2 de noviembre de 2027','🌠 Aries','Hrímland (norte)'],['4 de diciembre de 2027','🌠 Tauro','Círculo Zodiacal (mapa principal)'],['5 de enero de 2028','🌠 Géminis','Hrímland (norte)'],['10 de febrero de 2028','🌠 Leo','Círculo Zodiacal (mapa principal)'],['17 de marzo de 2028','🌠 Sagitario','Círculo Zodiacal (mapa principal)'],['19 de abril de 2028','🌠 Capricornio','Hrímland (norte)'],['22 de mayo de 2028','🌠 Acuario','Hrímland (norte)'],['1 de junio de 2028','🌠 Aries','Hrímland (norte)']])
 +note('<b>Un solo celestial para todos.</b> Los centinelas del mapa principal (<b>Tauro, Leo y Sagitario</b>) son <b>un único jefe del servidor</b>: todos los jugadores lo ven en el mismo lugar, con la misma barra de vida, las mismas fases y los mismos ataques, y lo que le hace uno lo ven todos. El servidor anota el daño de cada jugador (con un tope por segundo, para que nadie pueda falsearlo) y el sorteo se hace con esas cifras. Si el servidor se reinicia mientras pelean, el celestial vuelve con la vida que tenía. Los de Hrímland (Aries, Géminis, Capricornio y Acuario) siguen funcionando como hasta ahora.')
 +(()=>{const S=W.sanct,dg=I.dg.find(d=>d.id=='dr');
  return '<h2 id="santuario">🐲 El Santuario de los Dragones</h2>'
  +'<div class="snc">'+TILEP('kv-dr.jpg')+'<div class="snb"><h3>La Montaña de los Dragones</h3><p>'+(dg&&dg.rumor?'<i>Se rumorea: '+esc(dg.rumor)+'.</i> ':'')+'En el extremo noroeste del mapa, cerca de la casilla <b>'+S.x+', '+S.y+'</b>, hay un macizo de piedra oscura con una sola entrada. Se abre desde el <b>nivel '+S.lv0+'</b> y baja nueve pisos: ocho dragones elementales, uno por piso, y en el último la catedral del <b>Dragón Ancestral</b>.</p>'
  +'<p>Los dragones son duros (<b>vida ×1,7 y daño ×1,2</b>) y lanzan un <b>aliento elemental en cono</b>: cuando veas el aviso ❗, sal de la línea. Cada piso tiene su propia arquitectura y su propia paleta. Lleva grupo, pociones y buena armadura.</p></div></div>'
  +'<div class="stage-row" style="--gc:#ff4a62">'+S.floors.slice(0,8).map((f,i)=>'<div class="sr-i" style="--dc:'+f.col+'">'+KV.dz(i,1.15)+'<small>'+esc(f.dr)+'</small><span class="flr"><i></i>'+f.ic+' '+esc(f.el)+' · Nv '+f.lv+'</span></div>').join('')+'</div>'
  +tbl(['Piso','Lugar','Dragón','Elemento','Nivel'],S.floors.map((f,i)=>[i+1,esc(f.n)+' <small>('+esc(f.arq)+')</small>',(i<8?'':'👑 ')+esc(f.dr),f.ic+' '+esc(f.el),'<span style="white-space:nowrap">Nv '+f.lv+'</span>']),[0,4])
  +'<h3>Jefe: Dragón Ancestral</h3><p>En el piso 9 reina el <b>'+esc(S.boss.n)+'</b>, un dragón gigante de nivel aproximado <b>'+S.boss.lv+'</b> (vida ×1,8 y daño ×1,3). Suelta, con un <b>2 %</b>, un arma <b>épica de nivel 620</b> al azar, además de objetos comunes y raros y pociones de vida y maná. Los demás dragones sueltan lo mismo que el resto de monstruos (sin oro).</p>'
  +note('Los dragones del Santuario también se mueven en grupos pequeños: se avisan solo entre vecinos, patrullan y vuelven a su sitio si te alejas. Ver <a href="#/monstruos">cómo pelean los monstruos</a>.')})();

/* ---------- Mascotas y monturas ---------- */
P.mascotas=()=>{
  const sp=p=>spBase('an-'+p.sp,5,1),f=n=>n==null?'—':n;
  const petx=()=>{const X=W.petx;if(!X)return '';const nm={},ic={};I.pets.forEach(p=>{nm[p.k]=p.n;ic[p.k]=p.ic});
   const stc=a=>a===3?'#ffd23a':a===2?'#9fd8ff':'#8a8f9a',st=a=>'<b style="color:'+stc(a)+'">'+'★'.repeat(a)+'</b>',nd=x=>String(x).replace('.',',');
   let h='<h2 id="instintos">🐾 Instintos de los compañeros</h2><p>Los cuatro compañeros de combate (<b>Perro, Lobo, Halcón y Búho</b>) tienen cada uno <b>3 instintos</b>: habilidades propias que se <b>desbloquean con el nivel de la mascota</b> (Nv 30 · 90 · 160) y <b>los lanzas tú</b> con el botón <b>📣 Orden</b> cuando la mascota está en 🎯 Apoya o 🛡️ Defiende: ya no se disparan solos, tú decides el momento. Cada uso gasta algo de <b>energía de la mascota</b>, tiene su propia <b>recarga</b> y los demás jugadores lo ven en pantalla. No se compran ni se guardan aparte: salen del tipo y del nivel de la mascota. No funcionan dentro de las ciudades.</p>';
   for(const tp of X.tps){h+='<h3>'+ic[tp]+' '+esc(nm[tp])+'</h3>'+tbl(['Instinto','Nivel','Recarga','Energía','Qué hace'],X.inst[tp].map(d=>[d.ic+' <b>'+esc(d.n)+'</b>',d.ul,d.cd+' s',d.en,esc(d.d.replace(/ Recarga [\d,.]+ s\.$/,''))]),[1,2,3])}
   h+='<h2 id="afinidad">🤝 Afinidad mascota–héroe</h2><p>Cada mascota y cada montura se lleva mejor con unos héroes que con otros. Con un héroe <b>aliado ★★</b> o en <b>vínculo ★★★</b> la mascota rinde más:</p>'
    +tbl(['Afinidad','Compañeros','Monturas'],[[st(2)+' aliado','daño y vida +'+X.afp.c[1].atk+' % · apoyo de los instintos +'+X.afp.c[1].amp+' % · recarga −'+X.afp.c[1].cd+' %','velocidad +'+nd(X.afp.m[1].spd)+' % · vida +'+X.afp.m[1].hp+' %'],[st(3)+' vínculo','daño y vida +'+X.afp.c[2].atk+' % · apoyo de los instintos +'+X.afp.c[2].amp+' % · recarga −'+X.afp.c[2].cd+' % · anillo dorado al activar un instinto','velocidad +'+nd(X.afp.m[2].spd)+' % · vida +'+X.afp.m[2].hp+' %']])
    +'<p>El «apoyo» es lo que dan los instintos que te ayudan a ti: el escudo, el ladrido, el aullido, la marca y el canto. Las <b>bestias de premio</b> (Corcel Dorado, Buey Robusto, León Rojo) también suman el bono de daño de mascota.</p>';
   h+=tbl(['Mascota'].concat(X.cls.map((c,i)=>'<span style="color:'+X.clc[i]+'">'+esc(c)+'</span>')),Object.keys(X.aff).map(k=>[(ic[k]||'')+' <b>'+esc(nm[k]||k)+'</b>'].concat(X.aff[k].map(a=>st(a)))));
   return h+note('<b>★</b> neutral · <b>★★</b> aliado · <b>★★★</b> vínculo. Mira la afinidad de tu mascota en el menú 🐾 Mascotas › ✨ Habilidades y equipo.')};
  const card=p=>'<article class="pet"><div class="pt-s" style="--gc:'+(p.kind=='m'?'#ffc83d':'#34d27b')+'">'+sp(p)+'</div><div class="pt-b"><h3>'+p.ic+' '+esc(p.n)+'</h3><div class="pt-k">'+(p.kind=='m'?pill('Montura','r3'):pill('Compañero','g'))+(p.both?' '+pill('Montura y mascota','r2'):'')+' '+(p.price?pill(money(p.price),'t'):pill('Premio de jefe','r3'))+'</div><p>'+esc(p.d)+'</p><div class="pt-n"><span>❤️ <b>'+p.hp+'</b></span><span>⚡ <b>'+p.en+'</b></span><span>⚔️ <b>'+p.atk+'</b></span>'+(p.rng?'<span>🎯 <b>'+p.rng+'</b></span>':'')+(p.spd?'<span>👟 <b>+'+Math.round((p.spd-1)*100)+'%</b></span>':'')+(p.cargo?'<span>📦 <b>+'+p.cargo+'</b></span>':'')+'</div></div></article>';
  return head('Mascotas y monturas','Compañeros que pelean contigo y monturas veloces. Todos suben de nivel como tú.')
  +'<h2>🐕 Compañeros de combate</h2><div class="pets">'+I.pets.filter(p=>p.kind=='c').map(card).join('')+'</div>'
  +'<h2 id="combate">⚔️ Cómo pelea tu mascota: el héroe eres tú</h2><p>Tu mascota <b>te ayuda, pero no pelea por ti</b>. Estas reglas valen para todos los compañeros y bestias de combate:</p><ul><li><b>Pega cuando tú pegas.</b> Solo ataca a lo que tú estás golpeando y justo después de tu golpe, así se forman los <b>combos</b>. Si dejas de pelear, ella también para, y nunca se aleja más de unos 170 píxeles de ti.</li><li><b>Nunca es más fuerte que tú.</b> Cada golpe suyo vale como máximo la <b>mitad de un golpe tuyo</b> (y nunca critica) y sus habilidades, como máximo un golpe tuyo por enemigo. En la práctica una mascota aporta menos de una cuarta parte del daño: el resto lo pones tú.</li><li><b>Lo que inviertes sí rinde.</b> Su daño sube con su <b>nivel</b> (hasta el Nv 100), su <b>calidad</b> ★ y sus <b>habilidades</b>, y se mueve con tu propio daño: mientras mejor tu equipo, más pega ella. Siempre por debajo del tope.</li></ul>'
  +tbl(['Postura','Qué hace'],[['🎯 <b>Apoya</b> (por defecto)','Muerde <b>solo lo que tú golpeas</b>, pegada a tu golpe.'],['🛡️ <b>Defiende</b>','Muerde a los que te tocan aunque tú no ataques y <b>absorbe el 15 % del daño que recibes</b> (el T-Rex, 20 %); ese daño le baja su vida.'],['🐾 <b>Sigue</b>','Te acompaña sin atacar.']])
  +'<p>Cambias de postura tocando el botón de la mascota (rota Apoya → Defiende → Sigue). El tope de cada golpe, a nivel 100 y sin calidad ni habilidades, es este porcentaje de un golpe tuyo; con calidad y habilidades sube, pero <b>nunca pasa del 50 %</b>:</p>'
  +tbl(['Perro','Lobo','Halcón','Búho','Caballo','Camello','Corcel','Escorpión','T-Rex'],[['30 %','36 %','28 %','26 %','20 %','16 %','24 %','30 %','50 %']])
  +'<h3>Cada compañero tiene su papel</h3>'
  +tbl(['Compañero','Papel','Fortaleza','Debilidad'],[['🐕 <b>Perro</b>','Guardián','Escudo de ladridos (−30 % del daño que recibes) y Ladrido de guerra (+20 % de tu daño). Buena vida para 🛡️ Defiende.','Es el que menos muerde entre los terrestres (30 %).'],['🐺 <b>Lobo</b>','Cazador','El que más muerde (36 %) y el de más vida (110). Su Salto hace sangrar.','No tiene ningún instinto de defensa.'],['🦅 <b>Halcón</b>','Vigía','Avista hordas a 700 px y su Ojo de halcón marca al enemigo más fuerte (+20 % de daño tuyo y de tus mascotas).','Solo 50 de vida: mejor en 🎯 Apoya que en 🛡️ Defiende.'],['🦉 <b>Búho</b>','Apoyo','Mucha energía (120), ataca de lejos y su Canto de la noche te devuelve MP y vida.','55 de vida y el golpe más flojo (26 %).'],['🦖 <b>T-Rex</b> (premium)','Bruto','700 de vida, el golpe más fuerte (50 %) y habilidades en área con la Orden (rugido, coletazo y pisotón).','Camina lento y pesado, y sus habilidades tienen recarga larga.']])
  +'<h3 id="orden">📣 La Orden: tú decides cuándo usa sus habilidades</h3><p>Las habilidades especiales <b>ya no se lanzan solas</b>: las lanzas tú con el botón <b>📣 Orden</b> (también puedes ponerlo en un acceso rápido).</p><ul><li><b>Compañeros con instintos</b> (Perro, Lobo, Halcón y Búho, desde el Nv 30): lanza el instinto que esté listo y convenga. Si tu vida está por debajo del 50 %, primero los de defensa y curación.</li><li><b>T-Rex</b>: lanza su siguiente habilidad lista: rugido, coletazo o pisotón.</li><li><b>🎯 Marca</b> (todas, desde el Nv 1, y también cuando no hay ningún instinto listo): marca al enemigo que estás golpeando durante 6 segundos; <b>recibe +10 % de tu daño</b> y la mascota le da un mordisco extra. Recarga de 12 s (baja hasta 6 s con el nivel) y gasta 4 de energía.</li></ul>'
  +petx()
  +'<h2>🐎 Monturas</h2><div class="pets">'+I.pets.filter(p=>p.kind=='m'&&!p.both).map(card).join('')+'</div>'
  +'<h2>🌠 Bestias de premio</h2><p>Se ganan derrotando a las Bestias Celestiales y funcionan como montura <b>y</b> como mascota de combate.</p><div class="pets">'+I.pets.filter(p=>p.both).map(card).join('')+'</div>'
  +'<h2 id="premium">🦖 Mascotas premium · Tienda de mascotas (💎)</h2>'+'<p>Entra al <b>🎫 Canje</b> de cualquier pueblo: ahí, en el menú del héroe, <b>💎 Tienda → 🦖 Tienda mascotas</b> (solo abre dentro del Canje), se <b>alquilan o se compran con gemas</b>. Ahí solo se venden las mascotas <b>premium</b>: la primera, y por ahora la única, es el <b>T-Rex</b>.</p>'+'<p>Todas las <b>demás mascotas y monturas no se compran con gemas</b>: las consiguen los jugadores y se las venden entre ellos (por gemas, oro, USDT, subasta o trato directo; ver el <a href="#/mascotas~mercado-mascotas">Mercado de mascotas</a>). Los compañeros se ganan con los encargos del Maestro de animales en el Establo o venciendo a los guardianes de sus guaridas, y las monturas viven salvajes y se doman con 🪢 lazo.</p>'+'<style>.kvtrex{display:block;width:120px;height:105px;background:url(data:image/png;base64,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) 0 0/360px 105px no-repeat;animation:kvtrexw 1s steps(1,end) infinite}@keyframes kvtrexw{0%{background-position:0 0}25%{background-position:-120px 0}50%{background-position:0 0}75%{background-position:-240px 0}100%{background-position:0 0}}@media(max-width:420px){.kvtrex{transform:scale(.8)}}</style>'+'<div class="pets"><article class="pet" style="border-color:rgba(255,200,61,.65)"><div class="pt-s" style="--gc:#ffc83d"><span class="kvtrex" role="img" aria-label="T-Rex caminando"></span></div><div class="pt-b"><h3>🦖 T-Rex</h3><div class="pt-k">'+pill('Compañero','g')+' '+pill('Premium','r3')+' '+pill('10 💎 · o 3 💎 por 7 días','t')+'</div><p>Enorme: mide unas <b>3,7 veces</b> lo que un héroe. <b>Súper agresivo</b> (sale a buscar enemigos y muerde sin parar), pero de <b>paso firme y pesado</b> como un dinosaurio de verdad. Es <b>sólido</b>: ni tú ni los enemigos lo atraviesan (si lo empujas, se hace a un lado). Ruge al llegar y cuando pelea, y <b>cada paso hace vibrar la pantalla</b> (se puede apagar). Como tú, <b>choca con casas, murallas, árboles, agua y cuevas</b>: rodea los obstáculos y, si queda atrapado, aparece a tu lado. Su <b>vida y su energía</b> se ven en dos barritas sobre su cabeza, igual que las de las demás mascotas y las de tu montura. <b>🎨 Y el color lo eliges tú</b>: 12 colores listos o cualquier otro (en ✨ Habilidades y equipo de la mascota); cambia al instante y se guarda en tu dispositivo.</p><div class="pt-n"><span>❤️ <b>700</b></span><span>⚡ <b>260</b></span><span>⚔️ <b>44</b></span><span>🎯 <b>86</b></span></div></div></article></div>'+'<h3>Alquilar o comprar</h3>'+tbl(['','🕒 Alquilar','💎 Comprar'],[['Precio','3 💎 por 7 días','10 💎, para siempre'],['Renovar','Sí: +7 días cada vez (hasta 30 días juntos)','—'],['Si luego la compras','Conserva su nivel: pagas 10 💎 y es tuya','—'],['Habilidades y equipo','No','Sí (Templo y Herrero)'],['Vender, regalar o cambiar','No','Sí: mercado de oro, USDT, gemas, subasta y trato directo'],['Al terminar','Se retira sola del establo','—']])+note('Las mascotas alquiladas o compradas ocupan un lugar del establo (máximo <b>8</b>). El T-Rex solo se consigue en la tienda: no se puede inventar ni copiar, el servidor lo comprueba.')+'<h2 id="templo">🛕 Templo de las Bestias · 4 habilidades por mascota</h2>'+'<p>En el menú del héroe: <b>🎒 Inventario → 🛕 Templo</b> (también hay un botón 🛕 en cada mascota de la pestaña 🐾 Mascotas). Cada mascota comprada tiene <b>4 habilidades propias</b> que suben hasta el <b>nivel 5</b> pagando oro (incluye 3 % de impuesto). Cada habilidad pide un nivel mínimo de mascota, y <b>+4 por cada nivel que ya subiste</b> de esa misma habilidad.</p>'+tbl(['🦖 T-Rex','Qué hace','Nivel 1','Nivel 5'],[["🦷 <b>Mordisco aplastante</b>", "Más daño en cada mordida y más probabilidad de crítico (×2)", "+6 % de daño · 4 % de crítico", "+30 % de daño · 20 % de crítico"], ["📣 <b>Rugido ancestral</b>", "Ruge y aturde a los enemigos cercanos", "cada 24 s · aturde 1,8 s · 165 px", "cada 16 s · aturde 3 s · 225 px"], ["🦎 <b>Coletazo</b>", "Azota la cola: daño en área, cada vez más seguido", "cada 8,4 s · daño ×1,6 en área (120 px)", "cada 6 s · daño ×2,4 en área (120 px)"], ["🦶 <b>Pisotón sísmico</b>", "Hace temblar el suelo: gran daño en área y aturdimiento", "cada 18,5 s · daño ×2,35 · aturde 1 s · 120 px", "cada 12,5 s · daño ×3,75 · aturde 1 s · 160 px"]])+tbl(['Mascota','Habilidad 1','Habilidad 2','Habilidad 3','Habilidad 4'],[['🐕 Perro','🦴 Mordida fiel (daño)','🛡️ Pelaje curtido (vida)','💞 Lamer heridas (te cura)','🔊 Ladrido atronador (área)'],['🐺 Lobo','🐺 Colmillos de lobo (daño)','❄️ Piel de invierno (vida)','🌙 Aullido sanador (te cura)','🐾 Aullido de la manada (área)'],['🦅 Halcón','🦅 Garras afiladas (daño)','🪶 Plumaje fuerte (vida)','🍃 Viento de vida (te cura)','🎯 Picada letal (área)'],['🦉 Búho','🦉 Garras nocturnas (daño)','🌑 Plumaje de sombra (vida)','🎶 Canto sanador (te cura)','😱 Chillido sombrío (área)'],['🐴 Caballo','🐎 Galope (velocidad)','🧲 Cascos de hierro (vida)','🦵 Coz rápida (daño)','💨 Aliento largo (MP de la comida)'],['🐪 Camello','🏜️ Paso firme (velocidad)','📦 Joroba cargada (carga)','🛡️ Piel gruesa (vida)','💧 Oasis interior (MP de la comida)'],['🐎 Corcel oscuro','🌑 Galope oscuro (velocidad)','🦵 Coz sombría (daño)','🛡️ Armadura de sombra (vida)','💨 Resuello eterno (MP de la comida)']])+'<h3>Qué da cada tipo de habilidad</h3>'+tbl(['Efecto','Nivel 1','Nivel 5'],[["🗡️ Daño", "+7 % de daño", "+35 %"], ["❤️ Vida", "+9 % de vida máxima", "+45 %"], ["💞 Cura", "cada 31 s te cura 2,5 % de tu vida (si estás herido y está cerca)", "cada 19 s · 12,5 %"], ["💥 Ataque en área", "cada 22 s · daño ×1,9 (110 px)", "cada 14 s · ×3,1"], ["🐎 Velocidad (monturas)", "+1,2 % de velocidad al montarla", "+6 %"], ["💨 MP de la comida (monturas)", "+12 % al MP extra que te da la comida al montarla (tope total de +300 %)", "+60 %"], ["📦 Carga (camello)", "+8 de carga al montarla", "+40"]])+'<h3>Nivel de mascota que se necesita</h3><p>Para subir una habilidad al nivel 1, 2, 3, 4 o 5, la mascota debe tener al menos este nivel (máximo 30):</p>'+tbl(['','→ Nv 1','→ Nv 2','→ Nv 3','→ Nv 4','→ Nv 5'],[["Habilidad 1", "1", "5", "9", "13", "17"], ["Habilidad 2", "4", "8", "12", "16", "20"], ["Habilidad 3", "8", "12", "16", "20", "24"], ["Habilidad 4", "12", "16", "20", "24", "28"]])+'<h3>Costo en oro de cada nivel</h3>'+tbl(['Nivel','H1','H2','H3','H4','T-Rex H1','T-Rex H2','T-Rex H3','T-Rex H4'],[["Nv 1", "61.800 🪙", "92.700 🪙", "123.600 🪙", "185.400 🪙", "123.600 🪙", "185.400 🪙", "247.200 🪙", "370.800 🪙"], ["Nv 2", "185.400 🪙", "278.100 🪙", "370.800 🪙", "556.200 🪙", "370.800 🪙", "556.200 🪙", "741.600 🪙", "1.112.400 🪙"], ["Nv 3", "556.200 🪙", "834.300 🪙", "1.112.400 🪙", "1.668.600 🪙", "1.112.400 🪙", "1.668.600 🪙", "2.224.800 🪙", "3.337.200 🪙"], ["Nv 4", "1.648.000 🪙", "2.472.000 🪙", "3.296.000 🪙", "4.944.000 🪙", "3.296.000 🪙", "4.944.000 🪙", "6.592.000 🪙", "9.888.000 🪙"], ["Nv 5", "4.944.000 🪙", "7.416.000 🪙", "9.888.000 🪙", "14.832.000 🪙", "9.888.000 🪙", "14.832.000 🪙", "19.776.000 🪙", "29.664.000 🪙"]],[1,2,3,4,5,6,7,8])+note('Las habilidades viajan con la mascota: si la vendes, el comprador las recibe. El T-Rex cuesta el doble de entrenar. Las mascotas alquiladas no aprenden habilidades.')+'<h2 id="equipo-mascota">🛡️ Equipo de mascota · 4 piezas (solo el Herrero)</h2>'+'<p>Como el héroe, la mascota viste equipo, pero con <b>4 piezas</b>: <b>Casco</b> (vida), <b>Peto</b> (menos daño recibido), <b>Garras</b> (daño) y <b>Grebas</b> (velocidad). <b>Solo se fabrican con el Herrero</b> (Herrería → 🦖 Equipo mascota), con oro y materiales, y cuestan <b>mucho más</b> que las piezas básicas de los héroes. Se ponen y se quitan desde el 🛕 Templo, y <b>se pueden vender como todo lo demás</b> (NPC, mercado, subasta, USDT…). Con las 4 piezas puestas, el T-Rex lleva un aro brillante a sus pies, del color de su pieza de menor nivel.</p>'+tbl(['Pieza','Efecto','Mascota','Oro (con 3 % de impuesto)','Materiales'],[["<b>Casco de Hueso</b>", "+4 % de vida máxima", "Nv 1", "82.400 🪙", "⚙️ Hierro ×24 · 🟫 Piel de lobo ×30"], ["<b>Peto de Hueso</b>", "3 % menos daño recibido", "Nv 1", "123.600 🪙", "⚙️ Hierro ×36 · 🟫 Piel de lobo ×45"], ["<b>Garras de Hueso</b>", "+4 % de daño", "Nv 1", "98.880 🪙", "⚙️ Hierro ×29 · 🟫 Piel de lobo ×36"], ["<b>Grebas de Hueso</b>", "+3 % de velocidad", "Nv 1", "74.160 🪙", "⚙️ Hierro ×22 · 🟫 Piel de lobo ×27"], ["<b>Casco de Acero</b>", "+8 % de vida máxima", "Nv 6", "309.000 🪙", "⚙️ Hierro ×50 · 🥈 Plata ×14 · 🟫 Piel de lobo ×60"], ["<b>Peto de Acero</b>", "6 % menos daño recibido", "Nv 6", "463.500 🪙", "⚙️ Hierro ×75 · 🥈 Plata ×21 · 🟫 Piel de lobo ×90"], ["<b>Garras de Acero</b>", "+8 % de daño", "Nv 6", "370.800 🪙", "⚙️ Hierro ×60 · 🥈 Plata ×17 · 🟫 Piel de lobo ×72"], ["<b>Grebas de Acero</b>", "+6 % de velocidad", "Nv 6", "278.100 🪙", "⚙️ Hierro ×45 · 🥈 Plata ×13 · 🟫 Piel de lobo ×54"], ["<b>Casco de Mitril</b>", "+13 % de vida máxima", "Nv 12", "1.133.000 🪙", "🥈 Plata ×30 · 🥇 Oro en bruto ×12 · 💠 Mitril ×6 · 🟫 Piel de lobo ×100"], ["<b>Peto de Mitril</b>", "10 % menos daño recibido", "Nv 12", "1.699.500 🪙", "🥈 Plata ×45 · 🥇 Oro en bruto ×18 · 💠 Mitril ×9 · 🟫 Piel de lobo ×150"], ["<b>Garras de Mitril</b>", "+13 % de daño", "Nv 12", "1.359.600 🪙", "🥈 Plata ×36 · 🥇 Oro en bruto ×14 · 💠 Mitril ×7 · 🟫 Piel de lobo ×120"], ["<b>Grebas de Mitril</b>", "+9 % de velocidad", "Nv 12", "1.019.700 🪙", "🥈 Plata ×27 · 🥇 Oro en bruto ×11 · 💠 Mitril ×5 · 🟫 Piel de lobo ×90"], ["<b>Casco Dracónico</b>", "+19 % de vida máxima", "Nv 18", "4.120.000 🪙", "💠 Mitril ×24 · 💎 Diamante ×4 · 🐲 Escama de dragón ×6"], ["<b>Peto Dracónico</b>", "15 % menos daño recibido", "Nv 18", "6.180.000 🪙", "💠 Mitril ×36 · 💎 Diamante ×6 · 🐲 Escama de dragón ×9"], ["<b>Garras Dracónico</b>", "+19 % de daño", "Nv 18", "4.944.000 🪙", "💠 Mitril ×29 · 💎 Diamante ×5 · 🐲 Escama de dragón ×7"], ["<b>Grebas Dracónico</b>", "+13 % de velocidad", "Nv 18", "3.708.000 🪙", "💠 Mitril ×22 · 💎 Diamante ×4 · 🐲 Escama de dragón ×5"], ["<b>Casco Ancestral</b>", "+26 % de vida máxima", "Nv 24", "14.420.000 🪙", "💎 Diamante ×10 · 🐲 Escama de dragón ×18 · ❤️‍🔥 Corazón de dragón ×2"], ["<b>Peto Ancestral</b>", "21 % menos daño recibido", "Nv 24", "21.630.000 🪙", "💎 Diamante ×15 · 🐲 Escama de dragón ×27 · ❤️‍🔥 Corazón de dragón ×3"], ["<b>Garras Ancestral</b>", "+26 % de daño", "Nv 24", "17.304.000 🪙", "💎 Diamante ×12 · 🐲 Escama de dragón ×22 · ❤️‍🔥 Corazón de dragón ×2"], ["<b>Grebas Ancestral</b>", "+18 % de velocidad", "Nv 24", "12.978.000 🪙", "💎 Diamante ×9 · 🐲 Escama de dragón ×16 · ❤️‍🔥 Corazón de dragón ×2"]],[3])+note('Una pieza puesta viaja con la mascota si la vendes. Las mascotas alquiladas no usan equipo. Los héroes no pueden ponerse estas piezas.')+'<h2 id="mercado-mascotas">🏪 Mercado de mascotas (💎)</h2>'+'<p>Además del mercado de oro, la subasta, el mercado de USDT y el trato directo, hay un <b>mercado de mascotas en gemas</b> dentro de la Tienda de mascotas, donde vendes <b>cualquier mascota o montura tuya</b> que no sea alquilada (la que domaste, la que ganaste o la que compraste). Publicar cuesta el <b>3 %</b> del precio (no se devuelve), el comprador paga otro <b>3 %</b>, el anuncio dura <b>8 días</b> y puedes tener hasta 12. Se ve cuántas habilidades y piezas trae cada mascota.</p>'+'<h2 id="vibracion">📳 Pasos del T-Rex y vibración</h2>'+'<p>Cada pisada del T-Rex suena, levanta polvo y <b>sacude la pantalla</b>; en los celulares Android además <b>vibra</b>. Si te molesta, se apaga con el botón <b>📳 Vibración</b> de la ficha del T-Rex (menú 🐾 Mascotas) o del 🛕 Templo, y se queda guardado. El rugido y los pisotones usan el mismo interruptor.</p>'+note('Con gemas solo se vende el <b>T-Rex</b> (<a href="#/mascotas~premium">Tienda de mascotas</a>). Los demás compañeros se ganan en el <b>Establo</b> de cada ciudad (encargos del Maestro de animales) o venciendo a los guardianes de sus guaridas, y las monturas se doman con lazo. Comen <b>carne</b> (compañeros) o <b>pasto</b> (monturas) y se curan con hierbas medicinales. Ver <a href="#/objetos/comida">comida y pesca</a>.')
  +'<h2>☥ Niveles y Templo de Osiris</h2><p>Las mascotas y monturas suben hasta el <b>nivel 600</b> con la misma dificultad que las habilidades de los héroes (subir cuesta mucho más que antes). Cada nivel aumenta su ❤️ vida, su ⚔️ ataque y, sobre todo, su <b>⚡ energía</b>; además la montura <b>se agota mucho más lento</b> cuanto más nivel tiene (a nivel 600 gasta casi 6 veces menos).</p><p>Para entrenarlas existe el <b>Templo de Osiris</b>, un templo egipcio en la <b>esquina noreste</b> del mapa, opuesto al Templo de las Ocho Sendas. En su altar dejas a tu mascota o montura al cuidado de los sacerdotes y pagas una <b>ofrenda de oro por horas</b>:</p>'
+tbl(['Rito','Niveles','XP por hora','Ofrenda por hora'],[['🪲 Escarabajo Sagrado','1 – 150','600','5.000'],['🐺 Chacal de Anubis','120 – 330','2.400','50.000'],['☥ Osiris Eterno','270 – 600','9.000','250.000']])+'<p>Puedes elegir 1, 4 u 8 horas. La mascota se queda en el templo hasta terminar (tú sigues jugando) y vuelve con su XP; si la retiras antes recibe solo la XP del tiempo cumplido y no se devuelve el oro. Dentro del templo nada te ataca.</p>'
+note('Además existen <b>misiones de cadena</b> para conseguir al perro, el lobo, el halcón y el búho sin pagar: pruebas de escolta, caza y defensa en el mapa.')
  +note('<b>🗑️ Destruir:</b> en el menú 🐾 Mascotas (y en el 🛕 Templo) cada mascota tiene el botón <b>Destruir</b>; se confirma con un segundo toque y no se recupera. Las <b>alquiladas</b> no se pueden destruir y el equipo que lleve la mascota vuelve a tu mochila.');
};

/* ---------- Arte y fondos ---------- */
const DL=(f,n)=>'<a class="btn btn-sm dl" href="'+f+'" download>⬇ '+n+'</a>';
P.arte=()=>head('Arte y fondos','Arte original de Karavan Online. Toca una imagen para verla grande o descarga el fondo de pantalla.')
 +'<h2>Logo</h2><div class="logo-box"><img src="kv-logo.webp" alt="Logo de Karavan Online" width="1500" height="696" loading="lazy"></div><p>'+DL('kv-logo.webp','Logo (WebP con fondo transparente)')+'</p>'
 +'<h2>Fondos de pantalla</h2><div class="walls"><figure class="wall shot"><img src="kv-bg.jpg" alt="Fondo 16:9" loading="lazy"><figcaption>PC · 16:9 · 2400 × 1350</figcaption>'+DL('kv-bg.jpg','Descargar')+'</figure><figure class="wall shot"><img src="kv-bg-p.jpg" alt="Fondo vertical" loading="lazy"><figcaption>Móvil · vertical · 900 × 1948</figcaption>'+DL('kv-bg-p.jpg','Descargar')+'</figure></div>'
 +'<h2>Las cartas de los héroes</h2><div class="hgrid hg2">'+W.classes.map(c=>KV.heroCard(c.id)).join('')+'</div>'
 +'<h2>En PC, Android y iOS</h2><div class="gal g3">'+fig('kv-dev-pc.jpg','PC','Captura real del juego')+fig('kv-dev-and.jpg','Android','Captura real del juego')+fig('kv-dev-ios.jpg','iPhone y iPad','Captura real del juego')+'</div>'
 +'<h2>Lugares del juego</h2><div class="gal">'+fig('kv-places.jpg','Hoja de lugares','16 tierras y 12 cuevas, capturas reales del juego','wide')+'</div>'
 +'<h2>Música</h2><div class="note">🎵 <b>Caravana de Oro</b>, tema original de Karavan Online compuesto para esta web. Puedes silenciarla con el botón 🎵 de abajo a la derecha; recuerda tu elección.</div><p><audio controls preload="none" src="audio/karavan-caravana-de-oro.mp3" onerror="if(!this.dataset.f){this.dataset.f=1;this.src=\'karavan-caravana-de-oro.mp3\'}" style="width:100%;max-width:520px"></audio></p>';

/* ---------- Créditos ---------- */
P.creditos=()=>head('Créditos','Quién hizo qué')
 +'<p><b>Karavan Online</b> es un juego de Silk Games Studios, creado en República Dominicana.</p>'
 +'<h2>Original de Karavan Online</h2><ul><li>Logo, fondos de pantalla, cartas de héroe, capturas, música «Caravana de Oro» y textos de esta wiki.</li>'
 +'<li>Hombre lobo y gusanos gigantes: dibujados por Silk Games Studios con la paleta DawnLike.</li></ul>'
 +'<h2>Arte y código de terceros</h2><ul>'
 +'<li>Juego base y sprites: <b>Rogueworld</b> © 2021 Johnathan Fisher (Arcan), licencia MIT.</li>'
 +'<li>Tileset <b>DawnLike v1.81</b> de DragonDePlatino (personajes, animales, mascotas, minotauro, medusa, lamias y cocodrilo), paleta DawnBringer. Licencia indicada en OpenGameArt: CC-BY 4.0 (el README del pack dice CC-BY-SA 3.0).</li>'
 +'<li>Sprites de los héroes: <b>aveontrainer</b> (DeviantArt), descarga libre.</li>'
 +'<li>Iconos de comida, pociones, gemas, llaves, cofres, carcajes y bolsos: hoja de pixel art (autor y licencia por confirmar).</li>'
 +'<li>Tipografías Cinzel y Cormorant Garamond, servidas desde esta misma web (SIL Open Font License).</li></ul>'
 +'<h2>Los datos</h2><p>Los datos de la wiki (objetos, atributos, precios, mapas) se extraen directamente del juego en vivo, así que reflejan lo que hay dentro.</p>'
 +note('¿Algo no cuadra con lo que ves en el juego? Díselo al equipo en el chat global del juego: la wiki se vuelve a generar con cada versión.');

/* ---------- Novedades (de las notas de cada versión) ---------- */
NEWS.push(...[
  {v:625,ic:'💱',c:'#14f195',t:'Casas de cambio en los pueblos',s:'Tres puestos del mercado de cada pueblo ahora son casas de cambio: KARAVAN, BTC y USDT.',li:['💱 <b>Tres casas de cambio</b> en el mercado de cada pueblo de los continentes: ₿ BTC, ◎ KARAVAN (en el centro, con el logo del token) y 💵 USDT. Se reconocen por su letrero «CAMBIO».','🗣️ <b>Habla con el cambista</b>: párate frente al puesto y toca el botón «Cambista». Te explica cómo pagar gemas con ese método.','◎ <b>El cambista de KARAVAN</b> te lleva directo al mercado oficial de KARAVAN en Meteora, para que no compres otro token por error, te deja copiar la dirección oficial y abre la tienda de gemas con KARAVAN elegida.','🛡️ <b>Solo te guía</b>: nunca te pide tu frase secreta ni tus claves. Compara siempre la dirección del token antes de comprar. Mira <a href="#/kvcomprar~cambio">Cómo comprar KARAVAN › Casas de cambio</a>.','🎲 <b>No cambia</b>: los precios ni los paquetes de gemas.']},
  {v:624,ic:'🎁',c:'#14f195',t:'Bono de gemas al pagar con KARAVAN y logo en la tienda',s:'Pagar con KARAVAN ahora da gemas de más, y la pestaña de KARAVAN lleva el logo del token.',li:['🎁 <b>Bono de gemas con KARAVAN</b>: al pagar con KARAVAN recibes gemas de más sobre el paquete. El porcentaje lo ves en la pestaña ◎ KARAVAN de <b>Comprar gemas</b> y en el resumen antes de pagar. <b>El precio no sube</b>: pagas los mismos KARAVAN y recibes más gemas.','🔢 <b>Gemas enteras</b>: el bono se entrega en gemas enteras y lo que sobra (por ejemplo 0,30 💎) se guarda y se suma a tu próxima compra con KARAVAN.','📅 <b>El porcentaje puede cambiar</b>: el equipo lo sube en fechas especiales y eventos. Manda siempre lo que veas en la tienda al pagar. Mira <a href="#/kvpagar~bono">Pagar con KARAVAN › Bono de gemas</a>.','🖼️ <b>El logo de KARAVAN</b> en su pestaña de la tienda, para reconocerla de un vistazo.','🎲 <b>No cambia</b>: los precios ni los paquetes de gemas.']},
  {v:623,ic:'◎',c:'#14f195',t:'KARAVAN, primera opción al comprar gemas',s:'En la tienda de gemas, KARAVAN pasa al primer lugar, viene marcada y lleva la etiqueta «Recomendado».',li:['◎ <b>KARAVAN va primero</b>: en <b>Comprar gemas</b> la pestaña ◎ KARAVAN ahora está arriba, ocupa toda la fila y lleva la etiqueta «⭐ Recomendado». Después siguen 💵 USDT y ₿ BTC.','✅ <b>Viene marcada</b>: cuando el pago con KARAVAN está disponible, la tienda abre ya con KARAVAN elegida. Si prefieres USDT o BTC, tócalos y el juego respeta tu elección.','💬 El texto de ayuda de la tienda también recomienda pagar con KARAVAN.','🎲 <b>No cambia</b>: los precios, los paquetes, el bono de BTC ni la forma de cobrar. Si el pago con KARAVAN no está disponible o no está listo, la tienda se ve como antes.']},
  {v:622,ic:'🌋',c:'#ff7a45',t:'Los celestiales despiertan con las réplicas del Gran Temblor',s:'Desde la noche del terremoto (21 de julio de 2027) despierta un celestial cada mes, siempre a las 9:00 p. m. hora de RD.',li:['🌋 <b>Despiertan con el terremoto</b>: los centinelas del Zodíaco duermen hasta el Gran Temblor (21 de julio de 2027). La misma noche, a las 9:00 p. m. (hora de RD), la primera réplica despierta a <b>Leo</b>; desde ahí despierta <b>uno cada mes</b>, en el orden del zodíaco: Sagitario, Capricornio, Acuario, Aries, Tauro y Géminis, y vuelve a empezar.','🕘 <b>Siempre a las 9:00 p. m.</b>, hora de RD (la hora con más jugadores conectados). Cada celestial pelea durante 4 horas, hasta la 1:00 a. m. Diez minutos antes el juego avisa de que llega una réplica y, cuando despierta, la tierra tiembla un momento.','📅 <b>Fechas</b>: los primeros doce despertares están en la tabla de «Celestiales y dragones». Antes el calendario era «cada uno en el mes de su signo, desde mayo de 2027»; ya no.','🎲 <b>No cambia</b>: la vida de cada celestial, el sorteo del cofre mítica, los cofres raros y la experiencia, y que nadie recibe oro. Los dragones del mes siguen como siempre.']},
  {v:621,ic:'⚖️',c:'#ffb347',t:'Subir de nivel pesa más después del nivel 8',s:'Hasta el nivel 8 todo igual; después cada nivel cuesta más muertes, poco a poco, hasta el doble en el 620.',li:['⬆️ <b>Más muertes por nivel después del 8</b>: la XP que da cada enemigo baja un poco más cuanto más nivel tiene (+21 % en el nivel 20, +42 % en el 50, +58 % en el 100, +74 % en el 200, el doble en el 620). Hasta el nivel 8 queda como estaba.','📊 <b>Cuánto cambia</b>: al nivel 50 se llega con unas 23.000 muertes (antes 17.000), al 100 con unas 82.000 (antes 56.000) y al 620 con unas 1.279.000 (antes 699.000). A 6 muertes por minuto, un nivel del 620 cuesta unas 7,9 horas (antes 4,0).','🎯 <b>Lo que no cambia</b>: la XP que pide cada nivel, los premios de misiones, jefes y celestiales (siguen siendo una parte del nivel) y todo lo demás del juego. Los niveles que ya tienes se quedan.','📖 La tabla «Cuántas muertes cuesta cada nivel» de <b>Farmeo, oro y botín</b> trae los números nuevos.']},
  {v:620,ic:'🌠',c:'#b27bff',t:'Los celestiales del Zodíaco: un solo gigante para todos',s:'Cuando despierta Tauro, Leo o Sagitario es UN solo celestial del servidor: todos lo ven en el mismo sitio, con la misma vida, y lo pelean juntos.',li:['🌠 <b>Un solo cuerpo para todos</b>: Tauro, Leo y Sagitario despiertan en el Círculo Zodiacal del mapa principal. Todos los jugadores ven al celestial en el mismo lugar, con la misma barra de vida, las mismas fases y los mismos ataques. Lo que le haces baja la vida que ven todos los demás.','⚔️ <b>Lo manda el servidor</b>: el servidor decide a quién persigue, cuándo prepara una explosión y dónde cae. El círculo rojo de aviso aparece a la vez para todos los que están cerca; quien sale del círculo a tiempo no recibe el golpe. Si el servidor se reinicia, el celestial vuelve con la vida que tenía.','🛡️ <b>Daño verificado</b>: el servidor anota el daño de cada jugador y limita cuánto puede sumar por segundo. Así nadie puede falsear su parte y el sorteo es limpio.','🎲 <b>El premio no cambia</b>: al caer, el servidor sortea el cofre mítica entre los que pelearon (gana uno solo) y todos los demás que hicieron su parte reciben un cofre rara y experiencia. Nadie recibe oro. Para entrar al sorteo hay que haber hecho al menos el 0,2 % de la vida del celestial y llevar peleando desde 1 minuto antes de su caída; para recibir tu parte, al menos el 0,05 %.','🏔️ <b>Hrímland</b>: Aries, Géminis, Capricornio y Acuario siguen despertando como hasta ahora.']},
  {v:619,ic:'🎯',c:'#7fd1a0',t:'Nivel máximo 620: todo el juego, recalculado',s:'El juego está hecho para llegar al nivel 620, así que todo lo que pedía un nivel más alto se acomodó dentro de 620. Tu equipo viejo se convierte solo y ahora pide menos nivel, nunca más.',li:['🎯 <b>El nivel máximo es 620</b>: la barra de experiencia, las herramientas y los topes del servidor y de los mercados usan ahora 620. Subir un nivel cuesta lo mismo que antes: ≈ 29 muertes en Nv 1, ≈ 900 en Nv 100 y ≈ 1.420 en Nv 620.','🛡️ <b>Equipo y joyería</b>: los diez conjuntos de cada clase van de nivel 50 a 620 (los cuatro últimos pasan de 500, 700, 1.000 y 1.200 a 380, 460, 540 y 620) y el anillo, el amuleto y los pendientes van de nivel 10 a 620. Las piezas que ya tienes se convierten solas al entrar: conservan su rareza y sus estadísticas y piden menos nivel que antes.','🐉 <b>Dragones y Santuario</b>: los 8 dragones elementales despiertan entre los niveles 470 y 620 y los pisos de la Montaña de los Dragones van de Nv 35 a 620. El Castillo de Hielo de Valdrak llega a Nv 620.','🗡️ <b>Arma del Dragón Ancestral</b>: ahora pide nivel 620. Además arreglamos un error: esta arma épica podía desaparecer al guardar la partida.','⚖️ <b>Tu nivel</b>: si tu personaje estaba por encima de 620, queda en 620.']},
  {v:618,ic:'🎲',c:'#ffc83d',t:'Los jefes ya no sueltan oro y el botín grande se sortea',s:'Ningún jefe, dragón ni celestial suelta oro: sueltan objetos y experiencia. Y cuando cae un dragón del mes o un centinela del Zodíaco, el servidor sortea el premio grande entre los que pelearon: gana uno solo.',li:['🪙 <b>Sin oro de jefes</b>: los jefes de área, Empusa, Balor, el Segador de la Cripta, los jefes diarios, las guaridas de bestias, las hordas, los monstruos del Templo (Minotauro, Demonio del Submundo), los Hombres Lobo de Halloween y los dragones del mes ya no sueltan oro (la pantalla «Jefes de área» también lo dice). Siguen dando experiencia y objetos. El oro sale de vender equipo, misiones y comercio.','🎲 <b>Un solo ganador</b>: cuando cae un dragón del mes o un centinela del Zodíaco, el servidor sortea el botín grande entre los jugadores que pelearon. En el dragón se sortea el ❤️‍🔥 Corazón de dragón; en el centinela, un cofre mítica. Todos tienen la misma probabilidad y cada jugador cuenta una vez, aunque tenga varios personajes.','🎁 <b>Premio para todos los que pelearon</b>: experiencia (que ahora entrega el servidor) y las escamas en el dragón; en el centinela, además, un cofre rara. Hace falta haber hecho al menos el 0,05 % de la vida del jefe. Si estabas desconectado cuando cayó, igual te llega a tus entregas.','📢 <b>Aviso en el chat global</b>: al terminar el sorteo, el servidor anuncia quién ganó.','🛡️ <b>Daño solo dentro del evento</b>: el servidor solo acepta el daño al dragón o al centinela mientras dura su evento y deja de subir unos segundos después de la caída.','🌠 <b>Los centinelas del Zodíaco duermen hasta el Gran Temblor</b> (21 de julio de 2027): así los jugadores nuevos tienen tiempo de subir de nivel y de formar equipo. Desde esa noche despierta uno cada mes, a las 9:00 p. m. hora de RD, y pelea durante 4 horas (mira la entrada de la v622). Los dragones del mes siguen como siempre.']},
  {v:617,ic:'🐺',c:'#7fc8ff',t:'Los jefes del norte, cada uno con su dibujo y su nivel',s:'Los ocho jefes de Hrímland ya no se parecen a los de Sericia: cada uno tiene su dibujo, su tamaño y un nivel nuevo. Además arreglamos un cruce de eventos de febrero de 2027, un texto viejo de la pantalla de jefes y la portada que se quedaba sin imágenes cuando la memoria del navegador se dañaba.',li:['🐺 <b>Cada jefe, su dibujo</b>: Hrimthurs, Fenrir, el Rey Draugr, Surt, Níðhöggr, Hel, Jörmungandr y Ragnarök dejaron de compartir los dibujos de los jefes de Sericia. Cada uno tiene el suyo, con su color, y su tamaño: de 128 a 144 píxeles y, Ragnarök, de jefe de raid, 192.','📈 <b>Niveles nuevos</b>: Hrimthurs 300, Fenrir 340, Rey Draugr 380, Surt 420, Níðhöggr 470, Hel 520, Jörmungandr 570 y Ragnarök 620. Si aún no llegas a su nivel, el jefe sigue dormido y con su 🔒.','📅 <b>Eventos de febrero de 2027</b>: del 10 al 15 de febrero de 2027 coinciden Amor y Amistad y el Año Nuevo Lunar. Ahora el juego y el servidor eligen el mismo evento (Amor y Amistad) y las monedas del evento se cuentan donde corresponde.','👑 <b>Pantalla «Jefes de área»</b>: el oro que mostraba para los jefes era un número viejo y la bolsa decía 250k. Ahora dice lo que de verdad pagan (30.000 por el número del jefe, y Ragnarök seis veces eso) y la bolsa de 15k. Lo que pagan no cambió: se corrigió el texto.','🖼️ <b>Portada sin imágenes</b>: si la memoria guardada de tu navegador se dañaba, el sitio dejaba de mostrar logo, fondo y letras aunque todo estuviera bien en nuestro servidor. Ahora el juego se salta esa memoria, la limpia solo y carga todo desde internet.','🐲 <b>Wiki</b>: los dragones del mes ya salen con sus dibujos reales y los jefes del norte tienen su tabla en «Monstruos y jefes».']},
  {v:616,ic:'🛠️',c:'#ffc83d',t:'El juego abre más rápido y te dice por qué no conecta',s:'Arreglamos un trabajo repetido que frenaba el arranque (sobre todo en celulares y Chromebooks flojos) y la pantalla «Conectando con el reino…» ahora explica qué pasa y deja reintentar sin recargar.',li:['⚡ <b>Abre más rápido</b>: en nuestras pruebas el arranque bajó casi a la mitad (de unos 10 a unos 5 segundos en un navegador de pruebas) y la pantalla se congela menos al abrir. El mundo es exactamente el mismo. En tu aparato puede variar.','🔌 <b>«Conectando con el reino…» ahora te explica</b>: si no entra, te dice si no tienes internet, si el servidor está arrancando o lento, si tu red bloquea la conexión en vivo o si hay demasiadas conexiones desde tu misma red. «Reintentar» aparece a los 15 segundos y ya no recarga la página.','📸 Si te quedas en esa pantalla, mándanos una captura: la línea chica de abajo nos dice qué pasó.','🪙 <b>Venta de oro por KARAVAN</b>: queda cerrada por ahora y se abrirá más adelante. Objetos, mascotas, boletos y gemas siguen igual, y lo ya publicado se puede retirar. Mira las reglas en vigor en «Mercado entre jugadores y VIP».']},
  {v:615,ic:'🪙',c:'#14f195',t:'KARAVAN ya está en Solana, con candado y pool; premium gratis hasta el 27 de febrero',s:'El token existe y todo se puede verificar: dirección oficial, calendario del candado del equipo, pool de liquidez bloqueado y carteras. Además, todo el premium es gratis para todos hasta el 27 de febrero de 2027 y la portada estrena capturas reales del juego.',li:['🪙 <b>Token creado el 27 de diciembre de 2026</b>: dirección oficial, suministro fijo de 841.380.000.000.000 y llaves de creación y de congelar cuentas destruidas (dato del estudio; se comprueba en Solscan). Mira «Reparto, bloqueos y tesorería».','🔒 <b>Candado del equipo</b> en Jupiter Lock: nada hasta el 27 dic 2027; luego 10 % y otro 10 % cada 6 meses hasta el 26 jun 2032.','💧 <b>Pool de liquidez</b> en Meteora (KARAVAN / USDC), con la liquidez bloqueada para siempre y comisión del 2 %. Arrancó sin dólares: el dinero lo ponen quienes compran.','🎁 <b>Premium GRATIS para todos hasta el 27 de febrero de 2027.</b> Después se paga con KARAVAN. Mira «Premium gratis».','🛒 <b>Cómo comprar KARAVAN con SOL</b>: guía paso a paso (Phantom y Jupiter).','🖼️ <b>Ventana de transparencia</b> en el sitio (botón «Token KARAVAN · Transparencia») y portada nueva con capturas reales del juego.','ℹ️ <b>Qué cambió frente a lo anunciado antes</b>: el pool tiene 504.820.000.000.000 KARAVAN (otros 8.000.000.000 quedaron en la cartera Creador por un ajuste técnico), y la parte del equipo no se congeló «1 año»: está bloqueada con calendario (nada hasta el 27 dic 2027, luego 10 % cada 6 meses).','⚠️ Esto es información, no asesoría financiera ni legal. Nadie puede prometer un precio ni ganancias con KARAVAN.']},
   {v:614,ic:'🪙',c:'#14f195',t:'KARAVAN: suministro, reparto y carteras oficiales ya decididos',s:'La wiki publica la cifra del suministro, el reparto exacto y las carteras oficiales. El token todavía no está creado: se anunciará aquí con su dirección.',li:['🔢 <b>Suministro</b>: 841.380.000.000.000 KARAVAN, con 4 decimales. Cifra fija: al crear el token se destruirá la llave para crear más.','📊 <b>Reparto exacto</b>: 60 % pool bloqueado (504.828.000.000.000), 20 % equipo congelado 1 año (168.276.000.000.000) y 20 % eventos y marketing (168.276.000.000.000).','🏦 <b>Carteras oficiales</b>: creador, eventos y marketing, equipo y tesorería, con sus direcciones en la página «Reparto, bloqueos y tesorería». El proyecto solo usa las carteras publicadas ahí.','🖼️ El servidor ya entrega el logo y los datos del token, listos para que las wallets y los exploradores los muestren cuando el token exista.']},
  {v:613,ic:'🐾',c:'#ffc83d',t:'El héroe eres tú: mascotas que ayudan, hordas más justas y un juego más ligero',s:'Tu mascota pega cuando tú pegas y nunca más fuerte que tú; las hordas atacan en menor número y se rompen al caer el líder; y el juego trabaja bastante menos al transmitir.',li:['🐾 <b>Mascotas</b>: solo pegan a lo que tú golpeas (justo después de tu golpe, así hacen combo), se quedan a menos de unos 170 px de ti y ya no pelean solas. El botón de la mascota rota 3 posturas: 🎯 Apoya · 🛡️ Defiende · 🐾 Sigue.','⚖️ <b>Nunca más fuertes que el héroe</b>: cada golpe de la mascota vale como máximo la mitad de un golpe tuyo (sus habilidades, un golpe tuyo). Su daño sube con su nivel, su calidad, sus habilidades y tu propio equipo. Página «Mascotas y monturas».','📣 <b>Botón Orden</b>: tú lanzas los instintos de la mascota (o la 🎯 Marca: +10 % de tu daño al enemigo marcado durante 6 s). Los instintos ya no salen solos. En 🛡️ Defiende, la mascota absorbe el 15 % del daño que recibes (T-Rex 20 %) y lo paga con su vida.','🚩 <b>Hordas</b>: atacan a la vez 6, 7 u 8 según el enemigo (antes 10). Si abates al líder, la escuadra rompe filas: huyen unos 3,5 s y no llegan refuerzos en 5 s. El héroe decide cuándo romper la horda.','⚡ <b>Más ligero</b>: efectos, barras, letreros y luces se dibujan con muchas menos operaciones, las listas de monstruos activos ya no recorren los 10.500 del mapa, y si el equipo va lento a la resolución mínima el juego pasa solo al Modo TikTok. En la prueba de laboratorio el trabajo del procesador bajó entre un 10 % y un 30 % (en Modo TikTok, hasta un 30 %); en tu celular puede variar.']},
  {v:612,ic:'🪙',c:'#14f195',t:'Oro en el Mercado KARAVAN, compras por partes y el token en la portada',s:'Ahora puedes vender oro por KARAVAN con garantía del juego, y los compradores pueden llevarse solo una parte de un lote. La wiki lee las reglas en vivo del servidor.',li:['🪙 Nuevo: <b>vender oro</b> en el Mercado KARAVAN. El oro queda en garantía en el servidor desde que publicas y llega al comprador cuando su pago se ve en la cadena. Lote mínimo de 1.000 🪙 y tope diario de <b>1.000.000 🪙</b> por cuenta.','🧩 Nuevo: <b>compra por partes</b> en lotes de oro, gemas y boletos. Escribes cuánto quieres y ves el precio al instante; la compra mínima de fábrica es el <b>10 %</b> del lote y nunca queda un sobrante menor que el mínimo.','📡 La página <b>Mercado entre jugadores y VIP</b> trae ahora <b>las reglas en vigor hoy</b>, leídas en vivo del servidor: si el equipo cambia una regla, aquí se ve al instante.','🪙 La portada del juego estrena el <b>token KARAVAN</b> con el aviso de que pronto se listará, como una economía segura y anti-fraudes, y la sección <b>Token</b> con enlaces a esta wiki.','🔢 Arreglado: los lotes de más de 2.147 millones de oro ya no se desbordan al entregarse.','Mira la página <b>Mercado entre jugadores y VIP</b> (secciones «Vender oro», «Comprar solo una parte» y «Las reglas en vigor hoy»). Esto es información del juego, no asesoría financiera ni legal.']},
  {v:611,ic:'🧱',c:'#14f195',t:'Topes diarios y requisitos para vender',s:'Para cuidar la economía del juego, ahora hay topes diarios por cuenta y requisitos para vender en el Mercado KARAVAN.',li:['🧱 <b>Mercado de Gemas:</b> cada cuenta puede comprar hasta <b>10 💎 por día con oro</b> (las gemas de la tienda no cuentan).','🤝 <b>Trato directo:</b> hasta <b>100.000 🪙 por día</b> entregados por cuenta; para cantidades grandes están los mercados.','📤 <b>Enviar gemas</b> a otro jugador pide cuenta con <b>Nivel 6</b> y <b>3 días</b> de antigüedad.','🏪 <b>Vender en el Mercado KARAVAN</b> pide Plan Jugador, Nivel 6, 3 días de antigüedad, una wallet por cuenta y un máximo de publicaciones por día. Comprar solo pide el Plan Jugador.','🎯 Corregido: el <b>Combo Cazador</b> cuesta 6 💎 y el <b>VIP Jugador</b> 7 💎 en todos los textos del juego.','Mira las páginas <b>Mercado entre jugadores y VIP</b> y <b>Mercados y tiendas</b>.']},
  {v:610,ic:'🏪',c:'#14f195',t:'Mercado KARAVAN y pago con QR (en pruebas)',s:'El Mercado entre jugadores ya sabe cobrar en KARAVAN, de wallet a wallet y sin que el juego guarde tu dinero, con una comisión del 3 % para la tesorería. Viene apagado hasta que exista el token oficial.',li:['🏪 Nuevo <b>◎ Mercado KARAVAN</b> en el Mercado de la Seda (solo aparece cuando el equipo lo enciende): publica objetos, mascotas, boletos o gemas y cobra directo en tu wallet de Solana.','💰 Cada venta paga una <b>comisión del 3 %</b> en KARAVAN a la tesorería: el vendedor ve cuánto recibirá antes de publicar y el comprador firma <b>un solo pago doble</b> (97 % vendedor + 3 % tesorería).','📲 Los pagos con KARAVAN muestran un <b>código QR</b> para pagar con tu cartera del celular cuando juegas en la computadora.','🛡️ El servidor solo lee la cadena: no guarda llaves ni mueve dinero. Los pagos raros pasan a revisión del equipo.','🧪 Por ahora se prueba en la red de pruebas de Solana, sin dinero real. Mira la página <b>Mercado entre jugadores y VIP</b>.']},
  {v:608,ic:'◎',c:'#14f195',t:'Pago con KARAVAN (en pruebas)',s:'El juego ya sabe cobrar gemas en KARAVAN, pero viene apagado hasta que exista el token oficial.',li:['◎ Nueva pestaña <b>KARAVAN</b> en Comprar gemas (solo aparece cuando el equipo la enciende): cotización de 1 minuto, monto exacto, botón para abrir tu cartera de Solana y acreditación automática.','🧪 Por ahora se prueba en la red de pruebas de Solana, sin dinero real. KARAVAN todavía no está en circulación.','📖 La wiki explica cómo funciona el cobro y cómo se protege: página <b>Pagar con KARAVAN</b>.']},
  {v:607,ic:'⚡',c:'#14f195',t:'Modo TikTok y el token KARAVAN en la wiki',s:'Un modo ultra ligero para transmitir sin calentar el celular y una sección nueva con el plan del token KARAVAN.',li:['⚡ Nuevo <b>Modo TikTok</b> en ☰ › Opciones › Pantalla y HUD (o abre el juego con ?tiktok): dibujo a 1×, 30 cuadros fijos, efectos de magia más sobrios y barras menos frecuentes. En la prueba de laboratorio usa cerca de un 30 % menos procesador. Mira la página «Modo TikTok».','🪙 Wiki: nueva sección <b>Token KARAVAN</b> (en preparación): reglas, reparto y bloqueos, cómo se pagará, Mercado entre jugadores y VIP, y riesgos. KARAVAN todavía no está en circulación.','🏚️ Wiki: páginas nuevas de <b>La Caleta de San Braulio</b> (plantas, cofres, reliquias y misiones) y de <b>Mercados y tiendas</b> (Mercado de la Seda, carreta del Mercader, caja de la tienda y trato directo).']},
  {v:606,ic:'🛠️',c:'#bfeaff',t:'Arreglo del inicio de sesión',s:'La pantalla de entrada ya no puede fallar si el servidor responde muy rápido.',li:['Si el servidor respondía antes de que la página terminara de cargar, la pantalla de login podía no aparecer y parecía que el juego no entraba. Ahora el login espera a que la página esté lista.']},
  {v:605,ic:'🌟',c:'#ffd23a',t:'La Estrella de las Ocho Sendas',s:'El ataque cooperativo de party: una esfera de energía que carga tu grupo.',li:['Cualquier héroe de una party con otro cerca invoca la esfera con el botón 🌟 y los demás se suman. Mundo abierto, una vez cada 30 minutos por party.','La variedad es el poder: el primer héroe de cada clase aporta el 100 %, cada repetición de una clase solo un 8 %. La esfera carga como máximo 5 minutos y con las 8 clases el poder es el máximo.','Al caer hiere a todos los monstruos del radio con un porcentaje de su vida máxima (normales hasta 100 %, jefes hasta 25 %) y deja un cráter ardiente que sigue dañando.','Tiene su propia página: «La Estrella de las Ocho Sendas».']},
  {v:604,ic:'🔗',c:'#ff9d1c',t:'Combos y sinergias elementales',s:'Dos zonas de elementos distintos que se tocan crean una reacción.',li:['66 parejas entre los 11 elementos: 17 reacciones con dibujo propio (Tormenta de fuego, Vapor ardiente, Electrocución, Congelación, Lava y más), fusiones y resonancias.','Arma infundida: dentro de la zona de un aliado de tu grupo, tu arma se enciende 6 segundos con más daño.','Implosión del Arcano: un agujero negro que al terminar implota ×2.','Mira la página «Combos y sinergias».']},
  {v:603,ic:'🐾',c:'#ffc83d',t:'Instintos de mascota y afinidad',s:'Perro, Lobo, Halcón y Búho aprenden 3 instintos cada uno.',li:['Los instintos se desbloquean con el nivel de la mascota (Nv 30 · 90 · 160) y se activan solos en combate.','Afinidad mascota-héroe: cada mascota y montura se lleva mejor con unos héroes (★★ aliado, ★★★ vínculo), con bonos de daño, vida y velocidad.','12 efectos nuevos dibujados a mano; los demás jugadores ven tus instintos.']},
  {v:602,ic:'⚒️',c:'#ff6a3a',t:'14 hechizos nuevos: Enana Guerrera y Mercader',s:'Las dos clases llegan a 19 habilidades.',li:['Enana Guerrera (7 nuevos): Yunque ardiente, Muralla de runas, Brindis del clan, Martillo del trueno, Mortero enano, Coladas de magma y Gólem de la montaña.','Mercader (7 nuevos): Nube de especias, Red de seda, Cofre trampa, Granizo de vidrio, Carreta desbocada, Casa de té y Avalancha de oro.','El detalle de cada uno está en la página «Habilidades».']},
  {v:601,ic:'🏹',c:'#8be04a',t:'15 hechizos nuevos: Arquero y Caballero',s:'Llegan a 20 y 19 habilidades.',li:['Arquero (8 nuevos): Red de cazador, Flechas envenenadas, Trampa explosiva, Flecha del rayo, Flecha huracán, Halcón fantasma, Aguacero de flechas y Flecha celestial.','Caballero (7 nuevos): Filo giratorio, Muro de escudos, Carga de caballería, Espada de fuego, Lluvia de lanzas, Fortaleza y Juicio del rey.']},
  {v:600,ic:'✨',c:'#ff9ec7',t:'16 hechizos nuevos: Sanador y Monje',s:'Los dos llegan a 20 habilidades.',li:['Sanador (8 nuevos): Círculo sagrado, Pilar de luz, Cadenas de luz, Fuente de vida, Alas de luz, Sol sagrado, Gracia divina y Juicio final.','Monje (8 nuevos): Onda de chi, Palma de trueno, Loto de luz, Dragón de fuego, Tigre espectral, Postura de la montaña, Mil manos y Ascensión.']},
  {v:599,ic:'🌪️',c:'#b46bff',t:'17 hechizos nuevos: Mago y Druida',s:'Los dos llegan a 22 habilidades.',li:['Mago (7 nuevos, 10 con los de v598): Tormenta eléctrica, Grieta sísmica, Nube tóxica, Singularidad, Maremoto, Noche eterna y Lluvia de meteoros.','Druida: 10 hechizos nuevos (Raíces enredadas, Lluvia sanadora, Enjambre, Espinas gigantes, Tormenta de hojas y más).']},
  {v:598,ic:'🔥',c:'#ff7b7b',t:'Magia con efectos reales',s:'Bastón flotante, zonas que se quedan en el piso y tornado.',li:['El Mago, el Sanador y el Druida llevan su bastón flotando a su lado, con una gema que brilla según tu MP.','Zonas persistentes: Llamarada, Tornado y Ventisca del Mago se quedan en el suelo, dañan por pulsos a hasta 8 enemigos y dejan una marca que se desvanece.','Base de efectos con 11 elementos y más de 12 habilidades por héroe (Mayús+1…0 para la 13.ª en adelante).']},
  {v:597,ic:'⚔️',c:'#ffc83d',t:'Mascotas y monturas arregladas, magia sin MP y guardia gratis',s:'Arreglos grandes y un botón de guardia para los 8 héroes.',li:['Las habilidades que una mascota o montura gana por nivel (Nv 10 · 60 · 120 · 200) ya no se pierden al guardar.','Descarga mágica gratis: Mago, Sanador, Monje y Druida lanzan una descarga sin gastar MP cuando se les acaba (con menos daño y recarga más lenta).','🛡️ Guardia gratis para los 8 héroes (botón rápido o tecla B): recibes mucho menos daño unos 2 segundos, pero no puedes atacar y caminas más lento.','Tope a la recuperación de MP de las monturas con la comida.']},
  {v:596,ic:'🏚️',c:'#d8c9a0',t:'La Caleta de San Braulio y sus bodegas',s:'Un pueblo pesquero abandonado con 500 cofres enterrados.',li:['En la costa sur de Sericia hay una aldea abandonada; solo una casa tiene luz: ahí vive Marenka, la Última Pescadora.','Bajo la Casa del Muelle están las Bodegas de la Caleta: 4 plantas (Nv 25 · 35 · 45 · 50) con 500 cofres enterrados que se desentierran con E o el botón de acción.','Misiones únicas.']},
  {v:595,ic:'🌊',c:'#7ac8f0',t:'La costa de Sericia',s:'El muro de roca ahora es mar abierto.',li:['El muro de roca que rodeaba el continente es ahora mar abierto, con playa de arena y oleaje animado.','Ni jugadores ni monstruos entran al agua.','Lo que el Mercader gana vendiendo desde su carreta entra directo a la caja de su tienda.']},
  {v:594,ic:'🏦',c:'#ffc83d',t:'Caja de la tienda del Mercader',s:'La tienda compra solo con el oro de su caja.',li:['Para comprarles objetos o provisiones a los jugadores, el Mercader deposita oro en la caja de su tienda (🛒 Mi carruaje › Caja de la tienda) y la tienda paga solo con ese oro.','Si la caja está vacía o no alcanza, los jugadores no pueden venderle; la caja se guarda en su cuenta y puede retirarla cuando quiera.']},
  {v:593,ic:'🛒',c:'#e8a020',t:'La carreta del Mercader se estaciona',s:'El Mercader con Licencia deja su tienda en el mundo y sigue farmeando.',li:['Aparece un campamento con carpa, carreta y el letrero «TIENDA DE …» con su nombre; no se puede en ciudades.','Los demás jugadores van hasta la carreta y compran o venden objetos a los precios que fijó el Mercader (con el impuesto del 3 %).','El servidor mide la distancia: lejos de la carreta no se puede comprar ni vender.']},
  {v:592,ic:'🏛️',c:'#d8c9a0',t:'Mercado del Gremio de la Seda reorganizado',s:'Tres pestañas: Comercio, Servicios y Mercados.',li:['Comercio: la lista de mercancías (Seda, Especias, Jade, Té, Vidrio y Hierbas) con precio de compra y de venta y tu ganancia contra tu costo medio.','Servicios: Caravana, Espada y Reparar equipo.','Mercados: acceso al Mercado de jugadores, al de la Seda y al de Gemas.']},
  {v:591,ic:'🧰',c:'#bfeaff',t:'Mercados que ya no se quedan «Cargando…»',s:'Si el servidor tarda, el juego avisa y sigue intentando.',li:['El Mercado de la Seda y el Mercado de Gemas avisan si el servidor tarda y reintentan solos.','El servidor arma el listado por partes: un dato dañado ya no tumba todo el mercado.']},
 {v:589,ic:'📲',c:'#46a8ff',t:'App de Android (muy pronto)',s:'Estamos preparando la app oficial de Android, directa desde karavanonline.com. El juego en el navegador no cambia.',li:['La página de descarga ya existe: karavanonline.com/app.html (dice «Muy pronto» hasta que la app esté publicada).','Tu cuenta y tu personaje serán los mismos: solo cambia que abre a pantalla completa desde un ícono en tu pantalla de inicio.','Descarga la app solo desde nuestro sitio: nunca instales un APK de Karavan Online que te mande otra persona.','Si prefieres no descargar nada, ya puedes instalar el juego desde el navegador (Chrome ⋮ → Instalar aplicación; iPhone: Compartir → Añadir a pantalla de inicio).']},
 {v:588,ic:'🚪',c:'#e0a93b',t:'Todo se compra dentro de los locales',s:'El Mercader de la plaza ya no vende en la calle y la tienda de gemas ahora abre dentro del Canje.',li:['El Mercader de la plaza de cada pueblo ya no vende pociones ni antorchas: están en la 🧪 Botica, entrando por su puerta.','La 🛍️ Boutique (apariencias, trajes, VIP y planes) y la 🦖 tienda de mascotas premium solo abren dentro del 🎫 Canje. La ventana del Canje trae un botón directo a las mascotas premium.','Desde cualquier otro lugar esas pestañas muestran un aviso con el Canje más cercano.','El 💱 Mercado de Gemas del menú 💎 Gemas ahora solo abre dentro de su carpa.','Tu saldo de gemas, comprar gemas y transferir siguen en 💎 Gemas desde cualquier lugar.','Arreglo: en Tareas › Encargos la tarjeta «Caminante» (y otros encargos largos) ya no dice «undefined».']},
 {v:587,ic:'🔗',c:'#6fa8ff',t:'Entrar con Gmail (muy pronto)',s:'Estamos preparando el inicio de sesión con Gmail. Podrás entrar con tu Gmail o con tu usuario y contraseña: las dos formas llevan a la misma cuenta y al mismo personaje.',li:['Tu usuario y contraseña siguen funcionando igual.','Cuando esté activo, el juego te invitará a vincular tu Gmail (es opcional).','Si creas tu cuenta con Gmail, después podrás agregar un usuario y contraseña desde «Mi cuenta».']},
 {v:586,ic:'🔑',c:'#6fbf73',t:'Registro: tope de 5 por hora',s:'El tope de cuentas nuevas por hora desde una misma conexión sigue en 5, por seguridad. Lo que cambió es que equivocarte al escribir un dato ya no gasta ese cupo.',li:['Puedes corregir un dato y volver a intentar sin esperar: solo cuentan las cuentas que realmente se crean.','Si llegas al tope, el aviso dice cuántos minutos faltan.']},
 {v:585,ic:'🔑',c:'#6fbf73',t:'Crear cuenta sin bloqueos',s:'Crear una cuenta nueva ya no se bloquea por equivocarte al escribir un dato: antes, después de 5 errores quedabas una hora sin poder registrarte.',li:['Equivocarte al registrarte (correo sin arroba, contraseña corta, WhatsApp incompleto…) ya NO gasta tus cupos: corriges el dato y vuelves a intentar sin esperar.','Los intentos seguidos tienen un freno corto (unos minutos) y las cuentas realmente creadas tienen un tope por hora desde la misma conexión (5 por hora, como siempre).','Si te toca esperar, el aviso ahora dice cuántos minutos faltan, en vez de «intenta en una hora».']},
 {v:584,ic:'🏪',c:'#e0a93b',t:'Tiendas renovadas',s:'Todas las ventanas de tienda tienen el estilo nuevo, con su título y su botón de salida siempre a la vista. Y ahora las compras se hacen entrando al local.',li:['Las compras de los pueblos se hacen SOLO entrando a cada tienda (Gremio de la Seda, Armería, Herrería, Botica, Materiales, Gremio de Forja, Boutique, Gremio de Cazadores, Establo, Iglesia, Cocinero, mercados de Seda y Gemas y Posada): ya no hay botón rápido en la calle y la tecla E no abre el Mercado desde cualquier sitio.','Todas las ventanas de tienda (pueblos, Inframundo, islas y continente nórdico) tienen el estilo del menú: azul oscuro, borde dorado, título con el ícono de cada tienda, ✕ para cerrar y botón Salir fijo abajo.','Cada tienda tiene su toque (color e ícono propios) y cada región tiñe el marco: dorado en los pueblos, plateado en el Nórdico, violeta en el Inframundo y turquesa en las islas.','Botones ordenados: las acciones principales en dorado, las pestañas en píldoras y todo con scroll dentro de la ventana.','Arreglo: en el continente nórdico la ventana de Información y el Establo ya abren bien.']},
 {v:583,ic:'🎨',c:'#4f8fdc',t:'Todas las zonas con el mismo estilo',s:'Tienda, Sistema, Mascotas, Árbol de habilidades y la zona del GM ahora lucen igual que el menú renovado.',li:['Tienda (Gemas, Boutique, Negocio y Tienda de mascotas): tarjetas azul oscuro con borde dorado y pestañas y botones iguales a los del Inventario.','Sistema (Opciones, Caza y Avisos): botones, interruptores y paneles con el mismo estilo; en Caza las pestañas pasan de morado a azul y dorado.','Mascotas y habilidades de mascota: barras, tarjetas, selector de mascota y botones renovados.','Árbol de habilidades: fondo del reino, retrato redondo con tu nivel y tu nombre, y cabe completo en pantalla.','Zona del GM (solo para el maestro): menú, paneles y campos con el mismo estilo.']},
 {v:582,ic:'🏰',c:'#4f8fdc',t:'Menú renovado estilo MMORPG',s:'Un reino de fantasía detrás de los menús, tu personaje en un retrato con marco dorado y el inventario más limpio y ordenado.',li:['Fondo de reino de fantasía (castillos, montañas, flores y caminos de piedra) detrás de todos los menús; se ajusta a cada pantalla sin deformarse.','Retrato redondo de tu personaje con marco dorado, brillo suave, nivel y nombre bien visibles en todos los menús.','Inventario en dos paneles: personaje y equipo a la izquierda; buscador, filtros, páginas y casillas uniformes a la derecha.','Pestañas, botones y casillas con el mismo estilo azul oscuro y dorado.','La ventana de cada objeto sale centrada y con todos sus botones a la vista, también en celulares bajitos.']},
 {v:581,ic:'🔋',c:'#c9a24a',t:'Menos calor en el celular',s:'El juego gasta menos batería y los menús se manejan mejor en celulares.',li:['En pantallas táctiles el juego va a 30 cuadros por segundo por defecto; se cambia en ☰ › Opciones › Ahorro de batería.','Menos cálculo por cuadro: el mundo online, el mapa de la ciudad y los menús trabajan menos.','Boutique: la pestaña o filtro elegido ahora se ve dorado y legible.','Cuadro de detalle con margen: el texto ya no choca con el marco.','Celulares horizontales bajitos: botón de cerrar, pestañas, filtros de mochila y casillas de Objetos más grandes para el dedo.']},
 {v:580,ic:'🛠️',c:'#c9a24a',t:'Arreglo de retratos',s:'Corregido el aviso «sprite sin atlas» de la Elfa Druida y la Enana Guerrera.',li:['Las caras de las clases 7 y 8 ahora se leen de las hojas de héroes.','Menos trabajo en celulares con poca memoria.']},
{v:579,ic:'🧭',c:'#c9a24a',t:'Mar más grande',s:'Las islas están mucho más separadas: navegar es viajar.',li:['El mar es 3 veces más grande: más distancia entre islas y entre anillos.','Cruzar el mar con el Galeón toma cerca de 1 minuto; con el Bote, casi el doble.','El desgaste del casco se ajusta a la nueva distancia.','El mapamundi se ve igual que antes.']},
{v:578,ic:'⚓',c:'#c9a24a',t:'Puerto concurrido',s:'El puerto se llena con los ciudadanos y mercaderes del juego.',li:['Gente caminando y charlando por el muelle y la arena, con los mismos NPC de las ciudades.','Carpa de Botica y Comercio con mercader, estibadores cargando cajas y Capitanía.']},
{v:577,ic:'🛠️',c:'#c9a24a',t:'Casco del barco',s:'Los barcos se desgastan: reparar en el Astillero o quedan atracados.',li:['Casco 0–100 %: baja al navegar (más en aguas lejanas).','Con menos de 60 % el barco va más lento; a 0 % te remolcan al puerto y queda atracado.','Reparar en el Astillero con oro (según el barco).','Capacidad por barco: Bote 2 · Velero 5 · Carabela 15 · Galeón 50 (se muestra en el Astillero).','Puerto con marineros, red de pesca, barriles y Capitanía.']},
{v:576,ic:'⚓',c:'#c9a24a',t:'Puerto y botones dorados',s:'Muelle con arte nuevo, zonas del mar señaladas y botones dorados bien visibles.',li:['Puerto: arena con espuma, muelle de tablones, postes, cuerdas, cajas y faroles.','Mar: boyas y rótulos de zona; la Zona 2 muestra 🔒 si no tienes licencia.','Botones de combate y barra superior con marco dorado visible; ventanas del mar al mismo estilo.']},
{v:575,ic:'🎮',c:'#c9a24a',t:'HUD y ventanas MMORPG',s:'Botones de combate, mapa, mascotas y avisos con marco dorado.',li:['Botones de ataque, hechizos, botín y barra superior con el mismo estilo dorado.','Ventanas de Mapa y Mascotas y botones contextuales unificados.','La licencia de navegación ahora también se valida en el servidor.']},
{v:573,ic:'⛵',c:'#c9a24a',t:'Candado del mar',s:'Las islas de nivel alto y el alta mar piden licencia de navegación.',li:['Gratis: Costa de Jade y las islas de Nv 15–22 con tu Bote.','Licencia = VIP o Combo Cazador (la misma llave del Submundo).','Si vence en el mar: 24 h para volver al puerto; después quedas varado.','Si vence dentro de una isla de pago, vuelves al barco.']},
{v:572,ic:'👑',c:'new',t:'Menús estilo MMORPG fantasía',s:'Todos los menús del héroe estrenan marcos dorados, retrato del personaje, pestañas con brillo y el mundo del juego desenfocado detrás.',li:['Retrato del personaje con aro dorado en el encabezado','Pestañas azules con la activa en dorado brillante','Paneles con marco dorado y esquinas','Fondo con el mundo desenfocado','Botón de cerrar rojo con aro dorado']},
 {v:571,ic:'✨',c:'new',t:'Menús con estilo MMORPG',s:'Casillas, paneles y detalle de objetos con un estilo más moderno, y rejilla de iconos para el loot de la sesión.',li:['Casillas con brillo según la rareza y marcador dorado al seleccionar','Paneles con marcos más definidos y barras de desplazamiento a juego','Caza → Loot: rejilla de iconos con cantidades (oro, carne y objetos)','Detalle de objeto vacío con indicación clara']},
 {v:570,ic:'🎯',c:'new',t:'Caza con asistente completo',s:'El menú de Caza ahora tiene pestañas Sesión, Party, Asistente y Avisos, con loot automático por objeto.',li:['Sesión: suministros y botín con valor en oro, balance y ritmo por hora','Party: miembros, vida, si están cerca y XP recibida','Asistente: Curación (vida y maná) y Loot automático con rareza mínima','Toca un objeto visto para ignorarlo: se queda en el suelo y no se recoge solo']},
 {v:569,ic:'🗺️',c:'new',t:'Mapa más fluido y menú de Caza nuevo',s:'El mapa del mundo ocupa toda la pantalla y se mueve con suavidad; el menú de Caza se rediseñó.',li:['Mapa a pantalla completa (ya no queda debajo de los botones del juego)','Arrastre con inercia, zoom suave, doble toque para acercar y botón 🌐 para ver todo el mundo','Minimapa para saltar a cualquier parte del mundo','Menú de Caza nuevo: interruptores, fichas de loot, sesión con números grandes y estado de tu VIP']},
 {v:568,ic:'👑',c:'new',t:'Marcador de VIP y islas de caza',s:'Ahora ves cuánto te queda de VIP arriba de la pantalla, con avisos antes de vencer. Las islas de caza reaparecen más rápido y se probó la party dentro de ellas.',li:['Marcador 👑 VIP con días y horas; se pone naranja a los 3 días, rojo parpadeante a 1 día y a 1 hora','Aviso al vencer el VIP o la licencia (Submundo e islas altas)','Islas: los monstruos reaparecen a los ~2,5 min (antes 6 min)','Party en islas verificada: se ven entre sí y comparten XP']},
 {v:567,ic:'🎵',c:'fix',t:'Música de inicio y menos recargas',s:'La Caravana de Oro vuelve a sonar en la página de inicio (arranca con el primer toque) y el juego ya no se recarga solo por avisos de guardado perdidos.',li:['La música de inicio carga desde cualquier ruta y avisa si no hay archivo','El guardado en la nube reconoce tu propio aparato: sin recargas escondidas al volver a entrar','La pantalla de carga espera la sincronización antes de dejarte entrar','Todas las recargas del juego avisan su motivo']},
{v:566,ic:'📋',c:'new',t:'Informe de actualizaciones con imágenes',s:'Nueva página de la Guía con el resumen ilustrado de todo lo hecho de la v533 a la v565.',li:['Página «Informe de actualizaciones» en Más: mapamundi, islas, mar y astillero, gremios, mascotas, estabilidad, app instalable y Hrímland','Imágenes nuevas del mapamundi, las islas y los centinelas']},
{v:565,ic:'🐏',c:'mapa2',t:'Hrímland: los Cuatro Centinelas',s:'El continente nórdico despierta a sus cuatro celestiales del Zodíaco: Aries, Géminis, Capricornio y Acuario. Cada uno tiene su estatua y su altar en un rincón distinto de Hrímland, y puedes jurarle un Pacto con niveles.',li:['4 centinelas del Zodíaco nórdico con estatuas y altares repartidos (descúbrelos y quedan en tu mapa)','Pacto celestial: eliges a quién juras, subes su nivel con esquirlas y ganas bendiciones pequeñas pero permanentes','Esquirlas de los jefes de área, de monstruos cerca de cada altar y de los cofres del Zodíaco','Saga de 4 capítulos por celestial con ítems raros, épicos y legendarios','Mecánicas nuevas en los 7 jefes de área nórdicos: ventisca en abanico, zarpazos en cadena, maldición marcada, brasas, raíces, mitad vida mitad muerte y el anillo del mundo','Auroras boreales sobre Hrímland']},
{v:564,ic:'🏙️',c:'mapa',t:'Ciudades, mina y mapamundi pulidos',s:'Los edificios de las ciudades de las islas (mercado, posada, templo, herrería…) y la entrada de la mina se ven con tejados, ventanas encendidas, letreros y volumen.',li:['Edificios con tejado, puerta, ventanas con luz y letrero','Mina con marco de madera, rieles, carreta de mineral y farol','Mapamundi: sombra de las islas más suave y menos insignias que tapan nombres']},
{v:563,ic:'🏛️',c:'mapa',t:'Casas y monumentos rehechos',s:'Las 8 casas (piedra, paja, pagoda, tienda, palafito, barco, iglú, cabaña de nieve), los 36 monumentos, el templo, el faro, la calavera y el cráter se dibujan de nuevo, con degradados, texturas, ventanas con luz y mucho más detalle.',li:['Casas con ladrillos, tejas, paja, hielo y ventanas encendidas','Monumentos con volumen, brillos y detalles propios','Templo, faro, calavera, cráter, naufragio y ruinas nuevos']},
{v:562,ic:'🏝️',c:'mapa',t:'Interior de las islas en alta calidad',s:'Al desembarcar, la isla se ve pintada y detallada: costa con espuma, hierba y arena con textura, reflejos en el mar, y casas, templos, monumentos y árboles con luz, sombra suave y contorno fino.',li:['Terreno pintado en más resolución','Árboles nuevos: frondosos, palmeras, pinos, bambú, cactus y más','Casas y monumentos con volumen y contorno','Muelle de madera con sombra y clavos']},
{v:561,ic:'🏝️',c:'mapa',t:'Islas pintadas en el mapamundi',s:'Las islas del mapamundi ya no son cuadritos: se pintan con costa suave, relieve y espuma, y llevan su aldea, templo o monumento, árboles, campos y muelle con sombra y volumen.',li:['Misma forma y distribución real de cada isla','Terreno suavizado y pintado, como el mapa de los continentes','Objetos con sombra y volumen']},
{v:560,ic:'🏝️',c:'mapa',t:'Islas del mapamundi con su arte real',s:'Cada isla del mapamundi usa ahora el mismo arte que ves al desembarcar: su terreno, árboles, aldea, templo o monumento, camino, plaza y muelle.',li:['Forma y paisaje reales de cada isla, no un dibujo aparte','Aldea, monumento y muelle de su tema','Se arman poco a poco al abrir el mundo, sin trabar el juego']},
{v:559,ic:'🏝️',c:'mapa',t:'Las islas del mapamundi, con su temática',s:'Cada una de las 41 islas se dibuja ahora con su propio arte: sus casas, sus árboles, su monumento y su paleta, igual que cuando desembarcas.',li:['Arrozales, bosques de bambú, palmeras, minas, faros, cráteres, pantanos, naufragios, corales y cristales de hielo','Casas de cada estilo (pagoda, paja, piedra, tienda, palafito, barco, iglú)','El material de cada isla va en una insignia, y todo sigue en su coordenada exacta']},
{v:558,ic:'🗺️',c:'mapa',t:'El mapamundi ahora es un mapa antiguo',s:'El 🌍 Mundo se rehizo con estética de mapa antiguo: pergamino con manchas, marco de tinta, olas dibujadas a mano y orillas quemadas. Las 41 islas siguen en su sitio exacto.',li:['Pergamino, tinta y orillas quemadas con brasas','Serpiente marina y velero de adorno; rosa de los vientos nueva','Nombres de zona y títulos en tinta, sin cortarse']},
{v:557,ic:'🏰',c:'new',t:'Territorios de gremio: pueblito listo y planos más baratos',s:'Al reclamar un territorio, tu gremio recibe un pueblito amurallado ya construido (muralla, 4 torres, puerta, 2 casas y la Bandera). Reclamar ahora es un contrato con 4 casillas que debes marcar, y los planos cuestan 65 % menos.',li:['Planos de territorio: 3 / 7 / 16 💎 (pequeño / mediano / grande)','Muralla 1 💎 · Puerta 1 💎 · Torre 2 💎 · Casa 3 💎 (una vez por gremio)','El oro, el tributo y la vida de los muros no cambian; los territorios que ya existen conservan su tamaño']},
{v:554,ic:'🌍',c:'mapa',t:'Mapamundi nuevo: Sericia arriba, Hrímland abajo',s:'El botón 🌍 Mundo muestra ahora el mundo en vertical: la Ruta de la Seda arriba, el mar en medio con sus 41 islas y Hrímland abajo, cada continente con su forma original. Todo está en su ubicación exacta y entre isla e isla hay mar por explorar.',li:['Los dos continentes con su mapa real, sin girar ni deformar','El mar va de arriba (puerto de zarpe) a abajo (costa de Hrímland), con sus 6 zonas y hasta dónde llega cada barco','Ciudades, astilleros, puerto e islas en su coordenada exacta; «Tú» en tu casilla','Zoom hasta ver cada casilla, 🎯 te lleva a ti y la regla marca cuántos segundos de navegación hay']},
{v:553,ic:'🦖',c:'mascotas',t:'T-Rex nuevo y color a tu elección',s:'El T-Rex se rehízo en 3D: sólido y nítido, ya no cambia de color al recibir golpes y nadie lo atraviesa. Tú eliges su color: 12 listos o cualquiera. Además, todos los héroes caminan un 30 % más rápido.',li:['Cuerpo sólido: ni tú ni los enemigos lo atraviesan; si lo empujas, se hace a un lado','Camina un 25 % más rápido','Color a elección en ✨ Habilidades y equipo (o con el botón 🎨 Color de 🐾 Mascotas)','Héroes +30 % de velocidad; la nieve y el frío frenan menos']},
{v:539,ic:'🌊',c:'mapa1',t:'El mar sube hasta el Astillero',s:'La esquina sureste del mapa 1 es ahora costera. El 21 de julio de 2027 el Gran Temblor hará subir el agua hasta el Astillero del Desierto.'},
{v:537,ic:'⚓',c:'mapa1',t:'Puertos pesqueros con astillero',s:'Dos aldeas nuevas con su astillero: Puerto Espejismo (desierto, junto a una laguna escondida) y Puerto Escarcha (fiordo nórdico, con muelle sobre el lago). Con aldeanos, botes, redes, humo y presagios. La app instalada ahora abre mucho más rápido.'},
{v:536,ic:'🌋',c:'mapa1',t:'El Astillero del Desierto',s:'Nuevo lugar al sur-este del mapa, en los Cañones Malditos: Maese Brandr prepara barcos porque se acerca un gran temblor. El Gremio de Cazadores tiene una cadena de Presagios que te lleva hasta allí.'},
{v:535,ic:'⚓',c:'mapa1',t:'Encargos del Astillero',s:'Nuevos encargos diarios te llevan al Astillero (pestaña de la Herrería): conoce los barcos, aporta materiales y construye el tuyo antes de que se abra el mar el 21 de julio de 2027.'},
{v:532,ic:'🪦',c:'mapa2',t:'Escenarios en pixel art',s:'Tumbas, picos de hielo, costillares, obeliscos de lava y velas dibujados en el estilo del juego, a la escala del héroe.'},
{v:531,ic:'🏰',c:'mapa2',t:'Escenarios temáticos de jefes',s:'Cada jefe tiene su propio entorno: el castillo de Valdrak es un cementerio de sangre, tumbas y ataúdes; el oso, una caverna de hielo y garras; el dragón de huesos, una montaña de costillas y nidos.',li:['Valdrak: 8 zonas (puente, patio-cementerio, armería, capilla de sangre, biblioteca, torre lunar, catacumbas, trono)','Arenas con círculo ritual, murciélagos, lápidas, costillares y lava','Los 8 jefes del norte con su zona: glaciar, cadenas del lobo, túmulos, forja de Surt, raíces, Niflheim, serpiente y Ragnarök']},
{v:530,ic:'📏',c:'mapa2',t:'Ancestrales más chicos',s:'Los jefes ancestrales (osos, murciélagos y bestias de piedra) ya no pasan el tamaño de la Banshee.',li:['Tope de tamaño = Banshee','Los rangos bajos no cambian']},
{v:529,ic:'📏',c:'mapa2',t:'Tamaños del norte ajustados',s:'Los monstruos nórdicos ya no se ven gigantes: vampiros del tamaño de un héroe, osos 1,5 veces, dragones 1,7 veces y los jefes del tamaño de la Banshee.',li:['Vampiros = héroe','Osos x1,5 · lobos x1,2','Dragones y serpiente x1,7','Jefes = Banshee']},
{v:528,ic:'🐻‍❄️',c:'mapa2',t:'Oso y lobo atacan con embestida',s:'El oso polar vampiro y el lobo de escarcha ahora se lanzan hacia ti y se agrandan un poco al morder o zarpear.',li:['Embestida corta en la dirección del golpe','Se nota cuándo te van a pegar']},
{v:527,ic:'❄️',c:'mapa2',t:'Aliento de hielo animado',s:'Cuando el Dragón de Escarcha prepara su aliento, abre la boca y lanza el soplo helado con su pose de ataque.',li:['Pose de aliento mirando al lado donde apuntas','Aviso antes del golpe, igual que antes']},
{v:526,ic:'🐉',c:'mapa2',t:'Dragón de Escarcha con sprite propio',s:'El dragón de hielo del Santuario ahora usa su arte original (frente, costados y espalda) en lugar del dragón recoloreado.',li:['Alas y escamas de cristal de hielo','Se ve igual en el combate y en el mapa']},
{v:525,ic:'🐻‍❄️',c:'mapa2',t:'Pieles, garras y colmillos del norte',s:'Los osos polares sueltan Piel de oso polar y Garra polar; los lobos de escarcha y los lobos del mapa 1 sueltan Piel de lobo y Colmillo de lobo. Íconos nuevos más detallados.',li:['Piel y colmillo de lobo también en el mapa 1','Se comercian entre jugadores','Drops de ~10 a 14%']},
{v:523,ic:'⚖️',c:'mascotas',t:'Mascotas y monturas: misma dificultad que los héroes',s:'La XP por hora de los ritos de mascotas ahora es exactamente la de los héroes (antes era 1,2 a 2,5 veces mayor). Subir una mascota cuesta lo mismo en tiempo que subir una skill.',li:['Ritos: 240 / 1.476 / 7.440 XP por hora','La ofrenda sigue un 12% más cara']},
{v:522,ic:'🐴',c:'mascotas',t:'Templo de Osiris: dos altares separados',s:'El templo ahora tiene el Altar de Compañeros (izquierda) y el Altar de Monturas (derecha), cada uno con su cartel. Se entrenan por separado y a la vez.',li:['Un botón distinto según el altar al que te acercas','Cada altar lista solo su tipo de animal']},
{v:521,ic:'☥',c:'mascotas',t:'Templo de Osiris: compañero y montura a la vez',s:'Ahora hay dos altares: puedes entrenar un compañero y una montura al mismo tiempo (antes solo uno de los dos).',li:['Un compañero + una montura en simultáneo','Cada uno con su temporizador y su botón Retirar','Tus entrenamientos en curso se conservan']},
{v:520,ic:'🐻',c:'mapa2',t:'Oso y Lobo de Escarcha en Hrímland',s:'Dos nuevas criaturas animadas del norte: el Oso Colmillo de Sangre (nivel 560) y el Lobo Vampiro de Escarcha (nivel 340), con ciclo de caminata en las 4 direcciones.',li:['Lobos en zonas medias, osos en zonas altas','Animación coherente al caminar','Aparecen solo en el continente nórdico']},
{v:519,ic:'💎',c:'mercado',t:'Vender por gemas en el Mercado del pueblo',s:'Objetos, mascotas y monturas se pueden publicar en gemas (máx. 100.000). El vendedor recibe el 95%.',li:['Casilla Cobrar en gemas al publicar','Precio 💎 en lista y compra','Comisión 5% al vendedor']},
{v:518,ic:'🧰',c:'mapa2',t:'Retos del Tesoro: cofres y llaves difíciles',s:'Cada isla tiene 2 retos difíciles (contrarreloj, duelo sin pociones, racha, cazarrecompensas, mapa del tesoro, presa rara, supervivencia). El premio es un cofre o una llave por probabilidad, nunca oro.',li:['7 tipos de reto con reglas duras','Premio por probabilidad (2,5% a 30%)','Reliquias Nv 125+ en cofres altos']},
{v:516,ic:'🗝️',c:'misiones',t:'Sagas del norte: XP y llaves',s:'Los encargos de saga dan 8 veces más XP y las misiones grandes dan llaves de cofre cada vez mejores hasta Ragnarök. El oro es el de un encargo normal.',li:['Sagas con 8x XP','Llaves de cofre hasta Mítica','Marca ⚔️ Saga']},
{v:514,ic:'🐺',c:'jefes',t:'Hrímland: sagas y el Devorador de Mundos',s:'Lugares con nombre nórdico, un personaje y una saga de misiones por ciudad, historia por región y Ragnarök como jefe de raid casi invencible.',li:['24 lugares con nombres nórdicos','Saga de misiones por ciudad','Ragnarök: 250M de vida, 5 fases, enfurecimiento a los 25 min, respawn 2 h']},
{v:513,ic:'🧭',c:'mapa',t:'Hrímland: geografía y ciudades con exploración',s:'Fiordos, lagos helados y puentes de hielo; mapa abierto con relieve, bosques, picos y ciudades amuralladas; ciudades de la ruta marítima con calles que serpentean y barrios dispersos.',li:['Fiordos y lagos helados en el mundo nórdico','Mapa abierto con relieve y ciudades amuralladas','Ciudades de la ruta marítima orgánicas, no en filas']},
{v:512,ic:'❄️',c:'new',t:'Hrímland con ciudades propias',s:'Las 8 ciudades del continente ártico tienen distribución y monumento únicos, y las zonas de caza arte nuevo.',li:[]},
{v:511,ic:'🏪',c:'fix',t:'Mascotas solo en el Mercado del pueblo',s:'Se quitó el mercado de mascotas del menú: mascotas y monturas se compran y venden únicamente en el Mercado del pueblo.',li:[]},
{v:509,ic:'☥',c:'new',t:'Habilidades de mascota por entrenamiento',s:'Las habilidades de mascota ya no se compran: se descubren entrenando en el Templo de Osiris. El entrenamiento cuesta 12% más que el de los héroes.',li:[]},
{v:508,ic:'🐴',c:'new',t:'Monturas más resistentes',s:'Al subir de nivel, las monturas ganan agilidad, resisten más sin agotarse y recuperan energía mientras corren. Se quitó la pestaña Templo del menú.',li:[]},
{v:507,ic:'🏝️',c:'new',t:'Islas con arte nuevo',s:'Las 41 islas tienen casas temáticas, un monumento único, decoración propia y costas con espuma.',li:[]},
{v:506,ic:'🛡️',c:'fix',t:'Cerco en todas las zonas',s:'Hordas y cazadores de evento también te rodean en orden: 8 casillas y 2 de reserva.',li:[]},
{v:505,ic:'🛡️',c:'fix',t:'Cerco con reservas',s:'8 monstruos rodean al héroe y 2 esperan cerca; al morir uno, el reserva ocupa su casilla al instante.',li:[]},
{v:504,ic:'⚡',c:'fix',t:'Mucho más rápido',s:'Optimización general: el juego solo procesa las criaturas cercanas, menos carga en el HUD y sin desenfoques pesados. Más fps y menos calor.',li:[]},
{
"v": "v503",
"ic": "🗺️",
"c": "#bfeaff",
"t": "Sericia y Hrímland",
"s": "Los dos continentes ya tienen nombre",
"li": [
"El primer continente (Mapa 1) se llama Sericia, la Tierra de la Seda.",
"El Continente Perdido se llama Hrímland, la Tierra de la Escarcha.",
"Entre ambos, la Ruta Marítima: 41 islas en 6 mares, de Nv 15 a Nv 60."
]
},
{
"v": "v502",
"ic": "🏛️",
"c": "#ffd0a0",
"t": "Arenas de los jefes ancestrales",
"s": "Salas de combate propias, con escolta por oleadas",
"li": [
"El último piso de las cuevas ancestrales tiene una arena circular con pilares de cristal, braseros, círculos rúnicos y huesos gigantes.",
"El Vampiro tiene su trono y el Esqueleto su calavera gigante.",
"Los jefes llaman refuerzos al bajar de 75%, 50% y 25% de vida."
]
},
{
"v": "v501",
"ic": "🔋",
"c": "#bfeaff",
"t": "Menos calor y más fluidez",
"s": "El juego ya no recalienta el celular",
"li": [
"Se dibuja con menos píxeles en celulares de pantalla densa: se ve igual y exige mucho menos.",
"Después de 6 minutos seguidos pasa a 30 cuadros por segundo para no calentarse ni trabarse."
]
},
{
"v": "v500",
"ic": "🧱",
"c": "#bfeaff",
"t": "Colisiones entre mobs",
"s": "Los mobs ya no se amontonan ni se atraviesan",
"li": [
"Cada mob ocupa su lugar: ninguno pasa a través de otro, y los grandes ocupan más espacio.",
"Alrededor del héroe se forma el cerco de 8 y el resto espera afuera.",
"El sistema de combate no cambia."
]
},
{
"v": "v499",
"ic": "🛡️",
"c": "#bfeaff",
"t": "Cerco con mobs gigantes",
"s": "Los mobs grandes ya no se montan unos sobre otros",
"li": [
"Los mobs grandes (dragones, osos y vampiros ancestrales) ocupan más espacio: forman el cerco a mayor distancia y no se atraviesan entre sí.",
"Se mantiene el cerco de 8 con reserva afuera. El combate no cambia.",
"Los dragones y los jefes ancestrales se ven más chicos y ya no tapan la pantalla."
]
},
{
"v": "v498",
"ic": "🔥",
"c": "#ffd0a0",
"t": "Cueva de los Dragones y cofres del tesoro",
"s": "Dragones de fuego en 4 colores y 100 cofres en las cuevas del Ártico",
"li": [
"Cueva de los Dragones de Ascuas (10 pisos): rojo, dorado, azul y obsidiana. Los pisos finales, Nv 500, son zona de farmeo.",
"Los dragones lanzan aliento de fuego; el Dragón de Ascuas del mundo abierto ahora es Nv 380.",
"100 cofres repartidos por las cuevas, con 10.000 a 25.000 de oro y objetos poco comunes, raros o épicos. Quedan vacíos tras abrirse."
]
},
{
"v": "v497",
"ic": "🐉",
"c": "#bfeaff",
"t": "Serpientes y dragones en el Ártico",
"s": "Dos mobs nuevos en el mundo abierto del Continente",
"li": [
"Serpiente Glacial (Nv 300): zonas medias del Ártico.",
"Dragón de Ascuas (Nv 520): zonas profundas, poco frecuente."
]
},
{
"v": "v496",
"ic": "🐻",
"c": "#bfeaff",
"t": "Los 3 Ancestrales del Ártico",
"s": "Tres jefes diarios con su cueva, montaña y castillo",
"li": [
"Ursathor, Oso Ancestral (Nv 350): Caverna del Oso, 30 pisos. Botín Nv 250, botas Nv 200 y Mochila de 270 espacios.",
"Skelethrax, Dragón de Huesos (Nv 425): Montaña de 45 pisos. Botín Nv 475, sombrero Nv 475 y Mochila de 270 espacios.",
"Valdrak, Rey Vampiro Ancestral (Nv 620): Castillo de Hielo, 30 pisos. Botín Nv 500, coraza Nv 500 y Mochila Real de 340 espacios.",
"Cada jefe está protegido por su especie, con rangos de color. En algunos pisos los ataques drenan maná.",
"Cada jefe vuelve a las 24 horas de caer."
]
},
{
"v": "v495",
"ic": "⚔️",
"c": "#bfeaff",
"t": "Ciudades vikingas del Ártico",
"s": "Las 8 ciudades del Continente, con estilo nórdico",
"li": [
"Casas y tiendas de madera oscura con tejados nevados, calles de nieve y escudos vikingos en las casas.",
"Nuevos nombres: Puerto Drakkar, Hrafnheim, Fortaleza Valgrim, Salón de Valhalla, Valle de Jotunheim, Skaldburgo, Niflheim y Refugio de Ragnarök."
]
},
{
"v": "v494",
"ic": "🏛️",
"c": "#bfeaff",
"t": "Templos del Ártico",
"s": "Los templos de Hrímland, en versión helada",
"li": [
"Templo de la Aurora Boreal: entrenamiento de habilidades de héroe, con arte helado.",
"Templo del Lobo Blanco: entrenamiento de mascotas y monturas.",
"Ambos mantienen las mismas reglas que en el Mapa 1."
]
},
{
"v": "v493",
"ic": "🕳️",
"c": "#bfeaff",
"t": "Cuevas y zonas malditas del Ártico",
"s": "Las cuevas del Continente ahora tienen criaturas y nombres helados",
"li": [
"Las cuevas de Hrímland se llenan de los mobs árticos, con un Guardián de nivel alto al fondo.",
"Las zonas malditas también cambian: Cementerio Helado, Valle de los Espectros, Nido de Vampiros y más."
]
},
{
"v": "v492",
"ic": "🧛",
"c": "#bfeaff",
"t": "Mobs árticos: niveles 125 a 585",
"s": "10 criaturas nuevas en Hrímland, el Continente Perdido",
"li": [
"Vampiro Errante (125), Espectro de Escarcha (150), Banshee Helada (185), Cíclope de la Tundra (225), Elemental de Hielo (275).",
"Vampiro de la Guardia Gélida (335), Yeti de las Cumbres (400), Troll de Hielo (470), Oso Vampiro Polar (530), Conde Vampiro Ancestral (585).",
"Sueltan equipo común de nivel 60 a 110, según el nivel del mob."
]
},
{
"v": "v491",
"ic": "🌍",
"c": "#bfeaff",
"t": "Continente Perdido: mundo ártico (beta)",
"s": "Un clon del Mapa 1 en versión ártica, con 8 ciudades nuevas",
"li": [
"Desde la Costa Helada, el botón 🌍 Entrar al Continente abre el mundo ártico: mismo arte y mismas tiendas del Mapa 1, con 8 ciudades en otros lugares.",
"Tu posición del Mapa 1 queda guardada aparte; el botón 🌍 Volver al Mapa 1 te devuelve.",
"Es una beta: los mobs, cuevas y sprites árticos se irán cambiando en las próximas versiones."
]
},
{
"v": "v490",
"ic": "🏙️",
"c": "#ffd666",
"t": "Continente Perdido: 8 ciudades árticas",
"s": "Ciudades seguras con todas las tiendas del mapa 1",
"li": [
"8 ciudades nuevas: Puerto Drakkar, Hrafnheim, Fortaleza Valgrim, Salón de Valhalla, Valle de Jotunheim, Skaldburgo, Niflheim y Refugio de Ragnarök.",
"Cada una tiene Herrería, Armería, Botica, Materiales, Posada, Establo, Iglesia, Almacén, Cocinero, Gemas y más: pisa la puerta y aparece el botón.",
"Se entra desde la tarjeta de la Costa Helada. Son zonas seguras, sin monstruos."
]
},
{
"v": "v489",
"ic": "🏛️",
"c": "#9ad0f0",
"t": "Continente Perdido: Glaciar y Ruinas",
"s": "Dos zonas más, Nv 62 a 70",
"li": [
"Glaciar de los Ecos (necesitas 🏮 Linterna de aurora): espectros, gólems de hielo y el Eco Primigenio.",
"Ruinas Congeladas (necesitas 🔩 Aleación del Umbral): una ciudad antigua bajo el hielo y el Rey Dormido.",
"Materiales nuevos: 🧊 Eco de glaciar y 🏛️ Reliquia congelada. Se entra desde la tarjeta de la Costa Helada."
]
},
{
"v": "v488",
"ic": "🦣",
"c": "#8ad0ff",
"t": "Continente Perdido: Tundra Profunda",
"s": "Primera zona interior, Nv 60 a 66",
"li": [
"Con la 🧭 Brújula del continente (Forja de la Ruta) puedes cruzar de la Costa Helada a la Tundra Profunda.",
"Yetis, mamuts, lobos de ventisca y el Rey de la Tundra. Misión repetible.",
"Materiales nuevos: 🦣 Colmillo de mamut y 🐺 Piel de yeti."
]
},
{
"v": "v487",
"ic": "🧊",
"c": "#bfeaff",
"t": "Continente Perdido: la costa",
"s": "Primer desembarco ártico, Nv 60 a 66, y Forja de la Ruta",
"li": [
"Con la 🗝️ Llave de hielo (Isla Puerta Helada) puedes desembarcar en la costa de Hrímland.",
"Campamento con jefe Mamut Ancestral y misión repetible.",
"Forja de la Ruta: mezcla materiales de varias regiones y crea 🔩 Aleación del Umbral, 🧤 Traje polar, 🏮 Linterna de aurora y 🧭 Brújula del continente (comerciables).",
"El resto del continente se abrirá en próximas versiones."
]
},
{
"v": "v486",
"ic": "🧊",
"c": "#7ac8f0",
"t": "Hielos del Umbral: 6 islas más",
"s": "Anillo 6 (último): tundra, ballenas, aurora y cristal, Nv 54 a 60",
"li": [
"Nuevas islas a pie: Escarcha, Ballena, Aurora, Ventisca, Cristal y Puerta Helada (necesitas un Galeón).",
"Nieve cayendo, pinos helados, cuevas de cristal y el guardián de la puerta a Hrímland.",
"Con esto quedan las 41 islas completas.",
"6 materiales nuevos: ❄️ Cristal de escarcha, 🦴 Hueso de ballena, 🌌 Luz de aurora, 🧥 Cuero polar, 💎 Cristal puro, 🗝️ Llave de hielo."
]
},
{
"v": "v485",
"ic": "⚓",
"c": "#5a8a8a",
"t": "Cementerio de Barcos: 7 islas más",
"s": "Anillo 5: naufragios y fantasmas, Nv 46 a 54",
"li": [
"Nuevas islas a pie: Naufragio, Calavera, Ancla, Faro Fantasma, Coral Negro, Sirena y Kraken (necesitas una Carabela o mayor).",
"Cada isla tiene su jefe, su NPC con misión repetible y su material propio.",
"7 materiales nuevos comerciables: 🪵 Madera podrida, 💀 Hueso pirata, ⚓ Ancla maldita, 👻 Luz espectral, 🪸 Coral negro, 🧜 Escama de sirena, 🦑 Tinta de kraken."
]
},
{
"v": "v484",
"ic": "🌋",
"c": "#e8541c",
"t": "Mares de Fuego: 7 islas más",
"s": "Anillo 4: volcanes y desierto, Nv 38 a 46",
"li": [
"Nuevas islas a pie: Obsidiana, Brasa, Azufre, Ceniza, Magma, Dunas y Espejismo (necesitas un Velero o mayor).",
"Lagos de lava y ácido, ceniza cayendo, ruinas de una ciudad enterrada, un cráter activo y dunas con espejismos.",
"Isla Espejismo está ligada a Empusa: su NPC regala una Lágrima del Espejismo.",
"7 materiales nuevos comerciables: ⬛ Obsidiana volcánica, 🔥 Brasa viva, 🟡 Azufre, 🌫️ Ceniza maldita, 🌋 Núcleo de magma, 🏜️ Arena de cristal y 🪞 Fragmento de espejismo."
],
"id": "v484"
},
{
"v": "v483",
"ic": "🌧️",
"c": "#4a9a8a",
"t": "Archipiélago del Monzón: 7 islas más",
"s": "Anillo 3: pantanos, lluvia y niebla, Nv 30 a 38",
"li": [
"Nuevas islas a pie: Monzón, Cieno, Manglar, Niebla, Orquídea, Caimán y Loto (necesitas un Velero o mayor).",
"Lluvia eterna en el Monzón, niebla cerrada en Isla Niebla y pantanos con lagunas en el resto. Cada isla con su jefe y NPC con misión (cada 12 h).",
"Muchas serpientes y arañas: los NPC regalan antídotos (araña, víbora, cobra negra y hasta un Universal en Isla Cieno).",
"7 materiales nuevos comerciables: 💧 Agua de tormenta, 🟢 Cieno venenoso, 🌳 Madera de manglar, 🍄 Musgo plateado, 💠 Orquídea azul, 🐊 Cuero de caimán y 🪷 Loto sagrado."
],
"id": "v483"
},
{
"v": "v482",
"ic": "🌶️",
"c": "#e8a020",
"t": "Mar de las Especias: 7 islas más",
"s": "Anillo 2, mobs de Nv 22 a 30",
"li": [
"Nuevas islas a pie: Clavo, Canela, Pimienta, Azafrán, Nuez Moscada, Sándalo y Cardamomo (necesitas un Velero o mayor).",
"Selvas, plantaciones, campos de flores, un templo escondido y bazares, cada una con mobs propios, 👑 jefe y NPC con misión (cada 12 h).",
"Las arañas y serpientes de estas islas envenenan: lleva antídotos de araña y de coral (los regalan los NPC de Clavo y Canela).",
"7 materiales nuevos comerciables: 🌰 Clavo, 🟤 Corteza de canela, ⚫ Pimienta negra, 🌺 Hilos de azafrán, 🥜 Nuez moscada, 🪵 Madera de sándalo y 🌿 Vainas de cardamomo."
],
"id": "v482"
},
{
"v": "v481",
"ic": "🏝️",
"c": "#4aa3ff",
"t": "Costa de Jade completa: 7 islas a pie",
"s": "Cada isla con su mapa, mobs, jefe y misión",
"li": [
"Ya puedes desembarcar en las 7 islas del anillo 1: Arrozal, Bambú, Perla, Jengibre, Té, Cinabrio y Farol.",
"Cada una tiene su paisaje (bosque de bambú, laguna, huertos, terrazas de té, mina roja, faro), mobs propios de Nv 15–22 y un 👑 jefe.",
"Cada NPC paga por limpiar la isla (cada 12 h): oro, 10 del material de la isla y, en las islas con víboras, antídotos.",
"7 materiales nuevos comerciables: 🌾 Arroz dorado, 🎋 Bambú, 🦪 Perla, 🫚 Raíz de jengibre, 🍃 Hoja de té, 🔴 Cinabrio y 🔦 Lente de faro."
],
"id": "v481"
},
{
"v": "v480",
"ic": "🌾",
"c": "#7ed957",
"t": "Isla Arrozal: primera isla a pie",
"s": "Baja del barco y explora con combate real",
"li": [
"En el mar, acércate a la Isla Arrozal y toca 🥾 Explorar a pie: aldea de pescadores, arrozales y muelle.",
"Ratas gigantes y víboras del arrozal (Nv 15–17) y el 👑 Rey Rata. Las víboras envenenan: lleva antídotos de víbora.",
"Don Tao paga por 12 ratas muertas: 6.000 🪙, 2 antídotos de víbora y arroz dorado (cada 12 h).",
"Nuevo material comerciable: 🌾 Arroz dorado, que cae de las ratas. Desde el muelle puedes zarpar de nuevo."
],
"id": "v480"
},
{
"v": "v479",
"ic": "⛵",
"c": "#4aa3ff",
"t": "El mar navegable: las 41 islas",
"s": "Zarpa desde el Astillero y descubre la Ruta Marítima",
"li": [
"Astillero → ⛵ Zarpar: navega con WASD/flechas o arrastrando el dedo. El mar se abre el 21 de julio de 2027.",
"41 islas en 6 anillos (Costa de Jade, Mar de las Especias, Monzón, Mares de Fuego, Cementerio de Barcos y Hielos del Umbral), con mobs de Nv 15 a 60 que suben al alejarte.",
"Cada barco llega hasta cierto anillo: Bote 2, Velero 4, Carabela 6, Galeón todo el mar.",
"Descubre islas, mira su ficha (tema, material, misión) y sigue tu progreso en el minimapa. La exploración a pie llega en las próximas versiones."
],
"id": "v479"
},
{
"v": "v478",
"ic": "⚓",
"c": "#4aa3ff",
"t": "Astillero: tu barco para el Mapa 2",
"s": "Primer paso hacia el Gran Terremoto del 21 de julio de 2027",
"li": [
"Herrería → pestaña ⚓ Astillero: encarga un Bote, Velero, Carabela o Galeón.",
"Tú juntas los materiales y los aportas de a poco, las veces que quieras; el Astillero guarda el avance.",
"Con la lista completa empieza la obra: Bote 4 h, Velero 1 día, Carabela 2 días, Galeón 5 días. Corre aunque estés desconectado.",
"Los barcos se usarán para navegar cuando se abra el mar el 21 de julio de 2027."
],
"id": "v478"
},
{
"v": "v477",
"ic": "🧪",
"c": "#7ed957",
"t": "Antídotos y venenos distintos",
"s": "Cada bicho tiene su veneno y su antídoto en la Botica",
"li": [
"6 venenos: 🦂 escorpión (frena y paraliza), 🕷️ araña (telaraña, te frena mucho), 🐍 víbora (hemotoxina: más daño), 🪱 coral (neurotóxico), 🐍 cobra negra (letal) y 🐉 dragón de amatista.",
"Arañas y serpientes ahora también envenenan (con cuidado: la Viuda, la Reina y la Cobra negra son las peores).",
"Botica → pestaña 🧪 Antídotos: uno por veneno (2.500 a 9.000 🪙) y el Antídoto Universal (12.000 🪙) que cura cualquiera. Máx. 99 de cada uno.",
"El antídoto se usa solo al llegar a veneno ×3, o tocando ☠️ en pantalla. Cura y da 3 minutos de inmunidad a ese veneno. Con el antídoto equivocado solo bajas 2 niveles. La poción de vida sigue curando."
],
"id": "v477"
},
{
"v": "v476",
"ic": "⚔️",
"c": "#4cd964",
"t": "Mini jefes: peleas abiertas",
"s": "Banshee, Necromancer y Velociraptor como el mundo abierto",
"li": [
"El jefe ahora recorre TODA la sala y persigue a los jugadores; todos se mueven libres por la zona completa.",
"Ataques en el suelo avisados: zarpazo, lluvia de círculos, onda (cúbrete tras un pilar), orbes y aura. Cada jugador recibe el daño sobre su propio héroe.",
"La cámara sigue a tu héroe (menos efecto \"pared\"). Ofrenda, cola, botín y vida compartida siguen igual."
],
"id": "v476"
},
{
"v": "v475",
"ic": "💀",
"c": "#c46bff",
"t": "Empusa: jefe diario con botín Nv 150",
"s": "Reset cada 12 horas",
"li": [
"Empusa tiene 3 veces la vida de Balor y magia oscura nueva: Marca de la Muerte y Susurro mortal.",
"Botín: 5% exclusivo Nv 150 (arma, sombrero/casco o Mochila de 210 espacios), 3% Lágrima del Espejismo, 40% equipo Nv 110, 30% pociones.",
"Tras caer, reaparece a las 12 horas (aunque el servidor se reinicie)."
],
"id": "v475"
},
{
"v": "v474",
"ic": "😈",
"c": "#ff5a3a",
"t": "Empusa, la Señora del Espejismo",
"s": "Nuevo mini jefe en el Jardín de la Ilusión",
"li": [
"Bajo el gran cerezo despierta <b>Empusa</b>: pelea abierta, vida compartida entre todos los jugadores del jardín y 3 fases (mujer, espejismo roto, forma verdadera) con ataques que se esquivan en el suelo.",
"Al derrotarla la ilusión termina: <b>el jardín se incendia</b> (árboles carbonizados, lava en los ríos, grietas de fuego) hasta que se restaura 15 minutos después.",
"Los árboles, arbustos y flores del jardín ahora usan los mismos dibujos del mundo."
],
"id": "v474"
},
{
"v": "v472",
"ic": "🌸",
"c": "#ff9ec4",
"t": "Jardín de la Ilusión tras el portal de Balor",
"s": "Un paraíso de primavera… dentro del Submundo",
"li": [
"Al cruzar el portal que se abre cuando cae Balor aparece un <b>jardín de primavera</b>: pradera, bosques con cerezos en flor, ríos con puente, lagos, mariposas y montañas nevadas. Sin monstruos comunes y con un arco para volver a la cámara de Balor.",
"Pero <b>sigue siendo el Submundo</b>, solo que disfrazado. Fíjate bien en los detalles. <a href=\"#/submundo\">Ver el Inframundo</a>.",
"Al norte, bajo el gran cerezo, duerme un nuevo mini jefe (llega en la próxima versión)."
],
"id": "v472"
},
{
"v": "v463–v467",
"ic": "☥",
"c": "#ffc83d",
"t": "Templo de Osiris y mascotas hasta nivel 600",
"s": "Entrenamiento de mascotas y monturas, con mucha más energía",
"li": [
"<b>☥ Templo de Osiris:</b> un templo egipcio en la esquina noreste del mapa (opuesto al de las Ocho Sendas) con pilono, avenida de esfinges, obeliscos, estanques de loto y un santuario con Osiris y seis deidades. Es zona segura.",
"<b>🕯️ Entrenamiento por horas:</b> como el de los héroes, pagas una ofrenda de oro (1, 4 u 8 h) y tu mascota o montura se queda en el templo y vuelve con su XP. Tres ritos: Escarabajo Sagrado (Nv 1–150), Chacal de Anubis (Nv 120–330) y Osiris Eterno (Nv 270–600).",
"<b>📈 Nivel máximo 600</b> (antes 30), con la misma curva de dificultad que las habilidades de los héroes. La <b>⚡ energía</b> crece mucho con el nivel y el gasto de la montura baja. <a href=\"#/mascotas\">Ver mascotas y monturas</a>.",
"Arreglos: la zona de las cuevas ya no te teletransporta a la entrada, y se quitaron los reinicios solos del juego. Nuevo guardia contra la pantalla negra."
],
"id": "v467"
},
{
"v": "v459–v462",
"ic": "🔥",
"c": "#ff6a3d",
"t": "Balor, el guardián del Portón, más agresivo",
"s": "Sprite propio, 6 ataques mágicos y modo furia",
"li": [
"<b>Balor</b> usa su sprite nuevo (4 direcciones) y se mueve libre por su zona; las placas de los héroes son rúnicas, estilo demonio.",
"<b>6 ataques:</b> onda de fuego, espiral de bolas de fuego, anillo con huecos, cruz infernal de rayos, meteoros y rayos giratorios. Por debajo del 50 % de vida entra en <b>modo furia</b> (aura roja, más proyectiles y meteoros). <a href=\"#/submundo\">Ver el Inframundo</a>."
],
"id": "v462"
},
{
"v": "v453–v458",
"ic": "🌋",
"c": "#ff6a3d",
"t": "El Inframundo, rehecho como un descenso al infierno",
"s": "Caminos de lava, columnas, paredes de roca volcánica y puerta de fuego vivo",
"li": [
"El Inframundo ahora se siente como un infierno: ríos y caminos de lava con burbujas y vapores, columnas que sostienen el techo, cenizas, paredes de roca volcánica bien armadas y una puerta de fuego vivo hacia el mundo del jefe."
],
"id": "v458"
},
{
"v": "v451",
"ic": "⚖️",
"c": "#7bd88f",
"t": "Una sola regla de EXP para todo el juego",
"s": "Igual para todos, en el mundo abierto, cuevas, Inframundo y zonas futuras",
"li": [
"<b>⚖️ Todo usa la misma regla:</b> cada criatura tiene un nivel y la XP que da depende solo de ese nivel (y de si es élite o más dura de lo normal). Un mob de Nv 100 da lo mismo en el mundo abierto, en una cueva o en el Inframundo.",
"<b>📈 Hecha para llegar a Nv 620:</b> subir un nivel cuesta 29 muertes en Nv 1, ≈ 130 en Nv 10, ≈ 450 en Nv 30, ≈ 900 en Nv 100 y ≈ 1.420 en Nv 620 (así nació la regla; desde la v621 cuesta más a partir del Nv 8: mira la tabla de «Farmeo, oro y botín»). Nunca se dispara, y cada criatura de más nivel da siempre más XP.",
"Quitamos los bonos aparte por distancia y por nivel: ahora las zonas más lejanas dan más XP porque sus criaturas tienen más nivel. El Inframundo ya no tiene su propia fórmula (antes 700 muertes fijas por nivel)."
],
"id": "v451"
},
{
"v": "v450",
"ic": "🔥",
"c": "#ff7a5a",
"t": "Inframundo: más XP a las criaturas más duras",
"s": "La XP ahora depende de lo fuertes que son",
"li": [
"<b>🔥 Inframundo:</b> antes un Espíritu del Leteo y un Titán de Piedra del mismo nivel daban la misma XP aunque el titán tiene el triple de vida. Ahora las criaturas más duras (Titanes, Cerbero, Archidemonios) dan hasta un 40 % más y las más débiles (Espíritus, Escorpiones, Arácnidos) hasta un 30 % menos. El promedio no cambia."
],
"id": "v450"
},
{
"v": "v449",
"ic": "📈",
"c": "#7bd88f",
"t": "La XP por muerte ya nunca baja",
"s": "Un enemigo de más nivel siempre da más XP",
"li": [
"<b>📈 Corregido:</b> antes un enemigo de Nv 10 daba menos XP que uno de Nv 5. Ahora la XP por muerte sube siempre con el nivel del enemigo (Rata Nv 1 ≈ 11 · Goblin Nv 8 ≈ 37 · Archidemonio Nv 29 ≈ 56).",
"Entre los niveles 5 y 95 se necesitan menos muertes por nivel que antes: ≈ 130 a Nv 10, ≈ 760 a Nv 30, ≈ 1.970 a Nv 50. Del 95 en adelante sigue la misma fórmula."
],
"id": "v449"
},
{
"v": "v448",
"ic": "💰",
"c": "#ffd27a",
"t": "Vender todo: minerales, gemas y madera",
"s": "Un solo botón en Materiales, minería y pesca",
"li": [
"<b>💰 Vender todo</b> en 🧵 Materiales, minería y pesca: vende de una vez todos tus minerales, gemas y madera. Muestra un resumen y pide confirmación. No vende patas ni telas de araña."
],
"id": "v448"
},
{
"v": "v447",
"ic": "🪦",
"c": "#ffd27a",
"t": "Cadáveres compartidos, más justos",
"s": "Todos ven cuándo un cuerpo ya fue saqueado",
"li": [
"<b>👁️ Cuerpo saqueado = desaparece el 🔎</b> para los jugadores cercanos, así no caminas hasta uno ya vacío.",
"<b>⏱️ 5 segundos de prioridad</b> para quien más daño hizo (y su grupo). Pasado ese tiempo, el primero que llegue se lo lleva."
],
"id": "v447"
},
{
"v": "v446",
"ic": "🔎",
"c": "#ffd27a",
"t": "Más botín en los cadáveres",
"s": "Saquear ahora vale más la pena",
"li": [
"<b>🧪 Poción 30 %</b> (antes 10 %) y <b>⚔️ equipo común 18 %</b> (antes 6 %) al saquear un cadáver. El equipo poco común sigue en 0,006 %."
],
"id": "v446"
},
{
"v": "v444",
"ic": "⚔️",
"c": "#ff9f5a",
"t": "Los enemigos fuertes dan más XP",
"s": "Cada nivel del enemigo suma un 1 % de XP",
"li": [
"<b>⬆️ Más nivel, más XP.</b> Cada enemigo da +1 % de XP por cada nivel que tiene (hasta +50 % desde el nivel 51). Un Archidemonio de nivel 29 pasa de ≈ 22 a ≈ 28 XP. Como suben las XP, las muertes por nivel bajan un poco: ≈ 270 a Nv 10, ≈ 1.480 a Nv 30, ≈ 3.050 a Nv 50."
],
"id": "v444"
},
{
"v": "v443",
"ic": "📜",
"c": "#c9a0ff",
"t": "Pergaminos de viaje en el Gremio de Cazadores",
"s": "Teletransporte a la ciudad y escape de cuevas, por oro",
"li": [
"<b>📜 Pergamino de Teletransporte · 12.000 🪙.</b> Te lleva a la ciudad más cercana. Solo funciona al aire libre.",
"<b>🌀 Pergamino de Escape · 30.000 🪙.</b> Te saca de una cueva y te deja en la ciudad más cercana a su entrada.",
"Se compran en 🏹 Gremio de Cazadores › 🛠️ Fabricar. Los usas desde 🎒 Provisiones o con un atajo rápido. Cada uso gasta uno."
],
"id": "v443"
},
{
"v": "v442",
"ic": "🌱",
"c": "#7bd88f",
"t": "Más fácil empezar, más premio por alejarse",
"s": "Subida rápida del 1 al 5 y más XP cuanto más lejos de las ciudades",
"li": [
"<b>⬆️ Nv 1 a 5: 30 % menos muertes por nivel.</b> Del 5 al 10 la dificultad sube poco a poco hasta la de siempre, y del 10 en adelante sigue la misma fórmula con un 15 % más de muertes por nivel.",
"<b>🧭 Más lejos, más XP.</b> Cada enemigo da hasta un 40 % más de XP cuanto más lejos está de las ciudades de inicio y más fuerte es su zona. Así el +15 % de requisito se compensa al aventurarte. Ver <a href=\"#/farmeo\">Farmeo, oro y botín</a>."
],
"id": "v442"
},
{
"v": "v440",
"ic": "⚖️",
"c": "#ffb347",
"t": "Subir de nivel un 25 % más rápido",
"s": "Menos muertes por nivel en toda la escala, sin cambiar la forma del juego",
"li": [
"<b>⬆️ Un 25 % menos de muertes por nivel, en todos los niveles.</b> Contra enemigos de tu nivel y sin bonos: ≈ 260 muertes por nivel a Nv 10 (antes ≈ 350), ≈ 1.650 a Nv 30 (antes ≈ 2.240), ≈ 3.950 a Nv 50 (antes ≈ 5.300) y ≈ 12.800 a Nv 100 (antes ≈ 17.100). Un Archidemonio de nivel 29 pasa de dar ≈ 14 XP a dar ≈ 18 XP a un héroe de Nv 30. Ver <a href=\"#/farmeo\">Farmeo, oro y botín</a>."
],
"id": "v440"
},
{
"v": "v439",
"ic": "⚖️",
"c": "#ffb347",
"t": "Experiencia más equilibrada",
"s": "Subir de nivel un 30 % más rápido que antes, sin cambiar la forma del juego",
"li": [
"<b>⬆️ Un 30 % menos de muertes por nivel, en toda la escala.</b> Contra enemigos de tu nivel y sin bonos: ≈ 350 muertes por nivel a Nv 10 (antes ≈ 490), ≈ 2.240 a Nv 30 (antes ≈ 3.150), ≈ 5.300 a Nv 50 (antes ≈ 7.500) y ≈ 17.100 a Nv 100 (antes ≈ 24.400). Un Archidemonio de nivel 29 pasa de dar 9 XP a dar ≈ 14 XP a un héroe de Nv 30. Ver <a href=\"#/farmeo\">Farmeo, oro y botín</a>."
],
"id": "v439"
},
{
"v": "v438",
"ic": "⚖️",
"c": "#ffb347",
"t": "Subir de nivel más rápido, radar en el minimapa y servicios premium más claros",
"s": "Cambios a partir de lo que reportaron los probadores: experiencia, radar, botón Destruir, vender todo el loot, precios de planes y gremios",
"li": [
"<b>⬆️ Subir de nivel un poco más rápido.</b> La cuenta final de muertes por nivel quedó en la versión v439 (arriba). Ver <a href=\"#/farmeo\">Farmeo, oro y botín</a>.",
"<b>📡 Radar en el minimapa.</b> Vuelven los puntos rojos de los enemigos vivos a tu alrededor (18 casillas a la redonda), con un anillo de alcance y un contador abajo; alfas y jefes cercanos salen en naranja. El Halcón y el Búho siguen viendo más lejos.",
"<b>🗑️ Destruir mascota.</b> Cada compañero tiene el botón Destruir en 🐾 Mascotas y en el Templo (doble toque para confirmar). Las alquiladas no se pueden destruir y el equipo que lleven vuelve a tu mochila.",
"<b>💰 Vender todo el loot.</b> En la 🛡️ Armería: resumen con el total ya sin impuesto y confirmación. Conserva los objetos épicos, legendarios y mejorados; marcar uno a uno sigue igual.",
"<b>👑 Servicios premium ordenados.</b> Tres tarjetas claras: <b>Plan Jugador</b> (7 💎 por 30 días), <b>Plan Mercader</b> (10 💎, antes 12; incluye <b>todo</b> el Plan Jugador: no hay que pagar dos VIP) y <b>Gremio</b>, con una tabla comparativa. Ver <a href=\"#/premium\">Servicios premium</a>.",
"<b>🏰 Gremios más baratos.</b> Fundarlo cuesta 10 💎 una sola vez, sin mensualidad. Los territorios bajan de 15/40/90 a 8/20/45 💎, los planos de construcción de 8/5/12/18 a 3/2/5/8 💎, el tributo semanal es menor y el primer mes es gratis. Ver <a href=\"#/gremios\">Gremios y territorios</a>.",
"<b>📋 Misiones de búsqueda del Tablón.</b> Ya no caen dentro del Santuario de los Dragones, donde era imposible recogerlas.",
"<b>👥 Grupos.</b> Si tu juego es de otra versión que el servidor, ahora te lo avisa y se actualiza solo cuando no estás peleando; con la misma versión todos ven los mismos enemigos."
],
"id": "v438"
},
{
"v": "v437",
"ic": "🦖",
"c": "#8fd16a",
"t": "El Bosque de los Colmillos y el combate contra el Velociraptor",
"s": "Un bosque vivo de cuatro zonas, un claro con hierba alta donde el depredador se esconde y un jefe que salta desde la maleza",
"li": [
"<b>🌲 El Bosque de los Colmillos.</b> Un bosque vivo: árboles que no se atraviesan, senderos de tierra y un portal de roca con dos colmillos gigantes. Cuatro zonas (Senda de los Colmillos, Cañada de los Nidos, Colina de las Huellas y Claro del Depredador) que ocupan toda la pantalla; las copas de los árboles pasan por encima de quien camina detrás.",
"<b>🐺 Criaturas del bosque.</b> Raptores jóvenes, lobos, víboras, cobras, arañas, leones sombríos y anacondas de nivel 95 a 110 recorren las zonas. Dentro del bosque no hay zona segura.",
"<b>🕯️ El nido-altar.</b> El Velociraptor espera en el Claro del Depredador, la arena más ancha de los tres jefes. La ofrenda se hace en el nido-altar del centro y desde ahí se pide turno; durante la pelea la senda de salida se cierra con zarzas.",
"<b>🌿 Emboscada de la Maleza.</b> Se esconde en la hierba alta y salta sobre uno de los héroes: la hierba se agita, aparecen huellas y polvo y se oyen pasos. Todas las clases pueden pulsar 🐾 Rastrear para ver su escondite; el Mago puede 🔥 quemar un manchón de hierba (local y temporal) para dejarlo sin escondite.",
"<b>🦖 Cinco habilidades.</b> Carga del Depredador, Emboscada de la Maleza, Barrido de Cola, Combo de Garras y, al bajar del 25 % de vida, el Instinto Alfa. Cada ataque se avisa antes de golpear y tiene su propio sonido y efecto.",
"<b>🎁 Una sola tirada.</b> Al ganar: 45 % pociones, 5 % Casco de Piel Ancestral (casco de la clase del ganador), 3 % Corazón de la Naturaleza Salvaje, 47 % nada. Recarga individual de 12 horas.",
"<b>🗺️ Los tres jefes ya están abiertos.</b> Banshee, Necromancer y Velociraptor. Ver <a href=\"#/monstruos\">Monstruos y jefes</a>."
],
"id": "v437"
},
{
"v": "v436",
"ic": "🏰",
"c": "#b88cff",
"t": "El Castillo Maldito y el combate contra el Necromancer",
"s": "Un castillo de cuatro pisos que se ve desde lejos, el Salón de los Espejos y un jefe que salta de espejo en espejo",
"li": [
"<b>🏰 El Castillo Maldito.</b> Se alza sobre un risco en la Llanura de los Condenados, con cielo de tormenta, relámpagos y un halo verde y violeta que señala su dirección desde lejos. Cuatro pisos (Gran Vestíbulo, Biblioteca Prohibida, Torre del Hechicero y Salón de los Espejos) con varias salas; el interior ocupa toda la pantalla.",
"<b>💀 Criaturas del castillo.</b> Guardianes malditos, esqueletos, zombis, espectros, vampiros y segadores de nivel 60 a 70 recorren los pisos. Dentro del castillo no hay zona segura.",
"<b>🪞 El Salón de los Espejos.</b> El Necromancer espera en lo más hondo, entre columnas y un círculo ritual. La ofrenda se hace en su altar y desde ahí se pide turno; durante la pelea la escalera se sella.",
"<b>🪞 Salta de espejo en espejo.</b> Sale de un espejo, ataca y se disuelve en él. El espejo por el que va a salir brilla en verde antes y solo se le puede dañar cuando está fuera del cristal.",
"<b>💥 Romper espejos.</b> Puedes romper hasta 2 espejos por combate: tendrá menos salidas, pero el espejo estalla en una descarga de energía, así que aléjate al romperlo.",
"<b>☠️ Cinco habilidades.</b> Proyectil de la Muerte, Legión Condenada, Salto Dimensional, Círculo de Condena y, al bajar del 25 % de vida, el Pacto de las Sombras. Cada ataque se avisa antes de golpear y tiene su propio sonido y efecto.",
"<b>🎁 Una sola tirada.</b> Al ganar: 45 % pociones, 5 % Sombrero del Señor Oscuro (casco de Mago), 3 % Núcleo de las Sombras, 47 % nada. Recarga individual de 12 horas.",
"<b>📱 Celular.</b> En pantallas pequeñas la barra del jefe acorta la etiqueta de la fase para no tapar los botones.",
"<b>🔒 Velociraptor</b> recibirá su arena en una próxima actualización. Ver <a href=\"#/monstruos\">Monstruos y jefes</a>."
],
"id": "v436"
},
{
"v": "v435",
"ic": "🏚️",
"c": "#8fc8ff",
"t": "La Mansión Embrujada, rehecha: cuatro pisos y un lago",
"s": "La Banshee espera en el sótano, la mansión ocupa toda la pantalla y su grito ahora es una onda de choque",
"li": [
"<b>🏚️ Cuatro pisos.</b> Altillo, primer piso, planta baja y sótano, con varias habitaciones y escaleras entre ellos. Al entrar, la mansión ocupa toda la pantalla; por fuera tiene una fachada de piedra con las ventanas encendidas.",
"<b>👻 Criaturas de la Banshee.</b> Espectros, fantasmas, zombis, esqueletos, murciélagos, arañas y un segador abisal recorren los pisos. Dentro de la mansión no hay zona segura: si una criatura te derrota es una muerte normal del juego; solo durante la pelea contra la Banshee caer no cuesta nada.",
"<b>🕯️ El altar del sótano.</b> La Banshee espera abajo. La ofrenda se hace en su altar y desde ahí se pide turno. Si hay una pelea en curso puedes bajar a esperar tu lugar en la cola; durante la pelea las escaleras del sótano se sellan.",
"<b>🌊 Un lago negro.</b> La mansión se alza sobre una isla; se llega por un muelle de tablones y el agua de alrededor no se puede pisar.",
"<b>📢 Chillido del Lamento.</b> El ataque en cono desaparece. Ahora la Banshee chilla (un sonido agudo y desagradable) y suelta una onda de choque por todo el sótano. Los pilares de mármol la frenan: detrás de cada uno hay una sombra segura, marcada en azul antes del golpe.",
"<b>👥 Party por pisos.</b> Cada piso es otra escena: los compañeros que estén en otro piso no se ven entre sí. Si estás en la isla cuando tu líder empieza, la pelea te lleva sola al sótano.",
"<b>🔒 Necromancer y Velociraptor</b> recibirán su propia arena en próximas actualizaciones. Ver <a href=\"#/monstruos\">Monstruos y jefes</a>."
],
"id": "v435"
},
{
"v": "v434",
"ic": "👻",
"c": "#8fc8ff",
"t": "La Banshee ya se puede combatir",
"s": "Primera arena de mini-jefe: la Mansión Embrujada, en solitario o en Party",
"li": [
"<b>⚔️ Combate contra la Banshee.</b> Con el nivel 35, el santuario descubierto y un Medallón de la Viuda, pide turno desde el 📖 Diario (botón «Pedir turno»). En Party lo pide solo el líder, pero cada miembro paga su propia ofrenda y debe cumplir los requisitos y estar en el territorio.",
"<b>🏚️ Arena propia.</b> La Mansión Embrujada es de uso exclusivo: si está ocupada te pones en cola, ves tu posición y puedes salir de ella cuando quieras. Lo que pasa dentro no lo ven los de fuera.",
"<b>👻 Cinco habilidades.</b> Grito del Lamento, Ecos Fantasmales, Paso entre Sombras y Danza del Vendaval, y al bajar del 25 % de vida, el Último Lamento. Cada ataque se marca en el suelo antes de golpear: se esquiva moviéndote.",
"<b>💀 Caer no cuesta nada.</b> Sin pérdida de experiencia, oro ni objetos; sales con la vida restaurada. El botón 🚪 te saca antes (pide confirmar), pero quien abandona no cuenta para el botín ni recibe recarga.",
"<b>🎁 Una sola tirada.</b> Al ganar, un participante al azar recibe: 45 % pociones, 5 % equipo exclusivo, 3 % ficha, 47 % nada. La recarga de 12 horas es individual.",
"<b>📱 Para celular y PC.</b> La cámara sigue la pelea y, si recargas la página en pleno combate, vuelves al mismo punto.",
"<b>🔒 Necromancer y Velociraptor</b> abrirán sus arenas en próximas actualizaciones. Ver <a href=\"#/monstruos\">Monstruos y jefes</a>."
],
"id": "v434"
},
{
"v": "v433",
"ic": "🕯️",
"c": "#8fc8ff",
"t": "Mini-jefes: Banshee, Necromancer y Velociraptor",
"s": "Tres territorios nuevos con misiones, santuario oculto y ofrendas",
"li": [
"<b>🗺️ Tres territorios nuevos.</b> El <b>Pueblo de los Lamentos</b> (Banshee, desde el nivel 35), la <b>Llanura de los Condenados</b> (Necromancer, desde el 65) y el <b>Bosque de los Colmillos</b> (Velociraptor, desde el 100). Aparecen con un contorno punteado en el mapa del mundo y cambian el ambiente al entrar: niebla, color y decorado propio.",
"<b>📖 Diario de aventuras.</b> Cada territorio tiene su personaje (Mara, Darian y Ashar, Kael) con tres misiones: investigar con el botón 🔍 (termómetro 🔥 caliente / ❄️ frío), derrotar monstruos del territorio y reunir materiales. Todo se sigue desde el botón 📖 de arriba a la derecha.",
"<b>🕯️ Santuario y ofrenda.</b> Al terminar las tres misiones recibes tu primera ofrenda y el santuario queda descubierto. Después, un encargo repetible fabrica nuevas ofrendas con materiales del territorio. Ofrendas, fichas y materiales se pueden comerciar entre jugadores.",
"<b>🦖 Sprites nuevos con pasos animados.</b> Banshee, Necromancer y Velociraptor, y los monstruos de cada territorio. El raptor mueve las patas al caminar según lo que avanza.",
"<b>⚔️ El combate en la arena todavía no está abierto.</b> Llega en próximas actualizaciones. Ver <a href=\"#/monstruos\">Monstruos y jefes</a>."
],
"id": "v433"
},
{
"v": "v432",
"ic": "💀",
"c": "#b58cff",
"t": "Torre del Lago: el Nigromante y los demás campeones invocadores",
"s": "Sus esbirros se deshacen cuando el campeón muere, y cada campeón reaparece como nuevo",
"li": [
"<b>💀 Los esbirros se deshacen con su invocador.</b> Antes, al derrotar a un campeón que invoca (el <b>Nigromante</b> de los pisos 301–400, el Chamán Goblin, la Naga Abisal…), los esbirros que había levantado se quedaban vivos persiguiéndote por el piso. Ahora desaparecen en cuanto cae el campeón.",
"<b>🔄 Reaparece como nuevo.</b> Un campeón que había entrado en furia (por debajo del 35 % de vida) volvía a salir ya enfurecido: pegaba más fuerte y más rápido desde el primer segundo. Ahora cada vida empieza normal, con la energía llena, y se enfurece de nuevo a su debido tiempo.",
"No cambia la vida, el daño, las recompensas ni la probabilidad de cofre de ningún campeón."
],
"id": "v432"
},
{
"v": "v431",
"ic": "🪢",
"c": "#ffb86b",
"t": "La tienda de gemas vende solo el T-Rex",
"s": "El resto de mascotas y monturas las consiguen (y las venden) los jugadores",
"li": [
"<b>🦖 Solo el T-Rex</b> se alquila (3 💎 por 7 días) o se compra (10 💎) en la Tienda de mascotas. El perro, el lobo, el halcón, el búho, el caballo, el camello y el corcel oscuro <b>ya no se venden por gemas</b>.",
"<b>🪢 Las demás las consiguen los jugadores:</b> los compañeros con los encargos del Maestro de animales o venciendo a los guardianes de sus guaridas, y las monturas domándolas con lazo. Después se venden a otros jugadores por <b>gemas, oro, USDT, subasta o trato directo</b>; el Mercado de mascotas en 💎 sigue dentro de la Tienda de mascotas y sirve para cualquier mascota o montura tuya que no sea alquilada.",
"<b>Si ya tenías una alquilada</b> (perro, lobo, caballo…): se queda contigo hasta que termine su alquiler, pero ya no se puede renovar ni comprar. Las que ya compraste son tuyas para siempre y se pueden vender.",
"No toca tus gemas, tu oro ni tus mascotas."
],
"id": "v431"
},
{
"v": "v430",
"ic": "✨",
"c": "#7fd6ff",
"t": "Pantalla más limpia: barras sobre la cabeza",
"s": "Se acabó el cuadro de mascotas y montura de la izquierda",
"li": [
"<b>❤️ Vida y ⚡ energía sobre la cabeza:</b> el T-Rex, tu mascota y tu montura llevan cada uno su barrita de vida (arriba) y de energía (abajo), con su nombre y nivel, como las del héroe. Si vas montado, las de la montura salen justo encima de las tuyas.",
"<b>🧼 Se quitó el cuadro de la izquierda</b> (y el botón 🐾 que lo volvía a abrir): la pantalla queda libre. Los números exactos, el hambre y las habilidades siguen en el menú, en <b>🐾 Mascotas</b>.",
"Es un cambio del juego en tu navegador: no toca tus mascotas, gemas ni oro."
],
"id": "v430"
},
{
"v": "v429",
"ic": "🧱",
"c": "#7bd88f",
"t": "Choques: el T-Rex ya no atraviesa casas ni muros",
"s": "Las mascotas de tierra caminan solo por donde camina el héroe",
"li": [
"<b>🦖 El T-Rex choca con todo lo que bloquea al héroe:</b> casas, murallas, árboles, agua, vallas, ruinas, cuevas y el interior de los edificios. Ya no camina por encima de las casas: <b>rodea los obstáculos</b> para llegar a ti o a su presa. Ver <a href=\"#/mascotas~premium\">Mascotas premium</a>.",
"<b>🧭 Si no cabe o queda atrapado</b> (un pasillo muy angosto, una muralla que lo encierra), <b>aparece a tu lado</b> en un sitio libre. Nunca nace ni reaparece dentro de una pared o de una casa.",
"<b>🐕 Perro, lobo y demás compañeros de tierra</b> también respetan casas, muros y agua. El <b>halcón y el búho</b> siguen volando por encima de todo, como siempre.",
"Es un cambio del juego en tu navegador: no toca tus mascotas, gemas ni oro."
],
"id": "v429"
},
{
"v": "v428",
"ic": "🦖",
"c": "#ffc83d",
"t": "Mascotas premium: T-Rex, Templo y equipo de mascota",
"s": "La primera mascota de la Tienda de mascotas y todo lo que la rodea",
"li": [
"<b>🦖 T-Rex:</b> la primera mascota premium. Es unas <b>3,7 veces más grande que un héroe</b>, súper agresiva pero de paso firme y pesado, ruge, mueve las patas al andar y <b>cada paso hace vibrar la pantalla</b> (se apaga en 🐾 Mascotas o en el Templo). Ver <a href=\"#/mascotas~premium\">Mascotas premium</a>.",
"<b>💎 Tienda de mascotas</b> (menú Tienda, solo dentro del 🎫 Canje): cada mascota de la tienda se <b>alquila 7 días por 3 💎</b> o se <b>compra por 10 💎</b> (desde v431 la tienda vende solo el T-Rex). Las compradas se venden, subastan, cambian y regalan como todo lo demás; las alquiladas no.",
"<b>🛕 Templo de las Bestias:</b> cada mascota tiene <b>4 habilidades</b> (hasta nivel 5, se pagan con oro). Ver <a href=\"#/mascotas~templo\">el Templo</a>.",
"<b>🛡️ Equipo de mascota:</b> 4 piezas (casco, peto, garras y grebas) en 5 niveles, <b>solo las fabrica el Herrero</b> y cuestan más que el equipo de héroe. Se pueden vender. Ver <a href=\"#/mascotas~equipo-mascota\">el equipo</a>.",
"<b>🏪 Mercado de mascotas en gemas:</b> vende tus mascotas compradas por 💎 (comisión del 3 %). Las habilidades y el equipo viajan con la mascota.",
"El servidor decide todo lo que cuesta gemas y oro, y revisa que nadie invente un T-Rex, habilidades ni piezas de equipo."
],
"id": "v428"
},
{
"v": "v427",
"ic": "📲",
"c": "#21d6c4",
"t": "Versión unificada y recuperación de cuenta por WhatsApp",
"s": "Todo lo nuevo en una sola versión",
"li": [
"Una sola versión con todo: <b>Karavan Online</b> (nombre, logo, wiki y música) más el <a href=\"#/celestiales~santuario\">Santuario de los Dragones</a>, la economía nueva, los monstruos nuevos y el saqueo de cadáveres.",
"<b>📲 Número de WhatsApp para recuperar tu cuenta:</b> al crear la cuenta lo pones (hasta 3 cuentas por número). Si ya tenías cuenta, el juego te lo pide al entrar (puedes dejarlo para más tarde); también puedes añadirlo o cambiarlo en <b>Cuenta</b>.",
"¿Olvidaste tu contraseña? Toca <b>«Olvidé mi contraseña»</b>, escribe tu usuario y te llega una <b>clave temporal por WhatsApp</b>. Entras con ella, el juego te pide una contraseña nueva y listo. La clave sirve una sola vez y dura 30 minutos.",
"El enemigo del inicio se llama ahora <b>Rata guerrera</b> en el bestiario (su sprite siempre fue una rata).",
"La wiki se actualizó: <a href=\"#/monstruos\">monstruos con sus sprites nuevos</a>, <a href=\"#/farmeo\">farmeo sin oro de monstruos</a>, reparación al 35 %, ritos a 8.000 · 80.000 · 400.000 y las cuevas con sus coordenadas actuales."
],
"id": "v427"
},
{
"v": "v426",
"ic": "💰",
"c": "#ffc83d",
"t": "Saqueo de cadáveres",
"s": "Los cuerpos duran 60 segundos y se pueden saquear",
"li": [
"Los cuerpos duran <b>60 segundos</b>. Los que muestran 💰 se saquean con <b>G</b> (PC) o el botón <b>Tomar</b> (móvil) a menos de unos 75 píxeles; el primero que llegue se lo lleva.",
"Sale una poción (30 %), equipo común del nivel del monstruo +5 (18 %) y, rarísimo, equipo poco común (0,006 %). Solo en el mundo abierto.",
"Corregido: el servidor seguía soltando oro de monstruos; ahora no suelta."
],
"id": "v426"
},
{
"v": "v425",
"ic": "🔋",
"c": "#34d27b",
"t": "Baterías de monstruos y recursos globales",
"s": "El mundo ya no se llena de monstruos sin fin",
"li": [
"El mundo se divide en <b>305 celdas</b>; cada una tiene una batería de reapariciones (se recarga en 90 días) y solo el 45 % de sus monstruos está despierto.",
"<b>Vetas, árboles y peces son globales:</b> si un jugador agota una veta o un árbol, queda agotado para todos hasta que se repone. Topes por cuenta y día: 60 vetas, 120 árboles y 150 peces.",
"Bendición de la Iglesia: el servidor cobra ahora el mismo precio que muestra el juego.",
"Sin conexión al servidor, el juego se pausa a los 4 segundos con un aviso y cierra la sesión a los 60."
],
"id": "v425"
},
{
"v": "v424",
"ic": "⚖️",
"c": "#ff9d1c",
"t": "Economía II y monstruos que caminan",
"s": "Bendición, reparación y ritos más baratos",
"li": [
"<b>Bendición:</b> 1.500 × 1,17 elevado al nivel (con tope en el nivel 30; después suma 1.500 por cada nivel más). <b>Reparar</b> pasa del 60 % al <b>35 %</b>. <b>Ritos</b> de entrenamiento: 8.000 · 80.000 · 400.000 por hora.",
"Los monstruos tienen animación de caminata de verdad (rebote, balanceo y pasos alternados) y respiran en reposo."
],
"id": "v424"
},
{
"v": "v423",
"ic": "🪙",
"c": "#ffe49a",
"t": "Economía: el oro tiene que valer",
"s": "Los monstruos ya no sueltan oro",
"li": [
"<b>Los monstruos ya no sueltan oro</b>; solo equipo, pociones, carne y materiales. El oro sale de vender piezas, misiones, jefes y comercio.",
"El NPC paga el <b>25 %</b> del valor de las piezas (antes 45 %); con Licencia de Mercader, <b>45 %</b> (antes 80 %).",
"Subir de nivel pide un <b>25 % más de XP</b>: a nivel 100 son 492.000 en vez de 393.000."
],
"id": "v423"
},
{
"v": "v418",
"ic": "🧠",
"c": "#ff6a5a",
"t": "Comportamiento de monstruos estilo MMORPG",
"s": "Cada monstruo te ve por su cuenta",
"li": [
"Los monstruos aparecen separados (unos 4–5 casillas entre sí), cada uno con su «casa» y su correa.",
"Cada uno te ve por su cuenta (cono de visión y obstáculos) y solo avisa a los compañeros a unos 200 píxeles. Hacen pausas largas y cerca del 35 % patrulla entre 2 o 3 puntos."
],
"id": "v418"
},
{
"v": "v417",
"ic": "🐲",
"c": "#ff4a62",
"t": "Santuario de los Dragones",
"s": "Una cueva de 9 pisos bajo la Montaña de los Dragones",
"li": [
"La Montaña de los Dragones se abre desde el <b>nivel 35</b> y en su centro hay la entrada a un <a href=\"#/celestiales~santuario\">santuario subterráneo de 9 pisos</a>: uno por especie (tierra, viento, agua, hielo, rayo, veneno, sombra y fuego) y la catedral del <b>Dragón Ancestral</b>.",
"Niveles de piso: 35 · 150 · 250 · 350 · 450 · 500 · 550 · 590 · 620. Los dragones tienen aliento elemental en cono con aviso ❗.",
"El jefe suelta, con un 2 %, un arma <b>épica de nivel 620</b> al azar."
],
"id": "v417"
},
{
"v": "v413–v416",
"ic": "🔧",
"c": "#b27bff",
"t": "Montaña de los Dragones y desgaste de equipo",
"s": "El equipo ya no se rompe tan rápido",
"li": [
"Los 8 dragones elementales (nivel 470 a 620) viven dentro de un gran macizo montañoso en el noroeste, con ceniza volcánica y brasas.",
"<b>Desgaste de equipo calibrado:</b> depende del nivel de la pieza. Solo las piezas <b>Comunes</b> se rompen; Raro, Épico y Legendario pierden efectividad hasta un mínimo del 40 % y el Herrero las restaura.",
"La rata del inicio estrena sprite: una rata guerrera de capa azul."
],
"id": "v413"
},
{
"v": "v412",
"ic": "🏛️",
"c": "#46a8ff",
"t": "Templo de los Celestiales",
"s": "La entrada al Submundo, renovada",
"li": [
"Un templo griego en ruinas sobre una meseta, con la boca del <a href=\"#/submundo\">Submundo</a> en el centro y las estatuas del León, el Caballo y el Buey Celestiales.",
"Nuevos monstruos: Minotauro (nv 65), Gusano (nv 35), Medusas (nv 55) y el Demonio del Abismo (nv 250). Vida, daño, oro, XP y botín suben con el nivel del monstruo."
],
"id": "v412"
},
{
"v": "v410–v411",
"ic": "🚩",
"c": "#21d6c4",
"t": "Cadáveres y escuadras de monstruos",
"s": "Líder, refuerzos y flanqueo",
"li": [
"Los monstruos mueren dejando su <b>cuerpo sobre una mancha</b> (sangre, baba, polvo de hueso…).",
"<b>Escuadras</b> de 8, 10 o 12 con un líder <b>🚩</b> que llama <b>📯 refuerzos</b> y, desde el cuarto enemigo, te flanquean.",
"Llegan también el mercado USDT por Binance Pay, el ranking global completo y un tablón de misiones reforzado."
],
"id": "v410"
},
{
"v": "v407–v409",
"ic": "🏘️",
"c": "#ffc83d",
"t": "Pueblos con casas y Mercado de Frutas",
"s": "Pueblos en sprite y la Enana renovada",
"li": [
"Comercios con sprites nuevos y <b>casas entrables</b> en el anillo exterior de cada pueblo (cada una guarda frutas).",
"<b>Mercado de Frutas</b> en los 12 pueblos: 8 frutas que curan vida y maná durante 3 minutos y frutales cosechables por el mapa.",
"La <b>atracción</b> del Caballero ya no arrastra a los monstruos a toda velocidad: caminan solo un 25 % más rápido que tú y te rodean en las 8 casillas. Sprite nuevo para la Enana Guerrera."
],
"id": "v407"
},
{
"v": "v405–v406",
"ic": "🐺",
"c": "#ff9d1c",
"t": "Monstruos nuevos y dragones elementales",
"s": "Nuevos sprites para el mundo abierto",
"li": [
"Los nueve enemigos del camino estrenan sprites nuevos de cuatro direcciones y se suman goblins, ghoul, orcos cornudos y momias en distintas zonas. <a href=\"#/monstruos\">Ver los monstruos</a>.",
"Cuevas con boca de cueva dibujada y a 130 casillas o más de los pueblos; interiores con paredes de piedras redondas, antorchas y cristales.",
"Sangre pixel-art, efectos propios para cada hechizo de las 8 clases y los <b>8 dragones elementales</b> con partículas de su elemento."
],
"id": "v405"
},
{
"v": "v404",
"ic": "🐪",
"c": "#ffc83d",
"t": "Nace Karavan Online",
"s": "Nuevo nombre, logo, arte, wiki y música original",
"li": [
"El juego pasa a llamarse <b>Karavan Online</b> y vive en <b>karavanonline.com</b>. Tu cuenta, tus personajes y tu progreso siguen exactamente igual.",
"Logo con más profundidad y arte nuevo: fondos de pantalla para PC y móvil, cartas de héroe con luz propia y capturas del juego. <a href=\"#/arte\">Ver el arte</a>.",
"Wiki rehecha con los <b>sprites reales del juego</b>: un <a href=\"#/objetos\">catálogo de objetos</a> con las cuatro rarezas, los atributos y los precios de cada pieza.",
"Toca la carta de un héroe para abrir su <b>leyenda</b>, sus habilidades y sus apariencias.",
"Música original de la web, <b>«Caravana de Oro»</b>, con botón para silenciarla; recuerda tu elección.",
"Guía para jugar en <a href=\"#/plataformas\">PC, Android y iOS</a>."
],
"id": "v404"
},
{
"v": "v403",
"ic": "🐺",
"c": "#ff6a5a",
"t": "Mobs que te rodean, oro más justo y ciudades sin parque",
"s": "Combate más agresivo y menos oro en las primeras ciudades",
"li": [
"<b>Los enemigos ya no retroceden</b> cuando los golpeas ni huyen con poca vida: pelean hasta el final.",
"Te ven en 360° y desde un poco más lejos; si golpeas a uno, los que están cerca también te atacan.",
"<b>Cerco como en los MMORPG modernos:</b> los que te persiguen ocupan las 8 casillas que te rodean y los demás esperan su turno. Con el cerco cerrado te abres paso matando.",
"Si no te gusta: Menú › ⚙️ Opciones › ⚔️ Combate › «🐺 Mobs agresivos».",
"<b>Oro de nivel bajo más pequeño:</b> la «pieza de basura» de los monstruos de las primeras ciudades vale ahora según su tipo (de 32 a 261 🪙 en vez de 324 🪙). Lo que ya tenías no cambia.",
"Las 12 ciudades <b>ya no tienen parque</b>: el Mercado de Gemas queda con la plaza abierta delante.",
"Los botones 🔀 (plano de hechizos), 🧪, 🏃, 🤫, 🐴 y 🐾 actúan al tocarlos <b>aunque tengas el joystick sostenido</b>."
],
"id": "v403"
},
{
"v": "v402",
"ic": "📱",
"c": "#46a8ff",
"t": "HUD ordenado para celular",
"s": "Accesos rápidos, ficha compacta y tablero de tareas",
"li": [
"En celular horizontal, una fila de accesos rápidos abre cada ventana con un toque: 🎒 Objetos · 🛡️ Equipo · 📜 Misiones · ✨ Hechizos · 🗺️ Mapa · 👥 Party · ⏱️ Caza · 🔔 Avisos · ☰ Menú.",
"Ficha compacta con nombre, nivel, vida, maná, XP, oro y mochila.",
"El <b>tablero de tareas</b> ocupa menos y ya no tapa el joystick; muestra tus misiones, tus encargos y la Cacería en curso.",
"El icono 📜 muestra un «!» rojo cuando hay algo listo para cobrar.",
"Para todos: el grupo <b>⚙️ Sistema</b> ya trae Opciones, Caza y Avisos."
],
"id": "v402"
},
{
"v": "v401",
"ic": "⚡",
"c": "#34d27b",
"t": "Pago automático de gemas, cuevas de lobos y ratas, Cacería",
"s": "Gemas por Binance Pay, dos cuevas nuevas y tareas de caza",
"li": [
"<b>⚡ Pago automático de gemas</b> con Binance Pay: paquetes de 1, 3, 5, 10, 20 y 50 USDT (1 USDT = 1 💎). El juego reconoce tu pago y te acredita las gemas solo.",
"Dos cuevas nuevas de 16 pisos: la <b>Cueva de los Hombres Lobo</b> (nivel 45 a 450) y la <b>Madriguera de las Ratas Gigantes</b> (nivel 65 a 600), con un color y un jefe por tramo. <a href=\"#/cuevas\">Ver las cuevas</a>.",
"La <b>Cámara de los Cuatro Sellos</b> y su jefe, el Segador de las Cuatro Puertas: hacen falta cuatro jugadores.",
"El Hombre Lobo de las noches de Halloween es ahora el lobo arenoso de nivel 10, con sprite nuevo de cuatro direcciones.",
"<b>Cacería</b> (Misiones › 🎯): una tarea de caza según tu nivel que da XP, oro y puntos de racha.",
"La XP por muerte depende del nivel del enemigo: contra uno más fuerte ganas hasta un 40 % más. Todos los enemigos sueltan equipo.",
"HUD más cómodo en celulares de pantalla baja; las antorchas de estaca ya se clavan en el Submundo y tus mascotas reaparecen a tu lado si se quedan atrás."
],
"id": "v401"
},
{
"v": "v400",
"ic": "🕯️",
"c": "#b27bff",
"t": "Ambiente en la Red Subterránea",
"s": "Polvo, gotas, brasas y cristales con destello",
"li": [
"Polvo y gotas que se ven donde hay luz, brasas que suben de los braseros y destellos sobre los cristales.",
"Cada tipo de sala tiene su propio color. No cambia cuánto oscurece ni nada del combate."
],
"id": "v400"
},
{
"v": "v399",
"ic": "🌌",
"c": "#b27bff",
"t": "Ambientación de cuevas, torres y Submundo",
"s": "Cada lugar con su color, su luz y su vida",
"li": [
"Cada cueva tiene su atmósfera: la Cripta es azul frío, la Cueva de las Arañas violeta con esporas, las Catacumbas ámbar, el Pantano verde con luciérnagas, el Abismo rojo con brasas y la Mina ocre con chispas.",
"La <b>Torre del Lago</b> cambia de paleta cada 100 pisos, en seis tramos con nombre.",
"El <b>Submundo</b> es frío y azulado, con esporas cian, cristales que iluminan y goteras.",
"La boca de las cuevas del mundo abierto tiene resplandor, niebla y hongos que brillan."
],
"id": "v399"
},
{
"v": "v398",
"ic": "📜",
"c": "#ffc83d",
"t": "Tablón de la Ruta",
"s": "600 misiones globales cada día: gana el primero",
"li": [
"Se abre en el Diario: Progreso › Tareas › pestaña <b>📜 Tablón</b>.",
"<b>600 misiones iguales para todos</b>, cada una más difícil que la anterior. Se renuevan a medianoche (hora de República Dominicana).",
"<b>Gana el primero:</b> si alguien la cumple o la encuentra antes, desaparece para los demás.",
"Premios intransferibles: cofres y llaves del Tablón con oro de hasta 200.000, bolas de buff, equipo Raro y, muy rara vez, VIP de 15 o 30 días."
],
"id": "v398"
},
{
"v": "v397",
"ic": "🏜️",
"c": "#ff9d1c",
"t": "Karez, la ciudad escondida",
"s": "Bajo las ciudades hay otra ciudad",
"li": [
"Una pequeña ciudad de canales escondida bajo la Ruta: plaza con pozo, casas de tres pisos con sótano y decenas de vecinos que piden algo a cambio de pistas.",
"Los mapas dan coordenadas <b>aproximadas</b>: nada aparece marcado en tu mapa, hay que explorar.",
"Hay llaves personales e intransferibles y cofres con reliquias únicas. Descubrir cómo entrar es parte del juego."
],
"id": "v397"
},
{
"v": "v396",
"ic": "🧶",
"c": "#ff4a62",
"t": "El Sello del Ovillo",
"s": "La entrada a la Red Subterránea ya no es libre",
"li": [
"El acceso a la Red Subterránea ya no es un pozo abierto en la plaza: ahora es una <b>trampilla sellada con hilo rojo</b> dentro de un edificio que <b>cambia cada día</b> en cada ciudad.",
"Solo la abre la <b>Llave del Ovillo</b>, que se consigue siguiendo una cadena de misiones, hablando con la gente y resolviendo un acertijo escondido."
],
"id": "v396"
},
{
"v": "v395",
"ic": "🌄",
"c": "#34d27b",
"t": "El mundo abierto se pinta de verdad",
"s": "Suelo de pixel art con paleta propia para cada región",
"li": [
"Suelo de pixel art continuo en lugar de un mosaico de cuadros: la hierba tiene manchas, matas, flores y piedrecitas; la arena, ondas de viento; la ceniza, grietas; la nieve, ventisqueros.",
"Una <b>paleta propia para cada una de las 16 tierras</b>, con transiciones orgánicas entre biomas, caminos, orillas de agua, crestas de roca y adoquín y césped en las ciudades.",
"La nieve y la lluvia se posan sobre el suelo. No cambia el mapa ni las colisiones."
],
"id": "v395"
},
{
"v": "v394",
"ic": "🕳️",
"c": "#21d6c4",
"t": "La Red Subterránea de la Ruta",
"s": "Túneles que unen las 12 ciudades",
"li": [
"Bajo las 12 ciudades hay una plaza subterránea unida a las demás por túneles: sirve de camino entre ciudades.",
"12 cámaras de guardián, 12 cámaras de recursos, 6 ruinas con acertijo y vetas de mineral.",
"Si te derrotan abajo, reapareces en la ciudad cuya plaza subterránea queda más cerca."
],
"id": "v394"
},
{
"v": "v393",
"ic": "🏠",
"c": "#ff9d1c",
"t": "Las casas de los pueblos se pueden entrar",
"s": "16 locales con interior de pixel art en cada ciudad",
"li": [
"En las 12 ciudades, los 16 edificios tienen puerta: botón <b>🚪 Entrar</b> (o la tecla E) y fundido a un interior dibujado a mano.",
"Dentro hay tendero, clientes y animales que pasean; con 💬 Hablar cada uno te contesta con frases de su oficio.",
"Cada servicio (Armería, Botica, Herrería, Posada, Establo…) funciona desde su mostrador. Cinco estilos de arquitectura según la ciudad."
],
"id": "v393"
},
{
"v": "v392",
"ic": "🔧",
"c": "#9db3c9",
"t": "Precio del botín y árbol de habilidades",
"s": "El equipo vuelve a venderse a ≈324 🪙",
"li": [
"El equipo que sueltan los monstruos vuelve a venderse a ≈324 🪙 (se había quedado en 30).",
"Las habilidades del <b>Árbol</b> ya se colocan en los botones de hechizo y se cambian con el switch 🔀."
],
"id": "v392"
},
{
"v": "v391",
"ic": "🔥",
"c": "#ff9d1c",
"t": "Antorcha de estaca",
"s": "Luz cooperativa en el mundo abierto y en las cuevas",
"li": [
"Nuevo objeto de crafteo: la <b>antorcha de estaca</b> se clava en el mapa y, cuando cae la noche o hay oscuridad (también en cuevas oscuras), ilumina un rango de luz durante <b>4 horas</b>. Luego se apaga y hay que plantar otra.",
"Si un grupo planta varias, ilumina una gran zona: un camino iluminado entre amigos.",
"Comercio entre jugadores desde el nivel 1, solo de antorchas.",
"La noche vuelve a su ciclo largo de siempre."
],
"id": "v391"
},
{
"v": "v390",
"ic": "🌙",
"c": "#7d7cff",
"t": "Jugabilidad de las noches",
"s": "Treguas, topes de daño y NPC que no te atrapan",
"li": [
"En la ciudad y pegado a ella no salen cazadores ni hordas del evento. Al salir hay <b>tregua</b>: 150 s sin cazadores y 60 s sin hordas.",
"Si te refugias en la ciudad, o los dejas atrás, los enemigos del evento se esfuman.",
"Los enemigos de Halloween son finitos y más suaves, y <b>nadie muere de un solo golpe</b>.",
"El botín en línea sale igual al programado según el nivel del monstruo.",
"Los NPC del pueblo ya no atrapan jugadores ni estorban en las tiendas."
],
"id": "v390"
},
{
"v": "v388–v389",
"ic": "🔥",
"c": "#ff4a62",
"t": "Black Friday de gemas y noches más jugables",
"s": "Bono de gemas del 12 al 30 de noviembre",
"li": [
"<b>Promo Black Friday:</b> del 12 al 25 de noviembre, +25 % de gemas; del 26 al 30, +100 % (el doble). El bono cubre los primeros 20 USDT de compra por cuenta y no se suma al descuento de revendedor.",
"Anuncio dentro del juego y cinta en esta web.",
"Los enemigos de la noche hacen un <b>45 % menos de daño</b> y los del amo tienen un 30 % más de vida en lugar de pegar más fuerte.",
"Revisión del ataque de los 8 héroes al entrenar skills."
],
"id": "v388"
},
{
"v": "v386–v387",
"ic": "🏛️",
"c": "#ffc83d",
"t": "Templo de las Ocho Sendas",
"s": "Templo griego techado rodeado de bosque sagrado",
"li": [
"El lugar de entrenamiento es ahora un <b>templo griego techado</b> en pixel art real, rodeado de un bosque sagrado con hiedra, mariposas, luciérnagas y pétalos.",
"La pantalla de entrenamiento tiene botones <b>▶ Continuar</b> y <b>🚪 Salir</b>.",
"Monstruos nuevos en pixel art: hombres lobo, minotauros, medusas y gusanos. <a href=\"#/entrenamiento\">Ver el entrenamiento</a>."
],
"id": "v386"
},
{
"v": "v384–v385",
"ic": "🕷️",
"c": "#b27bff",
"t": "Cuevas-colmena con tope de monstruos",
"s": "Reaparición a los 3 minutos y reposición a los 90 días",
"li": [
"Las cuevas de Arañas, Catacumbas, Pantano, Abismo y Mina tienen un <b>tope de monstruos por cueva</b> para todo el servidor.",
"Cada muerte descuenta del tope; los monstruos reaparecen a los 3 minutos y, si se agota, la cueva se repone a los 90 días."
],
"id": "v384"
},
{
"v": "v382–v383",
"ic": "🧑‍🤝‍🧑",
"c": "#46a8ff",
"t": "Mercado de personajes",
"s": "Vende y compra personajes completos",
"li": [
"Un personaje (nivel, equipo, mascotas, oro…) tiene valor y se puede <b>vender o comprar</b> dentro del juego, con el servidor como intermediario.",
"Se paga en 💎 gemas o USDT (nunca en oro) y la comisión se cobra siempre en gemas.",
"Para vender un personaje tienes que conservar al menos otro; el personaje con el que juegas en ese momento no se puede vender."
],
"id": "v382"
},
{
"v": "v381",
"ic": "👥",
"c": "#34d27b",
"t": "Varios personajes por cuenta",
"s": "Pantalla «Elige tu personaje»",
"li": [
"Una cuenta puede tener <b>varios personajes</b> (por defecto 3). Al tocar ▶ CONTINUAR eliges con cuál jugar.",
"Son de la cuenta: gemas, apariencias, VIP, Premium, boletos e idioma de traducción. Son de cada personaje: nivel, clase, oro, mochila, equipo, mascotas, misiones, gremio y amigos.",
"«Nueva partida» ya no borra nada: ahora es «✦ Nuevo personaje»."
],
"id": "v381"
},
{
"v": "v380",
"ic": "💎",
"c": "#21d6c4",
"t": "Todas las gemas valen para todo",
"s": "Se acaba la diferencia entre gemas propias y transferidas",
"li": [
"Vengan de una recarga, del Mercado de Gemas o de otro jugador, <b>todas las gemas son iguales</b> y sirven para todo: apariencias, trajes, Bonus, Premium, boletos, cambio de clase y nombre, gremios y más."
],
"id": "v380"
},
{
"v": "v378–v379",
"ic": "🧭",
"c": "#9db3c9",
"t": "Cuevas compartidas",
"s": "Todos ven los mismos enemigos en la cueva",
"li": [
"Misma cueva y mismo piso = <b>mismos enemigos</b>, en las mismas posiciones y con las mismas variantes para todos los jugadores del grupo.",
"Cada piso se divide en zonas de enemigos que reaparecen a los 3 minutos."
],
"id": "v378"
},
{
"v": "v377",
"ic": "🌕",
"c": "#ffe680",
"t": "Fases de la luna y bono nocturno de party",
"s": "La luz de luna aclara la noche",
"li": [
"Fases lunares reales (ciclo de 29,5 días): la luna llena aclara la noche en exteriores y la luna nueva trae oscuridad total, así que hará falta antorcha.",
"La tarjeta de clima muestra la fase y el porcentaje de iluminación. <a href=\"#/clima\">Ver el clima</a>.",
"Las parties con bono de grupo ganan +1 % de XP de noche en el exterior."
],
"id": "v377"
},
{
"v": "v374–v376",
"ic": "✧",
"c": "#46a8ff",
"t": "Árbol de habilidades en los botones y mercados en horizontal",
"s": "HUD más ordenado y mercados para móvil horizontal",
"li": [
"Botón <b>✧ Árbol</b> en el Menú y en Equipo. Las habilidades del árbol se asignan solas a los botones ＋ al equiparlas.",
"El Mercado de Gemas y el de objetos se rediseñaron para móvil en horizontal: categorías a la izquierda, objetos en el centro, detalle a la derecha y barra de saldo."
],
"id": "v374"
},
{
"v": "v353–v373",
"ic": "🌳",
"c": "#34d27b",
"t": "Árbol de Linaje de Habilidades y Bazar USDT",
"s": "Habilidades secundarias y primeros pasos del Bazar",
"li": [
"<b>Árbol de Linaje</b>: panel visual con tu profesión como raíz y ramas para las 8 profesiones. Hasta tres habilidades secundarias; las de otra profesión rinden al 30 %.",
"Primeros pasos del <b>Bazar Global USDT</b> (BNB Smart Chain, botón MetaMask).",
"Mercados de la Seda y de Gemas rediseñados para móvil."
],
"id": "v353"
},
{
"v": "v335–v352",
"ic": "⚖️",
"c": "#c9a35a",
"t": "Economía, Iglesia y cuevas-colmena",
"s": "Bendición, cambio de clase y cueva de las Arañas",
"li": [
"<b>Bendición por vida</b> en la Iglesia: protege tu oro, mochila y bolsa de loot al morir y reduce la pérdida de XP.",
"<b>Cambio de clase</b> en la Iglesia por 1 💎, conservando nivel, nombre, inventario y progreso.",
"Botón de reporte de nivel/vida para jugadores con problemas.",
"Telas de araña: probabilidad de drop del 12 % al 5 %; patas de araña al 3 %.",
"Cueva de las Arañas con población tipo colmena y reaparición limitada."
],
"id": "v335"
},
{
"v": "v325–v334",
"ic": "⛏️",
"c": "#d9a441",
"t": "Mina de la Gran Montaña y tesoros",
"s": "12 pisos de laberintos oscuros cerca de Lanzhou",
"li": [
"<b>Mina de la Gran Montaña</b>: 12 pisos con laberintos oscuros, arañas de ocho colores (nivel 20 a 79), capataces y la Reina Tejedora en el piso 12.",
"<b>Refuerzo Arácnido</b> en la Herrería: patas y telas para potenciar equipo hasta nivel 5. <a href=\"#/forja\">Ver la forja</a>.",
"Vetas de mineral en las paredes de cada piso, hasta el diamante.",
"Los 100 tesoros de Halloween son los mismos para todo el servidor.",
"Todos ven los mismos monstruos en cuevas, mazmorras y mina.",
"Pociones: ahora puedes llevar hasta 800 de cada una."
],
"id": "v325"
},
{
"v": "v318–v324",
"ic": "💍",
"c": "#c46bff",
"t": "Joyería, influencers y aldeanos",
"s": "Anillo, amuleto y pendientes de nivel 10 a 620",
"li": [
"<b>Joyería</b>: anillos (puedes llevar dos), amuletos y pendientes en 13 niveles, del cobre al celestial. <a href=\"#/objetos/joyas\">Ver las joyas</a>.",
"Sistema de <b>influencers</b>: códigos de invitación con premios por jugador válido.",
"Mapa del mundo con botón <b>📍 Lugares</b>: todos los sitios con nombre y coordenadas.",
"Aldeanos nuevos que caminan por las ciudades, con 16 personajes distintos."
],
"id": "v318"
},
{
"v": "v304–v317",
"ic": "🛡️",
"c": "#ffb020",
"t": "Arte nuevo de objetos y equipo",
"s": "Iconos, sets de armadura, armas y escudos",
"li": [
"Iconos nuevos de pixel art para comida, pociones, gemas y llaves; <b>cofres de seis rarezas</b>; mochilas de 25 a 500 espacios.",
"Armas comunes de cinco tipos (espada, hacha, hoja alada, arco y báculo) en cinco niveles.",
"<b>Un set de armadura propio para cada clase</b>, y cada pieza da puntos de habilidad a tu área.",
"Escudos nuevos para el slot secundario y pantalla de Equipo con muñeco. <a href=\"#/equipo\">Ver los sets</a>."
],
"id": "v304"
},
{
"v": "v293–v303",
"ic": "🧙",
"c": "#ff8a3d",
"t": "Héroes detallados y party",
"s": "Sprites nuevos de los 8 héroes",
"li": [
"Los 8 héroes se ven mejor: contorno oscuro, sombra, luz de borde, respiración y destello rojo al recibir daño.",
"<b>Héroes detallados</b>: sprites nuevos y más finos para los 8 héroes, activados por defecto (se pueden apagar en Ajustes).",
"Trato entre jugadores gratis, aviso de «recibiste» y premio del Coliseo.",
"En party, todos ven los mismos monstruos en cuevas, Torre y jefes de área; quien entra después ve el estado real de la mazmorra."
],
"id": "v293"
},
{
"v": "v277–v292",
"ic": "🏛️",
"c": "#ffc83d",
"t": "Coliseo y PvP",
"s": "Arena, gradas, torneo con leones y botón 💀",
"li": [
"Coliseo rehecho: arena rodeada de gradas con público, entrada de <b>Gladiador o Espectador</b> y Torneo con leones.",
"Todos hacen exactamente el mismo daño en la arena y tú eliges cuánto apostar; hay un Campeón del Coliseo.",
"Zona segura alrededor del Coliseo.",
"Botón <b>💀 de PvP</b>, objetivo PvP automático y, en PC, clic derecho sobre un jugador para abrir su menú.",
"Con un plan activo eliges un distintivo (60 opciones de banderas y emojis) que todos ven junto a tu nombre. La ventana de party se arrastra a cualquier parte."
],
"id": "v277"
},
{
"v": "v276",
"ic": "🏛️",
"c": "#ffc83d",
"t": "Coliseo Karavan",
"s": "Un coliseo romano cerca de las ciudades, con taquillas. Entrada: 1000 ",
"li": [
"Un coliseo romano cerca de las ciudades, con taquillas. Entrada: <b>1000 🪙</b>.",
"<b>Todos contra todos</b> en una arena abierta con columnas y muros para cubrirte. Mínimo 2 gladiadores, hasta 16.",
"<b>Nivel e items igualados</b>: la vida es igual para todos y solo cuenta tu habilidad. <b>No pierdes nada</b> (XP ni items).",
"El combate dura <b>6 minutos</b>: la arena se va cerrando y quien queda fuera pierde vida. Gana el último en pie (o el que más vida tenga al acabar el tiempo).",
"El ganador se lleva el pozo de las entradas; el <b>5% se quema</b>."
],
"id": "v276"
},
{
"v": "v275",
"ic": "⚔️",
"c": "#46a8ff",
"t": "PvP gratis y party",
"s": "El PvP abierto ya no necesita VIP: se activa con el botón ⚔️ desde el ",
"li": [
"El <b>PvP abierto ya no necesita VIP</b>: se activa con el botón ⚔️ desde el nivel 1 (fuera de ciudades y mazmorras).",
"La <b>party es gratis</b>; solo el comercio sigue como servicio.",
"Ves el <b>% de crítico</b> de tus compañeros en su info y el tuyo en el menú de party."
],
"id": "v275"
},
{
"v": "v273",
"ic": "🕷️",
"c": "#34d27b",
"t": "Cuevas temáticas",
"s": "Cada cueva tiene su tema: Arañas (6 formas nuevas, más fuertes según b",
"li": [
"Cada cueva tiene su tema: <b>Arañas</b> (6 formas nuevas, más fuertes según bajas), <b>Catacumbas</b> (esqueletos, zombis y fantasmas), <b>Pantano</b> (serpientes y escorpiones) y <b>Abismo</b>.",
"El primer piso es más tranquilo cerca de la entrada: hay que adentrarse.",
"Cada piso trae ~20% más monstruos y más fuertes que el anterior."
],
"id": "v273"
},
{
"v": "v272",
"ic": "👥",
"c": "#ff9d1c",
"t": "Jugadores y consumo",
"s": "Toca a otro jugador para ver su ficha: clase, nivel, zona, party y ami",
"li": [
"Toca a otro jugador para ver su ficha: clase, nivel, zona, party y amistad, con mensaje privado y agregar amigo gratis.",
"<b>La party es gratis para todos.</b> El <b>comercio</b> es del servicio 🤝 Comercio y Party (3 💎) o del 👑 Plan Jugador (7 💎); sin eso salen con 🔒.",
"Los botones de uso rápido ahora pueden ser ❤️ poción de vida y 💧 poción de maná, y todos muestran cuántos tienes.",
"El panel <b>Consumo</b> bajo tu vida y maná muestra la imagen de la carne o pescado que comiste, con su barra de tiempo.",
"Las noches del evento de Halloween son más oscuras."
],
"id": "v272"
},
{
"v": "v271",
"ic": "📌",
"c": "#b27bff",
"t": "Encargos del día",
"s": "Nueva pestaña Progreso › Tareas › 📌 Encargos: 200 misiones sencillas (",
"li": [
"Nueva pestaña <b>Progreso › Tareas › 📌 Encargos</b>: 200 misiones sencillas (llevar paquetes entre ciudades, visitar lugares, caminar, cazar, pescar, minar, cocinar…).",
"Cada día salen 8 nuevos; aceptas hasta 4 y cobras hasta 8. Pagan poco XP y poco oro: son para moverte por el mapa.",
"Los encargos de viaje se marcan con 📌 en tu mapa y pagan más cuanto más lejos queda el destino.",
"Cadenas de mascotas: los puntos de pista y de defensa ahora están en lugares despejados (sin árboles ni agua) y alcanzables; los de defensa se marcan con 🛡️ en el mapa. Arreglado el bug de la misión del perro."
],
"id": "v271"
},
{
"v": "v269",
"ic": "🛒",
"c": "#ff6a5a",
"t": "Mercader renovado",
"s": "El Mercader ya no comercia Seda, Especias, Jade, Té ni Vidrio: ahora e",
"li": [
"El Mercader ya no comercia Seda, Especias, Jade, Té ni Vidrio: ahora es una <b>tienda ambulante</b> de objetos.",
"<b>🛒 Mi carruaje:</b> sube objetos desde tu mochila, ponles precio, abre o cierra tu tienda y fija a cuánto % compras.",
"<b>🏪 Tiendas:</b> buscador de objetos entre todas las tiendas abiertas; compra con 3 % de impuesto.",
"<b>Mapa:</b> las tiendas abiertas se marcan con 🛒; toca una para ver la tienda, escribir al Mercader en privado o ir hasta él.",
"El Máster puede cambiar de clase en cualquier momento (zona GM → 🎭 Cambiar de clase).",
"El Máster es inmortal, entra al Submundo sin VIP y puede teletransportarse tocando el mapa.",
"Arreglado: el Bolso de Fuego de 65 espacios ahora se conserva al guardar."
],
"id": "v269"
},
{
"v": "v263–v268",
"ic": "🔥",
"c": "#21d6c4",
"t": "El Submundo",
"s": "Nuevo mundo bajo las ruinas del Ágora Caída, con mobs míticos nv 40–35",
"li": [
"Nuevo mundo bajo las ruinas del Ágora Caída, <a href=\"#/submundo\">con mobs míticos nv 40–350</a>.",
"Portón de Fuego (8 placas) y el jefe Balor, nivel 400, 20 M de vida.",
"Pueblo-refugio: zona segura, reaparición y tiendas escondidas.",
"Botín propio: equipo común nv 30/50/60 y el Bolso de Fuego de 65 espacios.",
"Experiencia y oro por monstruo según su nivel."
],
"id": "v263"
},
{
"v": "v262",
"ic": "🏙️",
"c": "#ffc83d",
"t": "Pueblos más grandes",
"s": "Cada ciudad creció con un anillo exterior: calles empedradas, arcos de",
"li": [
"Cada ciudad creció con un anillo exterior: calles empedradas, arcos de entrada con el nombre de la ciudad y casas con el estilo de cada cultura. Las ciudades son zona segura."
],
"id": "v262"
},
{
"v": "v258–v267",
"ic": "⚡",
"c": "#46a8ff",
"t": "Cuevas más fluidas",
"s": "Las cuevas se dibujan desde caché y solo procesan los monstruos cercan",
"li": [
"Las cuevas se dibujan desde caché y solo procesan los monstruos cercanos: mucho más FPS, sobre todo en celulares."
],
"id": "v258"
},
{
"v": "v258–v267",
"ic": "🖥️",
"c": "#21d6c4",
"t": "Pantalla completa y brasas",
"s": "Entrada en pantalla completa y título animado",
"li": [
"El juego entra en pantalla completa al tocar y el título tiene brasas animadas."
],
"id": "v258"
}
]);

/* v553: las novedades cortas ({v:539,c:'mapa1',t,s}) no traían li, id ni color y la página «Novedades» fallaba (map de undefined): se completan aquí */
{const CC={mapa1:'#e8a020',mapa2:'#7ac8f0',mapa:'#4aa3ff',mascotas:'#ffc83d',fix:'#bfeaff',mercado:'#7dff9a',misiones:'#d8c9a0',jefes:'#ff7b7b',new:'#b27bff'};
 NEWS.forEach(n=>{const v=String(n.v).replace(/^v/i,'');n.v='v'+v;if(!n.id)n.id='v'+v;if(CC[n.c])n.c=CC[n.c];if(!n.c)n.c='#bfeaff';if(!Array.isArray(n.li)||!n.li.length)n.li=n.s?[n.s]:[]})}
/* v566: Informe de actualizaciones (v533 → v565) con imágenes */
P.informe=()=>head('Informe de actualizaciones','Resumen ilustrado de todo lo que se hizo en Karavan Online desde la versión 533 hasta la 565: mundo, islas, mascotas, estabilidad y el nuevo Hrímland.')
 +'<h2>🌍 El mapamundi</h2>'+fig('inf-mundo.webp','Mapamundi: Sericia arriba, el mar en medio, Hrímland abajo','Botón 🌍 Mundo del mapa')
 +'<ul><li>Botón <b>🌍 Mundo</b>: los dos continentes y el Mar de la Ruta Marítima en un solo mapa vertical (Sericia arriba, Hrímland abajo, el mar en medio).</li><li>Zoom hasta ×24, arrastrar, pellizcar, rueda del ratón y 🎯 para que te lleve a ti.</li><li>Estética de <b>mapa antiguo</b>: pergamino, marco de tinta, olas dibujadas y orillas quemadas.</li><li>Las <b>41 islas reales</b> con su nombre, zona y nivel; toca una isla y te lleva a ella.</li></ul>'
 +'<h2>🏝️ Islas pintadas a mano</h2>'+fig('inf-islas.webp','Archipiélago del mapamundi','Cada isla con su forma, costa y ciudad')
 +fig('inf-puerto.webp','Muelle y costa de una isla','Interior pintado a 24 px por casilla')+fig('inf-aldea.webp','Aldea de una isla','Casas, monumentos y calles rehechos')
 +'<ul><li>El fondo de cada isla se pinta en alta calidad (terreno suave, costas con espuma, árboles y campos).</li><li><b>8 casas, 36 monumentos</b> y las estructuras (templo, faro, calavera, cráter, naufragio, ruinas) rehechos.</li><li>Edificios de las ciudades de las islas con tejado, puerta y letrero, y la entrada de la mina rehecha.</li></ul>'
 +'<h2>⚓ Mar, puertos y Astillero</h2><ul><li><b>Astillero del Desierto</b> y puertos pesqueros con astillero en los dos continentes (Puerto Espejismo y Puerto Escarcha), con aldeanos, muelle, botes y redes.</li><li><b>Encargos del Astillero</b>: visitar, aportar materiales y terminar un barco; cada día sale uno nuevo.</li><li>La laguna de Puerto Espejismo y el <b>Gran Temblor del 21/7/2027</b>, cuando el mar sube hasta el Astillero.</li></ul>'
 +'<h2>🏰 Gremios</h2><ul><li>Territorios de gremio rehechos: al reclamar, el gremio recibe un <b>pueblito amurallado</b> listo (muralla, torres, puerta, casas y la Bandera) y los planos cuestan menos.</li></ul>'
 +'<h2>🦖 Mascotas, monturas y héroes</h2><ul><li><b>T-Rex nuevo</b>: dibujo sólido y nítido en 4 direcciones; ya no cambia de color al golpearlo y nadie lo atraviesa.</li><li>Color a elección para la mascota (12 colores listos) desde ✨ Habilidades y equipo.</li><li>Los héroes corren <b>+30 %</b>; la nieve y el frío frenan menos.</li><li>Las mascotas que te siguen y las monturas se ven ahora entre jugadores.</li></ul>'
 +'<h2>🛡️ Estabilidad y rendimiento</h2><ul><li>El servidor ya no se reinicia por un error suelto (antes sacaba a todos a la vez).</li><li>Arreglados el mundo vacío con recarga cada 10-20 s y la pantalla negra en algunos celulares.</li><li><b>Pantalla de carga</b> con barra de progreso: no entras hasta que estén listas las imágenes.</li><li>Diagnóstico remoto de errores de celulares y menos trabajo de dibujo en los pueblos.</li></ul>'
 +'<h2>📱 App instalable y pueblos vivos</h2><ul><li>Se instala como app (Android directo, iOS con Compartir → Añadir a inicio), en pantalla completa.</li><li>Letreros con icono en todos los edificios de los pueblos: Herrería, Armería, Botica, Posada, Gremio y más.</li></ul>'
 +'<h2>❄️ Hrímland: los Cuatro Centinelas</h2>'+fig('inf-altar.webp','Estatua y altar de Capricornio','Cada centinela tiene su santuario en un rincón distinto')+fig('inf-pacto.webp','El Pacto celestial','Niveles 1-10, esquirlas y saga de 4 capítulos')
 +'<ul><li><b>4 celestiales</b> del Zodíaco nórdico despiertan: <b>Aries</b> (+daño), <b>Géminis</b> (+velocidad), <b>Capricornio</b> (+vida) y <b>Acuario</b> (+energía).</li><li>Cada uno tiene su <b>estatua y su altar</b>, repartidos por el continente; se descubren al acercarte y quedan marcados en el mapa.</li><li><b>Pacto</b>: eliges a quién jurar y lo subes con esquirlas (de jefes, monstruos junto al altar y cofres del Zodíaco). Saga de 4 capítulos con ítems raro, épico y legendario.</li><li><b>7 mecánicas nuevas</b> en los jefes de área nórdicos y auroras boreales sobre el cielo de Hrímland.</li></ul>'
 +'<h2>⚔️ Jefes y héroes en acción</h2>'+fig('inf-jefe.webp','Coloso de Dungio · Nv 245','Los jefes de área tienen ataques que hay que esquivar')+fig('inf-clase.webp','Mago · Cartógrafos del Fuego','8 clases, cada una con su habilidad estrella')
 +'<ul><li>Tráiler oficial de 2 minutos con las 8 clases y los 8 jefes de área (versión horizontal y vertical).</li></ul>'
 +note('Para ver cada versión una por una, entra a <a href="#/novedades">Novedades</a>.');
P.novedades=()=>head('Novedades','Lo que se fue añadiendo al juego, de la versión más reciente a la más antigua.')
 +'<div class="vchips" aria-label="Saltar a una versión">'+NEWS.map(n=>'<a href="#/novedades~'+n.id+'" style="--hc:'+n.c+'">'+n.v+'</a>').join('')+'</div>'
 +NEWS.map(n=>'<article class="nw" id="'+n.id+'" style="--hc:'+n.c+'"><header><span class="nv">'+n.v+'</span><h2>'+n.ic+' '+n.t+'</h2></header><ul>'+n.li.map(x=>'<li>'+x+'</li>').join('')+'</ul></article>').join('')
 +note('Las notas completas de cada versión (con todos los números) las publica el equipo en el chat global y en el juego al actualizar.');


/* =====================================================================
   v607 · LA CALETA DE SAN BRAULIO y MERCADOS Y TIENDAS (páginas nuevas)
   Los datos salen del servidor del juego (caleta-geo.js, caleta-srv.js, seda.js, market.js)
   ===================================================================== */

/* ---------- La Caleta de San Braulio ---------- */
P.caleta=()=>head('La Caleta de San Braulio','Un pueblo pesquero abandonado en la costa sur de Sericia, con 500 cofres enterrados bajo sus bodegas.')
 +'<div class="lore"><p>Cuentan que la Caleta de San Braulio fue un buen puerto de pesca y sal. Hoy el techo de sus casas está hundido, los botes yacen encallados y la niebla no se va nunca. En el cartel del muelle, alguien tachó «prohibido amarrar de noche» y escribió debajo, con alquitrán: <b>«Ella no deja amarrar.»</b> Las tumbas del cementerio están vacías: los pescadores no volvieron ni para ser enterrados.</p></div>'
 +'<h2 id="llegar">📍 Cómo llegar</h2><ul>'
 +'<li>Está en la <b>costa sur de Sericia</b>. Al acercarte sale el rótulo <b>«Caleta de San Braulio»</b>.</li>'
 +'<li>El pueblo tiene casas hundidas, un muelle podrido, botes encallados, redes, barriles, tumbas, un pozo y una fogata que sigue encendida. Hay cangrejos y fantasmas de pescadores.</li>'
 +'<li>Solo una casa tiene luz: ahí vive <b>Marenka, la Última Pescadora</b> (el ❗ sobre su cabeza te avisa de que tiene misión).</li>'
 +'<li>Bajo la <b>Casa del Muelle</b> hay un hueco: es la entrada a las <b>Bodegas de la Caleta</b>.</li></ul>'
 +'<h2 id="plantas">🕳️ Las Bodegas de la Caleta: 4 plantas</h2>'
 +tbl(['Planta','Nombre','Nivel','Cofres','Oro por cofre común','Luz'],[
   ['1','Bodegas anegadas','25','150','55 🪙','Con luz'],
   ['2','Túneles de contrabandistas','35','135','95 🪙','Con luz'],
   ['3','Cripta de los ahogados','45','115','150 🪙','🌑 Oscura'],
   ['4','Cámara del Leviatán','50','100','220 🪙','🌑 Oscura']],[0,2,3,4])
 +'<p>El nivel es el de los monstruos de la planta, y el oro por cofre es aproximado (varía un poco de cofre a cofre y es el doble en los de plata y el cuádruple en los de oro). En total hay <b>500 cofres</b>. Las plantas 3 y 4 son oscuras: <b>lleva antorchas</b>.</p>'
 +note('<b>⚔️ Dificultad: difícil.</b> Solo hay monstruos que ya conoces (esqueletos, zombis, bandidos, asesinos, arañas, serpientes, vigías, segadores, vampiros, demonios, lamias, cocodrilos…), pero con <b>+15 % de vida y +10 % de daño</b>, élites y <b>emboscadas</b> al desenterrar cofres. Hay dos jefes con ataques avisados y tres fases: la <b>Madre de las Mareas</b> (planta 3) y el guardián final, el <b>Leviatán Varado</b> (planta 4). Ve con tu grupo.')
 +'<h2 id="cofres">⛏️ Los cofres enterrados</h2><ul>'
 +'<li>Cada cofre está bajo un <b>montículo de tierra</b>. Se desentierra con <kbd>E</kbd> o con el botón de acción, pegado al montículo: tardas <b>1,25 segundos</b> sin moverte ni recibir daño.</li>'
 +'<li><b>Cada cofre se abre una sola vez por personaje.</b> El servidor lleva la cuenta, así que no se pueden repetir ni dejar para otro.</li>'
 +'<li>El montículo muestra el tipo de cofre: <b>común</b> (6 de cada 10), <b>de plata</b> (casi 3 de cada 10) y <b>de oro</b> (1 de cada 10). Los de plata y oro dan más oro y más pociones, y es más probable que traigan equipo.</li>'
 +'<li>Algunos cofres están <b>malditos</b> (alrededor de 1 de cada 30): premian un poco más, pero al abrirlos sale una <b>emboscada</b>.</li>'
 +'<li><b>Qué dan:</b> oro pequeño, pociones de vida y de maná, a veces equipo común o épico, y reliquias de colección. <b>No regalan gemas</b>, y el equipo único solo sale de las misiones y de los premios por reliquias.</li>'
 +'<li>Cada cofre suma un poco de experiencia: abrir los 500 equivale a unos <b>3 o 4 niveles</b>.</li>'
 +'<li><b>Ritmo máximo:</b> 1 cofre cada 1,1 segundos, 90 por hora y 260 por día. No hace falta correr: el tope está para que nadie se pase todo el día cavando.</li></ul>'
 +'<h2 id="reliquias">🏺 Las 24 reliquias</h2><p>Seis <b>cofres especiales</b> por planta guardan una reliquia de colección. Son 24 en total:</p>'
 +'<p><small>Anzuelo de plata · Dedal de capitán · Brújula sin norte · Pipa de espuma · Medallón de la Virgen del Mar · Moneda de dos caras · Reloj de arena roto · Cuerno de niebla · Rosario de coral · Sextante torcido · Carta de navegar · Vaso de peltre · Pendiente de marinero · Sello del gremio · Llave de bodega · Candil de aceite · Mascarón diminuto · Botón de uniforme · Peine de nácar · Cuchillo de destripar · Perla gris · Silbato de contramaestre · Medalla del náufrago · Campanilla de proa</small></p>'
 +tbl(['Reliquias reunidas','Premio'],[
   ['8','Pociones de vida y de maná y experiencia'],
   ['16','Más pociones y experiencia, y un objeto único: la <b>Rodela de Coral Negro</b>'],
   ['24','Completas la última misión de Marenka: <b>El tesoro de la Caleta</b>']],[0])
 +'<h2 id="misiones">📜 Las seis misiones de Marenka</h2><p>Se hacen <b>en orden y una sola vez por personaje</b>. Para aceptar o entregar una, habla con Marenka (el servidor comprueba que estés a su lado). Los cofres se cuentan exactos; los monstruos y los jefes solo cuentan <b>dentro de la cueva</b> y con la misión aceptada.</p>'
 +tbl(['#','Misión','Nivel','Qué hay que hacer','Premio'],[
   ['1','Las redes rotas','25','Derrotar 50 monstruos y desenterrar 15 cofres en la planta 1','Calzas de Pescador Maldito (única), pociones y experiencia'],
   ['2','El diario del capitán','30','Derrotar 70 monstruos y desenterrar 25 cofres en la planta 2','Botas del Marinero Ahogado (únicas), pociones y experiencia'],
   ['3','La Madre de las Mareas','38','Derrotar 60 monstruos en la planta 3 y a la Madre de las Mareas','Guantes de la Madre Marea (únicos), pociones y experiencia'],
   ['4','Hueso de leviatán','45','Derrotar 60 monstruos y desenterrar 40 cofres en la planta 4','Gorro del Capitán Ahogado (único), pociones y experiencia'],
   ['5','El Leviatán varado','50','Derrotar al Leviatán Varado en la Cámara del Leviatán','Arpón del Leviatán Varado (legendario único), pociones y experiencia'],
   ['6','El tesoro de la Caleta','50','Reunir las 24 reliquias','Cota de Escamas del Leviatán (única), pociones y experiencia']],[0,2])
 +'<h2 id="consejos">🧭 Consejos</h2><ul>'
 +'<li>Sube las plantas <b>en orden</b>: las misiones van por plantas y los monstruos de la 3 y la 4 pegan fuerte.</li>'
 +'<li>Lleva <b>antorchas</b> para las plantas oscuras y suficientes <b>pociones</b>: las emboscadas llegan sin aviso.</li>'
 +'<li>Un cofre maldito es un buen momento para tener la vida llena y a tu grupo cerca.</li>'
 +'<li>Para los dos jefes, ve con un grupo equilibrado: mira <a href="#/clases">las 8 clases</a> y <a href="#/estrella">la Estrella de las Ocho Sendas</a>.</li></ul>'
 +note('Esta página sale de los datos del servidor del juego. Las plantas, los cofres y las misiones de arriba son los de hoy.');

/* ---------- Mercados y tiendas ---------- */
P.mercados=()=>head('Mercados y tiendas','Dónde se compra, se vende y se comercia entre jugadores, y cuánto cobra cada lugar.')
 +note('<b>📌 Casi todo lo que se paga con oro lleva un 3 %</b> de impuesto o comisión. En las tiendas de los pueblos y en el comercio de mercancías, los precios que ves ya lo incluyen.')
 +'<h2 id="mapa">🗺️ Dónde se comercia</h2>'
 +tbl(['Lugar','Qué se comercia','Con qué se paga','Cuánto cobra'],[
   ['🏪 <b>Mercado del pueblo</b>','Objetos, mascotas, monturas y provisiones a precio fijo; también subastas','🪙 Oro o 💎 gemas','En oro, 3 % (el comprador paga un 3 % más y el vendedor cobra un 3 % menos). En gemas, el vendedor cobra el 95 %'],
   ['🏛️ <b>Mercado de la Seda</b> y 💎 <b>Mercado de Gemas</b> (Gremio de la Seda › Mercados)','Objetos y boletos de servicio; gemas. Con ofertas y órdenes de compra','🪙 Oro (los boletos también en 💎)','3 % al publicar (no se devuelve) y 3 % al comprar'],
   ['🛒 <b>Carreta del Mercader</b>','Objetos y provisiones, a los precios que fijó el Mercader','🪙 Oro','3 % de impuesto'],
   ['🤝 <b>Trato directo</b>','Objetos, mascotas, provisiones y oro entre dos jugadores','—','3 % del oro enviado'],
   ['💵 <b>Mercado USDT</b>','Objetos, mascotas, boletos y gemas pagados con dinero real, con garantía del juego','USDT por Binance Pay','5 %, descontada al vendedor']],[])
 +note('<b>🪙 Próximamente: el Mercado KARAVAN.</b> Reemplazará al Mercado USDT cuando el equipo lo encienda en el juego (el token ya existe), y más adelante permitirá vender <b>oro</b> por KARAVAN (esa parte queda cerrada por ahora y se abrirá más adelante), en lotes que se compran enteros o por partes. Mira <a href="#/kvmercado">Mercado entre jugadores y VIP</a>.')
 +'<h2 id="seda">🏛️ Gremio de la Seda: tres pestañas</h2><p>En las ciudades, el Gremio de la Seda abre una ventana con tres pestañas:</p><ul>'
 +'<li><b>📦 Comercio:</b> la lista de mercancías (<b>Seda, Especias, Jade, Té, Vidrio y Hierbas</b>) con el precio al que compras y el precio al que vendes. Al elegir una ves cuánto tienes, cuánto pagas o recibes y, si ya la tenías, tu <b>ganancia o pérdida contra tu costo medio</b>. Los precios ya incluyen el impuesto. Las <b>Hierbas</b> sirven para curar mascotas y para las misiones del Maestro de animales.</li>'
 +'<li><b>🛠️ Servicios:</b> la mejora de Caravana, la Espada y reparar el equipo, con el precio con impuesto.</li>'
 +'<li><b>🏛️ Mercados:</b> la puerta al Mercado de jugadores, al Mercado de la Seda y al Mercado de Gemas, y dónde comprar pociones, lazos y trajes.</li></ul>'
 +'<h2 id="libros">📖 El Mercado de la Seda y el Mercado de Gemas</h2><p>Son libros de ofertas entre jugadores con las mismas reglas: <b>objetos</b> (Mercado de la Seda), <b>gemas</b> (Mercado de Gemas) y <b>boletos de servicio</b>.</p><ul>'
 +'<li>Puedes <b>vender</b> (poner una oferta) o <b>comprar</b> (poner una orden de compra, y el oro queda en depósito).</li>'
 +'<li>Para <b>publicar</b> hace falta tener activo el <b>🎯 Combo Cazador</b> (el <a href="#/premium">Plan Jugador</a> ya lo incluye). Comprar lo que otro publicó es libre.</li>'
 +'<li>Cobran <b>3 % a quien publica</b> (se cobra al publicar y no se devuelve) y <b>3 % a quien acepta</b> la oferta.</li>'
 +'<li>Las ofertas duran <b>8 días</b>; si vencen o las retiras, lo publicado vuelve a su dueño (la comisión de publicar no). Puedes tener hasta <b>20 ofertas</b> a la vez.</li>'
 +'<li>Las gemas que compras aquí son <b>gemas normales</b>: valen para todo (apariencias, VIP, boletos, Bonus y gremios).</li>'
 +'<li><b>Tope diario:</b> cada cuenta puede <b>comprar hasta 10 💎 por día con oro</b> en el Mercado de Gemas (ventana móvil de 24 horas, todos tus personajes juntos). Si otro jugador llena tu orden de compra, también cuenta. Las gemas de la tienda o pagadas con KARAVAN no tienen este tope. El equipo puede ajustarlo y se anunciará aquí.</li>'
 +'<li>Para <b>enviar gemas</b> a otro jugador la cuenta necesita <b>Nivel 6</b> y <b>3 días</b> de antigüedad.</li></ul>'
 +'<h2 id="carreta">🛒 La carreta del Mercader</h2><p>El <b>Mercader con Licencia</b> puede estacionar su carreta donde quiera en el mundo abierto o en una mazmorra (en las ciudades no) y seguir farmeando mientras su tienda trabaja.</p><ul>'
 +'<li>Aparece un <b>campamento</b> con carpa de rayas, banderín, la carreta (que arrastran minotauros) y el letrero <b>«TIENDA DE …»</b> con su nombre.</li>'
 +'<li>Los demás jugadores van hasta la carreta, la tocan y la usan como tienda: <b>Comprar</b> y <b>Vender objetos</b> a los precios que fijó el Mercader, con el 3 % de impuesto. Lo que el Mercader pone a la venta solo se compra en su carreta (ya no sale en el Mercado general).</li>'
 +'<li>El servidor mide la distancia: <b>lejos de la carreta no se puede comprar ni vender</b>. Si la carreta está en otro mundo (mazmorra o mundo abierto), la ventana avisa dónde está.</li>'
 +'<li>El Mercader la recoge con un botón desde cualquier lugar. Si se desconecta más de <b>2 minutos</b> o se le vence la licencia, se recoge sola (sus objetos quedan guardados en <b>🛒 Mi carruaje</b>).</li></ul>'
 +'<h3 id="caja">🏦 La caja de la tienda</h3><ul>'
 +'<li>Para <b>comprarles</b> objetos o provisiones a otros jugadores, el Mercader deposita oro en la <b>caja de su tienda</b> (🛒 Mi carruaje › Caja de la tienda: depositar, retirar, depositar todo, retirar todo). <b>La tienda paga solo con ese oro.</b></li>'
 +'<li>Si la caja está vacía o no alcanza, los jugadores no pueden venderle: el servidor lo rechaza y dice cuánto hay y cuántas unidades alcanzan.</li>'
 +'<li>Lo que el Mercader <b>gana vendiendo</b> desde su carreta entra directo a la caja: la tienda se financia sola y él retira el oro cuando quiera.</li>'
 +'<li>La caja se guarda en su cuenta: no se pierde si recoge la carreta, se desconecta o se le vence la licencia.</li>'
 +'<li>El Mercader fija sus precios: «compro objetos al ___ %» y el precio por unidad de las <b>provisiones</b> que compra (sección «Lo que compro»). La lista de <b>🏪 Tiendas</b> dice qué compra cada una y cómo está su caja.</li></ul>'
 +'<h2 id="trato">🤝 Trato directo entre dos jugadores</h2><ul>'
 +'<li>Los dos jugadores deben tener <b>nivel 5 o más</b>, estar conectados y no estar en otro trato.</li>'
 +'<li>Cada uno puede ofrecer hasta <b>6 objetos</b> de su mochila, mascotas, provisiones y oro. Lo que ofreces queda <b>retenido</b> hasta cerrar.</li>'
 +'<li>Los dos tienen que pulsar <b>«Acepto»</b>. Cualquier cambio anula las dos aceptaciones, y el servidor hace el intercambio de golpe, sin que nadie pueda quedarse con las dos partes.</li>'
 +'<li>Comisión: <b>3 % del oro enviado</b> (quien lo recibe cobra el 97 %).</li>'
 +'<li><b>Tope diario de oro:</b> cada cuenta puede <b>entregar hasta 100.000 🪙 por día</b> en tratos directos (el equipo puede ajustarlo). Recibir oro no gasta el tope. Para cantidades grandes usa el Mercado de la Seda o el de Gemas.</li>'
 +'<li>Sin servicio activo tienes <b>un trato gratis al día</b>, con límites y 1.500 🪙 de comisión. Para comerciar sin límite hace falta <b>🤝 Comercio y Party</b> (3 💎) o el <b>👑 Plan Jugador</b> (7 💎).</li></ul>'
 +'<h2>Sigue leyendo</h2><div class="hits cols">'
 +'<a class="hit" href="#/premium" style="--hc:#ffc83d"><b>💎 Servicios premium</b><small>Planes, licencias y lo que incluye cada uno.</small></a>'
 +'<a class="hit" href="#/farmeo" style="--hc:#ff9d1c"><b>💰 Farmeo, oro y botín</b><small>De dónde sale el oro y en qué se gasta.</small></a>'
 +'<a class="hit" href="#/kvmercado" style="--hc:#14f195"><b>🏪 Mercado entre jugadores y VIP</b><small>Cómo será el Mercado con el token KARAVAN.</small></a></div>';

/* ---------- avisos cruzados en páginas existentes ---------- */
{const f=P.cuevas;P.cuevas=function(){return f.apply(this,arguments)+note('<b>🏚️ ¿Buscas cofres enterrados?</b> Bajo la Caleta de San Braulio, en la costa sur de Sericia, hay unas bodegas de 4 plantas (nivel 25 a 50) con 500 cofres y dos jefes. <a href="#/caleta">Ver la Caleta de San Braulio</a>.')}}
{const f=P.mundo;P.mundo=function(){return f.apply(this,arguments)+note('<b>🌊 La costa de Sericia:</b> el borde del continente es mar abierto, con playa de arena y oleaje; ni jugadores ni monstruos entran al agua. <b>🏚️ En la costa sur</b> está la <a href="#/caleta">Caleta de San Braulio</a>, un pueblo pesquero abandonado con unas bodegas llenas de cofres enterrados.')}}


/* =====================================================================
   v607 · TOKEN KARAVAN y MODO TIKTOK
   ===================================================================== */
const KVC='#14f195';
const kvCard=(ic,t,s)=>'<div class="hit" style="--hc:'+KVC+'"><b>'+ic+' '+t+'</b><small>'+s+'</small></div>';
const kvLinks=(ids)=>'<div class="hits cols">'+ids.map(id=>{const x=FLAT.find(f=>f[0]==id);return x?'<a class="hit" href="#/'+id+'" style="--hc:'+KVC+'"><b>'+x[1]+' '+x[2]+'</b><small>'+({karavan:'Qué es, las reglas de la casa y el plan.',kvreparto:'Quién tiene qué, qué queda bloqueado y adónde va el dinero.',kvcomprar:'Guía corta para comprar KARAVAN con SOL, paso a paso.',kvpremium:'Todo el premium sin costo hasta el 27 de febrero de 2027.',kvpagar:'Cómo será comprar gemas, VIP y planes con el token.',kvmercado:'Cómo se vende y se compra entre jugadores con KARAVAN, de wallet a wallet.',kvriesgos:'Lo que tienes que saber antes de tocar un token.'})[id]+'</small></a>':''}).join('')+'</div>';
const KVMINT='HMDM7p5Dt7BEqnVyooMrd5oLqn4xGos48x6idgb9G5Jt',KVPOOL='HHoTNALSbV62wdzzB7uwXduW823S575B2sscyMngTYdL'; const kvStatus=()=>note('<b>✅ Estado: KARAVAN ya existe en Solana.</b> Se creó el 27 de diciembre de 2026. Su dirección oficial, el candado del equipo y el pool de liquidez están publicados en esta sección y en el botón <b>🪙 Token KARAVAN · Transparencia</b> del sitio; cualquiera puede comprobarlos en un explorador de Solana. <b>Lo que todavía no está encendido:</b> el cobro con KARAVAN dentro del juego y el Mercado entre jugadores; el equipo los enciende por etapas, empezando con una prueba con un pago real. Hoy el juego se sigue pagando como siempre (gemas con el pago automático de Binance Pay). Cada cambio se anuncia aquí y en el chat global.'); const kvAddr=a=>'<span style="font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:13px;word-break:break-all;user-select:all">'+a+'</span>';
const kvWal=(ic,t,d,a)=>'<div class="hit" style="--hc:'+KVC+'"><b>'+ic+' '+t+'</b><small>'+d+'</small><div style="margin-top:7px;text-wrap:balance">'+kvAddr(a)+'</div></div>';
const kvRisk=()=>note('<b>⚠️ Esto no es una inversión ni una promesa de ganancias.</b> Un token puede subir, bajar o perder todo su valor, y nadie puede garantizarte lo contrario. Lo que lees aquí describe cómo funcionará el juego; no es asesoría financiera ni legal.',true);

/* ---------- v612 · las reglas del Mercado KARAVAN EN VIVO ----------
   GET /kvm-rules (público, solo lectura) devuelve las reglas en vigor y los valores de fábrica del código: la tabla se arma con eso, así la wiki nunca queda desactualizada. */
const KVLIVE=[
 ['Estado del Mercado',null,r=>['Apagado','En pruebas: solo el equipo','Abierto para todos'][r.mode|0]+(r.test?' · red de pruebas (sin dinero real)':'')],
 ['Comisión del Mercado','fee',v=>fmt(v/100)+' %'],
 ['Plan Jugador para comerciar','vip',v=>v?'Sí':'No'],
 ['Nivel mínimo para vender','lv',v=>'Nivel '+fmt(v)],
 ['Antigüedad mínima para vender','age',v=>fmt(v)+(v==1?' día':' días')],
 ['Cuenta ligada a Google','gg',v=>v?'Sí':'No'],
 ['Publicaciones por día','dmax',v=>v>0?fmt(v):'Sin tope'],
 ['Publicaciones por día en el primer mes','dnew',v=>v>0?fmt(v):'Sin tope'],
 ['Duración del «primer mes» de una cuenta','dold',v=>fmt(v)+' días'],
 ['Tope diario en KARAVAN','dtok',v=>v>0?fmt(v)+' KARAVAN':'Sin tope'],
 ['Venta de oro por KARAVAN','go',v=>v?'Abierta':'Cerrada por ahora (se abrirá más adelante)'],
 ['Oro puesto en venta por día','dgold',v=>v>0?fmt(v)+' 🪙':'Sin tope'],
 ['Mínimo de un lote de oro','mg',v=>fmt(v)+' 🪙'],
 ['Anuncios a la vez por jugador','maxl',v=>fmt(v)],
 ['Compra mínima por partes','mp',v=>fmt(v)+' % del lote original'+(v>=100?' (solo lotes enteros)':'')],
 ['Tiempo para pagar una orden','ttl',v=>fmt(v)+' minutos'],
 ['Espera de una wallet nueva','wcd',v=>fmt(v)+' horas'],
 ['Wallet que dejas: otra cuenta no la usa durante','wh',v=>fmt(v)+' días']];
function kvLiveInit(root){
  const box=root&&root.querySelector&&root.querySelector('#kvlive');if(!box||typeof fetch!=='function')return;
  const fail=()=>{box.innerHTML=note('No pude leer las reglas en vivo ahora mismo (el servidor no respondió). Los números del texto son los <b>de fábrica</b>; vuelve a abrir la página en un momento.',true)};
  fetch('/kvm-rules',{cache:'no-store'}).then(x=>{if(!x.ok)throw new Error('http '+x.status);return x.json()}).then(r=>{
    if(!r||!r.ok||!r.df)throw new Error('formato');
    let cambios=0;const rows=KVLIVE.map(k=>{const key=k[1],f=k[2];
      if(!key)return [k[0],'Apagado hasta el lanzamiento',esc(f(r)),'—'];
      const fac=key in r.df?r.df[key]:r[key],now=r[key],same=now===fac;if(!same)cambios++;
      return [k[0],esc(f(fac)),'<b>'+esc(f(now))+'</b>',same?'✅ de fábrica':'✏️ cambió']});
    box.innerHTML=tbl(['Regla','De fábrica','En vigor hoy',''],rows,[])+'<p><small>'+(cambios?'El equipo ajustó <b>'+cambios+'</b> regla'+(cambios==1?'':'s')+' respecto a la fábrica.':'Hoy todas las reglas están como de fábrica.')+' Leído del servidor al abrir esta página.</small></p>';
  }).catch(fail);
}

/* ---------- El token KARAVAN ---------- */
P.karavan=()=>head('El token KARAVAN','La moneda del reino de las caravanas: así encajará con el juego.')
 +'<div style="display:flex;align-items:center;gap:14px;margin:4px 0 16px"><img src="kv-token-sm.webp" width="84" height="84" alt="El token KARAVAN: una K dorada dentro de un marco circular" style="border-radius:50%;flex:none;filter:drop-shadow(0 0 14px rgba(255,200,64,.6))"><div><b style="font-size:20px;letter-spacing:.06em;color:#ffd978">KARAVAN</b><br><small>Ya está en Solana · una economía segura y anti-fraudes · <a href="#/kvreparto~datos">dirección oficial</a></small></div></div>'
 +kvStatus()
 +'<h2 id="que-es">🪙 Qué es</h2><p>KARAVAN será el <b>token del juego</b> en la red <b>Solana</b>. Servirá para <b>pagar lo premium</b> (gemas, VIP y planes) y para <b>comprar y vender en el Mercado entre jugadores</b>. Lo que ganas jugando sigue siendo <b>oro del juego</b>: el token no es un sueldo y no se reparte por jugar.</p>'
 +'<h2 id="reglas">📜 Las reglas de la casa</h2><div class="hits cols">'
 +kvCard('🚪','Lo premium se paga con KARAVAN','Gemas, VIP, planes y servicios. El precio se anuncia en dólares y se cobra en KARAVAN al valor del momento: si el token sube o baja, el precio en dólares no cambia.')
 +kvCard('🪙','Ganar sigue siendo en oro','Farmear, misiones, jefes y comercio dan oro del juego. KARAVAN solo se reparte como premio en eventos especiales, con tope.')
 +kvCard('🤝','Comerciar entre jugadores pide VIP','Para vender y comprar en el Mercado entre jugadores hace falta el VIP mensual: 7 💎 al mes, es decir, unos 7 USD pagados en KARAVAN.')
 +kvCard('🏪','El Mercado entre jugadores va en KARAVAN','Se vende y se compra con el token, también el oro del juego en lotes enteros o por partes. Quien quiere cobrar en dinero vende sus KARAVAN en el pool de liquidez, como cualquier otro token.')
 +kvCard('🔒','Suministro fijo y candados','No se pueden crear más tokens, el pool está bloqueado para siempre y la parte del equipo está bloqueada con calendario: el primer pago es el 27 dic 2027.')
 +'</div>'
 +'<h2 id="cambia">🔁 Qué cambia y qué no</h2>'
 +tbl(['Qué','Hoy','Con KARAVAN (plan)'],[
   ['💎 Comprar gemas','Pago automático por Binance Pay','Pago con KARAVAN, verificado en la cadena de Solana'],
   ['👑 VIP, planes y servicios','Se pagan con gemas','Igual: se pagan con gemas (que se compran con KARAVAN)'],
   ['🪙 Mercados de oro, subasta y trato directo','Se pagan con oro','<b>Sin cambios</b>'],
   ['🪙 Vender oro por KARAVAN','Solo dentro del juego (trato directo y Mercado de Gemas)','<b>Más adelante:</b> lotes de oro en el Mercado KARAVAN, enteros o por partes, con tope diario por cuenta (por ahora cerrado)'],
   ['💎 Mercado de gemas (por oro)','Se paga con oro','<b>Sin cambios</b> en precio y comisión; con tope diario de gemas compradas con oro por cuenta'],
   ['💵 Mercado entre jugadores con dinero real','Mercado USDT con garantía (Binance Pay)','Mercado KARAVAN con garantía'],
   ['🎁 Premios','Oro, objetos y materiales','Igual; KARAVAN solo en eventos especiales']])
 +kvRisk()
 +'<h2 id="plan">🗺️ Por dónde va el plan</h2><ol><li><b>Token creado en Solana</b> (27 dic 2026), con el candado del equipo y el pool de liquidez bloqueado. ✅</li><li><b>Premium gratis</b> para todos hasta el 27 de febrero de 2027. ✅ <a href="#/kvpremium">Ver detalles</a></li><li><b>Prueba con un pago real</b> del cobro con KARAVAN dentro del juego (al principio, solo el master).</li><li><b>Pago de gemas, VIP y planes</b> con KARAVAN.</li><li><b>Mercado entre jugadores</b> con KARAVAN (precios en dólares, cobrados en KARAVAN).</li><li><b>Tesorería pública</b> y primeros eventos con premio en KARAVAN.</li></ol><p>Todavía no hay fechas para lo que falta: cuando las haya, se anuncian con tiempo.</p>>'
 +'<h2>Sigue leyendo</h2>'+kvLinks(['kvcomprar','kvreparto','kvpagar','kvmercado','kvriesgos']);

/* ---------- Reparto, bloqueos y tesorería ---------- */
P.kvreparto=()=>head('Reparto, bloqueos y tesorería','Quién tiene qué, qué queda bloqueado y adónde va el dinero del juego.')
 +kvStatus()
 +'<h2 id="reparto">📊 Reparto del suministro</h2><p>El suministro total de KARAVAN es <b>fijo</b>: <b>841.380.000.000.000</b> KARAVAN, con <b>4 decimales</b>. Ya está grabado en la cadena. La dirección oficial del token está más abajo, en <a href="#/kvreparto~datos">Datos del token</a>.</p>'
 +tbl(['Parte','%','Cantidad (KARAVAN)','Qué significa'],[
   ['💧 Pool de liquidez','60 %','504.820.000.000.000','Casi todo el token está en el pool de Meteora, que es de donde lo compra la gente. Nació con token de un solo lado: el dinero (USDC) lo ponen quienes compran. La liquidez está <b>bloqueada para siempre</b>. Otros 8.000.000.000 KARAVAN quedaron en la cartera Creador por un ajuste técnico al crear el pool (menos de 1 dólar al precio de arranque).'],
   ['👥 Equipo','20 %','168.276.000.000.000','<b>Bloqueado</b> en Jupiter Lock, con un candado que cualquiera puede comprobar en la cadena: nada se libera hasta el 27 dic 2027; después, el 10 % del paquete y otro 10 % cada 6 meses hasta el 26 jun 2032. Detalle en <a href="#/kvreparto~calendario">Calendario del candado</a>.'],
   ['🎁 Eventos y marketing','20 %','168.276.000.000.000','Premios de los eventos especiales del juego y marketing, en la cartera «Eventos y marketing». Los premios se reparten con medida: el calendario y los topes se publicarán aquí antes de repartir.']],[1,2])
 +'<h2 id="datos">🪙 Datos del token</h2>'
 +tbl(['Dato','Valor'],[
   ['Nombre y símbolo','KARAVAN'],
   ['Red','Solana (token clásico, llamado «SPL»)'],
   ['Decimales','4: la parte más pequeña que se puede mover es 0,0001 KARAVAN'],
   ['Suministro total','841.380.000.000.000 KARAVAN'],
   ['Crear más tokens','Imposible: esa llave («autoridad de creación») se destruyó (se «revocó») después de crear todo el suministro. Dato del estudio; se comprueba en el explorador'],
   ['Congelar cuentas','Imposible: esa llave («autoridad de congelar») también se destruyó; nadie puede congelar tu cuenta. Dato del estudio; se comprueba en el explorador'],
   ['Nombre, símbolo y logo','Son lo que ves en tu wallet y en los exploradores. El equipo conservará, por ahora, el permiso de corregirlos; ese permiso no sirve para crear tokens ni para tocar el saldo de nadie. Si se decide renunciar a él, se anunciará aquí'],
   ['Dirección oficial del token (mint)',kvAddr(KVMINT)+'<br><a href="https://solscan.io/token/'+KVMINT+'" target="_blank" rel="noopener noreferrer">Ver en Solscan ↗</a> · '+pill('Hecho','g')]])
 +'<h2 id="candados">🔒 Los candados</h2><ul>'
 +'<li><b>Nadie puede crear más tokens.</b> Esa llave se destruyó (en Solana se llama «revocar la autoridad de creación»), así que el suministro no puede crecer: ni el equipo puede imprimir más.</li>'
 +'<li><b>El pool está bloqueado para siempre.</b> La liquidez quedó bloqueada de forma permanente: nadie puede retirarla, tampoco el equipo.</li>'
 +'<li><b>La parte del equipo está bloqueada en Jupiter Lock.</b> Nada se libera hasta el 27 dic 2027 y después se libera poco a poco (calendario abajo). El candado no tiene opción de cancelar ni de cambiar el destinatario (dato del estudio).</li></ul>'
 +'<h2 id="calendario">📅 Calendario del candado del equipo</h2><p>Son <b>168.276.000.000.000</b> KARAVAN bloqueados en Jupiter Lock. Se liberan así:</p>'
 +tbl(['Cuándo','Cuánto se libera'],[['Hasta el 27 dic 2027','Nada'],['27 dic 2027','16.827.600.000.000 KARAVAN (10 % del paquete)'],['Cada 6 meses después (cada 2 trimestres de Jupiter)','Otros 16.827.600.000.000 KARAVAN (10 %) cada vez'],['26 jun 2032','Último pago: en total son 10 pagos del 10 %']])
 +'<img src="kv-candado-equipo.webp" alt="Captura de Jupiter Lock: candado Equipo KARAVAN con 168.276.000.000.000 KARAVAN bloqueados, 16.827.600.000.000 al llegar el 27 de diciembre de 2027 y el mismo monto cada 2 trimestres hasta el 26 de junio de 2032" width="1252" height="280" loading="lazy" style="max-width:100%;height:auto;border-radius:12px;border:1px solid rgba(255,211,77,.35);margin:8px 0 4px">'
 +'<p><small>Captura del candado en Jupiter Lock (27 dic 2026). La prueba real es la página del candado, que se actualiza sola: <a href="https://lock.jup.ag/escrow/AYPPLh3haQLJFwDSj5Woh6RzDfmt8r3z9SZC4XZ6g2T1" target="_blank" rel="noopener noreferrer">Ver el candado en Jupiter Lock ↗</a>.</small></p>'
 +'<h2 id="pool">💧 El pool de liquidez</h2>'
 +tbl(['Dato','Valor'],[['Dónde','Meteora (DAMM v2) · par KARAVAN / USDC'],['Dirección del pool',kvAddr(KVPOOL)+'<br><a href="https://app.meteora.ag/dammv2/'+KVPOOL+'" target="_blank" rel="noopener noreferrer">Ver el pool en Meteora ↗</a>'],['Liquidez','<b>Bloqueada para siempre</b> (100 % bloqueada de forma permanente): nadie puede retirarla, tampoco el equipo. Dato del estudio; se comprueba en Meteora'],['Cómo nació','De un solo lado: solo se puso KARAVAN. <b>El pool arrancó sin dólares</b>; el dinero (USDC) lo ponen quienes compran'],['Precio de arranque','0,000000000118852 USDC por KARAVAN (unos 8.400 millones de KARAVAN por 1 USDC). Con todo el suministro, eso es una valoración inicial de unos <b>100.000 USD</b>: es una cuenta teórica, no dinero depositado en el pool'],['Piso','Dentro de este pool, el precio no baja de ese valor de arranque'],['Comisión','2 % por cada compra o venta']])
 +note('El precio cambia con cada compra y venta, y nadie puede asegurar cuánto valdrá KARAVAN. Mira <a href="#/kvcomprar">Cómo comprar KARAVAN con SOL</a>.')
 +'<h2 id="tesoreria">🏦 La tesorería del juego</h2><p>Es una cartera pública que recibe <b>lo que se paga en KARAVAN dentro del juego</b> (gemas, VIP, planes y la comisión del Mercado) y las <b>comisiones del pool</b>, que llegan en USDC o en KARAVAN (según cómo las pague el pool) y sirven para pagar servidores y herramientas. Se usa así (plan actual):</p>'
 +'<ul><li>🎉 <b>Eventos y premios del juego:</b> el 30 % de lo que entra.</li><li>⚙️ <b>Operación del juego</b> (servidores, herramientas) <b>y equipo:</b> el resto.</li></ul>'
 +'<h2 id="carteras">🏦 Carteras oficiales</h2><p>Estas son las carteras oficiales del proyecto. Se publican <b>antes de repartir nada</b> para que puedas vigilarlas desde el primer día: en un explorador de Solana (Solscan o Solana Explorer) cualquiera puede ver cuánto tiene cada una y cada movimiento. El proyecto solo usa las carteras de esta página; si alguien te pide enviar algo a otra dirección diciendo que es «oficial», desconfía. El pool y el candado tienen sus propias direcciones: están en las secciones «El pool de liquidez» y «Los candados».</p>'
 +'<div class="hits">'
 +kvWal('🛠️','Creador','Creó el token, recibió al principio todo el suministro y abrió el pool de liquidez. Conserva 8.000.000.000 KARAVAN sobrantes de un ajuste técnico.','6wCCrmjyzSSkp7AvyGk8qMFXV7Z1Qp4ZXV3qTBJctDXm')
 +kvWal('🎁','Eventos y marketing','Cartera del 20 % para premios de eventos y marketing.','DX6ZPhjwfUXfx5L2QtLj8RH2bKnWBELXgAU7e8zQWWae')
 +kvWal('👥','Equipo','Recibe lo que libere el candado del 20 % del equipo (bloqueado en Jupiter Lock).','77AcSYpVokM3FUH9dyWoZsLmLMUoSXjbo6WQD6zARzix')
 +kvWal('🏦','Tesorería','Recibe lo que se paga con KARAVAN dentro del juego y la comisión del Mercado entre jugadores.','A4CqsoimvtDJxMUPKEnoTHkEjHZsNWQdiGbDEMFwPFwc')
 +'</div>'
 +note('<b>👀 Transparencia:</b> en esta página están la dirección del token, la del pool, el calendario del candado y las carteras. Se publicará un resumen mensual de entradas y salidas.')
 +'<h2 id="estado">📋 Qué está decidido y qué se revisa</h2>'
 +tbl(['Decisión','Estado'],[
   ['Suministro fijo, sin poder crear más tokens',pill('Decidido','g')],
   ['Pool con solo KARAVAN; el dinero lo ponen los compradores',pill('Decidido','g')],
   ['60 % pool bloqueado · 20 % equipo · 20 % eventos y marketing',pill('Decidido','g')],
   ['Equipo bloqueado: nada hasta el 27 dic 2027 y luego 10 % cada 6 meses hasta el 26 jun 2032',pill('Hecho','g')],
   ['Mercado entre jugadores: pago de wallet a wallet; el juego no guarda el dinero ni tiene llaves',pill('Decidido','g')],
   ['Comisión del Mercado entre jugadores: 3 % en KARAVAN a la tesorería (el equipo puede ajustarla)',pill('Decidido','g')],
   ['Suministro: 841.380.000.000.000 KARAVAN, con 4 decimales',pill('Hecho','g')],
   ['Carteras oficiales: creador, eventos y marketing, equipo y tesorería',pill('Decidido','g')],
   ['Comisión del pool: 2 %',pill('Hecho','g')],
   ['Reparto exacto de la tesorería',pill('En revisión','t')],
   ['Reglas de quema de tokens',pill('En revisión','t')],
   ['Precios en dólares, cobrados en KARAVAN al precio del pool en ese momento (gemas, planes y Mercado entre jugadores)',pill('Decidido','g')],
   ['Token creado en Solana y dirección oficial publicada',pill('Hecho','g')],
   ['Bloqueo del pool y del equipo, con su prueba pública',pill('Hecho','g')],['Premium gratis para todos hasta el 27 de febrero de 2027',pill('Hecho','g')],['Repartir recompensas en KARAVAN con medida: solo se puede convertir en dinero lo que otros compran',pill('Decidido','g')],['Qué hace el estudio con los KARAVAN que recibe por ventas',pill('En revisión','t')],['Cobro con KARAVAN dentro del juego y Mercado entre jugadores',pill('Pendiente','r3')]])
 +kvRisk()
 +'<h2>Sigue leyendo</h2>'+kvLinks(['karavan','kvpagar','kvmercado','kvriesgos']);

/* ---------- v615 · Cómo comprar KARAVAN con SOL ---------- */
P.kvcomprar=()=>head('Cómo comprar KARAVAN con SOL','Guía corta para quien nunca ha usado una cartera de criptomonedas.')
 +kvStatus()
 +note('<b>⚠️ Antes de empezar:</b> el único KARAVAN oficial es el de esta dirección (el «mint»):<div style="margin:6px 0">'+kvAddr(KVMINT)+'</div>Cualquiera puede crear un token con el mismo nombre. Compara siempre la dirección antes de comprar.',true)
 +'<h2 id="pasos">🧭 Los 5 pasos</h2><ol>'
 +'<li><b>Instala Phantom</b>, una cartera de Solana. Bájala <b>solo</b> desde su sitio oficial: <a href="https://phantom.com/download" target="_blank" rel="noopener noreferrer">phantom.com/download</a> (hay versión para navegador, iPhone y Android).</li>'
 +'<li><b>Crea tu cartera y apunta tu frase secreta en papel</b>, lejos del celular. Quien tenga esa frase controla tu dinero, y nadie (ni Phantom ni nosotros) puede recuperarla por ti. <b>Nunca la compartas ni la escribas en una página.</b></li>'
 +'<li><b>Ten SOL en tu cartera.</b> SOL es la moneda de Solana. Puedes comprarlo dentro de Phantom o enviarlo desde un exchange (por ejemplo, Binance) a la dirección de Solana de tu cartera. Deja un poco de más para las comisiones: normalmente son unos centavos de dólar.</li>'
 +'<li><b>Abre Jupiter</b> (<a href="https://jup.ag/" target="_blank" rel="noopener noreferrer">jup.ag</a>) y conecta Phantom. Elige <b>SOL</b> arriba y, en el token de abajo, <b>pega la dirección oficial</b> de KARAVAN (no lo busques por el nombre). Jupiter busca la ruta solo: normalmente SOL → USDC → KARAVAN, todo en una firma. Mira cuántos KARAVAN recibes y confirma en Phantom.</li>'
 +'<li><b>Comprueba que llegó.</b> En Phantom debe aparecer KARAVAN en tu lista de tokens. La primera vez, Solana crea tu cuenta para ese token y cobra una pequeña reserva (alrededor de 0,002 SOL).</li></ol>'
 +'<h2 id="numeros">🔢 Sobre los números</h2><p>El suministro es de 841 billones de KARAVAN, por eso las cantidades se ven enormes: al precio de arranque, 1 dólar compra unos 8.400 millones. El precio cambia con cada compra y venta; Jupiter te muestra lo que recibes antes de firmar, y nadie puede prometer cuánto valdrá KARAVAN.</p>'
 +'<h2 id="seguridad">🛡️ Para comprar con seguridad</h2><ul>'
 +'<li>Pega siempre el <b>mint oficial</b> y compáralo con el de esta página y con el de la ventana «Token KARAVAN · Transparencia» del sitio.</li>'
 +'<li><b>El equipo nunca te pedirá tu frase secreta</b> ni tus claves, ni que le «devuelvas» tokens por mensaje.</li>'
 +'<li>Si Jupiter o Phantom muestran un aviso, léelo con calma y vuelve a comparar la dirección antes de seguir.</li>'
 +'<li>En el celular, Phantom puede mostrar una cuenta «Cash» aparte de tu dirección principal de Solana (son direcciones distintas): revisa siempre cuál usas al enviar o recibir.</li>'
 +'<li>Una transferencia en la cadena <b>no se puede deshacer</b>: revisa monto y dirección antes de firmar.</li></ul>'
 +'<h2 id="cambio">💱 Casas de cambio en los pueblos</h2><p>En el mercado de cada pueblo de los continentes, entre los puestos del sur de la plaza, tres llevan un letrero de <b>CAMBIO</b>: <b>₿ BTC</b> (a la izquierda), <b>◎ KARAVAN</b> (en el centro, con el logo del token) y <b>💵 USDT</b> (a la derecha). Párate frente al puesto y toca el botón <b>Cambista</b> que aparece junto a tu personaje.</p>'
 +'<ul><li><b>◎ Cambista de KARAVAN</b>: te da la bienvenida, te explica cómo pagar con KARAVAN (y el bono de gemas vigente) y te lleva <b>directo al mercado oficial de KARAVAN</b> en Meteora, para que no compres otro token por error. También puedes copiar la dirección oficial del token, abrir esta guía o ir a la tienda de gemas con KARAVAN ya elegida. Si el pago con KARAVAN todavía no está abierto en tu cuenta, el cambista te lo dice.</li>'
 +'<li><b>₿ Cambista de BTC</b> y <b>💵 Cambista de USDT</b>: te explican cómo funciona pagar gemas con ese método (por Binance Pay) y abren la tienda de gemas con esa pestaña elegida. El BTC y el USDT se consiguen en tu exchange de confianza: el cambista no los vende.</li></ul>'
 +'<p>Los cambistas <b>solo informan y abren enlaces o pantallas del juego</b>: no te piden tu frase secreta ni claves, no firman nada y no prometen precios. Si alguien te pide tu frase secreta, no es el juego.</p>'
 +'<h2 id="juego">🎮 ¿Y para jugar?</h2><p>No necesitas KARAVAN para jugar: el juego es gratis y, hasta el 27 de febrero de 2027, <a href="#/kvpremium">el premium también es gratis</a>. El cobro con KARAVAN dentro del juego todavía no está encendido; cuando lo esté, se anunciará aquí.</p>'
 +kvRisk()
 +'<h2>Sigue leyendo</h2>'+kvLinks(['kvreparto','kvpagar','kvpremium','kvriesgos']);

/* ---------- v615 · Premium gratis hasta el 27 de febrero de 2027 ---------- */
P.kvpremium=()=>head('Premium gratis hasta el 27 de febrero de 2027','Un regalo por el lanzamiento del token KARAVAN.')
 +note('<b>🎁 Premium GRATIS para todos</b> desde el lanzamiento del token (27 de diciembre de 2026) hasta el <b>27 de febrero de 2027</b>. No tienes que hacer nada: se activa solo en tu cuenta. Después, todo lo premium se paga con KARAVAN.')
 +'<h2 id="incluye">✅ Qué incluye</h2><ul>'
 +'<li>👑 <b>El Plan Jugador completo</b> para todas las cuentas, lo mismo que trae el plan que se paga con gemas: loot automático, poción automática, comercio y Mercado, Licencia de Cazador y distintivo.</li>'
 +'<li>🛒 Si juegas de <b>Mercader</b>: el <b>Plan Mercader</b> completo, o sea todo lo anterior y además la <b>Escolta de caravana</b> y la <b>Licencia de Mercader</b>.</li></ul>'
 +'<h2 id="noincluye">➖ Qué no incluye</h2><ul><li>Apariencias, trajes y atuendos de evento, la mascota T-Rex, crear un gremio, los boletos y las gemas.</li></ul>'
 +'<h2 id="despues">📅 Qué pasa el 27 de febrero</h2><p>No hay que apagar nada: esos servicios simplemente vencen ese día, como cualquier plan. El juego no deja acumular más de 90 días de un mismo servicio; durante el regalo ya tienes casi dos meses, así que los planes largos solo se podrán comprar cuando falte menos. Desde el 27 de febrero, todo lo premium se paga con KARAVAN (mira <a href="#/kvpagar">Pagar con KARAVAN</a>). Si el equipo cambia la fecha, se anuncia aquí y en el chat global.</p>'
 +'<h2 id="porque">💡 Por qué</h2><p>Para que pruebes todo el juego sin pagar mientras nace la economía con KARAVAN. El token no es necesario para jugar.</p>'
 +kvRisk()
 +'<h2>Sigue leyendo</h2>'+kvLinks(['kvcomprar','kvpagar','kvmercado','karavan']);

/* ---------- Pagar con KARAVAN ---------- */
P.kvpagar=()=>head('Pagar con KARAVAN','Cómo será comprar gemas, VIP y planes con el token.')
 +kvStatus()
 +'<h2 id="precio">💵 El precio no se mueve</h2><p>Cada paquete tiene su precio en <b>dólares</b>. Hoy <b>1 💎 equivale a 1 dólar</b> (por ejemplo, el Plan Jugador cuesta 7 💎 al mes). Al pagar, el juego calcula cuántos KARAVAN equivalen a ese precio con el <b>valor del token en ese momento</b>: si el token sube o baja, lo que cuesta en dólares no cambia.</p>'
 +'<h2 id="bono">🎁 Bono de gemas por pagar con KARAVAN</h2><p>Al pagar con KARAVAN recibes <b>gemas de más</b> sobre el paquete. Es un porcentaje que fija el equipo y que <b>puede cambiar</b> (por ejemplo, sube en fechas especiales y eventos). Siempre lo ves en la pestaña ◎ KARAVAN de la tienda y en el resumen antes de pagar: manda lo que veas ahí. <b>El precio no sube</b>: pagas los mismos KARAVAN y recibes más gemas.</p>'
 +'<p>El bono se entrega en <b>gemas enteras</b>. Lo que sobra (por ejemplo 0,30 💎) se guarda en tu cuenta y se suma a tu próxima compra con KARAVAN; no se mezcla con el bono de otros métodos de pago.</p>'
 +tbl(['Ejemplo con un bono del 10 %','Recibes'],[['Paquete de 50 USD','50 💎 + 5 💎 de bono = <b>55 💎</b>'],['Paquete de 10 USD','10 💎 + 1 💎 de bono = <b>11 💎</b>'],['Paquete de 3 USD','3 💎 y <b>0,30 💎 guardados</b> para tu próxima compra con KARAVAN']],[0,1])
 +'<h2 id="pasos">🧭 Cómo funciona, paso a paso</h2><ol>'
 +'<li><b>Elige</b> un paquete de gemas dentro del juego (<b>Comprar gemas › ◎ KARAVAN</b>). KARAVAN es la primera opción, lleva la etiqueta «Recomendado» y la tienda abre con ella ya elegida cuando el pago está disponible; si prefieres USDT o BTC, tócalos. Con KARAVAN recibes además un <b>bono de gemas</b>: el porcentaje lo ves en la pestaña y en el resumen antes de pagar.</li>'
 +'<li><b>Mira la cotización:</b> el juego te dice <b>exactamente</b> cuántos KARAVAN pagar. Dura <b>1 minuto</b>; si se vence, la actualizas y vuelves a mirar el monto.</li>'
 +'<li><b>Confirma:</b> se crea tu orden con ese monto fijo y tienes <b>15 minutos</b> para pagar (el equipo puede ajustar ese tiempo). Aunque el precio del token se mueva, la cantidad de tu orden <b>no cambia</b>.</li>'
 +'<li><b>Paga</b> desde tu cartera de Solana (Phantom, Solflare u otra): el botón <b>«Abrir mi wallet y pagar»</b> ya trae el monto y la dirección. Si juegas en la computadora, <b>escanea el código QR</b> de la pantalla con la app de tu cartera en el celular. Si nada de eso funciona, copia la cantidad exacta y la dirección que ves en pantalla.</li>'
 +'<li><b>Listo:</b> el servidor lee la cadena, ve tu pago y te acredita las gemas <b>una sola vez</b>, normalmente en menos de un minuto. No tienes que hacer nada más.</li></ol>'
 +'<h2 id="si-sale-distinto">🧩 Si algo sale distinto</h2>'
 +tbl(['Qué pasó','Qué hace el juego'],[['Pagaste el monto exacto a tiempo','Gemas acreditadas solas, una sola vez.'],['Pagaste de más','Se acredita tu orden y el sobrante queda registrado; el equipo puede devolvértelo si lo pides.'],['Pagaste de menos','No se acreditan las gemas y el pago pasa a revisión del equipo, que lo resuelve contigo.'],['Pagaste tarde (la orden ya había vencido)','Pasa a revisión del equipo.'],['El token bajó mucho entre la cotización y tu pago','Pasa a revisión del equipo para resolverlo con justicia.'],['Pagaste y no ves tus gemas','Usa el botón <b>🚨 ¿Pagaste y no te llegaron las gemas?</b> en la misma pantalla: llega al equipo con tus órdenes recientes.']],[0,1])
 +'<h2 id="proteccion">🛡️ Cómo cuida el juego cada cobro</h2><ul>'
 +'<li><b>Solo lectura:</b> el servidor del juego únicamente <b>lee</b> la cadena para ver tu pago. No guarda llaves, no firma y no mueve fondos.</li>'
 +'<li><b>Una sola vez:</b> cada transacción se acredita una única vez, aunque el servidor la vea varias veces.</li>'
 +'<li><b>Precio prudente:</b> se cobra con el <b>menor</b> entre el precio actual y el promedio de los últimos 5 minutos, y el juego se niega a cotizar si el pool tiene muy poca liquidez o el precio da un salto brusco.</li>'
 +'<li><b>Topes diarios</b> de compras por jugador y en total, para limitar el daño si algo sale mal.</li>'
 +'<li><b>Revisión humana</b> de todo lo raro: pagos cortos, tardíos, anteriores a la orden, ingresos sin orden y caídas fuertes del precio.</li></ul>'
 +'<h2 id="paquetes">💎 Paquetes de gemas</h2>'
 +tbl(['Precio en dólares','Gemas'],[['1 USD','1 💎'],['3 USD','3 💎'],['5 USD','5 💎'],['10 USD','10 💎'],['20 USD','20 💎'],['50 USD','50 💎']],[0,1])
 +note('Los paquetes y las promociones pueden cambiar; manda siempre lo que veas dentro del juego al pagar.')
 +'<h2 id="seguridad">🛡️ Para pagar con seguridad</h2><ul>'
 +'<li>Paga <b>solo desde la pantalla de pago del juego</b> (karavanonline.com) y copia la dirección de ahí.</li>'
 +'<li>Comprueba que el token es el <b>oficial</b>: su dirección oficial está publicada en <a href="#/kvreparto~datos">Reparto, bloqueos y tesorería</a> y en el botón «Token KARAVAN · Transparencia» del sitio, y la pantalla de pago te la muestra en «Datos del token». Cualquiera puede crear un token con el mismo nombre.</li>'
 +'<li><b>El equipo nunca te pedirá tu frase secreta</b> ni tus claves, ni que le «devuelvas» tokens por mensaje.</li>'
 +'<li>Una transferencia en la cadena <b>no se puede deshacer</b>: revisa monto y dirección antes de firmar.</li>'
 +'<li>Guarda el comprobante (el hash de la transacción) por si necesitas ayuda.</li></ul>'
 +kvRisk()
 +'<h2>Sigue leyendo</h2>'+kvLinks(['karavan','kvreparto','kvmercado','kvriesgos']);

/* ---------- Mercado entre jugadores y VIP ---------- */
P.kvmercado=()=>head('Mercado entre jugadores y VIP','Cómo se compra y se vende con KARAVAN.')
 +kvStatus()
 +'<h2 id="igual">🪙 Lo que no cambia</h2><p>Los mercados con oro siguen igual: el <b>Mercado de jugadores</b>, el <b>Mercado de la Seda</b>, la <b>subasta</b>, el <b>trato directo</b> (comisión del 3 % sobre el oro) y el <b>Mercado de Gemas</b> (se paga con oro). Todo eso sigue funcionando con oro y gemas.</p>'
 +'<h2 id="nuevo">🏪 Lo nuevo: el Mercado KARAVAN (de wallet a wallet)</h2><p>Es el mercado entre jugadores que se paga con el token. Convivirá con el Mercado USDT de hoy y lo reemplazará cuando KARAVAN sea oficial. Se pueden poner a la venta <b>objetos, mascotas, boletos, gemas y oro</b>. Para encontrarlo: <b>Mercado de la Seda › ◎ Mercado KARAVAN</b> (el botón aparece cuando el equipo lo enciende).</p><ul>'
 +'<li>El precio lo pone el vendedor en <b>KARAVAN</b>; el juego muestra al lado un equivalente aproximado en dólares (solo informativo: el token cambia de precio).</li>'
 +'<li><b>Sin custodia de dinero:</b> el comprador paga <b>directo a la wallet del vendedor</b> (y la comisión directo a la tesorería). El servidor del juego <b>nunca recibe ni guarda los KARAVAN</b> y no tiene llaves para moverlos: solo prepara el pago y <b>tu wallet lo firma</b>.</li>'
 +'<li><b>Garantía del artículo:</b> al publicar, el artículo sale de tu mochila y queda guardado en el servidor; cuando el servidor ve en la cadena el pago exacto, se lo entrega al comprador. Si nadie compra, lo retiras y vuelve a tu mochila.</li>'
 +'<li><b>Comisión del juego: 3 %</b> de cada venta, cobrada <b>en KARAVAN</b> y enviada a la tesorería (sirve para servidores, eventos y el equipo). El comprador paga el precio publicado y el vendedor recibe el 97 %; antes de publicar ves exactamente cuánto recibirás. Es la única comisión del Mercado y no se cobra al comprar gemas ni VIP. El equipo puede ajustar el porcentaje; si cambia, se anunciará aquí. Además se paga la pequeña tarifa de red de Solana.</li>'
 +'<li>El vendedor <b>cobra en KARAVAN</b>. Si quiere dinero, vende sus KARAVAN en el pool de liquidez, como cualquier otro token. El precio puede cambiar entre que cobras y vendes.</li></ul>'
 +'<h2 id="oro">🪙 Vender oro por KARAVAN</h2>'+note('<b>⏸️ La venta de oro está cerrada por ahora.</b> El equipo la abrirá más adelante, cuando termine de reforzar las protecciones de la economía del juego. Mira la fila «Venta de oro por KARAVAN» de <a href="#/kvmercado~hoy">las reglas en vigor hoy</a>: dice si está abierta o cerrada. Lo de abajo explica cómo funcionará.')+'<p>El oro que farmeas es tuyo y, si quieres, puedes venderlo a otros jugadores por KARAVAN. Aquí se hace <b>a la vista, con la garantía del juego y con la misma comisión que cualquier otra venta</b>: no tienes que fiarte de nadie.</p><ul>'
 +'<li><b>El oro queda en garantía:</b> al publicar, el oro <b>sale de tu cuenta</b> y lo guarda el servidor. Si retiras el anuncio, vuelve a ti; si alguien compra, le llega a esa persona cuando el servidor ve su pago en la cadena. Solo puedes vender el oro que tienes.</li>'
 +'<li><b>Tamaño del lote:</b> desde <b>1.000 🪙</b> hasta <b>1.000.000.000.000 🪙</b> en un solo anuncio.</li>'
 +'<li><b>Tope diario:</b> cada cuenta puede poner en venta hasta <b>1.000.000 🪙 por día</b> (ventana de 24 horas). Cuenta lo que publicas aunque luego lo retires, para que nadie esquive el tope publicando y retirando. El equipo puede subirlo o quitarlo, y el número vigente se ve abajo, en <a href="#/kvmercado~hoy">las reglas en vigor hoy</a>.</li>'
 +'<li><b>Mismos requisitos que para vender cualquier otra cosa:</b> Plan Jugador, Nivel 6, 3 días de antigüedad y una wallet de cobro por cuenta (mira la tabla de abajo).</li>'
 +'<li><b>Comisión:</b> la misma del Mercado, <b>3 % en KARAVAN</b>. El oro no paga nada aparte.</li>'
 +'<li>El precio se pone en <b>KARAVAN por todo el lote</b>; el comprador puede llevarse todo o solo una parte.</li></ul>'
 +'<h2 id="partes">🧩 Comprar solo una parte</h2><p>Los lotes de <b>oro, gemas y boletos</b> se pueden comprar <b>por partes</b>: el vendedor publica el precio de <b>todo el lote</b> y cada comprador se lleva la cantidad que necesita. Los objetos y las mascotas se venden siempre enteros.</p><ul>'
 +'<li><b>El precio es proporcional:</b> cada unidad cuesta lo mismo que en el lote completo (redondeado hacia arriba al decimal más pequeño del token). Si compras todo lo que queda, pagas exactamente lo que dice el anuncio.</li>'
 +'<li><b>Compra mínima:</b> de fábrica, el <b>10 % del lote original</b>. Así el Mercado no se llena de compras diminutas.</li>'
 +'<li><b>Sin migajas:</b> después de tu compra, o no queda nada, o queda al menos el mínimo. Por eso, en un lote de 20.000 con mínimo de 2.000, no puedes comprar 19.000 (quedarían 1.000): compras 18.000 o todo.</li>'
 +'<li><b>Reserva de 15 minutos solo de tu parte:</b> mientras pagas, tu parte queda apartada y <b>el resto del lote sigue a la venta</b>: otros pueden comprar lo que queda. Si no pagas a tiempo, tu parte vuelve al anuncio.</li>'
 +'<li><b>La comisión se cobra por parte:</b> cada porción paga su 3 % en el mismo pago doble (vendedor + tesorería).</li>'
 +'<li><b>El vendedor no puede retirar el anuncio mientras alguien esté pagando una parte.</b> Cuando nadie paga, retira lo que queda y vuelve a su cuenta.</li>'
 +'<li>El vendedor puede <b>desmarcar «Permitir comprar por partes»</b> para vender todo junto, y el equipo puede poner la compra mínima en 100 % para que todos los lotes se vendan enteros.</li></ul>'
 +'<p><b>Ejemplo:</b> un lote de 20.000 🪙 a 10 KARAVAN, con compra mínima de 2.000.</p>'
 +tbl(['Qué haces','Compras','Pagas','Queda en el anuncio'],[['Compras 5.000','5.000 🪙','2,5 KARAVAN','15.000 🪙 por 7,5 KARAVAN'],['Compras 2.000 (el mínimo)','2.000 🪙','1 KARAVAN','18.000 🪙 por 9 KARAVAN'],['Intentas comprar 1.000','—','—','Rechazado: menos del mínimo'],['Intentas comprar 19.000','—','—','Rechazado: quedarían 1.000, menos del mínimo'],['Compras todo','20.000 🪙','10 KARAVAN','Nada: el anuncio se cierra']],[])
 +'<p>Con la comisión del 3 %, de esos 2,5 KARAVAN que pagas por 5.000 🪙 el vendedor recibe <b>2,425</b> y <b>0,075</b> van a la tesorería. El reparto sale en la misma transacción y tu cartera te muestra los dos pagos antes de que firmes.</p>'
 +'<h2 id="vender">📢 Cómo vender, paso a paso</h2><ol>'
 +'<li>Entra a <b>◎ Mercado KARAVAN</b> y abre la pestaña <b>Mi wallet</b>: registra la dirección de <b>tu cartera de Solana</b> donde quieres cobrar. La pegas dos veces para evitar errores.</li>'
 +'<li>En <b>Vender</b> elige qué vendes (objeto, mascota, boleto, gemas u <b>oro</b>), escribe el precio <b>total del lote</b> en KARAVAN y mira abajo cuánto <b>recibirás</b> después de la comisión. En oro, gemas y boletos puedes dejar marcado <b>«Permitir comprar por partes»</b>. Publica. Puedes tener hasta <b>15 anuncios</b> a la vez.</li>'
 +'<li>Cuando alguien paga, el servidor lo comprueba en la cadena, entrega el artículo y te avisa en <b>Mi buzón</b>. El dinero ya está en tu wallet: no hay nada que retirar.</li>'
 +'<li>¿Cambiaste de idea? Retira el anuncio mientras nadie lo esté pagando y el artículo vuelve a tu mochila (el oro, las gemas o los boletos, a tu cuenta). En un lote por partes, retiras <b>lo que queda</b>.</li></ol>'
 +'<h2 id="comprar">🛒 Cómo comprar, paso a paso</h2><ol>'
 +'<li>En <b>Comprar</b> elige el anuncio y toca <b>Comprar</b> (en los lotes por partes, <b>Comprar…</b>: escribes cuánto quieres y ves el precio al instante). El juego te reserva el artículo, o tu parte, durante <b>15 minutos</b> (el equipo puede ajustar ese tiempo) y te muestra el <b>monto exacto</b> y la wallet del vendedor.</li>'
 +'<li><b>Paga</b> desde tu cartera de Solana: el botón <b>«Abrir mi wallet y pagar»</b> ya trae todo; si juegas en la computadora, <b>escanea el código QR</b> con la app de tu cartera en el celular. Tu cartera te mostrará <b>dos pagos en una sola transacción</b> (el 97 % al vendedor y el 3 % de comisión a la tesorería): revisa los montos y fírmala. Paga <b>solo con el botón o el QR</b>.</li>'
 +'<li>Tu cartera debe aceptar la <b>«solicitud de transacción» de Solana Pay</b>: Phantom, Solflare y Backpack sí. Si la tuya no, instala una de esas y pasa tus KARAVAN a ella.</li>'
 +'<li>En menos de un minuto el juego ve tu pago y te entrega el artículo. No tienes que hacer nada más.</li></ol>'
 +'<h2 id="si-sale-distinto">🧩 Si algo sale distinto</h2>'
 +tbl(['Qué pasó','Qué hace el juego'],[['Pagaste con el botón o el QR a tiempo','El artículo llega solo, una sola vez.'],['Enviaste los KARAVAN a mano al vendedor, sin usar el botón o el QR','El juego no entrega solo (no llegó la comisión). Usa el botón <b>🚨 Tengo un problema con mi pago</b>: el equipo lo revisa contigo y con el vendedor.'],['Pagaste de más','Se entrega el artículo y el sobrante queda registrado para que el equipo lo revise.'],['Pagaste de menos (o faltó la comisión)','No se entrega y el pago pasa a revisión del equipo, que lo resuelve contigo.'],['Pagaste cuando la orden ya había vencido','Si el artículo seguía libre se entrega igual; si ya no, pasa a revisión del equipo.'],['Pagaste dos veces','El artículo se entrega una sola vez; el segundo pago pasa a revisión del equipo.'],['Reservaste y no pagaste','La orden vence y el artículo vuelve a la venta. Si pasa varias veces seguidas, tus compras se bloquean un rato.'],['Pagaste y no te llegó','Usa el botón <b>🚨 Tengo un problema con mi pago</b> de la misma pantalla: llega al equipo con tus órdenes recientes.']],[0,1])
 +'<h2 id="vip">👑 VIP para comerciar</h2><p>Para vender y comprar con otros jugadores hace falta un <b>VIP mensual</b>: el <b>Plan Jugador</b>, <b>7 💎 al mes</b> (unos 7 USD). Como las gemas se compran con KARAVAN, el VIP también se paga con el token. Con el VIP activo tienes además los beneficios del plan: loot automático, poción automática, comercio y Mercado, Licencia de Cazador y distintivo.</p>'
 +'<h2 id="requisitos">🔒 Requisitos y topes para vender</h2><p><b>Comprar</b> solo pide el 👑 Plan Jugador activo. <b>Vender</b> pide algo más, para que nadie use cuentas recién inventadas:</p>'
 +tbl(['Regla','De fábrica','Para qué sirve'],[['👑 Plan Jugador activo','Sí, para comprar y para vender','Es la membresía para comerciar.'],['Nivel de la cuenta para vender','<b>Nivel 6</b>','Una cuenta que casi no ha jugado no debería poder vender.'],['Antigüedad de la cuenta','<b>3 días</b>','Da tiempo a ver cómo juega la cuenta antes de dejarla vender.'],['Una wallet de cobro por cuenta','Sí','Evita que muchas cuentas cobren en la misma wallet. Si dejas una wallet, otra cuenta no puede usarla hasta 30 días después.'],['Publicaciones por día (24 h)','<b>5</b> por cuenta; <b>2</b> durante el primer mes de la cuenta','El tope sube con la antigüedad. Retirar un anuncio no devuelve el cupo.'],['Tope diario en KARAVAN','Lo fija el equipo al lanzar el token','Limita cuánto puede salir por una sola cuenta en un día.'],['🪙 Oro puesto en venta por día (24 h)','<b>1.000.000 🪙</b> por cuenta','Limita cuánto oro puede salir por una sola cuenta en un día. Retirar un anuncio no devuelve el cupo. El equipo puede subirlo o quitarlo (0 = sin tope).'],['Mínimo de un lote de oro','<b>1.000 🪙</b>','Evita anuncios minúsculos.'],['Compra mínima por partes','<b>10 %</b> del lote original','Evita compras diminutas; nunca puede quedar un sobrante menor que el mínimo.'],['Tiempo para pagar una orden','<b>15 minutos</b>','Si no pagas, la reserva vuelve al anuncio.'],['Cuenta ligada a Google','Solo si el equipo lo pide','Opcional: una capa más contra cuentas falsas.']],[])
 +'<p>El equipo puede ajustar estos números cuando vea cómo se usa el Mercado, y se anunciará aquí. Además, para <b>enviar gemas</b> a otro jugador la cuenta necesita <b>Nivel 6 y 3 días</b>.</p>'
 +'<h2 id="hoy">📡 Las reglas en vigor hoy</h2><p>Los números de arriba son los <b>de fábrica</b>. Esta tabla los lee <b>en vivo del servidor del juego</b> cada vez que abres la página: si el equipo cambia una regla, el cambio se ve aquí al instante y queda marcado.</p><div id="kvlive"><small>Leyendo las reglas del servidor…</small></div>'
 +'<h2 id="proteccion">🛡️ Cómo se cuida cada venta</h2><ul>'
 +'<li><b>El servidor no firma ni mueve fondos:</b> lee los pagos en la cadena y prepara la transacción, pero <b>la firmas tú</b> en tu wallet; no guarda llaves.</li>'
 +'<li><b>Pago doble atómico:</b> el pago al vendedor y la comisión van en la misma transacción: o se hacen los dos o no se hace ninguno.</li>'
 +'<li><b>Una orden, un pago:</b> cada orden tiene su propia referencia y su monto exacto, y cada transacción se usa una sola vez.</li>'
 +'<li><b>Tu wallet no se cambia de golpe:</b> cada anuncio guarda la wallet que tenías al publicar. Si cambias de wallet, la nueva espera <b>24 horas</b> antes de poder cobrar anuncios nuevos; así, quien te robe la cuenta no puede desviar el dinero al instante.</li>'
 +'<li><b>Revisión humana</b> de todo lo raro: pagos cortos, tardíos, repetidos o de un artículo que ya no está.</li>'
 +'<li><b>El oro, las gemas y los boletos quedan en garantía en el servidor</b> desde que publicas: no se pueden gastar dos veces ni usar mientras están a la venta.</li>'
 +'<li><b>Límites:</b> hasta 15 anuncios a la vez por jugador, topes de publicación por día (en KARAVAN y en oro), precio mínimo de 1 KARAVAN, compra mínima por partes y un bloqueo breve a quien reserva y no paga varias veces seguidas.</li></ul>'
 +'<h2 id="seguro">⚠️ Para comerciar con seguridad</h2><ul>'
 +'<li><b>Revisa tu dirección antes de guardarla:</b> si te equivocas de wallet, los KARAVAN van a otra persona y <b>no se pueden recuperar</b>. Compara las primeras y las últimas letras con las de tu cartera.</li>'
 +'<li>Registra una wallet <b>tuya</b> de Solana (Phantom, Solflare u otra), no la de un servicio que no acepte tokens de Solana.</li>'
 +'<li>Paga <b>solo con el botón o el QR de la pantalla del juego</b> y comprueba en tu wallet que los montos son los de la pantalla y que el token es el oficial («Datos del token»).</li>'
 +'<li><b>El equipo nunca te pedirá tu frase secreta</b> ni tus claves, ni que le «devuelvas» tokens por mensaje.</li>'
 +'<li>Una transferencia en la cadena <b>no se puede deshacer</b>: revisa monto y dirección antes de firmar.</li></ul>'
 +'<h2 id="monedas">🧾 Qué moneda sirve para qué</h2>'
 +tbl(['Moneda','Se gana','Se usa para'],[
   ['🪙 Oro','Farmeando, misiones, jefes y comercio','Tiendas de los pueblos, equipo, mercados de oro, subasta y trato directo; y se puede vender por KARAVAN en el Mercado KARAVAN'],
   ['💎 Gemas','Comprándolas con KARAVAN (o como premio de eventos)','VIP, planes, servicios premium, apariencias y Mercado de Gemas'],
   ['🪙 KARAVAN','Comprándolo en el pool, vendiendo en el Mercado KARAVAN o como premio en eventos especiales','Comprar gemas, VIP y planes; comprar y vender en el Mercado KARAVAN']])
 +kvRisk()
 +'<h2>Sigue leyendo</h2>'+kvLinks(['karavan','kvreparto','kvpagar','kvriesgos']);

/* ---------- Riesgos y seguridad ---------- */
P.kvriesgos=()=>head('Riesgos y seguridad','Lo que tienes que saber antes de tocar un token.')
 +kvRisk()
 +'<h2 id="riesgos">⚠️ Los riesgos, sin adornos</h2><ul>'
 +'<li><b>El precio es variable:</b> puede subir, bajar mucho o llegar a cero. Nadie puede prometerte lo contrario.</li>'
 +'<li><b>Liquidez limitada:</b> con pocos compradores y vendedores, una operación grande puede mover mucho el precio.</li>'
 +'<li><b>No hay marcha atrás:</b> una transferencia enviada a una dirección equivocada no se recupera.</li>'
 +'<li><b>Estafas:</b> existen tokens falsos con el mismo nombre, páginas copiadas y personas que se hacen pasar por el equipo.</li>'
 +'<li><b>Reglas de tu país:</b> impuestos, edad mínima y restricciones sobre criptomonedas dependen de donde vives, y cumplirlas es tu responsabilidad.</li>'
 +'<li><b>El plan puede cambiar:</b> lo que dice esta sección es el plan actual y puede ajustarse antes y después del lanzamiento.</li></ul>'
 +'<h2 id="cuidarte">🛡️ Cómo cuidarte</h2><ul>'
 +'<li>Usa solo dinero que puedas permitirte perder. <b>No pidas prestado para comprar.</b></li>'
 +'<li>Entra al juego y a esta wiki <b>escribiendo la dirección tú mismo</b> (karavanonline.com), no desde enlaces de mensajes.</li>'
 +'<li><b>Nunca compartas tu frase secreta</b> (las 12 o 24 palabras de tu cartera) ni tus claves. Nadie del equipo te las va a pedir.</li>'
 +'<li>Desconfía de quien te prometa ganancias, duplicar tus tokens o «oportunidades» con prisa.</li>'
 +'<li>Verifica la dirección oficial del token en esta wiki antes de comprar.</li>'
 +'<li>Guarda tus comprobantes y anota tus compras: te pueden servir para tus impuestos.</li></ul>'
 +note('<b>🎮 Primero es un juego.</b> El diseño de Karavan Online es que <b>nada se regala por jugar</b>: ganar en el juego da oro, no tokens. Si alguien te dice que jugando vas a ganar dinero, desconfía.')
 +'<h2>Sigue leyendo</h2>'+kvLinks(['karavan','kvreparto','kvpagar','kvmercado']);

/* ---------- Modo TikTok ---------- */
P.ligero=()=>head('Modo TikTok (ultra ligero)','Para transmitir en vivo o jugar muchas horas sin que el celular se caliente.')
 +note('<b>⚡ Cómo encenderlo:</b> abre <b>☰ › Opciones › Pantalla y HUD</b> y marca <b>⚡ Modo TikTok</b>. También puedes abrir el juego con <b>karavanonline.com/play.html?tiktok</b> (guárdalo como marcador para transmitir). Se guarda en tu equipo y se apaga con el mismo interruptor.')
 +'<h2 id="que-cambia">🔧 Qué cambia</h2><ul>'
 +'<li><b>Dibujo a resolución 1×:</b> menos de la mitad de píxeles por cuadro que el modo normal en un celular de pantalla densa. Es lo que más calor ahorra.</li>'
 +'<li><b>30 cuadros por segundo fijos</b> (el estándar de TikTok), aunque tu pantalla sea de 90 o 120 Hz.</li>'
 +'<li><b>Efectos de magia más sobrios:</b> menos puntos por efecto, anillos menos densos y menos brillos a la vez. Se siguen viendo claros, solo con menos adornos.</li>'
 +'<li><b>Barras y menús (HUD)</b> se actualizan cada ~0,3 segundos en vez de cada ~0,2.</li></ul>'
 +'<p>No cambia tu personaje, tu progreso ni las reglas del juego: es solo cómo se dibuja.</p>'
 +'<h2 id="numeros">📉 Cuánto ayuda (medido)</h2>'
 +tbl(['Modo','Procesador usado (zona de caza, 19 monstruos)'],[
   ['Normal con 🔋 Ahorro de batería (30 cuadros)','92 % de un núcleo'],
   ['⚡ Modo TikTok','65 % de un núcleo']],[1])
 +note('Es una <b>prueba de laboratorio</b>: un navegador simulando un celular de 1208×540, con un héroe peleando sin parar contra 19 monstruos y lanzando habilidades. El Modo TikTok usó cerca de un <b>30 % menos procesador</b>. En tu teléfono los números cambian, pero la dirección es la misma. Cuánto se calienta de verdad depende también de tu equipo, de la pantalla y de la app con la que transmitas.')
 +'<h2 id="consejos">🔥 Más consejos para transmitir sin calentar</h2><ul>'
 +'<li>Baja el <b>brillo</b> de la pantalla: es de lo que más calienta.</li>'
 +'<li>Quita la funda, evita el sol y, si puedes, usa un <b>ventilador pequeño</b>.</li>'
 +'<li>Transmite por <b>Wi-Fi</b> (mejor de 5 GHz) en vez de datos móviles.</li>'
 +'<li>Cierra las demás apps y evita la <b>carga rápida</b> mientras transmites: cargar también calienta.</li>'
 +'<li>Si la app te deja elegir, transmite a <b>720p y 30 cuadros</b>.</li>'
 +'<li>Si tu cuenta tiene acceso a <b>TikTok LIVE Studio</b>, transmitir desde la PC le quita casi todo el trabajo al teléfono.</li></ul>'
 +note('El interruptor 🔋 <b>Ahorro de batería</b> sigue existiendo: lleva el juego a 30 cuadros sin cambiar el dibujo. El Modo TikTok incluye ese ahorro y además reduce el dibujo y los efectos.');


/* =====================================================================
   BUSCADOR
   ===================================================================== */
let SIDX=null;
function buildIdx(){
  SIDX=[];const add=(t,s,r,em)=>SIDX.push({t,s,r,em,n:norm(t+' '+s)});
  FLAT.forEach(x=>add(x[2],'Página · '+x[3][0],'#/'+x[0],x[1]));
  W.classes.forEach(c=>{
    add(c.n,'Clase · '+L.classes[c.id].titulo,'#/clase/'+c.id,c.ic);
    c.skills.forEach(s=>add(s.n,'Habilidad de '+c.n+(s.lv?' · nivel '+s.lv:''),'#/skills/'+c.id,s.ic));
  });
  W.farm.forEach(f=>add(f.n,'Enemigo del camino · nivel '+f.lv,'#/monstruos',f.ic));
  W.bosses.forEach(b=>add(b.n,'Jefe del mundo · nivel '+b.lv,'#/monstruos','👑'));
  NORD.forEach(b=>add(b.n,'Jefe del norte · nivel '+b.lv,'#/monstruos','👑'));
  W.hordes.forEach(h=>add(h.n,'Jefe de horda','#/monstruos','👹'));
  W.lairs.forEach(l=>add(l.n,'Guarida de bestias','#/monstruos','🐾'));
  (window.MJW||[]).forEach(m=>{add(m.n,'Mini-jefe · nivel '+m.lv+' · '+m.terr,'#/monstruos',m.ic);add(m.terr,'Territorio del mini-jefe '+m.n,'#/monstruos','🕯️');add(m.of,'Ofrenda de '+m.n,'#/monstruos','🗝️')});
  W.regions.forEach(r=>add(r.n,'Tierra · '+BIO[r.b],'#/mundo','🗺️'));
  W.cities.forEach(c=>add(c.n,'Ciudad-oasis','#/mundo','🏛️'));
  [...new Set(W.landmarks)].forEach(n=>add(n,'Punto de interés','#/mundo','📍'));
  I.dg.forEach(d=>add(d.nm,'Cueva o mazmorra','#/cuevas~dg-'+(d.id||'cr'),'🕳️'));
  W.celest.forEach(z=>add(z.n,'Bestia Celestial','#/celestiales','🌠'));
  W.dragons.forEach(d=>add(d.n,'Dragón del mes','#/celestiales','🐉'));
  I.pets.forEach(p=>add(p.n,p.kind=='m'?'Montura':'Mascota de combate','#/mascotas',p.ic));
  add('T-Rex','Mascota premium (💎)','#/mascotas~premium','🦖');add('Tienda de mascotas','Solo el T-Rex: alquilar 7 días · comprar con gemas','#/mascotas~premium','💎');add('Templo de las Bestias','Habilidades de mascota','#/mascotas~templo','🛕');
  add('Equipo de mascota','Casco, peto, garras y grebas (Herrero)','#/mascotas~equipo-mascota','🛡️');add('Mercado de mascotas','Venta de mascotas por gemas','#/mascotas~mercado-mascotas','🏪');add('Vibración del T-Rex','Pasos y rugido','#/mascotas~vibracion','📳');
  W.bld.forEach(b=>add(b.n,'Edificio de la ciudad','#/carpas',b.ic));
  W.prem.forEach(p=>add(p.n,'Servicio premium','#/premium',p.ic));
  W.events.forEach(e=>add(e.n,'Evento','#/eventos',e.ic));
  W.dq.forEach(q=>add(q.n,'Misión diaria','#/misiones',q.ic));
  W.train.forEach(t=>add(t.n,'Rito de entrenamiento','#/entrenamiento',t.ic));
  I.misc.fgn.slice(1).forEach((n,i)=>add(n,'Hechizo de la forja encantada','#/forja','🔮'));
  [['Balor','Jefe del Submundo · nivel 400'],['Portón de Fuego','Submundo · ocho placas'],['Templo de los Celestiales','Entrada al Submundo'],['Lágrima de Lete','El material más raro del juego']].forEach(x=>add(x[0],x[1],'#/submundo','🔥'));
  [['Dragón Ancestral','Jefe del Santuario de los Dragones · piso 9'],['Montaña de los Dragones','Santuario de 9 pisos · desde el nivel 35']].concat(W.sanct.floors.slice(0,8).map(f=>[f.dr,'Dragón del Santuario · '+f.el+' · Nv '+f.lv])).forEach(x=>add(x[0],x[1],'#/celestiales~santuario','🐲'));
  NEWS.forEach(n=>add(n.t,'Novedad · '+n.v,'#/novedades~'+n.id,n.ic));
  [['KARAVAN','Token del juego · ya en Solana','#/karavan','🪙'],['Cómo comprar KARAVAN con SOL','Token KARAVAN · guía para principiantes: Phantom y Jupiter','#/kvcomprar','🛒'],['Comprar KARAVAN (Phantom, Jupiter, SOL)','Token KARAVAN · paso a paso','#/kvcomprar','🛒'],['Casas de cambio en los pueblos (cambista)','Cambistas de KARAVAN, BTC y USDT en el mercado de cada pueblo','#/kvcomprar~cambio','💱'],['Premium gratis hasta el 27 de febrero de 2027','Todos los servicios premium sin costo para todos','#/kvpremium','🎁'],['Candado del equipo (Jupiter Lock)','Token KARAVAN · calendario de liberación del 20 % del equipo','#/kvreparto~calendario','🔒'],['Dirección oficial (mint) de KARAVAN','Token KARAVAN · cómo comprobar que es el oficial','#/kvreparto~datos','🪙'],['Pool de KARAVAN: dirección, precio de arranque y comisión','Token KARAVAN · Meteora, par KARAVAN / USDC · comisión del pool y precio de arranque','#/kvreparto~pool','💧'],['Cripto, token y Solana','Qué es KARAVAN y cómo encaja con el juego','#/karavan','🪙'],['Pool de liquidez (Meteora)','Token KARAVAN · reparto y bloqueos','#/kvreparto','📊'],['Tesorería del juego','Token KARAVAN · adónde va lo que se paga','#/kvreparto','🏦'],['Carteras oficiales de KARAVAN','Token KARAVAN · direcciones del creador, equipo, marketing y tesorería','#/kvreparto~carteras','🏦'],['Suministro y decimales de KARAVAN','Token KARAVAN · 841.380.000.000.000 con 4 decimales','#/kvreparto~datos','🪙'],['Billetera o cartera (Phantom, Solflare)','Cómo se pagará con KARAVAN','#/kvpagar','💳'],['Comprar gemas con KARAVAN','Pagar gemas, VIP y planes con el token','#/kvpagar','💳'],['Bono de gemas al pagar con KARAVAN','Gemas de más por pagar con el token','#/kvpagar~bono','🎁'],['VIP mensual para comerciar','Plan Jugador · Mercado entre jugadores','#/kvmercado','🏪'],['Vender oro por KARAVAN','Mercado KARAVAN · lotes de oro con tope diario (cerrado por ahora)','#/kvmercado~oro','🪙'],['Comprar solo una parte de un lote','Mercado KARAVAN · compra por partes, mínimo y reservas','#/kvmercado~partes','🧩'],['Reglas en vigor hoy del Mercado KARAVAN','Se leen en vivo del servidor','#/kvmercado~hoy','📡'],['Riesgos de las criptomonedas','Qué saber antes de tocar un token','#/kvriesgos','⚠️'],['Modo TikTok','Ultra ligero · el celular se calienta menos','#/ligero','⚡'],['Celular caliente · batería','Modo TikTok y consejos para transmitir','#/ligero','🔥'],['Transmitir en vivo (TikTok, streaming)','Modo TikTok','#/ligero','📡'],['Marenka, la Última Pescadora','Misiones de la Caleta de San Braulio','#/caleta','🏚️'],['Bodegas de la Caleta','500 cofres enterrados · 4 plantas','#/caleta','⛏️'],['Cofres enterrados y reliquias','La Caleta de San Braulio','#/caleta','🏺'],['Leviatán Varado','Jefe de la Caleta · planta 4','#/caleta','🐙'],['Madre de las Mareas','Jefe de la Caleta · planta 3','#/caleta','🌊'],['Carreta del Mercader','Tienda estacionada en el mundo','#/mercados','🛒'],['Caja de la tienda','Dinero con el que la tienda del Mercader compra','#/mercados','🏦'],['Mercado de la Seda','Ofertas entre jugadores · 3 % de comisión','#/mercados','🏛️'],['Mercado de Gemas','Gemas por oro entre jugadores','#/mercados','💎'],['Trato directo','Intercambio entre dos jugadores','#/mercados','🤝']].forEach(x=>add(x[0],x[1],x[2],x[3]));
}
const hitHtml=x=>'<a class="hit" href="'+x.r+'" style="--hc:#ffc83d"><b>'+(x.em||'')+' '+esc(x.t)+'</b><small>'+esc(x.s)+'</small></a>';
const resItem=x=>'<a class="it" href="'+x.r+'" style="--rc:#b27bff"><span class="ib">'+(x.ic!=null?KV.ic(x.ic,1.2):'<span class="em" style="font-size:26px">'+(x.em||'•')+'</span>')+'</span><span><b>'+esc(x.t)+'</b><small>'+esc(x.s)+'</small></span></a>';
function runSearch(q,lim){
  const ks=norm(q.trim()).split(/\s+/).filter(Boolean);if(!ks.length)return null;
  if(!SIDX)buildIdx();
  const pg=SIDX.filter(x=>ks.every(k=>x.n.includes(k))).sort((a,b)=>(b.n.startsWith(ks[0])?1:0)-(a.n.startsWith(ks[0])?1:0));
  return{pg,it:searchItems(q,lim||60)};
}
function resultsInner(q,lim){
  const r=runSearch(q,lim);if(!r)return'';
  const total=r.pg.length+r.it.length;
  if(!total)return'<p class="cnt">No encontré nada con «'+esc(q)+'». Prueba con otra palabra: una clase, un monstruo, un material, una cueva…</p>';
  return(r.pg.length?'<h2>En la wiki</h2><div class="hits cols">'+r.pg.slice(0,30).map(hitHtml).join('')+'</div>':'')
   +(r.it.length?'<h2>Objetos</h2><div class="itg">'+r.it.map(resItem).join('')+'</div>'+(r.it.length>=(lim||60)?'<p class="cnt">Mostrando los primeros '+r.it.length+'. Afina la búsqueda para ver más.</p>':''):'');
}

/* =====================================================================
   ROUTER
   ===================================================================== */
function sideHtml(name,args){
  const sub=()=>{
    if(name=='objetos')return VIEWS_LIST.map(v=>'<a class="sub'+(args[0]==v[0]?' on':'')+'" href="#/objetos/'+v[0]+'"><span class="n">'+v[1]+'</span>'+v[2]+'</a>').join('');
    if(name=='clase'||name=='clases')return W.classes.map(c=>'<a class="sub'+(name=='clase'&&(+args[0]||0)==c.id?' on':'')+'" href="#/clase/'+c.id+'" style="--gc:'+CG[c.id]+'"><span class="n">'+c.ic+'</span>'+esc(c.n)+'</a>').join('');
    return'';
  };
  return'<input id="q" type="search" placeholder="Buscar en la wiki…  ( / )" autocomplete="off" aria-label="Buscar en la wiki">'
   +NAV.map(g=>'<div class="sg" style="--gc:'+g[1]+'"><h4>'+g[0]+'</h4>'+g[2].map(x=>{
      const on=x[0]==name||(name=='clase'&&x[0]=='clases');
      return'<a href="#/'+x[0]+'" class="'+(on&&!(name=='objetos'&&args[0])?'on':'')+(on?' cur':'')+'"><span class="n">'+x[1]+'</span>'+x[2]+'</a>'+(on?sub():'');
    }).join('')+'</div>').join('');
}
function parseHash(){
  const raw=(location.hash||'').replace(/^#\/?/,'');const i=raw.indexOf('~');
  const pp=i<0?raw:raw.slice(0,i),dec=s=>{try{return decodeURIComponent(s)}catch(_){return s}};
  const seg=pp.split('/').filter(Boolean).map(dec);
  return{name:seg[0]||'inicio',args:seg.slice(1),path:seg.join('/')||'inicio',det:i<0?null:dec(raw.slice(i+1))};
}
function pageTitle(name,args){
  if(name=='inicio')return'Wiki';
  if(name=='clase')return W.classes[cl(+args[0]||0,0,7)].n;
  if(name=='objetos'){const v=VIEWS_LIST.find(x=>x[0]==args[0]);return v?v[2]:'Catálogo de objetos'}
  const f=FLAT.find(x=>x[0]==name);return f?f[2]:'Wiki';
}
let LASTPATH=null,SRCH=false;
function renderPage(r){
  const pg=$('#page');if(r.name!='objetos')ENTS=[];
  pg.innerHTML=P[r.name](...r.args);
  try{kvLiveInit(pg)}catch(_){}
  pg.classList.remove('in');void pg.offsetWidth;pg.classList.add('in');
  $$('.flt.tabs',pg).forEach(t=>{const on=t.querySelector('.cb.on');if(on&&t.scrollWidth>t.clientWidth)t.scrollLeft=Math.max(0,on.offsetLeft-(t.clientWidth-on.offsetWidth)/2)});
}
function route(force){
  const r=parseHash();if(!P[r.name]){r.name='inicio';r.args=[];r.path='inicio'}
  CURG=GOF(r.name=='clase'?'clases':r.name);
  const same=!force&&!SRCH&&LASTPATH===r.path;
  if(!same){
    SRCH=false;dlgClose(false);
    const sd=$('#side');sd.innerHTML=sideHtml(r.name,r.args);sd.classList.remove('open');
    $('#page').style.setProperty('--ac',CURG[1]);
    renderPage(r);
    document.title=pageTitle(r.name,r.args)+' · Karavan Online';
    LASTPATH=r.path;
    try{window.scrollTo({top:0,left:0,behavior:'instant'})}catch(_){window.scrollTo(0,0)}
  }
  if(r.det){
    if(!dlgById(r.det)){const el=document.getElementById(r.det);if(el){el.scrollIntoView({block:'start'});el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}}
  }else if(same)dlgClose(false);
}

/* ---------- entradas de búsqueda ---------- */
document.addEventListener('input',e=>{
  const t=e.target;if(!t||!t.id)return;const v=t.value||'';
  if(t.id=='q'){
    if(v.trim().length>=2){
      SRCH=true;const pg=$('#page');
      pg.innerHTML=head('Resultados','Coincidencias con «'+esc(v.trim())+'»','Buscar')+'<div class="sres">'+resultsInner(v,60)+'</div>';
    }else if(SRCH){SRCH=false;const h=parseHash();if(!P[h.name]){h.name='inicio';h.args=[]}renderPage(h)}
  }else if(t.id=='q2'){
    let box=$('#q2res');if(!box){box=document.createElement('div');box.id='q2res';box.className='sres';t.closest('.wk-s').after(box)}
    box.innerHTML=v.trim().length>=2?resultsInner(v,24):'';
  }else if(t.id=='iq'){
    const box=$('#ires');if(!box)return;
    const r=v.trim().length>=2?runSearch(v,72):null;
    if(!r){box.hidden=true;box.innerHTML='';return}
    const all=r.it;
    box.innerHTML=all.length?all.map(resItem).join(''):'<p class="cnt" style="grid-column:1/-1">No encontré ese objeto. Prueba con otra palabra.</p>';
    box.hidden=false;
  }
});
/* un resultado que apunta a la misma dirección en la que ya estás no dispara hashchange */
document.addEventListener('click',e=>{
  const a=e.target.closest&&e.target.closest('.sres a[href^="#/"],#ires a[href^="#/"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
  if(a.getAttribute('href')===location.hash){e.preventDefault();SRCH=false;route(true)}
});
addEventListener('keydown',e=>{
  if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||'')&&!(DLG&&!DLG.hidden)){
    const q=$('#q2')&&$('#q2').offsetParent?$('#q2'):$('#q');if(q){e.preventDefault();q.focus();q.select&&q.select()}
  }
});
addEventListener('hashchange',()=>route());
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>route());else route();
})();
