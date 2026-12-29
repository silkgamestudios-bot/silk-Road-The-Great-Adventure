/* Karavan Online · servidor en tiempo real (WebSocket). El SERVIDOR MANDA en: cuentas, gemas, apariencias, oro/objetos verificados, mercado,
   gremios y mundo compartido. El cliente solo muestra y pide; cada petición se valida aquí. */
const http=require('http'),fs=require('fs'),crypto=require('crypto'),{WebSocketServer}=require('ws');
const cat=require('./catalog');
const PORT=process.env.PORT||8080,FILE=(process.env.DATA_DIR||'.')+'/db.json';
const ORI=(process.env.ALLOWED_ORIGINS||'').split(',').map(s=>s.trim()).filter(Boolean);
const sha=s=>crypto.createHash('sha256').update(String(s)).digest('hex');
const MASTER=process.env.MASTER_UID||'';
/* ---- Cuentas con Google, master por Gmail, pagos y notificaciones ---- */
const GCID=process.env.GOOGLE_CLIENT_ID||'',MASTER_EMAIL=(process.env.MASTER_EMAIL||'').trim().toLowerCase();
const TOKINFO=process.env.GOOGLE_TOKENINFO_URL||'https://oauth2.googleapis.com/tokeninfo?id_token=';
const PAY_ID=process.env.BINANCE_PAY_ID||'748095851',WA_NUMBER=(process.env.MASTER_WHATSAPP||'18093965707').replace(/\D/g,'');
const NTFY=(process.env.NTFY_TOPIC||'').replace(/[^\w-]/g,'');const CALLMEBOT_KEY=process.env.CALLMEBOT_KEY||'',CALLMEBOT_URL=process.env.CALLMEBOT_URL||'https://api.callmebot.com/whatsapp.php',WA_TOKEN=process.env.WA_TOKEN||'',WA_PHONE_ID=process.env.WA_PHONE_ID||'';
const SAVEDIR=(process.env.DATA_DIR||'.')+'/saves';try{fs.mkdirSync(SAVEDIR,{recursive:true})}catch(e){}
/* v237: contador de arranques guardado EN la carpeta de datos. Si el disco no es permanente, vuelve a 1 en cada reinicio (se ve en la página /status). */
const BOOTF=(process.env.DATA_DIR||'.')+'/.arranques.json';let BOOT={first:Date.now(),n:0,last:0};try{const j=JSON.parse(fs.readFileSync(BOOTF,'utf8'));if(j&&j.first)BOOT=j}catch(e){}
BOOT.n=(BOOT.n|0)+1;BOOT.prev=BOOT.last||0;BOOT.last=Date.now();try{fs.writeFileSync(BOOTF,JSON.stringify(BOOT))}catch(e){}
const WHY=[],WHYR={};let DB={},TOK={},SES={},ACC={},ECO={},USR={},AC=null,dirty=0;const REQ=process.env.REQUIRE_ACCOUNTS!=='0';   /* v220: por defecto SOLO con cuenta (un usuario = una partida en PC y celular). Pon REQUIRE_ACCOUNTS=0 solo para pruebas con invitados */
try{const j=JSON.parse(fs.readFileSync(FILE,'utf8'));DB=j.db||{};TOK=j.tok||{};SES=j.ses||{};ACC=j.acc||{};ECO=j.eco||{};USR=j.usr||{}}catch(e){}
for(const k in SES)if(SES[k].x<Date.now())delete SES[k];
DB.cfg=DB.cfg||{};if(PAY_ID&&!(DB.cfg.pay&&DB.cfg.pay.id===PAY_ID))DB.cfg.pay={id:PAY_ID,ts:Date.now()};
/* Apertura del reino: antes de esta hora solo entra el master. Cambia LAUNCH_AT en Render (ISO, ej. 2026-10-23T20:00:00-04:00) o pon LAUNCH_AT=off para desactivarlo. */
const LAUNCH_RAW=process.env.LAUNCH_AT===undefined?'2026-10-23T20:00:00-04:00':String(process.env.LAUNCH_AT).trim(),LAUNCH_AT=/^(off|0|no|)$/i.test(LAUNCH_RAW)?0:(Date.parse(LAUNCH_RAW)||0);
/* Acceso anticipado discreto (moderadores/creadores): hasta 3 cuentas, ademas del master. Se definen con la variable EARLY (separadas por coma: correo, usuario o uid) o desde el juego (master: Opciones > Pruebas > Acceso anticipado). */
const EARLY_ENV=(process.env.EARLY||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
const earlyList=()=>[...new Set(EARLY_ENV.concat(((DB.cfg||{}).early||[]).map(x=>String(x).toLowerCase())))];
let PRIM=u=>u;   /* v381: uid de personaje -> uid de su cuenta (lo fija economy.js al arrancar) */
const earlyIds=u=>{u=PRIM(u);const o=[String(u).toLowerCase()],a=ACC[u];if(a&&a.e&&!a.pw)o.push(String(a.e).toLowerCase());try{const n=AC&&AC.unameOf&&AC.unameOf(u);if(n)o.push(String(n).toLowerCase())}catch(e){}return o};
const isEarly=u=>{const L=earlyList().slice(0,3);return earlyIds(u).some(x=>L.includes(x))};
const launched=()=>!LAUNCH_AT||Date.now()>=LAUNCH_AT;
const isMaster=u=>{u=PRIM(u);return (MASTER&&u===MASTER)||(!!AC&&!!AC.masterUid&&u===AC.masterUid)||(!!MASTER_EMAIL&&!!ACC[u]&&!ACC[u].pw&&ACC[u].e===MASTER_EMAIL)||(!MASTER&&!MASTER_EMAIL&&!!(DB.cfg&&DB.cfg.master&&DB.cfg.master.u===u))};
const log=s=>console.log(s);
const EPH=new Set(['pmem','wagons','pmsg','hits','pres','pinv','pkill']);              // efímeras: no se guardan en disco
const save=sync=>{dirty=0;const db={};for(const c in DB)if(!EPH.has(c))db[c]=DB[c];const j=JSON.stringify({db,tok:TOK,ses:SES,acc:ACC,eco:ECO,usr:USR});if(sync){fs.writeFileSync(FILE+'.tmp',j);fs.renameSync(FILE+'.tmp',FILE)}else fs.writeFile(FILE+'.tmp',j,e=>{if(!e)fs.rename(FILE+'.tmp',FILE,()=>{})})};
let SV_NEXT=0;setInterval(()=>{if(!dirty)return;const t0=Date.now();if(t0<SV_NEXT)return;save();SV_NEXT=Date.now()+Math.max(0,(Date.now()-t0)*40-5000)},5000);   /* si guardar tarda (base de datos grande), se espacia para no frenar el juego; al apagar siempre se guarda */
/* copias de seguridad cada 6 h (se guardan 14) en DATA_DIR/backups */
const BKDIR=(process.env.DATA_DIR||'.')+'/backups';try{fs.mkdirSync(BKDIR,{recursive:true})}catch(e){}
setInterval(()=>{try{if(!fs.existsSync(FILE))return;const n=new Date().toISOString().slice(0,13).replace(/[-T:]/g,'');fs.copyFileSync(FILE,BKDIR+'/db-'+n+'.json');const l=fs.readdirSync(BKDIR).filter(x=>x.startsWith('db-')).sort();while(l.length>14)fs.unlinkSync(BKDIR+'/'+l.shift())}catch(e){}},6*36e5);
for(const sg of['SIGTERM','SIGINT'])process.on(sg,()=>{try{save(1)}catch(e){}process.exit(0)});
async function notify(text){try{
 if(CALLMEBOT_KEY){await fetch(CALLMEBOT_URL+'?phone='+WA_NUMBER+'&text='+encodeURIComponent(text)+'&apikey='+encodeURIComponent(CALLMEBOT_KEY))}
 else if(WA_TOKEN&&WA_PHONE_ID){await fetch('https://graph.facebook.com/v20.0/'+WA_PHONE_ID+'/messages',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+WA_TOKEN},body:JSON.stringify({messaging_product:'whatsapp',to:WA_NUMBER,type:'text',text:{body:text}})})}
 else log('[notificación sin proveedor WhatsApp configurado] '+text.replace(/\n/g,' | '))}catch(e){log('notify error '+e.message)}
 if(NTFY){try{await fetch('https://ntfy.sh/'+encodeURIComponent(NTFY),{method:'POST',headers:{Title:'Karavan Online',Priority:'high',Tags:'gem'},body:text})}catch(e){log('ntfy error '+e.message)}}}
let lastN=0;const notifyRL=t=>{const n=Date.now();if(n-lastN<3000){setTimeout(()=>notify(t),3000);lastN=n+3000}else{lastN=n;notify(t)}};
async function gverify(cred){const r=await fetch(TOKINFO+encodeURIComponent(cred));if(!r.ok)throw new Error('token');const j=await r.json();
 if(j.aud!==GCID||!/accounts\.google\.com$/.test(String(j.iss||''))||String(j.email_verified)!=='true'||(+j.exp)*1000<Date.now()||!j.sub)throw new Error('token inválido');return{sub:String(j.sub),email:String(j.email||'').toLowerCase(),name:String(j.name||'').slice(0,40)}}
const newSes=u=>{const t=crypto.randomBytes(24).toString('hex');SES[sha(t)]={u,x:Date.now()+90*864e5};dirty=1;return t};
const savePath=u=>SAVEDIR+'/'+String(u).replace(/[^\w-]/g,'')+'.json';
const ONL=new Map();   // uid -> ws (una sola sesión por cuenta: evita duplicar objetos con dos pestañas)
const S={ECO,cat,log,DB,ACC,isMaster,notify:notifyRL,dirty:()=>{dirty=1},
 push:(u,m)=>{const w=ONL.get(u);if(w&&w.readyState===1)w.send(JSON.stringify(m))},online:u=>{const w=ONL.get(u);return !!w&&w.readyState===1},bc:(c,id,o,n)=>bc(c,id,o,n)};
/* ===== REINICIO ÚNICO: personajes, oro y objetos desde cero (se conservan cuentas, gemas pagadas, apariencias compradas y pedidos de pago) ===== */
/* WIPE_AT_LAUNCH=1: 3 min antes de la apertura el servidor se reinicia solo y borra los PERSONAJES de pruebas (mods/master); las cuentas (usuario/contrasena) se conservan. */
const LWLEAD=180000,LW=process.env.WIPE_AT_LAUNCH==='1'&&!!LAUNCH_AT&&Date.now()>=LAUNCH_AT-LWLEAD;
/* DAILY_RESTART=H (0-23, hora de Republica Dominicana, ej. 5 = 5:00 AM): reinicio diario para liberar memoria y limpiar el servidor. Guarda todo antes de cerrar; Render lo vuelve a levantar solo. No borra datos. */
const DRH=process.env.DAILY_RESTART===undefined||process.env.DAILY_RESTART===''?-1:parseInt(process.env.DAILY_RESTART,10);
const nextDaily=(h,now)=>{const u=(h+4)%24,d=new Date(now);let t=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),u,0,0);while(t<=now+10*60000)t+=864e5;return t-now};
if(DRH>=0&&DRH<=23){const ms=nextDaily(DRH,Date.now());setTimeout(()=>{log('[REINICIO] reinicio diario programado ('+DRH+':00 hora RD): guardando y reiniciando');try{save(1)}catch(e){}process.exit(0)},ms);log('reinicio diario en '+Math.round(ms/60000)+' min')}
const WIPE_ID=LW?('launch-'+LAUNCH_AT):(process.env.WIPE_ID||'reset-2026-10-18');let KEEP=null;
if(process.env.WIPE_AT_LAUNCH==='1'&&LAUNCH_AT&&!LW){const ms=LAUNCH_AT-LWLEAD-Date.now()+1500;if(ms<2147e6)setTimeout(()=>{log('[REINICIO] reinicio programado previo a la apertura');try{save(1)}catch(e){}process.exit(0)},ms)}
if((DB.cfg.wipe||'')!==WIPE_ID){try{
 const bk=(process.env.DATA_DIR||'.')+'/backups/pre-'+WIPE_ID+'-'+Date.now();fs.mkdirSync(bk,{recursive:true});
 try{fs.copyFileSync(FILE,bk+'/data.json')}catch(e){}
 let n=0;try{for(const f of fs.readdirSync(SAVEDIR)){try{fs.copyFileSync(SAVEDIR+'/'+f,bk+'/'+f);fs.unlinkSync(SAVEDIR+'/'+f);n++}catch(e){}}}catch(e){}
 KEEP={};if(process.env.WIPE_KEEP!=='0'&&!LW)for(const u in (ECO.acc||{})){const a=ECO.acc[u];if(!a||!a.gem)continue;KEEP[u]={gem:a.gem,sk:a.sk,px:a.px,vip:a.vip,lic:a.lic}}   /* WIPE_KEEP=0: tampoco se conservan gemas/apariencias/premium (todos desde cero) */
 for(const k of Object.keys(ECO))delete ECO[k];
 if(process.env.WIPE_ACCOUNTS==='1'&&!LW){for(const o of [USR,ACC,SES,TOK])for(const k of Object.keys(o))delete o[k];KEEP={};log('[REINICIO] cuentas, usuarios y sesiones borrados (copia en '+bk+')')}   /* WIPE_ACCOUNTS=1: tambien se borran usuarios/contrasenas/sesiones */
 const cfg=DB.cfg,pay=DB.gemreq,inf=DB.inf;for(const c of Object.keys(DB))delete DB[c];DB.cfg=cfg;if(pay)DB.gemreq=pay;if(inf)DB.inf=inf;
 DB.cfg.wipe=WIPE_ID;dirty=1;
 log('[REINICIO] '+WIPE_ID+': '+n+' personajes borrados (copia en '+bk+')');
}catch(e){log('[REINICIO] error '+e.stack)}}
/* v619 · ESCALA 620: una sola vez (marca ECO.esc620) guarda una copia de db.json en backups/pre-esc620-… y convierte los objetos guardados (cuentas, entregas, almacén, mercados) a la escala nueva. Va DESPUÉS del reinicio único (que vacía ECO) y antes de arrancar la economía. Sin estado: repetirlo no daña nada */
try{const {escWalk}=require('./escala.js');if(!ECO.esc620){try{if(fs.existsSync(FILE)){fs.mkdirSync(BKDIR,{recursive:true});fs.copyFileSync(FILE,BKDIR+'/pre-esc620-'+Date.now()+'.json');console.log('[escala 620] copia de seguridad previa guardada en backups/')}}catch(e){console.log('[escala 620] no pude guardar la copia previa: '+(e&&e.message))}const n620=escWalk(ECO,0,{n:0,c:0,max:5e7})+escWalk(DB,0,{n:0,c:0,max:5e7});ECO.esc620=1;dirty=1;console.log('[escala 620] objetos convertidos al arrancar: '+n620)}}catch(e){console.log('[escala 620] error al convertir: '+(e&&e.message))}
const E=require('./economy')(S),MK=require('./market')(S,E),GD=require('./guild')(S,E),ST=require('./store')(S,E),SO=require('./social')(S,E);S.tagOf=u=>GD.tagOf(u);S.sysMsg=t=>{try{SO.sys(t)}catch(e){}};PRIM=E.prim;
/* v382: mercado de personajes (oro, gemas y USDT con aprobación del master) */
const CM=require('./charmkt')(S,E,{savePath,PAY_ID,SO});
if(KEEP){for(const u in KEEP){try{Object.assign(E.acct(u),KEEP[u])}catch(e){}}dirty=1;save(1)}
/* RECORTE (TRIM_ID): conserva cuentas, nivel y habilidades; quita objetos, mascotas, monturas y materiales (y oro si TRIM_GOLD=0) y regala TRIM_GEMS gemas. Se aplica UNA vez por cada valor nuevo de TRIM_ID. */
if(process.env.TRIM_ID&&DB.cfg.trim!==process.env.TRIM_ID){try{
 const TID=process.env.TRIM_ID,GEM=Math.max(0,Math.min(100000,parseInt(process.env.TRIM_GEMS||'0',10)||0)),bk=(process.env.DATA_DIR||'.')+'/backups/trim-'+TID+'-'+Date.now();fs.mkdirSync(bk,{recursive:true});let n=0;
 try{fs.copyFileSync(FILE,bk+'/data.json')}catch(e){}
 for(const f of fs.readdirSync(SAVEDIR)){try{if(!/\.json$/.test(f))continue;const u=f.slice(0,-5);fs.copyFileSync(SAVEDIR+'/'+f,bk+'/'+f);if(isMaster(u))continue;
  const o=JSON.parse(fs.readFileSync(SAVEDIR+'/'+f,'utf8')),v=JSON.parse(o.d);
  Object.assign(v,{eq:{},bag:[],lb:[],dep:[],storage:[],pets:[],bu:[],i:[0,0,0,0,0],cb:[0,0,0,0,0],fd:{},tl:{},mat:{},rc:[],tch:{n:0},up:v.up&&typeof v.up==='object'?{}:v.up});
  if(process.env.TRIM_GOLD==='0'){v.g=0;v.bk=0}
  o.d=JSON.stringify(v);fs.writeFileSync(SAVEDIR+'/'+f,JSON.stringify(o));
  if(GEM>0&&E.prim(u)===u)E.grantGems(u,GEM,'own','compensación de reinicio');n++}catch(e){log('[RECORTE] '+f+': '+e.message)}}
 DB.cfg.trim=TID;dirty=1;save(1);log('[RECORTE] '+TID+': '+n+' personajes recortados, '+GEM+' gemas c/u (copia en '+bk+')');
}catch(e){log('[RECORTE] error '+e.stack)}}
S.onDeliver=u=>{try{if(DB.shops&&DB.shops[u])MK.shopView(u)}catch(e){}};
AC=require('./accounts')({USR,ACC,SES,sha,log,WA:WA_NUMBER,dirty:()=>{dirty=1},isMaster,prim:u=>E.prim(u),refOk:c=>!!((DB.inf||{})[c]),notify:t=>notifyRL(t),gverify,gcid:()=>GCID});   /* v587: el inicio de sesión con Google y la vinculación viven en accounts.js */
const TR=require('./terr')(S,E);
const LM=require('./limits')(S,E,{USR});   /* v611: topes diarios por cuenta (gemas con oro, oro en trato directo, envío de gemas) y Tablero de medición. Zona GM › 🪙 Oro › 🧱 Topes y medición */
const SD=require('./seda')(S,E,{LM});
const TB=require('./tablon')(S,E,{SO});   /* v398: Tablón de la Ruta (misiones globales «gana el primero») */
const PY=require('./pay')(S,E,{PAY_ID});
const KV=require('./karavan-token')(S,E,{PY});   /* v608: pago de gemas con el token KARAVAN (Solana). Apagado de fábrica: se enciende en Zona GM › ◎ Pagos KARAVAN */
const KM=require('./karavan-market')(S,E,{KV,MK,LM});   /* v609: Mercado KARAVAN jugador↔jugador, de wallet a wallet y sin custodia. Apagado de fábrica: se enciende en Zona GM › ◎ Mercado KARAVAN */
const UM=require('./usdtmkt')(S,E,{PY,MK,CM});CM.setPY(PY);   /* v410: Mercado USDT con garantía vía Binance Pay (sin MetaMask) */
const EMP=require('./empusa')(S,E);   /* v475: botín de Empusa */
const CL=require('./caleta-srv')(S,E);   /* v596: LA CALETA AHOGADA (pueblo pesquero abandonado, Bodegas de 4 plantas, 500 cofres enterrados y las 6 misiones únicas de Marenka). Todo lo decide el servidor */
const MJ=require('./minijefes')(S,E);   /* v433: MINI-JEFES (Banshee, Necromancer, Velociraptor): territorios, misiones, ofrendas, cola de arena y botín. Todo lo decide el servidor */
const PE=require('./pets')(S,E);   /* v428: tienda de mascotas, Templo de habilidades, equipo de mascota y mercado de mascotas en gemas */
const OPS=Object.assign({},ST.ops,MK.ops,GD.ops,SO.ops,TR.ops,SD.ops,AC.ops,CM.ops,TB.ops,PY.ops,KV.ops,KM.ops,UM.ops,PE.ops,MJ.ops,CL.ops);
try{LM.install(OPS)}catch(e){log('[topes] no se pudieron instalar: '+((e&&e.stack)||e))}   /* v611 */
/* Acceso anticipado: solo el master. */
OPS['adm.lv']=(u,m)=>{if(!isMaster(u))return{e:'operación desconocida'};const n=String(m.who||'').trim().toLowerCase().slice(0,40),lv=Math.floor(+m.lv);if(!n)return{e:'Escribe el nombre del jugador'};if(!(lv>=1&&lv<=E.CFG.lvMax))return{e:'Nivel entre 1 y '+E.CFG.lvMax};
 let id=E.uidByName(n);if(!id)for(const k in (ECO.acc||{})){const q=ECO.acc[k];if(q&&[q.nm,q.pn].some(x=>x&&String(x).toLowerCase()===n)){id=k;break}}
 if(!id&&USR[n]&&USR[n].u)id=USR[n].u;if(!id&&ECO.acc&&ECO.acc[m.who])id=String(m.who);if(!id)return{e:'No encontré a "'+m.who+'"'};
 const a=E.acct(id),old=a.lv|0;let ok=0;try{const f=savePath(id),o=JSON.parse(fs.readFileSync(f,'utf8')),v=JSON.parse(o.d);v.lv=lv;v.xp=0;o.d=JSON.stringify(v);fs.writeFileSync(f,JSON.stringify(o));ok=1}catch(e){}
 a.lv=lv;a.xp=0;dirty=1;log('[GM] '+u+' puso a '+id+' ('+(a.nm||a.pn||'?')+') en nivel '+lv+' (antes '+old+')');
 const w=ONL.get(id);if(w){try{w.send(JSON.stringify({t:'bad',e:'Un GM ajustó tu nivel a '+lv+'. Vuelve a entrar al juego.'}));setTimeout(()=>{try{w.close()}catch(e){}},500)}catch(e){}}
 return{ok:1,id,nm:a.nm||a.pn||id,old,lv,online:!!w,saved:ok}};
/* v337: reportes de integridad de nivel. La evidencia del personaje la crea el servidor; el texto del jugador nunca se toma como prueba. */
OPS['bug.level.report']=(u,m)=>{
 const note=String(m.note||'').replace(/[<>]/g,'').trim().slice(0,600);
 const a=E.acct(u)||{};let snap={},fileFound=0;
 try{const f=savePath(u),o=JSON.parse(fs.readFileSync(f,'utf8')),v=JSON.parse(o.d||'{}');fileFound=1;
  for(const k of ['lv','xp','hp','mp','cls','gold','name','nm','chosen','ch','sx','eq','inv','i','sk','skin','ts'])if(v[k]!==undefined)snap[k]=v[k];
 }catch(e){}
 const report={id:crypto.randomBytes(6).toString('hex'),ts:Date.now(),uid:u,nm:String(a.nm||a.pn||'').slice(0,40),account:String((ACC[E.prim(u)]&&ACC[E.prim(u)].e)||'').slice(0,100),level:Number(a.lv)||Number(snap.lv)||0,xp:Number(a.xp)||Number(snap.xp)||0,cls:Number(a.cls??snap.cls)||0,note,serverEvidence:{fileFound,acctLevel:Number(a.lv)||0,acctXp:Number(a.xp)||0,saved:snap},status:'open'};
 DB.levelReports=Array.isArray(DB.levelReports)?DB.levelReports:[];DB.levelReports.unshift(report);DB.levelReports=DB.levelReports.slice(0,200);dirty=1;
 log('[REPORTE_NIVEL] '+report.id+' uid='+u+' name='+(report.nm||'?')+' level='+report.level+' evidence='+fileFound);
 notifyRL('⚠️ Karavan Online · Reporte de nivel '+report.id+'\nPersonaje: '+(report.nm||'?')+' · nivel de cuenta: '+report.level+' · XP: '+report.xp+'\nUID: '+u+'\nMotivo: '+(note||'(sin detalle)')+'\nEvidencia del servidor guardada en Zona GM > Incidencias.');
 return{ok:1,id:report.id,message:'Reporte enviado al GM con evidencia del servidor.',ts:report.ts};
};
OPS['adm.level.reports']=(u)=>{if(!isMaster(u))return{e:'operación desconocida'};const l=Array.isArray(DB.levelReports)?DB.levelReports:[];return{l:l.slice(0,50).map(r=>({id:r.id,ts:r.ts,uid:r.uid,nm:r.nm,account:r.account,level:r.level,xp:r.xp,cls:r.cls,note:r.note,status:r.status,fileFound:!!(r.serverEvidence&&r.serverEvidence.fileFound),saved:r.serverEvidence&&r.serverEvidence.saved}))}};
OPS['adm.level.resolve']=(u,m)=>{if(!isMaster(u))return{e:'operación desconocida'};const id=String(m.id||'').slice(0,32),r=(DB.levelReports||[]).find(x=>x.id===id);if(!r)return{e:'Reporte no encontrado'};r.status='reviewed';r.reviewedAt=Date.now();r.reviewedBy=u;dirty=1;log('[GM] reporte de nivel revisado '+id+' por '+u);return{ok:1,id}};
OPS['char.del']=(u,m)=>{const t=String((m&&m.u)||u),p=E.prim(u);if(E.prim(t)!==p||!E.chSlots(p).includes(t))return{e:'Ese personaje no es de tu cuenta'};
 const a=E.acct(t),n=Date.now();if(a.sale)return{e:'Ese personaje está en venta: cancela la venta antes de borrarlo'};
 /* v383: la cuenta siempre conserva un personaje jugable: no se borra el último mientras otro está en venta (para vender uno hay que tener otro) */
 if(!E.chBlank(a)&&!E.chSlots(p).some(c=>c!==t&&!E.chBlank(ECO.acc[c])&&!(ECO.acc[c]&&ECO.acc[c].sale))&&E.chSlots(p).some(c=>c!==t&&ECO.acc[c]&&ECO.acc[c].sale))return{e:'Tienes personajes en venta: cancela la venta o espera a que se vendan antes de borrar tu último personaje'};
 if(n-(a.cdt||0)<60000)return{e:'Espera un minuto antes de borrar otra vez'};if(isMaster(t)&&t===p)return{e:'El personaje del master no se borra desde aquí'};
 /* v381: un personaje con gremio sale de él antes de borrarse; si es el líder y quedan miembros, primero debe pasar el mando o disolverlo */
 if(a.gld&&GD.ops['g.leave']){let r=null;try{r=GD.ops['g.leave'](t)}catch(e){}if(r&&r.e)return{e:'Este personaje es líder de un gremio: pasa el mando o disuélvelo antes de borrarlo'}}
 try{fs.unlinkSync(savePath(t))}catch(e){}
 if(a.nm&&ECO.names[a.nm.toLowerCase()]===t)delete ECO.names[a.nm.toLowerCase()];
 for(const id in ECO.reg)if(ECO.reg[id]&&ECO.reg[id].o===t)delete ECO.reg[id];
 const z=ECO.acc[t];Object.assign(z,{lv:1,xp:0,sx:[1,1,1],cls:-1,nm:'',pn:'',first:1,ts:0,dl:[],mint:{},gb:{v:0,t:0},nch:0,cdt:n,wdt:n});
 z.res={gold:0,g:[0,0,0,0,0],fd:Object.assign({carne:0,cocida:0,pasto:0,hierba:0,lazo:0},Object.fromEntries((E.MNK||[]).map(k=>[k,0]))),ec:{hl:0,nv:0,lu:0,am:0,nz:0},pot:0,mpot:0};
 dirty=1;log('[personaje] '+t+' borró su personaje');try{E.acct(t);if(t===u)E.pushEnt(u)}catch(e){}
 /* si se borró el personaje que se estaba jugando, la cuenta pasa al primero que quede con nombre (el cliente recarga con él); si no queda ninguno, sigue en el vacío */
 let nx=null;if(t===u){const o=E.chSlots(p).find(c=>c!==t&&!E.chBlank(ECO.acc[c]));if(o){E.chSel(u,o);nx=chPack(o)}}
 return Object.assign({ok:1},E.chList(u),nx?{next:nx}:{})};
/* v381: varios personajes por cuenta. char.sel / char.new dejan elegido el personaje con el que se entrará al recargar y devuelven su partida guardada (el cliente la pone en el aparato). */
const chPack=t=>{let o=null;try{o=JSON.parse(fs.readFileSync(savePath(t),'utf8'))}catch(e){}const wd=+((E.acct(t)||{}).wdt)||0;return{ok:1,u:t,d:o?o.d:null,ts:o?o.ts:0,wp:WIPE_ID+(wd?'/'+wd:'')}};
OPS['char.list']=u=>Object.assign({ok:1},E.chList(u));
OPS['char.sel']=(u,m)=>{const r=E.chSel(u,m&&m.u);if(r.e)return r;log('[personaje] '+unm(u)+' elige a '+(E.acct(r.u).nm||'(sin nombre)')+' ('+r.u+')');return chPack(r.u)};
OPS['char.new']=(u)=>{const r=E.chNew(u);if(r.e)return r;log('[personaje] '+unm(u)+' crea un personaje nuevo ('+r.u+')');const k=chPack(r.u);k.d=null;k.ts=0;return k};
OPS['wa.set']=(u,m)=>{const a=E.acct(u),d=String(m.wa||'').replace(/\D/g,'');if(!d){a.wa='';dirty=1;return{ok:1,wa:''}}   /* v381: ''(no delete): la cartera compartida de la cuenta no admite delete */if(d.length<8||d.length>15)return{e:'Escribe tu número con código de país, solo números (ej. 18091234567)'};a.wa=d;dirty=1;return{ok:1,wa:d}};
const BDG=['🇩🇴','🇲🇽','🇨🇴','🇻🇪','🇦🇷','🇨🇱','🇵🇪','🇪🇨','🇺🇾','🇵🇾','🇧🇴','🇨🇺','🇵🇷','🇵🇦','🇨🇷','🇬🇹','🇭🇳','🇸🇻','🇳🇮','🇪🇸','🇺🇸','🇧🇷','🇨🇦','🇫🇷','🇮🇹','🇩🇪','🇬🇧','🇵🇹','🇯🇵','🇰🇷','🇨🇳','🇮🇳','🇹🇷','🇷🇺','🇺🇦','🇵🇱','🇳🇬','🇪🇬','🇲🇦','🇿🇦','👑','🔥','⭐','💎','🐉','🦁','🦅','🐺','⚔️','🛡️','🏹','🔮','🌙','☀️','⚡','❄️','🍀','🌸','💀','🎯','🏆','🦊'];
const bdgOf=u=>{try{const a=E.acct(u);return((a.vip>Date.now()||isMaster(u))&&a.bdg)||''}catch(e){return ''}};
/* v575: licencia de navegación validada en el servidor (VIP, Combo Cazador = llaves lt+ap, o Maestro) */
OPS['sea.lic']=u=>{const a=E.acct(u),n=Date.now(),px=a.px||{};const ok=!!(a.vip>n||isMaster(u)||(px.lt>n&&px.ap>n));return{ok:1,lic:ok?1:0,until:ok?Math.max(a.vip||0,Math.min(px.lt||0,px.ap||0)):0}};
OPS['bdg.get']=u=>{const a=E.acct(u);return{ok:1,b:a.bdg||'',on:(a.vip>Date.now()||isMaster(u))?1:0,l:BDG}};
OPS['bdg.set']=(u,m)=>{const a=E.acct(u);if(!(a.vip>Date.now()||isMaster(u)))return{e:'El distintivo necesita un Plan Jugador o Mercader activo'};const b=String(m.b||'');if(b===''){delete a.bdg}else if(BDG.includes(b)){a.bdg=b}else return{e:'Distintivo no válido'};dirty=1;return{ok:1,b:a.bdg||''}};
OPS['wa.get']=u=>({ok:1,wa:(E.acct(u).wa)||''});
/* historial de jugadores conectados: pico por dia (hora RD) y pico total; se muestra en Zona GM > Moderadores */
const pkDay=()=>new Date(Date.now()-4*36e5).toISOString().slice(0,10);
setInterval(()=>{try{const n=ONL.size;DB.cfg=DB.cfg||{};const P=DB.cfg.pk=DB.cfg.pk||{d:{},all:{n:0,t:0}},k=pkDay(),c=P.d[k]||(P.d[k]={n:0,t:0});if(n>c.n){c.n=n;c.t=Date.now();dirty=1;if(n>P.all.n){P.all={n,t:Date.now()};log('[online] nuevo pico de jugadores conectados: '+n)}}const ks=Object.keys(P.d).sort();if(ks.length>90)for(const q of ks.slice(0,ks.length-90))delete P.d[q]}catch(e){}},30000);
OPS['adm.peak']=u=>{if(!isMaster(u))return{e:'operación desconocida'};const P=(DB.cfg||{}).pk||{d:{},all:{n:0,t:0}};return{ok:1,now:ONL.size,max:MAXP,all:P.all,days:Object.keys(P.d).sort().reverse().slice(0,14).map(k=>({d:k,n:P.d[k].n,t:P.d[k].t}))}};
OPS['early.list']=u=>isMaster(u)?{list:earlyList(),max:3,env:EARLY_ENV}:{e:'operación desconocida'};
OPS['early.add']=(u,m)=>{if(!isMaster(u))return{e:'operación desconocida'};const w=String(m.who||'').trim().toLowerCase().slice(0,120);if(!w)return{e:'Escribe el correo, usuario o uid'};const L=earlyList();if(L.includes(w))return{list:L,max:3};if(L.length>=3)return{e:'Ya hay 3 accesos anticipados. Quita uno primero.'};DB.cfg=DB.cfg||{};DB.cfg.early=(DB.cfg.early||[]).concat(w);dirty=1;log('early.add '+w);return{list:earlyList(),max:3}};
OPS['early.del']=(u,m)=>{if(!isMaster(u))return{e:'operación desconocida'};const w=String(m.who||'').trim().toLowerCase();DB.cfg=DB.cfg||{};DB.cfg.early=(DB.cfg.early||[]).filter(x=>String(x).toLowerCase()!==w);dirty=1;log('early.del '+w);return{list:earlyList(),max:3,env:EARLY_ENV}};
for(const k of ['gmk.sell','gmk.buy','gmk.cancel'])OPS[k]=()=>({e:'Este mercado se renovó: usa el 🏛️ Mercado de Gemas nuevo (recarga con Ctrl+Shift+R)'});
setInterval(()=>{for(const u in ECO.acc){const a=ECO.acc[u];if(a.dl&&a.dl.length)E.forceExpired(a)}},30000);
/* REGLAS de las colecciones libres: quién puede crear/editar (u = jugador autenticado, id, d = doc nuevo, o = doc anterior) */
/* Blindaje contra claves peligrosas (__proto__, constructor, toString…): ningún id/colección/operación del cliente puede tocar el prototipo ni funciones nativas */
const hasOwn=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const PKSKIP=new Set(['text','note','msg','nm','name','q','t','m','body','d']);
function protoBad(o,dep,k){if(dep>6)return true;if(o==null)return false;
 if(typeof o==='string')return !PKSKIP.has(k)&&o.length<40&&(o in Object.prototype);
 if(typeof o!=='object')return false;
 if(Array.isArray(o)){for(let i=0;i<o.length&&i<400;i++)if(protoBad(o[i],dep+1,k))return true;return false}
 let n=0;for(const x in o){if(x==='__proto__'||++n>400)return true;if(protoBad(o[x],dep+1,x))return true}return false}
const SRV_ONLY=new Set(['offers','shops','orders','wallets','loot','gemtx','sm']);   // solo el servidor escribe; el cliente las lee y pide operaciones
const small=(d,n)=>JSON.stringify(d).length<=n;
/* Daño a dragones/centinelas (v618: la regla vive en market.js y exige el calendario del evento) */
function dragonRule(u,id,d,o){return MK.dragonRule(u,id,d,o)}
const RULES={
 pmem:(u,id,d)=>id===u&&small(d,2500), wagons:(u,id,d)=>id===u&&small(d,800), pmsg:(u,id,d)=>d.from===u&&small(d,1200), hits:(u,id,d)=>d.a===u&&Number.isFinite(+d.d)&&+d.d>=0&&+d.d<=600,
 cfg:(u,id,d,o)=>(MASTER||MASTER_EMAIL)?isMaster(u):(!o||o.u===u),
 gemgrant:(u,id,d,o)=>!o&&isMaster(u)&&d.by===u&&Number.isInteger(d.q)&&d.q>0&&d.q<=1e6&&typeof d.to==='string'&&(d.bn==null||(Number.isInteger(d.bn)&&d.bn>=0&&d.bn<=d.q)),
 gemreq:(u,id,d,o)=>o?(isMaster(u)&&d.u===o.u&&o.st==='p'&&d.st!=='p'):(d.u===u&&d.st==='p'&&Number.isFinite(+d.usdt)&&+d.usdt>=.5&&+d.usdt<=5000&&small(d,260000)),
 pres:(u,id,d)=>id===u&&small(d,1200), pinv:(u,id,d,o)=>(o?(o.to===u||o.from===u):d.from===u)&&small(d,800), pkill:(u,id,d,o)=>(o?o.from===u:d.from===u)&&small(d,800),
 offers:()=>false,shops:()=>false,orders:()=>false,wallets:()=>false,loot:()=>false,gemtx:()=>false,dragon:dragonRule};
const INBOX={pinv:['to'],pmsg:['to'],hits:['w']};   // solo puedes escuchar tu propio buzón
const canDel=(c,u,id,o)=>{if(SRV_ONLY.has(c))return false;if(c==='gemreq')return isMaster(u);   /* v388: las solicitudes de pago no se borran (de ahí sale el tope de la promo) */
 return !o||id===u||[o.u,o.to,o.w,o.from,o.a].includes(u)};
const match=(d,w)=>!!d&&w.every(x=>x[1]==='=='&&d[x[0]]===x[2]);
/* ===== El servidor también entrega el juego (carpeta public/): sirve de respaldo si Netlify no está disponible ===== */
const path=require('path'),zlib=require('zlib'),PUB=path.join(__dirname,'public'),FC={};
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.webmanifest':'application/manifest+json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.ico':'image/x-icon','.txt':'text/plain; charset=utf-8','.webp':'image/webp','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2','.gif':'image/gif'};
/* v404: sitio Karavan Online (kv.css, kv.js, wiki-items.js) · se quitaron los archivos del sitio viejo (site*.js/css, art.js) */
const RAIZ=new Set(['index.html','play.html','privacidad.html','terminos.html','wiki.html','wiki-data.json','wiki-data.js','wiki-lore.js','wiki-items.js','wiki.js','kv.js','kv.css','kv-trans.js','sw.js','config.js','claude-shim.js','heroes.js','world-client.js','catalog.js','manifest.webmanifest','mapa2.js','escenarios.js','astillero.js','celest.js','caleta.js','caleta-geo.js','fx598.js','app.html']);
const TXT=new Set(['.html','.js','.css','.json','.webmanifest','.svg','.txt']);
/* v614: logo (kv-token-512.png) y JSON de metadatos (/token/karavan.json) del token KARAVAN. Son públicos y de solo lectura: llevan CORS abierto para que el panel local de creación del token (http://localhost) y las wallets/exploradores puedan leerlos.
   /token/karavan.json se entrega desde karavan-token.json en la RAÍZ del repo (a prueba de subida plana a GitHub); si existe public/token/karavan.json, manda ese. Solo estas 2 rutas llevan CORS: el resto del sitio queda igual. */
const TOKEN_PUB=/^\/(token\/karavan\.json|kv-token-512\.png)$/;
/* v237: diagnóstico en /status: versión del cliente, si los datos están en un disco permanente, cuántos usuarios y personajes hay y cuántos arranques lleva esta carpeta de datos */
function diskInfo(){const DD=process.env.DATA_DIR||'';let sep=false,mnt=false;try{if(DD){sep=fs.statSync(DD).dev!==fs.statSync(__dirname).dev;try{const R=path.resolve(DD);mnt=fs.readFileSync('/proc/mounts','utf8').split('\n').some(l=>{const q=l.split(' ')[1];return q&&path.resolve(q.replace(/\\040/g,' '))===R})}catch(e){}}}catch(e){}return{set:!!DD,dir:DD||'(sin DATA_DIR)',perm:sep||mnt}}
function statusText(){const di=diskInfo(),nu=Object.keys(USR).length;let ns=0;try{ns=fs.readdirSync(SAVEDIR).filter(f=>/\.json$/.test(f)).length}catch(e){}
 const fd=t=>new Date(t).toLocaleString('es',{timeZone:'America/Santo_Domingo',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
 return 'Karavan Online server OK'+(BUILD?' · cliente '+BUILD:'')+(world?' '+JSON.stringify(world.stats()):'')+' · cuentas:'+(AC?'si':'no')+(REQ?' · solo con cuenta':'')+(AC&&AC.mailOn()?' · correo:si':' · correo:no')+(AC&&AC.waOn&&AC.waOn()?' · whatsapp:'+AC.waProv():' · whatsapp:no')+(GCID?' · google:si':' · google:no')
  +'\ndatos: '+di.dir+' → '+(di.perm?'DISCO PERMANENTE (los datos sobreviven a los reinicios)':di.set?'⚠ carpeta normal: NO parece un disco permanente':'⚠ SIN DATA_DIR: los datos se pierden en cada reinicio')
  +'\nusuarios registrados: '+nu+' · personajes guardados: '+ns
  +'\navisos de celulares (recargas/errores, últimos 12): '+(WHY.length?'\n  '+WHY.slice(-12).map(x=>new Date(x.t).toISOString().slice(11,19)+' '+x.b).join('\n  '):'ninguno')+'\nerrores atrapados (el servidor NO se cayó): '+ERRN+(ERRL.length?' · último: '+ERRL[ERRL.length-1].m:'')+'\ncortes de conexión (últimos 80 por código): '+(()=>{const m={};for(const x of CUT)m[x.c]=(m[x.c]||0)+1;return JSON.stringify(m)})()+' · 1006=red del jugador, 4001=cuenta abierta en otro aparato, 4002=mantenimiento, 1013=demasiadas conexiones de una misma red'+'\nlentitud del servidor: retraso máximo en los últimos 10 min '+LAG.max+' ms · congelamientos de más de 1,5 s desde el arranque: '+LAG.n+' · operaciones de más de 250 ms: '+SLOW.n+(SLOW.w?' (la última: '+SLOW.w+')':'')+'\narranques con estos datos: '+BOOT.n+' (primero: '+fd(BOOT.first)+(BOOT.prev?' · anterior: '+fd(BOOT.prev):'')+')'}
/* v589: APP ANDROID PROPIA (TWA firmada con la llave de Silk Games, sin Google Play ni sus comisiones).
   · /.well-known/assetlinks.json → Digital Asset Links: es lo que hace que la app abra a pantalla completa, sin la barra del navegador.
     Sale de (1) el archivo assetlinks.json junto a server.js (el que entrega PWABuilder), o (2) las variables ANDROID_PACKAGE + ANDROID_SHA256 (huella SHA-256 de la FIRMA; varias separadas por coma), o (3) [] (válido, pero sin app).
   · /karavan.apk → la descarga oficial (el archivo karavan.apk junto a server.js; si no existe, 404 con un aviso amable)
   · /app.json → datos para la página app.html (¿hay APK?, tamaño, huella SHA-256 del archivo y de la firma) */
const APP_PKG=(process.env.ANDROID_PACKAGE||'com.karavanonline.app').trim();
const fpFmt=x=>{const h=String(x||'').replace(/[^0-9a-fA-F]/g,'').toUpperCase();return h.length===64?h.match(/../g).join(':'):null};
function appLinks(){
 try{const f=path.join(__dirname,'assetlinks.json');if(fs.existsSync(f)){const j=JSON.parse(fs.readFileSync(f,'utf8'));if(Array.isArray(j)&&j.length)return j}}catch(e){log('assetlinks.json: '+e.message)}
 const fp=String(process.env.ANDROID_SHA256||'').split(/[\s,;]+/).map(fpFmt).filter(Boolean);
 return fp.length?[{relation:['delegate_permission/common.handle_all_urls'],target:{namespace:'android_app',package_name:APP_PKG,sha256_cert_fingerprints:fp}}]:[]}
let AL_C=null;function appLinksC(){const n=Date.now();if(AL_C&&n-AL_C.t<60000)return AL_C.j;const j=appLinks();AL_C={t:n,j};return j}
let APK_C=null;
function apkInfo(){let a=null;
 /* se busca karavan.apk; si lo subieron con otro nombre (p. ej. «Karavan Online.apk»), se usa el .apk más nuevo de la raíz */
 for(const d of [PUB,__dirname]){const f=path.join(d,'karavan.apk');try{const st=fs.statSync(f);if(st.isFile()&&st.size>5e4){a={f,st};break}}catch(e){}}
 if(!a)for(const d of [PUB,__dirname]){let L=[];try{L=fs.readdirSync(d)}catch(e){}for(const n of L){if(!/\.apk$/i.test(n))continue;const f=path.join(d,n);try{const st=fs.statSync(f);if(st.isFile()&&st.size>5e4&&(!a||st.mtimeMs>a.st.mtimeMs))a={f,st}}catch(e){}}if(a)break}
 if(!a)return null;if(APK_C&&APK_C.f===a.f&&APK_C.m===a.st.mtimeMs&&APK_C.n===a.st.size)return APK_C;
 const buf=fs.readFileSync(a.f),sha=crypto.createHash('sha256').update(buf).digest('hex');return APK_C={f:a.f,m:a.st.mtimeMs,n:a.st.size,buf,sha,etag:'"'+sha.slice(0,16)+'"'}}
function appRoute(p,q,r){
 const J=(o,cc)=>{const b=Buffer.from(JSON.stringify(o));r.writeHead(200,{'content-type':'application/json; charset=utf-8','cache-control':cc,'access-control-allow-origin':'*','x-content-type-options':'nosniff','content-length':b.length});r.end(q.method==='HEAD'?undefined:b);return true};
 if(p==='/.well-known/assetlinks.json')return J(appLinksC(),'public, max-age=300');
 if(p==='/app.json'){const a=apkInfo(),fp=[].concat(...appLinksC().map(x=>(x.target&&x.target.sha256_cert_fingerprints)||[]));return J(a?{ok:true,pkg:APP_PKG,size:a.n,sha256:a.sha,t:Math.round(a.m),url:'/karavan.apk',fp}:{ok:false,pkg:APP_PKG,fp},'no-cache')}
 if(p==='/karavan.apk'){const a=apkInfo();
  if(!a){const b=Buffer.from('La app de Android todavía no está publicada. Vuelve pronto, o juega ya en el navegador: /play.html');r.writeHead(404,{'content-type':'text/plain; charset=utf-8','cache-control':'no-store','content-length':b.length});r.end(q.method==='HEAD'?undefined:b);return true}
  const h={'content-type':'application/vnd.android.package-archive','content-disposition':'attachment; filename="KaravanOnline.apk"','cache-control':'no-cache',etag:a.etag,'x-content-type-options':'nosniff','accept-ranges':'bytes'};
  if(q.headers['if-none-match']===a.etag){r.writeHead(304,h);r.end();return true}
  const rm=/^bytes=(\d*)-(\d*)$/.exec(q.headers.range||'');let s=0,e=a.n-1,code=200;
  if(rm&&(rm[1]||rm[2])){s=rm[1]===''?Math.max(0,a.n-(+rm[2])):+rm[1];e=(rm[1]===''||rm[2]==='')?a.n-1:Math.min(+rm[2],a.n-1);if(s>e||s>=a.n){r.writeHead(416,{'content-range':'bytes */'+a.n});r.end();return true}code=206;h['content-range']='bytes '+s+'-'+e+'/'+a.n}
  h['content-length']=e-s+1;r.writeHead(code,h);r.end(q.method==='HEAD'?undefined:a.buf.subarray(s,e+1));return true}
 return false}
function serveStatic(q,r){let p;try{p=decodeURIComponent(String(q.url||'/').split('?')[0])}catch(e){return false}
 if(q.method==='OPTIONS'&&TOKEN_PUB.test(p)){r.writeHead(204,{'access-control-allow-origin':'*','access-control-allow-methods':'GET, HEAD, OPTIONS','access-control-allow-headers':'*','access-control-max-age':'86400'});r.end();return true}   /* v614 */
 if(p==='/status'||p==='/health'||(q.method!=='GET'&&q.method!=='HEAD'))return false;if(appRoute(p,q,r))return true;if(p.endsWith('/'))p+='index.html';
 let f=path.normalize(path.join(PUB,p));if(f.indexOf(PUB+path.sep)!==0)return false;
 if(!FC[f]&&!fs.existsSync(f)){const b=p.slice(1);if(RAIZ.has(b)||/^[\w.-]+\.(png|jpg|jpeg|webp|woff2|ico)$/i.test(b))f=path.join(__dirname,b);
  /* v567: los .mp3 se subieron a GitHub sueltos en la raíz y la página los pide en /audio/ (daba 404 y la música no sonaba): se sirve el que exista, en audio/ o en la raíz */
  else if(/^(audio\/)?[\w-]+\.mp3$/.test(b)){const n=b.replace(/^audio\//,''),g=[path.join(PUB,'audio',n),path.join(PUB,n),path.join(__dirname,'audio',n),path.join(__dirname,n)].find(x=>fs.existsSync(x));if(!g)return false;f=g}
  else if(p==='/token/karavan.json')f=path.join(__dirname,'karavan-token.json');   /* v614 */
  else return false}   /* respaldo: si no hay carpeta public/, sirve el cliente suelto en la raíz (solo archivos del juego, nunca los del servidor) */
 let c=FC[f];if(!c){let st;try{st=fs.statSync(f)}catch(e){return false}if(!st.isFile())return false;const buf=fs.readFileSync(f),ext=path.extname(f).toLowerCase();
  c=FC[f]={buf,gz:TXT.has(ext)&&buf.length>1400?zlib.gzipSync(buf,{level:9}):null,type:MIME[ext]||'application/octet-stream',etag:'"'+crypto.createHash('md5').update(buf).digest('hex').slice(0,16)+'"',ext}}
 const h={'content-type':c.type,etag:c.etag,'cache-control':(TXT.has(c.ext)||p==='/sw.js')?'no-cache':'public, max-age=86400','x-content-type-options':'nosniff','accept-ranges':'bytes'};
 if(TOKEN_PUB.test(p)){h['access-control-allow-origin']='*';h['cross-origin-resource-policy']='cross-origin';if(p==='/token/karavan.json')h['content-type']='application/json'}   /* v614 */
 if(q.headers['if-none-match']===c.etag){r.writeHead(304,h);r.end();return true}
 /* v404: peticiones por rango (audio/video). iOS Safari las exige: sin 206 la música del sitio no suena en iPhone. */
 {const rm=!TXT.has(c.ext)&&/^bytes=(\d*)-(\d*)$/.exec(q.headers.range||'');
  if(rm&&(rm[1]||rm[2])){const L=c.buf.length,a=rm[1]===''?Math.max(0,L-(+rm[2])):+rm[1],e=(rm[1]===''||rm[2]==='')?L-1:Math.min(+rm[2],L-1);
   if(a>e||a>=L){r.writeHead(416,{'content-range':'bytes */'+L});r.end();return true}
   h['content-range']='bytes '+a+'-'+e+'/'+L;h['content-length']=e-a+1;r.writeHead(206,h);r.end(q.method==='HEAD'?undefined:c.buf.subarray(a,e+1));return true}}
 const gz=c.gz&&/\bgzip\b/.test(q.headers['accept-encoding']||'');if(gz){h['content-encoding']='gzip';h.vary='Accept-Encoding'}
 const b=gz?c.gz:c.buf;h['content-length']=b.length;r.writeHead(200,h);r.end(q.method==='HEAD'?undefined:b);return true}
const srv=http.createServer((q,r)=>{if(String(q.url||'').split('?')[0]==='/why'){/* v548: los celulares avisan por qué se recargaron o qué error tuvieron (se ve en /status) */if(q.method==='POST'){let b='';q.on('data',d=>{if(b.length<1500)b+=d});q.on('end',()=>{try{const ip=String(q.headers['x-forwarded-for']||q.socket.remoteAddress||'').split(',')[0].trim(),n=Date.now();WHYR[ip]=(WHYR[ip]||[]).filter(t=>n-t<6e4);if(WHYR[ip].length<6){WHYR[ip].push(n);WHY.push({t:n,b:b.slice(0,1200)});if(WHY.length>40)WHY.shift()}}catch(e){}r.writeHead(204,{'access-control-allow-origin':'*'});r.end()})}else{r.writeHead(204,{'access-control-allow-origin':'*','access-control-allow-headers':'*'});r.end()}return}if(String(q.url||'').split('?')[0]==='/maint'){maintHttp(q,r);return}if(String(q.url||'').split('?')[0]==='/launch'){r.writeHead(200,{'content-type':'application/json','cache-control':'no-store','access-control-allow-origin':'*'});r.end(JSON.stringify({at:LAUNCH_AT,now:Date.now()}));return}if(String(q.url||'').startsWith('/kvm-pay/')){/* v610: Mercado KARAVAN · solicitud de transacción de Solana Pay (arma el pago doble SIN firmar; la firma la wallet del comprador) */try{KM.http(q,r)}catch(e){try{r.writeHead(500,{'content-type':'application/json','access-control-allow-origin':'*'});r.end('{"message":"Error del servidor"}')}catch(z){}}return}if(String(q.url||'').split('?')[0]==='/kvm-rules'){/* v612: reglas del Mercado KARAVAN en vigor (solo lectura, sin datos de nadie); la wiki las muestra al lado de los valores de fábrica */try{KM.rules(q,r)}catch(e){try{r.writeHead(500,{'content-type':'application/json','access-control-allow-origin':'*'});r.end('{"message":"Error del servidor"}')}catch(z){}}return}if(serveStatic(q,r))return;r.writeHead(200,{'content-type':'text/plain; charset=utf-8','cache-control':'no-store'});r.end(statusText())});
const wss=new WebSocketServer({server:srv,maxPayload:450000});
const world=require('./world')(DB,log,{
 dirty:()=>{dirty=1},
 zzActive:t=>{try{return S.zzActive?S.zzActive(t):[]}catch(e){return[]}},announce:t=>{try{S.sysMsg&&S.sysMsg(t)}catch(e){}},   /* v620 · jefe de raid compartido */
 lv:u=>E.acct(u).lv,tag:u=>GD.tagOf(u),bdg:u=>bdgOf(u),pv:u=>true,fee:(u,n)=>{const a=E.acct(u);if(!(E.avail(a,'gold')>=n))return false;E.deliver(u,{gold:-n,note:'🏛️ Entrada al Coliseo (−'+n+' 🪙)'});return true},pay:(u,n,note)=>{E.deliver(u,{gold:n,note})},mk:(u,ty,kd,dy,mb)=>{TB.onKill(u,ty,kd,dy);try{MJ.onKill(u,ty,kd,dy,mb)}catch(e){log('minijefes onKill '+e.message)}},mjZones:()=>MJ.zones(),mjStat:(b,L)=>MJ.stat(b,L),mjArenas:t=>MJ.arenas(t),mjSolid:()=>MJ.lakeSolid(),mjBlock:(x,y,u)=>MJ.blocked(x,y,u),mjOut:(u,x,y)=>MJ.outOf(u,x,y),mjHit:(u,m)=>MJ.hit(u,m),kill:(k,v,f,kn)=>MK.pvKill(k,v,f,kn),przok:k=>MK.prizeOk(k),prz:(u,k,q,n)=>MK.grant(u,k,q,n),wanted:u=>MK.btyHas(u),gm:u=>isMaster(u),gid:u=>E.acct(u).gld||'',
 /* v391: ANTORCHA DE ESTACA: el mundo cobra la antorcha de la cuenta al clavarla (el servidor descuenta; el cliente solo recibe la entrega) */
 tch:u=>{const a=E.acct(u);if(!(E.avail(a,'prov','ant')>=1))return false;E.deliver(u,{prov:{pk:'ant',q:-1},note:'🔥 Clavaste una antorcha de estaca'});return true},tjoin:u=>{try{TR.join(u)}catch(e){log('terr join '+e.message)}},
 look:u=>{const a=E.acct(u);return{lv:a.lv,gt:GD.tagOf(u),sk:a.sk}},
 emRw:u=>{try{return EMP.reward(u)}catch(e){log('empusa botin '+e.stack);return null}},
 mint:(u,it)=>{const c=E.cleanItem(Object.assign({},it,{id:'s'+E.rid(8)}));if(!c)return it;S.ECO.reg[c.id]={o:u,k:'i',t:Date.now()};dirty=1;return c}});
S.world=world;S.isOn=u=>ONL.has(u);try{TR.init()}catch(e){log('terr init '+e.stack)}
function bc(c,id,o,n){for(const ws of wss.clients){if(!ws.uid)continue;for(const s in ws.subs){const b=ws.subs[s];if(b.c!==c)continue;const mo=match(o,b.w),mn=match(n,b.w);if(mo||mn)ws.send(JSON.stringify({t:'ch',sid:+s,id,d:mn?n:null}))}}}
/* Cupo de jugadores y fila de turnos: MAX_PLAYERS=N limita los conectados a la vez (0/ausente = sin limite). Master y acceso anticipado siempre entran. */
const MAXP=parseInt(process.env.MAX_PLAYERS||'0',10)||0,QUE=new Map();
function qGate(u){if(!MAXP||isMaster(u)||isEarly(u)||E.chSlots(PRIM(u)).some(c=>ONL.has(c)))return 0;const now=Date.now();for(const [k,v] of QUE)if(now-v.t>45000)QUE.delete(k);
 let q=QUE.get(u);if(!q){q={t:now};QUE.set(u,q)}q.t=now;const free=Math.max(0,MAXP-ONL.size);let pos=0;for(const k of QUE.keys()){pos++;if(k===u)break}
 if(pos<=free){QUE.delete(u);return 0}return pos}
const IPN=new Map();
/* v237: bitácora de sincronización: en los logs de Render se ve qué personaje entrega y guarda el servidor por cuenta. */
const sumSv=d=>{try{const o=JSON.parse(d);return o&&o.ch?(String(o.nm||'?').slice(0,16)+' cl'+(o.cl|0)+' nv'+(o.lv|0)):'sin personaje'}catch(e){return '?'}};
const unm=u=>{try{return (AC&&AC.unameOf(u))||u}catch(e){return u}};const LSI=new Map();
/* v540: el servidor NO se cae por un error suelto. Antes cualquier excepción no atrapada cerraba el proceso, Render lo reiniciaba y todos los jugadores salían al mismo tiempo ("te saca a cada rato"). Ahora se registra y sigue; si hay una ráfaga de errores (>25 en 1 min) sí se reinicia limpio guardando antes. */
const CUT=[],ERRL=[];let ERRN=0;
/* v591: diagnóstico de lentitud. LAG = cuánto se atrasó el reloj del servidor (si algo pesado lo bloquea, las pantallas se quedan «Cargando…»); SLOW = operaciones que tardaron más de 250 ms. Se ve en /status y en el registro de Render. */
const SLOW={n:0,w:'',t:0},LAG={max:0,at:Date.now(),n:0,l:0};
{let lt=Date.now();const tm=setInterval(()=>{const n=Date.now(),d=n-lt-1000;lt=n;if(n-LAG.at>6e5){LAG.max=0;LAG.at=n}if(d>LAG.max)LAG.max=d;if(d>1500){LAG.n++;if(n-LAG.l>3e4){LAG.l=n;log('[lag] el servidor estuvo congelado '+d+' ms (algo pesado bloqueó el proceso)')}}},1000);if(tm.unref)tm.unref()}
function srvErr(k,e){try{ERRN++;const t=Date.now();ERRL.push({t,k,m:String((e&&e.stack)||e).split('\n').slice(0,3).join(' | ').slice(0,300)});if(ERRL.length>30)ERRL.shift();console.error('[v540] '+k+': '+((e&&e.stack)||e));const r=ERRL.filter(x=>t-x.t<60000).length;if(r>25){try{save(1)}catch(_){}process.exit(1)}}catch(_){}}
process.on('uncaughtException',e=>srvErr('uncaught',e));process.on('unhandledRejection',e=>srvErr('rejection',e));
wss.on('connection',(ws,req)=>{const og=req.headers.origin;if(ORI.length&&og&&!ORI.includes(og)&&og!=='https://'+req.headers.host&&og!=='http://'+req.headers.host){ws.close(1008);return}
 const ip=String(req.headers['x-forwarded-for']||req.socket.remoteAddress||'').split(',')[0].trim();const n0=(IPN.get(ip)||0)+1;if(n0>60){ws.close(1013);return}IPN.set(ip,n0);ws.on('close',()=>{const k=(IPN.get(ip)||1)-1;if(k<=0)IPN.delete(ip);else IPN.set(ip,k)});
 ws.subs={};ws.uid=null;ws.n=0;ws.t=Date.now();ws.isAlive=true;ws.miss=0;ws.on('pong',()=>{ws.isAlive=true;ws.miss=0});ws.on('close',(cd)=>{try{CUT.push({t:Date.now(),c:cd,u:ws.uid||'-',ip:ip.slice(-12)});if(CUT.length>80)CUT.shift()}catch(e){}});ws.xn=0;ws.xt=Date.now();
 ws.on('message',raw=>{const now=Date.now();if(now-ws.t>1000){ws.t=now;ws.n=0}if(++ws.n>80)return;let m;try{m=JSON.parse(raw)}catch(e){return}if(!m||typeof m!=='object')return;
  const rep=(o)=>{if(ws.readyState===1)ws.send(JSON.stringify(o))},err=e=>m.rid&&rep({t:'r',rid:m.rid,ok:0,e});
  if(m.t==='hi'){const done=(u0,extra)=>{const u=E.chCur(u0);   /* v381: u = personaje que se juega ahora; u0 = la cuenta */
     if(MT&&Date.now()<MT.until&&!isMaster(u0)){try{rep({t:'kick',e:MT_KICK});ws.close()}catch(e){}return}for(const c of E.chSlots(u0)){const old=ONL.get(c);if(old&&old!==ws){try{old.send(JSON.stringify({t:'kick',e:'Tu cuenta se abrió en otro dispositivo'}));old.close(4001)}catch(e){}}}
     if(!launched()&&!isMaster(u)&&!isEarly(u)){log('pre-apertura bloqueado: uid='+u+' ids='+earlyIds(u).join(' | '));rep({t:'bad',e:'El reino abre el '+new Date(LAUNCH_AT).toLocaleString('es',{timeZone:'America/Santo_Domingo',day:'numeric',month:'long',hour:'numeric',minute:'2-digit'})+' (hora de República Dominicana). Vuelve entonces.',launch:LAUNCH_AT});try{ws.close()}catch(e){}return}
     {const q=qGate(u);if(q){rep({t:'bad',e:'El reino está lleno ('+ONL.size+'/'+MAXP+' jugadores). Eres el #'+q+' en la fila. Espera unos segundos y vuelve a entrar.',full:1,pos:q});try{ws.close()}catch(e){}return}}
     try{LM.seen(u0,ip)}catch(e){}   /* v611: huella (no la IP) de la conexión, para el cruce de cuentas repetidas del Tablero */
     ws.uid=u;ws.acc=u0;if(extra&&extra.ses)ws.ses=extra.ses;ONL.set(u,ws);try{SO.presence(u,1)}catch(e){}const a=E.acct(u);rep(Object.assign({t:'ok',uid:u,ent:E.ent(u)},E.chList(u),GCID?{gid:GCID}:{},extra||{}));
     if(isMaster(u0)){const o=(DB.cfg||{}).master;if(!o||o.u!==u0){DB.cfg=DB.cfg||{};DB.cfg.master={u:u0,ts:Date.now()};dirty=1;bc('cfg','master',o||null,DB.cfg.master)}}
     setTimeout(()=>E.flushDl(u),400);setTimeout(()=>{try{rep(wsvMsg())}catch(e){}},1200)};
   if(AC&&!ws.uid&&AC.pre(m,ip,rep,done,{isMaster}))return;
   /* v587: m.g (inicio de sesión con Google) lo atiende AC.pre en accounts.js: entra a la cuenta vinculada o, si el Gmail es nuevo, pregunta antes de crear una cuenta */
   if(m.ses){const a=SES[sha(m.ses)];if(!a||a.x<Date.now()){rep(GCID?{t:'auth',gid:GCID}:{t:'auth'});return}ws.ses=String(m.ses);done(a.u,Object.assign({email:(ACC[a.u]||{}).e,name:(ACC[a.u]||{}).n,uname:AC.unameOf(a.u)||undefined,master:isMaster(a.u)},AC.gx?AC.gx(a.u):{}));return}
   if(GCID||REQ){rep(GCID?{t:'auth',gid:GCID}:{t:'auth'});return}   /* con Google configurado ya no se aceptan invitados */
   const u=String(m.uid||''),k=sha(m.tok);if(!/^[\w-]{3,40}$/.test(u)||!m.tok){ws.close();return}
   if(TOK[u]&&TOK[u]!==k){rep({t:'bad'});ws.close();return}if(!TOK[u]){TOK[u]=k;dirty=1}done(u);return}
  if(!ws.uid)return;const u=ws.uid;
  if(m.t!=='sv'&&protoBad(m,0,'')){err('datos no válidos');return}
  if(m.t==='sv'){if(typeof m.d!=='string'||m.d.length>400000||now-(ws.sv||0)<1500){err('guardado rechazado');return}ws.sv=now;const dev=typeof m.dev==='string'?m.dev.replace(/[^\w-]/g,'').slice(0,24):'';   /* v567: aparato que guarda (para no tratar como «vieja» una partida escrita por el mismo aparato) */
   /* v236: personaje borrado = borrado de verdad. Una conexion que no ha leido el estado despues del borrado (pagehide de la pestana que borro, otro aparato con copia vieja) no puede volver a crear la partida. */
   {const wd=+((E.acct(u)||{}).wdt)||0;if(wd&&(!(ws.ldt>=wd)||(!m.force&&+m.bts>0&&+m.bts<wd))){rep({t:'r',rid:m.rid,ok:1,stale:1,wiped:1,d:null,ts:0});return}}
   /* v236: un guardado EN BLANCO (sin personaje elegido) nunca reemplaza un personaje real: se devuelve el del servidor. */
   {let nv=null;try{nv=JSON.parse(m.d)}catch(e){}if(nv&&!nv.ch){let o=null,ov=null;try{o=JSON.parse(fs.readFileSync(savePath(u),'utf8'));ov=JSON.parse(o.d)}catch(e){}if(ov&&ov.ch){log('[sync] guardado en blanco rechazado: '+u);rep({t:'r',rid:m.rid,ok:1,stale:1,blank:1,d:o.d,ts:o.ts});return}}}
   /* v235: si otro dispositivo guardó después de la última sincronización de este (bts), este guardado es viejo: NO se escribe, se devuelve el del servidor. */
   if(+m.bts>0&&!m.force){let o=null;try{o=JSON.parse(fs.readFileSync(savePath(u),'utf8'))}catch(e){}if(o&&o.ts>+m.bts+50&&!(dev&&o.by===dev)){log('[sync] guardado viejo rechazado: '+unm(u)+' (el servidor tiene uno más nuevo: '+sumSv(o.d)+')');rep({t:'r',rid:m.rid,ok:1,stale:1,d:o.d,ts:o.ts,by:o.by||''});return}}
   let r;try{r=E.audit(u,m.d,m.ack)}catch(e){log('audit error '+e.stack);err('error de validación');return}
   if(r.rej){E.flag(u,'guardado rechazado: '+r.rej);err(r.rej);return}
   const sts=Date.now();try{fs.writeFileSync(savePath(u),JSON.stringify({d:r.out,ts:sts,by:dev}))}catch(e){err('no se pudo guardar');return}
   {const sg=sumSv(r.out);if(LSI.get(u)!==sg){LSI.set(u,sg);log('[sync] sv '+unm(u)+' → '+sg)}}
   try{const v=JSON.parse(r.out);S.guildSeen&&S.guildSeen(u,v.lv|0,v.cl|0);if(DB.shops&&DB.shops[u])MK.shopView(u)}catch(e){}
   rep({t:'r',rid:m.rid,ok:1,ts:sts,fix:r.fix,acked:r.acked,ent:E.ent(u)});E.flushDl(u);return}
  if(m.t==='ld'){let o=null;try{o=JSON.parse(fs.readFileSync(savePath(u),'utf8'))}catch(e){}/* v619 [escala 620]: la partida guardada llega ya con los niveles nuevos */try{if(o&&typeof o.d==='string'){const v=JSON.parse(o.d);if(E.escWalk(v,0,{n:0,c:0,max:2e6})>0)o.d=JSON.stringify(v)}}catch(e){}ws.ldt=Date.now();log('[sync] ld '+unm(u)+' → '+(o?sumSv(o.d)+' (guardado hace '+Math.round((Date.now()-o.ts)/60000)+' min)':'sin partida en el servidor'));const wd=+((E.acct(u)||{}).wdt)||0;rep({t:'r',rid:m.rid,ok:1,wp:WIPE_ID+(wd?'/'+wd:''),d:o?o.d:null,ts:o?o.ts:0,by:(o&&o.by)||'',ent:E.ent(u)});setTimeout(()=>E.flushDl(u),300);return}
  if(m.t==='x'){if(now-ws.xt>1000){ws.xt=now;ws.xn=0}if(++ws.xn>12){if(now-(ws.xl||0)>1e4){ws.xl=now;log('[límite] '+u+' pidió más de 12 operaciones por segundo (última: '+String(m.op||'').slice(0,40)+')')}err('demasiadas peticiones');return}
   const opn=String(m.op||'');if(opn==='acc.out'){if(ws.ses){delete SES[sha(ws.ses)];dirty=1;ws.ses=null}rep({t:'r',rid:m.rid,ok:1});return}   /* v237: cerrar sesión invalida el token de esta conexión */
   const f=hasOwn(OPS,opn)?OPS[opn]:null;if(typeof f!=='function'){err('operación desconocida');return}
   let r;try{r=f(u,m)}catch(e){log('op '+m.op+' error '+e.stack);r={e:'error del servidor'}}
   {const dt=Date.now()-now;if(dt>250){SLOW.n++;SLOW.w=String(m.op||'').slice(0,40)+' '+dt+' ms';if(now-SLOW.t>1e4){SLOW.t=now;log('[lento] la operación '+SLOW.w)}}}
   const fin=r=>{r=r||{e:'sin respuesta'};if(r.e)rep({t:'r',rid:m.rid,ok:0,e:r.e});else rep(Object.assign({t:'r',rid:m.rid,ok:1},r))};
   if(r&&typeof r.then==='function')r.then(fin,e=>{log('op '+m.op+' error '+(e&&e.stack));fin({e:'error del servidor'})});else fin(r);return}
  if(m.t&&m.t[0]==='w'){if(world){/* el nivel y la apariencia los pone el servidor, no el cliente */const a=E.acct(u);if(m.t==='wj'||m.t==='wm'){m.lv=a.lv;m.gt=GD.tagOf(u);m.bs=(typeof m.bs==='string'&&a.sk.includes(m.bs))?m.bs:'';a.lbs=m.bs;m.cz=Array.isArray(m.cz)?m.cz.slice(0,3).map(x=>Math.max(0,Math.min(9,x|0))):[0,0,0]}world.handle(ws,m)}else rep({t:'wx'});return}
  const c=String(m.col||''),id=String(m.id||''),w=Array.isArray(m.w)?m.w.slice(0,4):[];
  if(m.t==='unsub'){delete ws.subs[m.sid];return}
  if(!hasOwn(RULES,c)&&!SRV_ONLY.has(c)){err('colección no permitida');return}
  if(m.t==='sub'||m.t==='q'){const need=INBOX[c];if(need&&!w.some(x=>x[1]==='=='&&need.includes(x[0])&&x[2]===u)){err('buzón privado');return}
   if(c==='wallets'||c==='orders'||c==='loot'||c==='gemtx'){if(m.t==='sub')ws.subs[m.sid]={c,w};rep(m.t==='sub'?{t:'snap',sid:m.sid,docs:{}}:{t:'r',rid:m.rid,ok:1,docs:{}});return}
   if(c==='gemreq'&&!isMaster(u)&&!w.some(x=>x[0]==='u'&&x[1]==='=='&&x[2]===u)){err('pagos privados');return}   /* v388 */
   const docs={};for(const k in DB[c]||{})if(match(DB[c][k],w))docs[k]=DB[c][k];
   if(m.t==='sub'){if(Object.keys(ws.subs).length>20){err('demasiadas suscripciones');return}ws.subs[m.sid]={c,w};rep({t:'snap',sid:m.sid,docs})}else rep({t:'r',rid:m.rid,ok:1,docs});return}
  if(m.t==='get'){let dd=(DB[c]||{})[id]||null;if(c==='gemreq'&&dd&&dd.u!==u&&!isMaster(u))dd=null;rep({t:'r',rid:m.rid,ok:1,d:dd});return}   /* v388 */
  if(!id||id.length>80){err('id inválido');return}const old=(DB[c]||{})[id]||null;
  if(m.t==='del'){if(!canDel(c,u,id,old)){err('prohibido');return}if(old){delete DB[c][id];dirty=1;bc(c,id,old,null)}rep({t:'r',rid:m.rid,ok:1});return}
  if(m.t==='set'||m.t==='upd'){if(!hasOwn(RULES,c)||typeof RULES[c]!=='function'){err('prohibido por las reglas');return}let d=m.d;if(!d||typeof d!=='object'||JSON.stringify(d).length>260000){err('doc inválido');return}
   if(m.t==='upd'&&old)d=Object.assign({},old,d);if(!RULES[c](u,id,d,old)){err('prohibido por las reglas');return}
   /* v388: el bono de la promo se registra aparte en el libro de gemas y el jugador recibe un aviso */
   if(c==='gemgrant'&&!old){const bn=Math.max(0,Math.min(d.q,Math.floor(+d.bn)||0));E.grantGems(d.to,d.q-bn,'own','concedidas por master '+u);if(bn>0){E.grantGems(d.to,bn,'own','🔥 bono promo Black Friday');try{S.push(d.to,{t:'note',m:'🔥 ¡Tu compra incluyó +'+bn+' 💎 de bono de Black Friday!'})}catch(e){}}}
   /* v388: la fecha de la solicitud la pone el servidor (así nadie la adelanta ni la atrasa para cobrar un bono) */
   if(c==='gemreq'&&!old){d.ts=Date.now();d.pa=E.prim(d.u);/* v388: cuenta principal sellada por el servidor (el tope de la promo es por cuenta, no por personaje) */if(d.pm&&typeof d.pm==='object')d.pm={i:String(d.pm.i||'').slice(0,16),u:Math.max(0,Math.min(5000,Math.floor(+d.pm.u)||0)),b:Math.max(0,Math.min(5000,Math.floor(+d.pm.b)||0))};else delete d.pm}
   if(c==='pmsg'&&d.k==='bf'&&world)world.credit(u,'ut',12);
   (DB[c]=DB[c]||{})[id]=d;dirty=1;bc(c,id,old,d);rep({t:'r',rid:m.rid,ok:1});
   if(c==='gemreq'&&!old&&d.st==='p')notifyRL('💎 KARAVAN ONLINE · Pago de gemas por revisar\nJugador: '+String(d.nm||'?').slice(0,30)+' ('+((ACC[E.prim(d.u)]||{}).e||d.u)+')\nMonto: '+d.usdt+' USDT → '+d.gems+' 💎'+(d.pm&&d.pm.b>0?' (incluye +'+d.pm.b+' de bono promo)':'')+'\nOrden Binance Pay: '+String(d.ref||'').slice(0,60)+'\nTu Pay ID: '+PAY_ID+'\nAprueba en el juego (menú → Gemas).');
   return}});
 ws.on('close',()=>{ws.subs={};if(ws.uid&&ONL.get(ws.uid)===ws){ONL.delete(ws.uid);try{SO.presence(ws.uid,0)}catch(e){}}if(world&&ws.uid)world.leave(ws.uid,ws)})});

/* ---------- v154: versión publicada, jugadores conectados y reinicio diario programado ----------
   Cada 30 s todos reciben {t:'wsv'}: versión del servidor (el cliente se actualiza solo si es distinta), nº de conectados y hora del próximo reinicio.
   Reinicio diario: RESTART_HOUR (hora de RD, UTC-4; por defecto 5 = 5:00 a. m.; 'off' lo desactiva). Avisa a 10/5/2/1 min, guarda todo y sale; Render lo vuelve a levantar solo. */
const BUILD=(()=>{try{return /const V='([^']+)'/.exec(fs.readFileSync(path.join(__dirname,'sw.js'),'utf8'))[1]}catch(e){return ''}})();
const RS_H=process.env.RESTART_HOUR==null?5:(String(process.env.RESTART_HOUR).toLowerCase()==='off'?-1:+process.env.RESTART_HOUR),T0=Date.now();let RS_AT=0;
function rsNext(){if(process.env.RESTART_IN_S)return T0+(+process.env.RESTART_IN_S)*1000;if(!(RS_H>=0&&RS_H<24))return 0;const d=new Date(Date.now()-4*36e5);d.setUTCHours(RS_H,0,0,0);let t=d.getTime()+4*36e5;while(t<=Date.now()+6e4||t-T0<30*60e3)t+=864e5;return t}
RS_AT=rsNext();const RS_SENT=new Set();
const wsvMsg=()=>({t:'wsv',v:BUILD,n:ONL.size,rs:RS_AT||0});
function wsvAll(){const s=JSON.stringify(wsvMsg());for(const [u,w] of ONL)if(w.readyState===1)try{w.send(s)}catch(e){}}
setInterval(wsvAll,30000).unref();
setInterval(()=>{if(!RS_AT)return;const rm=RS_AT-Date.now();
 for(const mn of [10,5,2,1]){if(rm<=mn*60e3&&rm>(mn-1)*60e3-1e4&&!RS_SENT.has(mn)){RS_SENT.add(mn);try{SO.sys('🔄 Reinicio programado del servidor en '+mn+' min. Tu progreso se guarda solo; al volver, la partida sigue donde la dejaste.')}catch(e){}wsvAll()}}
 if(rm<=0){log('[reinicio] reinicio diario programado: guardando y saliendo');try{SO.sys('🔄 Reiniciando el servidor… vuelve en 1 minuto.')}catch(e){}try{save(1)}catch(e){}setTimeout(()=>process.exit(0),1500)}},5000).unref();
/* v540: un pong perdido ya no corta al jugador (redes móviles/celular en segundo plano): se cierra solo tras 3 pings sin respuesta (~90 s) */
setInterval(()=>{for(const ws of wss.clients){if(!ws.isAlive){ws.miss=(ws.miss|0)+1;if(ws.miss>=3){ws.terminate();continue}}ws.isAlive=false;try{ws.ping()}catch(e){}}},30000);
/* v230: aviso de mantenimiento con cuenta regresiva para todos los jugadores conectados.
   Abre en el navegador: https://TU-SERVICIO.onrender.com/maint?pw=TU_MASTER_PASSWORD&warn=5&hold=5
   (warn = minutos de aviso antes de sacar a todos, hold = minutos que nadie puede entrar). Cancelar: &cancel=1 */
const MT_KICK='🛠️ Estamos actualizando Karavan Online (unos 5 minutos).\n\nCuando vuelvas: entra PRIMERO desde el dispositivo (PC o celular) donde tengas tu mejor progreso, espera a ver tu héroe y después ya puedes usar el otro. Solo por esta vez.';
let MT=(DB.cfg&&DB.cfg.maint)||null;const MTS={};
const maintSave=()=>{DB.cfg=DB.cfg||{};DB.cfg.maint=MT;dirty=1};
const maintAll=m=>{for(const ws of wss.clients){if(ws.uid&&ws.readyState===1){try{ws.send(JSON.stringify(m))}catch(e){}}}};
function maintHttp(q,r){const u=new URL(q.url,'http://x'),pw=u.searchParams.get('pw')||'',H={'content-type':'text/plain; charset=utf-8','cache-control':'no-store'};
 let ok=false;try{const a=Buffer.from(pw),b=Buffer.from(process.env.MASTER_PASSWORD||'');ok=b.length>0&&a.length===b.length&&require('crypto').timingSafeEqual(a,b)}catch(e){}
 if(!ok){r.writeHead(403,H);r.end('no autorizado');return}
 if(u.searchParams.get('cancel')){MT=null;maintSave();r.writeHead(200,H);r.end('Mantenimiento cancelado');return}
 const warn=Math.max(0,Math.min(30,+u.searchParams.get('warn')||5)),hold=Math.max(0,Math.min(60,+u.searchParams.get('hold')||5));
 MT={end:Date.now()+warn*60000,until:Date.now()+(warn+hold)*60000,kicked:0};maintSave();
 maintInit();maintTick();r.writeHead(200,H);r.end('Mantenimiento programado: aviso '+warn+' min, luego nadie entra '+hold+' min. Jugadores conectados: '+ONL.size)}
function maintInit(){for(const k in MTS)delete MTS[k];if(!MT)return;const left=MT.end-Date.now();for(const s of [300,240,180,120,60,30,10])if(s*1000>left+1500)MTS[s]=1}
/* Tras un reinicio, si FORCE_RELOAD_MIN esta puesto (ej. 5), todo cliente que se reconecte recibe la pantalla de mantenimiento con el boton de recargar y no entra hasta que pasen esos minutos. */
{const fr=+process.env.FORCE_RELOAD_MIN||0;if(fr>0&&!(MT&&MT.until>Date.now()+fr*60000)){MT={end:Date.now(),until:Date.now()+fr*60000,kicked:1};maintSave()}}
/* reload.json {"id":"v232","min":5}: el reinicio fuerza la recarga SOLO si el id es distinto al ultimo que se aplico (lo cambias tu en las subidas que lo necesiten). */
try{const rj=JSON.parse(fs.readFileSync(require('path').join(__dirname,'reload.json'),'utf8'));DB.cfg=DB.cfg||{};if(rj&&rj.id&&DB.cfg.lastReload!==String(rj.id)){DB.cfg.lastReload=String(rj.id);const mn=Math.max(0,Math.min(60,+rj.min||5));dirty=1;if(mn>0&&!(MT&&MT.until>Date.now()+mn*60000)){MT={end:Date.now(),until:Date.now()+mn*60000,kicked:1};maintSave()}}}catch(e){}
maintInit();
function maintTick(){if(!MT)return;const now=Date.now();if(now>MT.until){MT=null;maintSave();return}const left=MT.end-now;
 if(left>0){for(const s of [300,240,180,120,60,30,10]){if(left<=s*1000&&!MTS[s]){MTS[s]=1;{const t=s>=60?(s/60)+' minuto'+(s>60?'s':''):s+' segundos';maintAll({t:'note',m:'⚠️ Reinicio por actualización en '+t+'. Guarda tu progreso y sal del juego. Al volver: entra primero desde tu mejor dispositivo (PC o celular).'})}}}}
 else if(!MT.kicked){MT.kicked=1;maintSave();for(const ws of wss.clients){if(!ws.uid||(ws.uid&&isMaster(ws.uid)))continue;try{ws.send(JSON.stringify({t:'kick',e:MT_KICK}));ws.close(4002)}catch(e){}}}}
setInterval(maintTick,1000);

srv.listen(PORT,()=>console.log('Karavan Online server en puerto',PORT));
try{PY.start()}catch(e){log('[pay] no arrancó: '+e)}
try{KV.start()}catch(e){log('[kvt] no arrancó: '+e)}
try{KM.start()}catch(e){log('[kvm] no arrancó: '+e)}
