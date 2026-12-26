'use strict';
/* Karavan Online · v610 · TRANSACCIÓN DE SOLANA PAY SIN FIRMAR (para el Mercado KARAVAN con comisión)
   Este módulo SOLO ARMA BYTES. No tiene llaves, no firma, no envía nada a la red y no guarda nada: la transacción que arma
   la REVISA y la FIRMA la wallet del comprador (Phantom, Solflare…). Si el comprador no la firma, no se mueve ni un KARAVAN.

   Qué arma (todo en UNA sola transacción atómica: o se hacen los dos pagos o no se hace ninguno):
     1. «Crear cuenta de token si no existe» para cada destinatario (idempotente: si ya existe no hace nada).
     2. Transferencia comprador → vendedor (el precio menos la comisión).
     3. Transferencia comprador → tesorería (la comisión). A la primera se le agrega la referencia de Solana Pay (cuenta de solo lectura)
        para que el servidor encuentre el pago en la cadena.
   Es una transacción «legacy» (sin tablas de direcciones) con un solo firmante: el comprador, que también paga la comisión de red. */
const U=require('./karavan-token').util;
const SYS='11111111111111111111111111111111';
const MAXTX=1232;                       /* tamaño máximo de una transacción de Solana (bytes) */
const U64=(1n<<64n)-1n;

function sv(n){const o=[];for(;;){const b=n&0x7f;n>>=7;if(n)o.push(b|0x80);else{o.push(b);break}}return Buffer.from(o)}   /* «compact-u16» de Solana */
function key32(s,what){let b;try{b=U.b58dec(s)}catch(e){b=null}if(!b||b.length!==32||!U.isKey(String(s)))throw new Error('Dirección inválida ('+what+')');return b}
/* mismo orden que la librería oficial dentro de cada grupo (por texto de la dirección); no afecta la validez, solo hace que los bytes sean idénticos */
const cmp=(a,b)=>{try{return a.localeCompare(b,'en',{localeMatcher:'best fit',usage:'sort',sensitivity:'variant',ignorePunctuation:false,numeric:false,caseFirst:'lower'})}catch(e){return a<b?-1:a>b?1:0}};

/* o = {payer, mint, dec, legs:[{to:<wallet destino>, amount:<unidades>}], ref, blockhash}
   Devuelve {b64, bytes, keys:[…]} ; lanza Error si algo no cuadra. */
function build(o){
 const payer=String(o.payer||''),mint=String(o.mint||''),ref=o.ref?String(o.ref):'',dec=o.dec,legs=o.legs;
 key32(payer,'comprador');key32(mint,'mint');if(ref)key32(ref,'referencia');const bh=key32(o.blockhash,'blockhash');
 if(!Number.isInteger(dec)||dec<0||dec>9)throw new Error('Decimales inválidos');
 if(!Array.isArray(legs)||legs.length<1||legs.length>3)throw new Error('Pagos inválidos');
 const L=legs.map(l=>{const a=BigInt(l.amount);if(a<=0n||a>U64)throw new Error('Monto inválido');key32(l.to,'destino');return{to:String(l.to),amount:a}});
 const TOK=U.TOKEN_PROGRAM,ATP=U.ATA_PROGRAM;
 const metas=[],idx=new Map();
 const add=(pk,s,w)=>{let i=idx.get(pk);if(i==null){idx.set(pk,metas.length);metas.push({pk,s:!!s,w:!!w})}else{const m=metas[i];m.s=m.s||!!s;m.w=m.w||!!w}return pk};
 add(payer,1,1);
 const ixs=[],ataOf=w=>U.deriveAta(w,mint),src=ataOf(payer),made=new Set();
 for(const l of L){if(made.has(l.to))continue;made.add(l.to);const ata=ataOf(l.to);
  ixs.push({p:ATP,k:[[payer,1,1],[ata,0,1],[l.to,0,0],[mint,0,0],[SYS,0,0],[TOK,0,0]],d:Buffer.from([1])})}   /* CreateIdempotent */
 L.forEach((l,i)=>{const d=Buffer.alloc(10);d[0]=12;d.writeBigUInt64LE(l.amount,1);d[9]=dec;                  /* TransferChecked */
  const k=[[src,0,1],[mint,0,0],[ataOf(l.to),0,1],[payer,1,0]];if(i===0&&ref)k.push([ref,0,0]);ixs.push({p:TOK,k,d})});
 for(const x of ixs){for(const a of x.k)add(a[0],a[1],a[2])}
 for(const x of ixs)add(x.p,0,0);
 const grp=m=>m.s?(m.w?0:1):(m.w?2:3);
 const sorted=metas.slice().sort((a,b)=>grp(a)-grp(b)||cmp(a.pk,b.pk));
 const at=new Map(sorted.map((m,i)=>[m.pk,i]));
 if(at.get(payer)!==0)throw new Error('El comprador debe ser el primer firmante');
 const nSig=sorted.filter(m=>m.s).length,nRoS=sorted.filter(m=>m.s&&!m.w).length,nRoU=sorted.filter(m=>!m.s&&!m.w).length;
 if(nSig!==1)throw new Error('Debe haber un solo firmante');
 const parts=[Buffer.from([nSig,nRoS,nRoU]),sv(sorted.length)];for(const m of sorted)parts.push(key32(m.pk,'cuenta'));
 parts.push(bh,sv(ixs.length));
 for(const x of ixs){parts.push(Buffer.from([at.get(x.p)]),sv(x.k.length),Buffer.from(x.k.map(a=>at.get(a[0]))),sv(x.d.length),x.d)}
 const msg=Buffer.concat(parts),tx=Buffer.concat([sv(1),Buffer.alloc(64),msg]);          /* 1 firma, todavía en ceros: la pone la wallet */
 if(tx.length>MAXTX)throw new Error('La transacción es demasiado grande');
 return{b64:tx.toString('base64'),bytes:tx.length,keys:sorted.map(m=>m.pk)}}

module.exports={build,sv,MAXTX};
