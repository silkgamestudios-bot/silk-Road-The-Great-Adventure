# Guías de configuración · pagos, mercado USDT y WhatsApp (Karavan Online)

Este archivo reúne las guías que antes eran archivos sueltos (PAGOS_AUTOMATICOS_BINANCE.md, USDT_MARKET_RULES.md, BNB_PAYMENTS_SETUP.md y WHATSAPP_SETUP.md) para respetar el tope de 99 archivos de la subida a GitHub. El contenido es el mismo.

**Índice:** 1 · Cobro automático de gemas (Binance Pay) · 1b · Pagos con BTC (v590) · 1c · Pagos con KARAVAN (v608) · 1d · Mercado KARAVAN entre jugadores con comisión y QR (v610) · 1e · Topes, requisitos y tablero de la economía (v611) · 1f · Oro en el Mercado KARAVAN, compra por partes, wiki al día y portada del token (v612) · 2 · Mercado USDT con garantía · 3 · Preparación de pagos BNB · 4 · WhatsApp para recuperar cuentas · 5 · Si el juego va lento o el Mercado dice «No se pudo cargar» (v591) (al final).

---

## 1 · Cobro automático de gemas (Binance Pay)

# Cobro automático en USDT (Binance Pay)

## Render → Environment
| Variable | Valor |
|---|---|
| `BINANCE_API_KEY` | tu llave de solo lectura (ya la tienes) |
| `BINANCE_SECRET` | tu secreto (ya lo tienes) |
| `BINANCE_PAY_ID` | tu Pay ID que recibe los pagos (ya se usa en el juego) |
| `PAY_PACKS` (opcional) | `{"1":1,"3":3,"5":5,"10":10,"20":20,"50":50}` = precio base USDT → gemas |
| `PAY_MAXDISC_PCT` (opcional) | 5 = el descuento máximo es 5% del precio base (mínimo 5 centavos, tope 0,49) |
| `PAY_TTL_MIN` (opcional) | 15 |
| `PAY_POLL_MS` (opcional) | 8000 (consulta a Binance solo si hay órdenes pendientes; si no, 1 vez por minuto) |

En Binance, la API key necesita solo **Enable Reading** (la consulta es `GET /sapi/v1/pay/transactions`, historial de Binance Pay).
Al arrancar, el log de Render dice `[pay] pagos automáticos ACTIVOS`. (v401: apenas se crea una orden el servidor consulta a Binance en seguida; el jugador ve sus gemas a los pocos segundos de pagar, ya no hay que esperar el minuto de reposo.)

## Cómo funciona
1. Jugador → Comprar gemas → ⚡ Pago automático → elige paquete (ej. 10 USDT).
2. El servidor crea la orden con monto único = base − 0,01 hasta 5% del precio (1 USDT: hasta 0,05 · 3: 0,15 · 5: 0,25 · 10 o más: 0,49) (ej. 9,63), sin repetir con otras órdenes vivas. Dura 15 min; el monto queda reservado 2 min más por si Binance tarda en mostrar el pago.
3. El juego muestra monto + Copiar, contador, pasos y estado; consulta el estado cada 4 s.
4. El servidor lee el historial de Binance Pay, cruza monto exacto + hora dentro de la ventana, acredita las gemas UNA vez y guarda el ID de transacción de Binance (una transacción jamás se procesa dos veces).
5. Lo que no coincide (monto distinto, llegó tarde, sin orden) va a **Zona GM → Dinero → 💳 Pagos por revisar** (monto, hora, transacción). Desde ahí puedes acreditar (si hay una orden de ese monto) o marcar resuelto. También te avisa por WhatsApp.

## Seguridad
- El jugador sale de la sesión del servidor; el navegador solo manda el paquete (1, 3, 5, 10…) y el servidor decide monto y gemas.
- Las órdenes se guardan en `db.json` (disco `/data`), con las copias automáticas de siempre.
- Máx. 6 órdenes por jugador cada 10 min. Una orden activa por jugador.
- No hace falta CORS: el juego habla con el servidor por el mismo WebSocket autenticado que ya usa (funciona desde Blogger).

## Margen y comisión
- El jugador paga entre base−descuento máximo y base−0,01. Con base 10 recibes mínimo 9,51; con base 1, mínimo 0,95. Ajusta `PAY_PACKS` o los precios base si quieres otro mínimo.
- Haz primero un pago real pequeño (paquete de 1 USDT: llega entre 0,95 y 0,99) y confirma que en tu cuenta entra exactamente ese monto. Binance Pay entre usuarios normalmente no cobra comisión al que recibe.
- La promo de Black Friday SÍ se aplica en el pago automático, con la misma regla que el resto del juego: manda `DB.cfg.promo` (el panel 🔥 Promo del master); si no hay nada guardado, valen los de fábrica (+25 % del 12 al 26 de nov y +100 % del 26 de nov al 1 de dic, hora RD, sobre los primeros 20 USDT por cuenta). El bono se ve en cada paquete de la tienda y la orden queda guardada con el bono que se prometió. El descuento de revendedor NO se aplica en el pago automático.
- El pago manual (ID de orden, captura, WhatsApp, «Mis solicitudes») se quitó de la tienda del jugador: Comprar gemas es solo el pago automático. Las solicitudes manuales viejas siguen contando para el tope de la promo.
- Si el servidor no ve las llaves de Binance, la tienda dice «no disponible» y el master ve el motivo exacto en pantalla (Falta BINANCE_API_KEY / BINANCE_SECRET / BINANCE_PAY_ID). Los nombres de las variables se leen sin distinguir mayúsculas (sirve «Binance_Api_key»).

## Error 451 (Binance bloquea la región de Render) → relay en Frankfurt
1. Render → New → Web Service → mismo repo de GitHub, Region **Frankfurt**, Start Command `node relay.js`. Env: `RELAY_TOKEN` = una clave larga inventada.
2. En el servicio principal agregá: `BINANCE_RELAY_URL` = URL del relay (https://xxxx.onrender.com) y `RELAY_TOKEN` = la misma clave.
3. Manual Deploy del principal. Si el relay está en plan gratis se duerme: usá Starter para que responda siempre.


---

## 1b · Pagos con BTC por Binance Pay (v590)

**Qué es.** Una segunda forma de pagar las gemas: en BTC, por Binance Pay, con el precio real de Binance. Quien paga en BTC recibe un **bono de gemas** (de fábrica +10 %, sin tope de cantidad; solo para pagos en BTC). Los pagos en USDT siguen exactamente igual. Viene **apagado**.

**Cómo lo ve el jugador.** Tienda de gemas → Comprar → pestaña ₿ BTC → elige un paquete (desde 3 USDT) → resumen: precio de 1 BTC en Binance, monto EXACTO en BTC (8 decimales), bono y gemas totales; ese precio vale 60 s → Confirmar → orden de 15 min con el monto, el Pay ID, el contador y los pasos. El monto en BTC no cambia aunque el precio se mueva durante esos 15 min.

**Cómo funciona por dentro.**
1. **Precio:** el servidor pide a Binance el último precio y el promedio de 5 min de BTCUSDT (rutas públicas `/api/v3/ticker/price` y `/api/v3/avgPrice`, por el mismo relay del USDT). Si Binance no responde, o los dos precios se separan más de 3 %, no se cotiza (el jugador ve «No pude obtener el precio de BTC…»).
2. **Monto:** satoshis = precio base en USDT ÷ precio de BTC, redondeado hacia arriba, más un adicional único (hasta 0,3 %, mínimo 24 satoshis) para que dos órdenes nunca tengan el mismo monto. Cada monto queda reservado mientras la orden vive y 30 min después de vencer.
3. **Reconocer el pago:** el mismo lector del historial de Binance Pay del USDT; para BTC cruza **moneda BTC + satoshis exactos + ventana de la orden**. Cada transacción de Binance (su ID) se acredita una sola vez.
4. **Bono:** gemas del paquete (enteras) + bono %. El bono con decimales (por ejemplo 0,30 en el paquete de 3) se guarda exacto en un monedero oculto de la cuenta: se entregan gemas enteras y lo que sobra se suma a la próxima compra en BTC; no se pierde nada. Si hay una promo vigente mayor, vale la promo (no se suman).
5. **Control de caída:** si al llegar el pago BTC ya bajó más de 3 % (configurable) respecto a la cotización, no se acredita solo: va a «Pagos por revisar».
6. **Todo lo raro** (monto distinto, tarde, sin orden, más de 8 decimales) va a **Zona GM → Oro → 💳 Pagos por revisar**, con el monto en BTC. «Acreditar» solo funciona si el monto coincide exactamente con la orden.

**Encenderlo (en este orden).**
1. Sube la v590 a GitHub y haz **Manual Deploy del servicio principal Y del servicio del relay** (el relay ahora deja pasar también el precio de BTC; sin eso la cotización falla y el panel dice «¿actualizaste el relay?»).
2. Zona GM → Gemas → ₿ Pagos con BTC → **«Solo yo»**. Los demás jugadores no ven nada.
3. **Prueba real:** tienda → pestaña ₿ BTC → paquete de 3 USDT → desde OTRA cuenta de Binance paga por Binance Pay el monto exacto de BTC. Las gemas deben llegar solas en segundos. Si no llegan, mira en el mismo panel «Lo último que Binance dijo haber recibido» y en «Pagos por revisar»: ahí se ve cómo reporta Binance el pago en BTC (moneda, monto, tipo).
4. Si todo salió bien: **«Todos»**. Para apagar: «Apagar» (las órdenes ya creadas se siguen acreditando).

**Lo que no se pudo verificar sin Binance real.** Las pruebas usan un Binance simulado (misma llave, firma HMAC, token del relay y rutas). Cómo aparece EXACTAMENTE un pago en BTC en `GET /sapi/v1/pay/transactions` (el campo `currency`, los decimales) solo se confirma con la prueba real del paso 3.

**Tesorería.** El BTC cobrado queda en tu cuenta de Binance (normalmente en Fondos). El panel muestra cuánto BTC has cobrado y cuánto vale hoy contra lo que valía al cobrarlo; cuándo venderlo es decisión tuya (esto no es asesoría financiera: el precio de BTC puede bajar).

**Variables nuevas (opcionales).** `PAY_BTC_MIN` (paquete mínimo en USDT, 3). El resto (modo, bono %, minutos, control de caída) se cambia desde el panel GM.

---

## 1c · Pagos con KARAVAN (token SPL en Solana) (v608)

**Qué es.** Otra forma de pagar las gemas: con el token **KARAVAN** desde una wallet de Solana (Phantom, Solflare…). El precio de cada paquete sigue en USDT, pero se cobra en KARAVAN al valor del momento. Viene **apagado de fábrica**: mientras esté apagado, el servidor **no hace ninguna llamada** a Solana ni al servicio de precios, y la pestaña no aparece.

**Qué hace el servidor y qué NO.** Solo **lee** la cadena (`karavan-token.js`). No tiene llaves, no firma, no crea ni mueve tokens, no custodia nada: los KARAVAN llegan directo a tu wallet de tesorería. Crear el token, el pool de Meteora y los bloqueos es trabajo tuyo, fuera del código.

**Cómo lo ve el jugador.** Tienda de gemas → Comprar → pestaña ◎ KARAVAN → elige un paquete → resumen con el monto EXACTO en KARAVAN (vale 60 s) → Confirmar → orden de 15 min con el monto, un botón «Abrir mi wallet y pagar» (Solana Pay) y, por si no abre, la cantidad y la dirección para copiar → el servidor ve el pago en la cadena y acredita las gemas solas, una sola vez.

**Variables de Render → Environment** (ninguna es obligatoria mientras no lo enciendas):

| Variable | Qué poner |
|---|---|
| `KVT_CLUSTER` | `devnet` (pruebas, sin dinero real; es el valor por defecto) o `mainnet-beta` (dinero real). |
| `KVT_RPC_URL` | Dirección del servicio de Solana (Helius, QuickNode, Alchemy…). Para devnet sirve `https://api.devnet.solana.com`. Si lleva llave, es secreta: el panel GM solo muestra el servidor, nunca la URL completa. |
| `KVT_MINT` | Dirección del token (mint). Debe ser un token SPL clásico (Token-2022 todavía no). |
| `KVT_TREASURY` | Dirección de la wallet de tesorería que recibe los pagos. La cuenta de token se calcula sola. |
| `KVT_COMMITMENT` | `finalized` (por defecto: más lento y más seguro) o `confirmed`. |
| `KVT_PRICE_MODE` | `dexscreener` (por defecto: precio real del pool) o `fixed` (solo devnet, para pruebas). |
| `KVT_FIXED_USD` | Precio fijo en dólares (solo con `fixed` y solo en devnet). Ejemplo: `0.0005`. |
| `KVT_PRICE_URL` | Opcional: otro servicio de precios con el mismo formato que DexScreener. |
| `KVT_POOL` | **Opcional, muy recomendada en mainnet (v611).** La dirección del pool OFICIAL en DexScreener (`pairAddress`, la copias de la página del pool). Si la pones, el juego solo usa el precio de ESE pool. Sin ella, cualquiera podría crear otro pool con tu token y un precio inflado, y el juego podría tomarlo. |

**Probar en devnet, un paso a la vez**
1. Crea (aparte) un token de prueba en devnet y una wallet de tesorería de prueba. En Render → Environment pon `KVT_CLUSTER=devnet`, `KVT_RPC_URL`, `KVT_MINT`, `KVT_TREASURY`, `KVT_PRICE_MODE=fixed` y `KVT_FIXED_USD=0.0005`. Guarda y haz **Manual Deploy**.
2. Entra con tu cuenta master → Zona GM › Gemas › **◎ Pagos KARAVAN** → **Comprobar cadena**. Debe decir 🟢 y mostrar el mint, los decimales y el suministro. Si dice 🔴, lee el motivo.
3. Pulsa **🟡 Solo yo**: solo tú verás la pestaña ◎ KARAVAN.
4. Compra el paquete de 1 USDT con esa pestaña y paga con tu wallet de devnet. Las gemas deben llegar solas en menos de un minuto.
5. Prueba también: pagar de más (se acredita y queda un aviso), pagar de menos (NO se acredita y va a «Pagos en KARAVAN por revisar») y dejar vencer una orden.
6. Cuando todo salga bien en devnet y quieras ir a dinero real: crea el token real, el pool y los bloqueos (aparte), cambia las variables a mainnet (`KVT_CLUSTER=mainnet-beta`, `KVT_RPC_URL`, `KVT_MINT`, `KVT_TREASURY`), **borra** `KVT_PRICE_MODE=fixed` y `KVT_FIXED_USD`, haz Manual Deploy, repite la prueba con **un pago real pequeño en «Solo yo»** y solo entonces enciende **🟢 Todos**.

**Qué protege el cobro.** Cotiza con el **menor** entre el precio actual y el promedio de 5 min; se niega si el pool tiene menos **dinero real** que el mínimo (1,000 USD de fábrica; desde la v611 cuenta solo lo que los jugadores pusieron en SOL o USDC, porque el «liquidez» total de DexScreener también cuenta tus KARAVAN y en un pool de un solo lado parece mucho sin que haya un solo dólar), si el precio da un salto brusco (15 % contra el promedio) o si todavía está calibrando (primeros 60 s de precios); si el precio cae más del control (5 %) entre la cotización y el pago, el pago va a revisión; topes por jugador (100 USDT) y en total (300 USDT) cada 24 h; una transacción se acredita una sola vez; todo lo raro (pago corto, tardío, anterior a la orden, ingreso sin orden, transacción ilegible) va a la lista de revisión. Todo se ajusta en el panel GM.

**Pagos por revisar.** «💎 Acreditar» solo aparece si lo recibido alcanza el monto de la orden; «✔ Resuelto» saca el aviso de la lista (por ejemplo, después de devolver un sobrante a mano). Los ingresos sin orden y los sobrantes son solo informativos.

**⚠️ Decimales y suministro (decídelo ANTES de crear el token; no se puede cambiar).** Solana guarda las cantidades como enteros de 64 bits (máximo ≈ 1.8 × 10¹⁹ unidades). Con **6 decimales** el suministro máximo posible es ≈ 18.4 billones de tokens (1.8 × 10¹³). Un suministro como el doble de Pepe (≈ 8.4 × 10¹⁴, unos 840 billones) necesita **4 decimales o menos**. Además, con un precio tan pequeño por token un paquete de 1 USDT serán cientos de millones de KARAVAN: la pantalla ya muestra los miles con comas.

**Antes de dinero real.** Revoca la autoridad de acuñar y comprueba que el panel lo muestre ✅; usa una wallet de tesorería de uso exclusivo y **nunca pongas su frase secreta ni su clave en Render ni en el código**; empieza con topes bajos; no prometas ganancias a nadie y consulta con un abogado antes de lanzar o vender un token (esto no es asesoría financiera ni legal).

---

## 1d · Mercado KARAVAN entre jugadores (de wallet a wallet, con comisión del 3 %) y pagos con QR (v610)

**Qué es.** El mercado de jugador a jugador pagado en KARAVAN y **sin custodia**. El comprador paga el precio publicado en **una sola transacción con dos pagos**: el **97 % directo a la wallet del vendedor** y el **3 % de comisión a tu tesorería** (`KVT_TREASURY`). O se hacen los dos pagos o ninguno. El servidor **no recibe, no guarda ni mueve ese dinero y no tiene llaves**: solo (1) guarda el *artículo* del juego en garantía (sale de la mochila del vendedor al publicar), (2) **prepara la transacción SIN firmar** y (3) **lee la cadena**; la transacción la revisa y la **firma la wallet del comprador**. Cuando el servidor ve los dos pagos, entrega el artículo, una sola vez. Se pueden vender objetos, mascotas, boletos y gemas. Viene **apagado de fábrica** (mientras esté apagado no hace ninguna llamada a Solana). Código nuevo: `karavan-market.js` y `karavan-txreq.js`; el resto son cambios chicos en `karavan-token.js`, `server.js` y `play.html`.

**La comisión.** Por defecto **3 %** (la cambias en el panel, de 0 a 10 %). Se cobra **solo en las ventas entre jugadores de este Mercado** (no en gemas ni VIP). Sale del precio: el comprador paga lo publicado y el vendedor recibe el resto; **antes de publicar el vendedor ve cuánto recibirá** y el comprador ve el reparto antes de pagar. Cada orden guarda el porcentaje que había al comprar. Con **0 %** el pago vuelve a ser una transferencia simple (como en la v609) y sirve **cualquier wallet**.

**Wallets que sirven.** Con comisión mayor que 0, la wallet del comprador debe aceptar la **«solicitud de transacción» de Solana Pay**: Phantom, Solflare y Backpack la aceptan. Si un jugador usa otra que no (algunas carteras de exchanges), no podrá pagar con comisión: que use Phantom o Solflare, o pon la comisión en 0. **Pruébalo con TU wallet en devnet antes de abrirlo.** Pagar «a mano» al vendedor (sin el botón ni el QR) **no entrega el artículo solo**, porque no lleva la comisión: aparece en «Pagos del Mercado por revisar» como «Pago directo al vendedor SIN la comisión del juego».

**Variables de Render.** Las mismas del pago de gemas (1c): `KVT_CLUSTER`, `KVT_RPC_URL`, `KVT_MINT`, `KVT_TREASURY` y las de precio. **Una opcional nueva: `KVM_PUBLIC_URL`** (la dirección https de tu servidor, por ejemplo `https://silk-road-the-great-adventure.onrender.com`). En Render **no hace falta ponerla**: la plataforma da `RENDER_EXTERNAL_URL` sola y se usa esa. Sirve para el enlace de pago (`/kvm-pay/…`); si falta, el panel lo avisa en rojo y no se puede cobrar la comisión (con 0 % no hace falta).

**Dónde está y cómo lo ve el jugador.** Mercado de la Seda → botón **◎ Mercado KARAVAN** (solo aparece si está encendido para ese jugador). Cuatro pestañas: 🛒 Comprar · 📢 Vender · 📥 Mi buzón · 👛 Mi wallet. Para publicar o comprar hace falta el 👑 Plan Jugador (ajustable). Mirar anuncios no lo exige.

**Reglas de fábrica** (se cambian en **Zona GM › Gemas › ◎ Mercado KARAVAN**):

| Ajuste | De fábrica | Para qué sirve |
|---|---|---|
| Modo | 🔴 Apagado | 🟡 «Solo yo y probadores» para probar · 🟢 «Todos» para abrirlo a los jugadores. |
| Minutos para pagar | 15 (5 a 60) | Cuánto tiempo se reserva el artículo al comprador. |
| Margen para pagos en camino | 5 min (0 a 30) | Tras vencer la orden, el artículo sigue guardado un rato por si el pago ya iba en camino. |
| Espera de wallet nueva | 24 h (0 a 168) | Si un vendedor cambia su wallet, la nueva espera ese tiempo antes de poder cobrar anuncios nuevos. Protege si le roban la cuenta del juego. |
| Exigir 👑 Plan Jugador | Sí | Para comerciar hace falta el VIP mensual (7 💎, pagado en KARAVAN): es el otro ingreso del Mercado además de la comisión. |
| 💰 Comisión del Mercado | 3 % (0 a 10) | Porcentaje del precio que va a la tesorería, en KARAVAN. 0 = sin comisión (transferencia simple). |
| Anuncios por jugador | 15 (1 a 50) | Tope de anuncios activos a la vez. |
| 🧪 Probadores | ninguno | Nombres de personajes que también ven el mercado en modo 🟡 (máximo 10). Sirve para probar con una segunda cuenta sin abrirlo a todos. |

Reglas fijas: precio mínimo 1 KARAVAN (la comisión se redondea hacia abajo, en la unidad más pequeña del token); una compra pendiente por jugador a la vez; quien deja vencer 3 órdenes seguidas sin pagar queda bloqueado 30 min; el anuncio guarda una *foto* de la wallet con la que se publicó (cambiarla después no redirige ventas ya publicadas). El enlace de pago de cada orden es único e imposible de adivinar, solo funciona mientras la orden espera el pago y tiene límite de intentos.

**Qué pasa cuando algo sale raro.** Todo va a **«⚠️ Pagos del Mercado por revisar»** en el mismo panel, con la transacción, el comprador, el vendedor y el motivo: pago corto, **falta la comisión**, pago repetido, pago tardío con el artículo ya vendido, sobrante, pago directo sin comisión, etc. **«📦 Entregar al comprador»** solo aparece cuando el vendedor ya cobró su parte y el artículo sigue en garantía (la comisión que falte la decides tú); **«✔ Resuelto»** saca el aviso. Como el dinero va directo al vendedor, **el juego no puede devolver pagos**: si hay que compensar a alguien, se arregla entre las partes (tú ves los datos para ayudar).

**Probar en devnet, un paso a la vez** (necesitas dos cuentas del juego, una vendedora y una compradora, y una wallet con SOL de devnet y tokens de prueba del mint)
1. Deja puestas las variables de la prueba de 1c (`KVT_CLUSTER=devnet`, `KVT_RPC_URL`, `KVT_MINT`, `KVT_TREASURY`, `KVT_PRICE_MODE=fixed`, `KVT_FIXED_USD`). Sube v610 y haz **Manual Deploy**.
2. Zona GM › Gemas › **◎ Mercado KARAVAN** → **🟡 Solo yo y probadores**. Debe decir «🟢 Cadena comprobada», «🧪 DEVNET» y «🟢 Dirección pública del servidor».
3. En **🧪 Probadores** escribe el nombre del personaje de tu segunda cuenta y pulsa **💾 Guardar**. Para la prueba pon «¿Exigir 👑 Plan Jugador?» en **0** (o dale VIP a las dos cuentas) y vuelve a guardar. Deja la comisión en **3**.
4. **Cuenta vendedora:** Mercado de la Seda → ◎ Mercado KARAVAN → **Mi wallet** → pega una wallet de devnet (dos veces) → **Vender** → escribe un precio de, por ejemplo, 100 y comprueba que dice «Recibirás 97 KARAVAN» → publica.
5. **Cuenta compradora:** **Comprar** → elige el anuncio → mira el reparto (97 al vendedor + 3 a la tesorería) → **Abrir mi wallet y pagar** (o escanea el **QR** con el celular). Tu wallet debe mostrar la transacción; **revisa que los montos coincidan** y fírmala.
6. En menos de un minuto el objeto debe llegar solo a la compradora, la vendedora debe ver el aviso en **Mi buzón**, y en el explorador (Solscan, cluster devnet) debes ver **una sola transacción** con 97 al vendedor y 3 a la tesorería. El panel del GM suma la comisión en «Estado».
7. Prueba también: pagar a mano sin usar el botón (NO entrega y queda en «Pagos del Mercado por revisar»), dejar vencer una orden (el anuncio vuelve a estar libre), **retirar** un anuncio (el objeto vuelve a la mochila) y poner la comisión en **0** (el pago pasa a ser una transferencia simple).
8. Cuando todo salga bien y quieras dinero real: igual que en 1c (token real, pool y bloqueos aparte; variables de mainnet; borra las de precio fijo; Manual Deploy). Repite el recorrido con **un pago real pequeño en «Solo yo y probadores»** y solo entonces enciende **🟢 Todos**.

**Pagos con QR.** La pantalla de pago de gemas (1c) y la de compra del Mercado muestran un **código QR** (en la compra con comisión es el enlace de la solicitud de transacción; en gemas, el enlace normal de Solana Pay sin el texto del mensaje, para que se lea fácil). Sirve para quien juega en la computadora y paga con la wallet del celular. El QR se dibuja en el navegador con la librería `qrcode-generator` (licencia MIT, incluida en `play.html` con su aviso de licencia): no se llama a ningún servicio externo.

**⚠️ Advertencias**
- **Cambio importante respecto a la v608/v609:** ahora el servidor **arma una transacción sin firmar** (nunca la firma ni tiene llaves). Sigue sin poder mover dinero, pero ya no es «solo lectura». La tesorería (`KVT_TREASURY`) debe ser una wallet **tuya**, cuya llave **nunca** va en Render ni en el código.
- **Prueba con tu wallet real en devnet** antes de abrir al público: es la parte que no se puede comprobar sin una wallet de verdad (el código se probó contra la librería oficial de Solana y con una red simulada, pero no contra la red real).
- **Una wallet mal escrita pierde el dinero** (las transferencias no se deshacen). El juego pide pegar la dirección dos veces, rechaza direcciones que no son una wallet normal (cuentas de token, programas) y pide confirmar si la wallet nunca tuvo movimientos. Aun así, avisa a tus jugadores que revisen las primeras y últimas letras.
- **El comprador paga la pequeña tarifa de red de Solana** y, si el vendedor o la tesorería nunca han tenido ese token, también la renta de crear su cuenta de token (unos 0.002 SOL, una sola vez). Avísalo a tus jugadores: necesitan un poco de SOL.
- Las reglas de decimales, token clásico y revocar la autoridad de acuñar son las de 1c.
- Esto no es asesoría financiera ni legal: cobrar una comisión en un token puede tener implicaciones legales y de impuestos según el país. Consulta con un abogado y un contador antes de lanzar o vender un token y no prometas ganancias a nadie.

---

## 1e · Topes diarios, requisitos para vender y tablero de la economía (v611)

**Qué es.** Un paquete de protecciones para cuidar la economía **antes** de lanzar el token. Nada cambia precios ni comisiones. Se maneja en **Zona GM › 🪙 Oro › 🧱 Topes y medición** y en **Zona GM › Gemas › ◎ Mercado KARAVAN**. Archivo nuevo: `limits.js` (si algo de él fallara, el juego sigue como antes).

**Los topes (todos por CUENTA, con todos sus personajes juntos, en una ventana móvil de 24 horas; el master nunca tiene topes; «0» = sin tope).**

| Tope | De fábrica | Dónde se cambia |
|---|---|---|
| Gemas que una cuenta puede **comprar con oro** en el Mercado de Gemas | 10 por día | 🧱 Topes y medición |
| Oro que una cuenta puede **entregar** en trato directo | 100.000 por día | 🧱 Topes y medición |
| **Enviar gemas** a otro jugador: nivel y antigüedad de la cuenta | Nivel 6 y 3 días | 🧱 Topes y medición |
| **Vender** en el Mercado KARAVAN: nivel y antigüedad | Nivel 6 y 3 días | ◎ Mercado KARAVAN |
| Publicaciones por día en el Mercado KARAVAN | 5 (2 en los primeros 30 días de la cuenta) | ◎ Mercado KARAVAN |
| KARAVAN publicados por día y cuenta | sin tope (se fija al lanzar el token) | ◎ Mercado KARAVAN |
| Cuenta ligada a Google para vender | apagado | ◎ Mercado KARAVAN |

Además: **una wallet de cobro = una cuenta** (la wallet que una cuenta deja queda 30 días sin poder usarla otra). **Comprar** en el Mercado KARAVAN sigue pidiendo solo el 👑 Plan Jugador. El master y los probadores (en 🟡 «Solo yo y probadores») no tienen estos requisitos, para que puedas probar con cuentas nuevas.

**Por qué el tope de gemas con oro.** El oro lo calcula el cliente y el servidor solo lo valida contra un techo por hora; si alguien inflara oro con un cliente modificado, el camino a dinero real sería: oro → gemas (Mercado de Gemas) → KARAVAN. El tope de 10 gemas por día por cuenta limita ese camino aunque el oro esté inflado.

**El tablero (solo lectura).** Se calcula al abrir 🧱 Topes y medición: contadores por día (gemas compradas, enviadas, oro en trato directo, publicaciones y bloqueos), **oro por hora de juego validado por el antitrampas por nivel** (mediana, p95, máximo, cuántos van 10 veces sobre la mediana y el techo del antitrampas), cuentas **cerca del techo**, concentración del oro, cuentas que **comparten WhatsApp, conexión o wallet de cobro**, precio y movimiento del Mercado de Gemas y ventas del Mercado KARAVAN. **Úsalo así:** deja correr unas 2 semanas con jugadores reales y mira la **mediana** de cada nivel; si el techo del antitrampas está muy por encima de lo normal, puedes bajarlo con confianza (eso se hace en otra versión, con datos). Las cuentas repetidas son **pistas, no pruebas** (una familia o un cíber comparten conexión): no sanciones solo por eso.

**Privacidad.** Para el cruce de conexiones se guarda un **hash con sal** de la conexión (no la IP), máximo 4 por cuenta y 30 días. Ya está dicho en la política de privacidad.

**El seguro del pool de un solo lado.** Si tu pool nace con solo KARAVAN (los jugadores ponen el SOL/USDC), DexScreener muestra «liquidez» por el valor de tus propios KARAVAN y eso **no es dinero**. Desde la v611 el juego mide el **dinero real** (el lado SOL/USDC) y solo cobra si supera el mínimo del panel (**Pagos KARAVAN › Dinero real mínimo en el pool**, 1,000 USD de fábrica). Mientras el pool no tenga ese dinero, el pago con KARAVAN dice «todavía es muy baja» y **no cobra**: es lo que se quiere. Pon también `KVT_POOL` (tabla de 1c) para que solo cuente tu pool. Si DexScreener no mostrara el lado SOL/USDC de tu pool, el panel te lo dirá («todavía no tiene dinero real»): en ese caso, y solo mientras lo resuelves, puedes poner el mínimo en 0 (usa el total de DexScreener: **menos seguro**).

**Qué NO hace.** No cambia el techo del antitrampas (primero se mide el oro honesto), no toca precios ni comisiones, no hace baneos automáticos y no es asesoría financiera ni legal.

---

## 1f · Oro en el Mercado KARAVAN, compra por partes, wiki al día y portada del token (v612)

**Qué es.** Tres cosas nuevas en el Mercado KARAVAN (sigue **apagado de fábrica**; se enciende igual que antes, en **Zona GM › Gemas › ◎ Mercado KARAVAN**) y la portada del token. Manual Deploy: **SÍ** (`server.js`, `karavan-market.js`, `limits.js`); el relay **NO**.

**1. Vender ORO por KARAVAN.** El jugador elige «🪙 Oro» en Vender, escribe cuánto oro y el precio **total** del lote en KARAVAN. Al publicar, el oro **sale de su cuenta y queda en garantía en el servidor** (es una entrega negativa que reserva el saldo: no se puede gastar dos veces ni aunque cierre el juego). Si retira el anuncio, el oro vuelve; si alguien compra, el oro llega al comprador cuando el servidor ve el pago en la cadena. Mismos requisitos del vendedor que para cualquier otra cosa (👑 Plan Jugador, Nivel 6, 3 días, una wallet por cuenta) y la **misma comisión** (3 % en KARAVAN, a la tesorería).

**2. Comprar por PARTES (oro, gemas y boletos).** El vendedor publica el precio de **todo el lote** y cada comprador se lleva la cantidad que quiera (ejemplo: lote de 20.000 🪙 a 10 KARAVAN; quien lleva 5.000 paga 2,5 KARAVAN y el anuncio queda con 15.000 por 7,5). Reglas:

| Regla | De fábrica | Dónde se cambia |
|---|---|---|
| Compra mínima por partes (% del lote **original**) | 10 % (de 1 a 100; con **100** todos los lotes se venden enteros) | ◎ Mercado KARAVAN › «Compra por partes» |
| Oro que una cuenta puede **poner en venta** por día | 1.000.000 🪙 (ventana de 24 h; **0 = sin tope**; cuenta lo publicado aunque lo retire) | ◎ Mercado KARAVAN › «Oro que una cuenta puede poner en venta» |
| Lote mínimo / máximo de oro | 1.000 / 1.000.000.000.000 🪙 | fijo en el código |
| Reserva al comprar | 15 min, **solo de la porción** que se paga; el resto sigue a la venta | ◎ Mercado KARAVAN (tiempo de reserva) |

- **Sin migajas:** después de una compra, o no queda nada o queda al menos el mínimo (en un lote de 20.000 con mínimo 2.000 no se puede comprar 19.000).
- **Precio de una parte** = precio del lote × unidades ÷ unidades del lote original, **redondeado hacia arriba** al decimal más pequeño del token; el lote entero cuesta exactamente lo publicado. La comisión se redondea hacia abajo, y se cobra **por parte** en el mismo pago doble (vendedor + tesorería).
- **El vendedor no puede retirar** el anuncio mientras haya unidades pagándose; cuando nadie paga, retira «lo que queda» y vuelve a su cuenta.
- Un comprador solo puede tener **una orden activa** a la vez (igual que antes). Un pago tardío se entrega solo si todavía quedan unidades libres; si no, pasa a **revisión del GM**.
- El vendedor puede desmarcar «Permitir comprar por partes» para vender todo junto.
- **Cómo medirlo antes de subir el tope:** 🧱 Topes y medición muestra «🪙 oro puesto en venta en KARAVAN» (hoy) y el oro vendido en 7 días.

**3. La wiki, SIEMPRE al día (somos transparentes).** Regla de la casa desde la v612: **todo cambio de economía o de token trae su actualización de wiki y una prueba automática** que compara los números de la wiki con los del código (`wiki_check612.py`; si un valor de fábrica cambia en el código y la wiki no, la prueba falla). Además, la página **Mercado entre jugadores y VIP** trae el bloque **«Las reglas en vigor hoy»**: lee en vivo `GET /kvm-rules` (público, solo lectura, sin datos de nadie) y muestra cada regla **de fábrica vs. en vigor** (✏️ cambió). Cuando cambies una regla en la Zona GM, la wiki lo muestra sola. Lo que **no** se actualiza solo es el **texto** de la wiki (que habla de los valores de fábrica): si cambias algo de forma permanente, avísame y lo ajusto con su prueba.

**4. Portada.** `index.html` estrena el token (**kv-token.webp** y **kv-token-sm.webp**, archivos nuevos en la raíz) con brillo, el aviso «**Próximamente** · una economía segura y anti-fraudes» y la sección **Token** con enlaces a la wiki. Cuando el token exista: en `index.html` busca «Próximamente» y «KARAVAN todavía no está a la venta» y pon la **dirección oficial** (y que la wiki y la portada digan la misma). También se arregló el botón «Jugar» del menú, que se partía en 2 líneas en pantallas de 360 px (`kv.css`).

**Arreglo interno.** Las entregas de oro del cliente usaban un redondeo de 32 bits: un lote de más de 2.147 millones de oro se habría desbordado. Ya no.

**Qué NO hace.** No cambia precios, no activa el token (la creación sigue **en pausa** hasta que tú digas «sigamos con el token») y no es asesoría financiera ni legal: para vender oro o KARAVAN por dinero real conviene que revises con un abogado o contador las reglas de tu país (impuestos y términos de las tiendas de apps).

## 1g · Logo y datos públicos del token KARAVAN, y suministro y carteras en la wiki (v614)

**Qué es.** La preparación para crear el token. El token lo crea el panel local «Token Factory» (en tu computadora; tú firmas todo en Phantom y el juego nunca toca tus llaves). El panel exige que el logo y el JSON de datos del token estén **ya publicados** en karavanonline.com, porque la dirección del JSON queda grabada en el token para siempre. Manual Deploy: **SÍ** (`server.js`); el relay **NO**.

**1. Dos archivos públicos nuevos (van en la raíz del repo, así que sobreviven a una subida «plana» a GitHub):**

| Archivo del repo | Dirección pública | Tipo |
|---|---|---|
| `kv-token-512.png` | `https://karavanonline.com/kv-token-512.png` | `image/png` (512×512) |
| `karavan-token.json` | `https://karavanonline.com/token/karavan.json` | `application/json` |

El servidor (`serveStatic`) entrega **solo esas 2 rutas** con `Access-Control-Allow-Origin: *` (más `Cross-Origin-Resource-Policy: cross-origin` y respuesta a `OPTIONS`) para que la página local del panel, que corre en otro origen, pueda leerlas. El resto del sitio queda igual. Si algún día subes `public/token/karavan.json`, manda ese archivo. Si el archivo falta, la ruta cae en el texto «Karavan Online server OK» (así se nota).

**2. Cómo comprobar (en una ventana privada).** Abre las dos direcciones: tienes que ver el logo y el texto del JSON con `"name": "KARAVAN"`. Si ves «Karavan Online server OK», el archivo no está subido o falta el **Manual Deploy**.

**3. Cuidado.** La dirección del JSON **no se puede cambiar** una vez creado el token: no cambies el nombre del archivo ni la ruta. El contenido sí se puede editar (las wallets lo leen de ahí y pueden tardar horas en actualizarse por la caché), pero lo que pongas es lo que verá el público: cámbialo con cuidado y anúncialo. Por ahora el equipo conserva el permiso de actualizar nombre, símbolo y logo del token (no permite crear tokens ni tocar saldos); si algún día se renuncia a él, se anuncia en la wiki.

**4. Wiki.** «Reparto, bloqueos y tesorería» publica la cifra decidida del suministro (841.380.000.000.000 KARAVAN con 4 decimales), las cantidades exactas del reparto 60/20/20, los datos del token, las 4 carteras oficiales (creador, eventos y marketing, equipo y tesorería) y el estado (token y bloqueos: **pendientes**). La prueba `wiki_kv614.py` comprueba la aritmética del reparto, que las 4 direcciones son direcciones de Solana válidas y que coinciden con las del documento oficial del token. Cuando el token exista, la wiki, la portada y esta guía se actualizan con la **dirección oficial** (y los estados «Pendiente» pasan a «Decidido»).

**Qué NO hace.** No crea el token (eso lo hace el panel con tus firmas), no enciende los pagos con KARAVAN, no cambia precios y no es asesoría financiera ni legal.

## 1h · KARAVAN ya existe: ventana de transparencia, portada nueva, guía de compra y PREMIUM GRATIS (v615)

**Qué es.** El token ya se creó (27 dic 2026, con tus firmas en Phantom). Esta versión lo muestra al público con datos verificables y regala el premium dos meses. Manual Deploy: **SÍ** (`economy.js` y `server.js`); el relay **NO**.

**1. Premium gratis hasta el 27 de febrero de 2027 (servidor).** Mientras dure, cada vez que el servidor lee una cuenta le escribe el vencimiento **27 feb 2027 (fin del día en hora de República Dominicana)** en el VIP y en los servicios del **Plan Jugador** (loot automático, poción automática, comercio, Cazador PvP y Licencia de Cazador). A los **Mercaderes** también la Escolta y la Licencia de Mercader. Es un «máximo»: si alguien ya tenía algo que vence después, no se toca. **No incluye** Bendición (se compra con oro en la Iglesia), apariencias, trajes, T-Rex, gremio, boletos ni gemas. El 27 de febrero **no hay nada que apagar**: esos vencimientos simplemente caducan. Lo que alguien compre durante el regalo se suma desde el 27 de feb; como el juego no deja acumular más de 90 días de un mismo servicio, un plan largo solo se podrá comprar cuando falte menos (la Boutique ya avisa «no necesitas comprarlo ahora»).

| Variable (Render › Environment) | Para qué |
|---|---|
| `PREMIUM_FREE_UNTIL` | **Opcional.** No la pongas si te sirve el 27 de febrero. Una fecha ISO (ej. `2027-03-15T04:00:00Z`) mueve el final; `0` (o `off`) apaga el regalo. Si escribes algo que no es fecha, se usa el 27 de feb. Tras cambiarla: Manual Deploy. Lo ya regalado no se quita: sigue hasta su fecha. **Ojo:** los carteles escritos llevan la fecha fija «27 de febrero de 2027»; si la mueves, pídeme que cambie también esos textos (la constante `1803787200000` de `kv.js`, `kv-trans.js`, `claude-shim.js` y `play.html`). |

**Dónde se ve el aviso (a propósito, bien grande y con la fecha):** cinta verde fija arriba en la portada y en la wiki («🎁 PREMIUM GRATIS PARA TODOS · hasta el 27 de febrero de 2027 · quedan N días»), insignia grande bajo el título de la portada, cartel en la pantalla de entrada del juego (iniciar sesión y crear cuenta), cartel en el título del juego, marcador grande arriba al entrar al mundo (15 s) que luego queda compacto con los días y horas que faltan, aviso diario, avisos a 2 días, 1 día y 1 hora del final, y banner en Boutique › VIP y planes. El 28 de febrero todo eso se apaga solo y el juego avisa «Premium GRATIS terminado… ahora se paga con KARAVAN».

**Ojo con el antifraude.** Mientras el premium sea gratis, el requisito «tener Plan Jugador» del Mercado KARAVAN **no filtra a nadie** (todos lo tienen); los demás filtros siguen (nivel 6, 3 días de antigüedad, una wallet por cuenta y topes diarios). El Mercado KARAVAN viene apagado, así que hoy no afecta.

**2. Ventana de transparencia (`kv-trans.js`, archivo nuevo en la raíz).** Un botón fijo «Token KARAVAN · Transparencia» (abajo a la izquierda) y una tarjeta con la dirección oficial y botón Copiar; la ventana completa trae el reparto, el candado con su calendario y su captura (`kv-candado-equipo.webp`), las carteras, el pool y cómo comprar. En la portada la tarjeta se abre sola una vez por semana y se cierra con la X, al desplazarse o a los 30 segundos. En la wiki solo está el botón. `…/#transparencia` la abre directo. En el celular es una tarjeta chica pegada abajo (no tapa «Jugar ahora» ni la insignia del premium) y en pantallas cortas o en horizontal no se abre sola: queda el botón fijo.
**Enlace directo del candado: ya puesto.** Es el que sacaste tú de lock.jup.ag (`https://lock.jup.ag/escrow/AYPPLh3haQLJFwDSj5Woh6RzDfmt8r3z9SZC4XZ6g2T1`): sale como «Ver el candado en Jupiter Lock» en la ventana de transparencia y en la sección «Calendario del candado del equipo» de la wiki. Desde mi lado no pude abrir los datos de esa página (carga con JavaScript), así que confírmalo tú mirando que salga «Equipo KARAVAN», 168.276.000.000.000 KARAVAN y el 27 de diciembre de 2027. Si algún día cambia, son dos líneas: `lock:` en `kv-trans.js` y el enlace de esa sección en `wiki.js`.

**3. Datos oficiales publicados** (vienen del documento oficial del token; **no los verifiqué en la cadena**, mira la lista de abajo): mint `HMDM7p5Dt7BEqnVyooMrd5oLqn4xGos48x6idgb9G5Jt`, pool de Meteora `HHoTNALSbV62wdzzB7uwXduW823S575B2sscyMngTYdL`, reparto (60 % pool 504.820.000.000.000 + 8.000.000.000 que quedaron en Creador por un ajuste técnico; 20 % equipo 168.276.000.000.000 en Jupiter Lock; 20 % marketing 168.276.000.000.000), calendario del candado (nada hasta el 27 dic 2027, luego 10 % y 10 % cada 6 meses hasta el 26 jun 2032; la captura que mandaste coincide), precio de arranque 0,000000000118852 USDC por KARAVAN y comisión del pool 2 %. La cifra «valor total inicial 100.000 USD» del documento se publica como **valoración teórica** (suministro × precio), no como dinero depositado: el pool nació **sin dólares**.

**4. Para encender el cobro con KARAVAN en el juego (NO lo hace esta versión; cuando tú digas).** En Render › Environment: `KVT_CLUSTER=mainnet-beta`, `KVT_RPC_URL` (tu servicio RPC, por ejemplo Helius; es secreto), `KVT_MINT=HMDM7p5Dt7BEqnVyooMrd5oLqn4xGos48x6idgb9G5Jt`, `KVT_TREASURY=A4CqsoimvtDJxMUPKEnoTHkEjHZsNWQdiGbDEMFwPFwc`, `KVT_POOL=HHoTNALSbV62wdzzB7uwXduW823S575B2sscyMngTYdL` (debe ser el **pairAddress** que muestra DexScreener; si es otro, el cobro no usará el precio) y **borra** `KVT_PRICE_MODE`/`KVT_FIXED_USD` si existen. Manual Deploy, empieza en «Solo yo» con **un pago real pequeño** y solo entonces enciende «Todos». El «seguro del pool de un solo lado» de la v611 hará que el cobro diga «todavía es muy baja» hasta que el pool tenga al menos 1.000 USD de dinero real.

**5. Qué quedó para la v616.** Los precios en dólares del Mercado entre jugadores (hoy el vendedor fija el precio en KARAVAN; la decisión «precio en dólares, cobrado en KARAVAN al precio del pool» ya está en la wiki como *Decidido*), la política de los KARAVAN que reciba el estudio y el reparto de recompensas con medida.

**Qué NO hace.** No enciende el pago con KARAVAN, no toca tus llaves ni las de nadie, no mueve dinero, no promete precios y no es asesoría financiera ni legal.

## 1i · Arranque más rápido, pantalla de conexión que explica y venta de oro con interruptor (v616)

**Qué es.** Salió de revisar el documento de cambios «KARAVAN-v615-TODO». Manual Deploy: **SÍ** (`karavan-market.js` es del servidor); el relay **NO**.

**1. El juego tardaba la mitad de lo necesario en abrir (cliente).** Al generar el mundo, una función preguntaba por un dato que todavía no existía y el navegador atrapaba el error **decenas de miles de veces**. Ahora se salta esa pregunta hasta que el dato existe (mismo resultado que antes). En un navegador de pruebas, la tarea larga que congela la pantalla bajó de unos **8,3 s a unos 3,5 s** y la carga de unos **10 s a unos 5 s**. El mundo que se genera es **idéntico** (lo comprobé con una huella de todos los monstruos y campamentos). **No lo medí en tu Chromebook**: dime cuánto tarda ahora en abrir.

**2. Venta de oro con interruptor (servidor + pantalla).** De fábrica queda **cerrada** (`go = 0`): el servidor rechaza publicar oro en el Mercado KARAVAN y el formulario no muestra el botón «🪙 Oro». Objetos, mascotas, boletos y gemas siguen igual, y lo que ya estaba publicado se puede ver y retirar. Para abrirla o cerrarla: **Zona GM › Mercado KARAVAN › «Venta de oro»** (0 = cerrada, 1 = abierta). El master (y los probadores en modo «solo yo») pueden probar aunque esté cerrada. **Ojo:** no la abras hasta que terminemos las protecciones extra de la economía (Etapa B); por eso viene cerrada.

**3. «Conectando con el reino…» ahora explica (cliente).** Si no entra, a los 5 s el juego pregunta al servidor si está vivo y le dice al jugador, en palabras simples, qué pasa: sin internet, servidor arrancando, servidor lento o apagado, red que bloquea la conexión en vivo, **demasiadas conexiones desde una misma red** (el servidor corta a la conexión número 61 de una misma red), dirección no autorizada o mantenimiento. «Reintentar» sale a los 15 s y **ya no recarga la página**. Si tarda mucho, el juego avisa al servidor (máximo 2 avisos por apertura) y lo ves en `/status › avisos de celulares`. Cuando alguien te escriba «se queda en Conectando», pídele **una captura**: la línea chica de abajo dice exactamente qué pasó.

**Qué NO hace.** No cambia el combate, las madrigueras, la historia ni la creación del oro y el botín (Etapa B). No mueve dinero ni toca llaves.

## 1j · Jefes del norte con su dibujo y su nivel, eventos de febrero sin cruces y portada que no se queda sin imágenes (v617)

**Qué es.** Todo es de **cliente** (la pantalla): **no cambia nada del servidor**, así que Manual Deploy **NO** para estos cambios; el relay **NO**. **Ojo:** este zip es acumulado y también trae el cambio de servidor de la v616 (`karavan-market.js`): si todavía no hiciste el Manual Deploy de la v616, hazlo con este zip.

**1. Los 8 jefes de Hrímland con su dibujo, su tamaño y su nivel (cliente).** Antes los 8 llevaban el dibujo de los colosos de Sericia y un tamaño chico y fijo (Fenrir parecía una llama, Hel una sombra con patas y Ragnarök el Faraón). Ahora cada uno tiene el suyo, más grande (de 128 a 144 px; Ragnarök, 192 px) y con su nombre y nivel encima. El nivel que despierta a cada uno es: **Hrimthurs 300 · Fenrir 340 · Rey Draugr 380 · Surt 420 · Níðhöggr 470 · Hel 520 · Jörmungandr 570 · Ragnarök 620** (antes heredaban 110 a 445). La vida, el daño, el botín, las guaridas y la pelea de Ragnarök **no cambian**. **Ojo:** un jugador de menos de nivel 300 ya no despierta a Hrimthurs. Surt usa por ahora un troll teñido de rojo y ámbar y el dibujo de Ragnarök es provisional: si quieres otros, lo cambiamos.

**2. Eventos de febrero de 2027 sin cruces (cliente).** Cuando dos eventos coinciden, la pantalla podía mostrar uno y el servidor aplicar otro. Pasaba, por ejemplo, del **10 al 15 de febrero de 2027**, cuando coinciden el Año Nuevo Lunar y Amor y Amistad. Ahora la pantalla escoge igual que el servidor (el Año Nuevo Lunar cede ante los demás). Lo comprobé hora por hora desde dic 2026 hasta 2030: **0 horas distintas**.

**3. Pantalla «Jefes de área» con el pago real (cliente).** Decía 150.000 de oro garantizado por jefe (× el número del jefe) y una bolsa de oro de 250k. El juego paga **30.000 × n de oro y 600 × n de XP** (Ragnarök: oro ×6 y XP ×5) y la bolsa de oro es de **15k**. Corregí **solo el texto**; el pago no cambió. Si preferías 150.000, eso es economía y va en la v618.

**4. La portada ya no se queda sin imágenes (cliente, `sw.js`).** En tu Chrome, www.karavanonline.com salía sin logo, sin fondo y sin iconos, pero el enlace de Render sí los mostraba. El servidor estaba bien: la **memoria guardada de tu navegador para ese sitio estaba dañada** y el service worker no tenía defensa. Ahora, si esa memoria falla, el juego pide los archivos a internet, la borra solo y la vuelve a llenar. Lo probé con el mismo error real de Chrome: la v616 dejaba **0 de 17 imágenes**; la v617 carga **17 de 17**. Tu Chrome se arregla solo cuando abras el sitio después de subir la v617; si quieres adelantarlo: Chrome › candado junto a la dirección › Configuración del sitio › Borrar datos.

**5. Wiki (cliente).** «Monstruos y jefes» trae la tabla de los jefes del norte con sus dibujos, los dragones del mes salen con su dibujo real, Eventos explica los cruces y Novedades tiene la v617.

**Qué NO hace.** No cambia vida, daño ni botín de los jefes, ni el tamaño de los mini-jefes (Banshee, Nigromante y Velociraptor quedan para otra versión porque hay que probarlos peleando). No toca la economía. No mueve dinero ni toca llaves. **No lo probé en un Chromebook ni en un iPhone reales.**

## 1k · Los jefes ya no sueltan oro, el botín grande se sortea y los celestiales duermen hasta mayo (v618)

**Qué es.** Cambia el **servidor** (`market.js`, `economy.js`, `server.js`), la **pantalla** (`play.html`) y la **wiki**. **Manual Deploy: SÍ** (por el servidor). El relay: **NO**.

**1. Ningún jefe, dragón ni celestial suelta oro (pantalla).** Los jefes de área (y su bolsa de oro de 15k), Empusa, Balor, el Segador de la Cripta, el jefe diario, las guaridas de bestias, las hordas, los monstruos del Templo (Minotauro, Demonio del Submundo, Medusa y Gusano), los Hombres Lobo del evento de Halloween y el dragón del mes ya no dan oro. Siguen dando **experiencia y objetos**. «Jefes de área» lo explica. **Ojo:** ahora el oro entra solo por vender equipo, misiones, contratos y comercio; mira el panel de economía las primeras semanas. No bajé el tope de oro del panel.

**2. Un solo ganador del botín grande (servidor).** Cuando cae un **dragón** o un **centinela del Zodíaco**, el servidor espera 30 segundos por los últimos golpes y hace UN sorteo (con `crypto.randomInt`):
- **Entran** los jugadores que hicieron al menos el **0,2 %** de la vida del jefe y llevaban peleando desde **1 minuto antes** de la caída (la hora la anota el servidor, no el juego). Cada jugador cuenta **una vez**, aunque tenga varios personajes. Todos con la misma probabilidad.
- **Gana uno:** en el dragón, el ❤️‍🔥 **Corazón de dragón**; en el centinela, un **cofre mítica**.
- **Todos los que hicieron al menos el 0,05 %** reciben **experiencia** (como máximo la mitad de lo que cuesta su nivel, según su parte) y, en el centinela, un **cofre rara**. Las Escamas del dragón las sigue dando el juego. **Nadie recibe oro.**
- El premio llega por **entregas**, también a quien estaba desconectado, y el **chat global** anuncia al ganador: «🏆 NOMBRE ganó el botín grande del dragón Glacius (sorteo entre N jugadores que pelearon).»
- Queda guardado: si Render se reinicia a mitad del sorteo, **no se paga dos veces**.

**3. El daño solo cuenta dentro del evento (servidor).** Antes cualquiera podía escribir daño a un dragón en cualquier momento y sin límite. Ahora solo se acepta de 5 minutos antes a 15 minutos después del evento, solo sube, no crece más rápido que un ritmo creíble y deja de subir 10 segundos después de la caída.

**4. Los celestiales duermen hasta mayo de 2027 (decisión tuya, 28 dic).** **Ningún centinela despierta antes del 1 de mayo de 2027.** Desde entonces cada uno despierta **solo en el mes de su signo**, 4 horas y a la misma hora para todos (hora de República Dominicana):

| Centinela | Despierta |
|---|---|
| Tauro | 3 de mayo de 2027, 2:14 p. m. |
| Géminis | 5 de junio de 2027, 5:36 p. m. |
| Leo | 10 de agosto de 2027, 5:33 p. m. |
| Sagitario | 17 de diciembre de 2027, 11:05 a. m. |
| Capricornio | 20 de enero de 2028, 2:15 p. m. |
| Acuario | 22 de febrero de 2028, 5:48 p. m. |
| Aries | 1 de abril de 2028, 4:34 p. m. |

Los otros cinco (Cáncer, Virgo, Libra, Escorpio y Piscis) siguen dormidos hasta que existan sus mapas. Los **dragones siguen igual** (3 al mes): el primero con sorteo es **Glacius, el 8 de enero de 2027 a la 1:45 a. m.**, así que sube esta versión **antes de esa fecha**. Si prefieres otra regla (por ejemplo, los 7 cada mes desde mayo), es un cambio chico: dímelo.

**5. Wiki.** «Farmeo», «Monstruos y jefes» y «Celestiales y dragones» explican las reglas nuevas y Novedades trae la v618. **Wiki: actualizada.**

**Qué NO hace.** No cambia la vida, el daño ni los objetos de los jefes, ni los cofres, ni los topes de oro, ni tokens, mercado o pagos. No mueve dinero ni toca llaves.

**Lo que NO pude verificar.**
- **Muchos jugadores reales a la vez en Render:** probé con 5 en una máquina de pruebas.
- **Cuántos jugadores pelearán en cada evento** y **cómo se siente el juego sin oro de jefes.**
- **Cuentas repetidas:** un jugador con varias cuentas reales tiene varios boletos y el servidor no puede saberlo.
- **Daño inflado:** el daño lo informa el juego del jugador; el servidor limita su ritmo, pero un juego modificado podría llegar al 0,2 % sin pelear de verdad. La solución de fondo es que el servidor calcule el daño: va en la v619 (los celestiales como un solo jefe del servidor).
- **Chromebook e iPhone reales.**
- Quien tenga el juego viejo en caché **no recibe la XP del servidor** hasta que se actualice (se actualiza solo al abrir). Los dragones que fuerce un GM fuera de su horario ya no cuentan.
- Si el servidor está apagado durante el evento y vuelve más de ~16 minutos después de que termina, no hay sorteo.

**Cómo se probó.** Servidor real con reloj falso (**87** comprobaciones: calendario igual al de la pantalla, regla del daño, combate de 12 jugadores, 4.000 sorteos, XP contra el anti-trampas, reinicio a mitad del sorteo, clientes viejos); navegador real contra el servidor real con 5 jugadores, un dragón (**13**) y un centinela (**14**), incluido un intento de trampa de 9 billones de daño; pantalla con un servidor falso (**70**). Además se repitió, sobre este mismo árbol, la cadena completa de regresión de la v617 (pantalla de conexión, mercado, wiki, mascotas, mundo, app Android, servidor y más).

---

## 1l · Nivel máximo 620: todo el juego recalculado (v619)

**Qué es.** Cambia el **servidor** (`escala.js` **NUEVO**, `economy.js`, `market.js`, `tablon.js`, `limits.js`, `karavan-market.js`, `server.js`), la **pantalla** (`play.html`) y la **wiki**. **Manual Deploy: SÍ** (por el servidor). El relay: **NO**. **Ojo: hay un archivo nuevo, `escala.js`; va en la raíz del repositorio, junto a `economy.js`.**

**1. El nivel máximo es 620 (decisión tuya, 28 dic).** Antes el tope decía 1200, pero el juego está hecho para llegar a 620. Lo que pedía más nivel se acomodó dentro de 620:

| Qué | Antes | Ahora |
|---|---|---|
| Conjuntos de clase (los 4 últimos de 10) | 500 · 700 · 1.000 · 1.200 | **380 · 460 · 540 · 620** |
| Joyería (anillo, amuleto, pendientes) | … 200 · 300 · 450 · 600 · 800 · 1.000 · 1.200 | … 200 · **260 · 330 · 400 · 470 · 540 · 620** |
| Dragones elementales (despiertan en) | 550 · 575 · 600 · 630 · 665 · 705 · 750 · 800 | **470 · 490 · 510 · 530 · 550 · 575 · 600 · 620** |
| Santuario de los Dragones (pisos) | … 450 · 550 · 650 · 750 · 850 | … 450 · **500 · 550 · 590 · 620** |
| Valdrak (Castillo de Hielo) | Nv 650 | **Nv 620** |
| Arma épica del Dragón Ancestral | Nv 700 | **Nv 620** |

Lo de abajo de cada tabla no cambia (conjuntos hasta 300, joyería hasta 200, piso 450 del Santuario, jefes de Sericia y de Hrímland, Ragnarök en 620). **La experiencia por nivel tampoco cambia:** hasta el 620 cuesta exactamente lo mismo que antes (≈ 29 muertes en Nv 1, ≈ 900 en Nv 100 y ≈ 1.420 en Nv 620, unas 4 horas por nivel a 6 muertes por minuto). Solo se corrigieron los textos de ayuda.

**2. Las partidas y los objetos viejos se convierten solos.** Un objeto de set de 500, 700, 1.000 o 1.200 pasa a 380, 460, 540 o 620 y una joya pasa a la que ocupa su misma posición en la lista nueva. **Nunca queda pidiendo más nivel que antes**; la rareza, las estadísticas, las mejoras y el nombre no se tocan. Pasa en cuatro sitios: al cargar la partida en la pantalla, cuando el servidor recibe un guardado, cuando el jugador entra (se convierte su partida guardada antes de enviársela) y **una sola vez al arrancar el servidor** sobre todo lo guardado (cuentas, entregas, almacén y mercados). Repetir la conversión no hace nada más. Un personaje que estuviera por encima de 620 queda en 620 (con la experiencia a cero) y el anti-trampas no lo marca. **Antes de convertir, el servidor guarda una copia de la base de datos** (`backups/pre-esc620-….json`, no se borra sola) por si hay que volver atrás. **En el registro de Render verás dos líneas:** `[escala 620] copia de seguridad previa guardada en backups/` y `[escala 620] objetos convertidos al arrancar: N` (cuántos se convirtieron).

**3. Un error que arreglé de paso: el arma del Dragón Ancestral.** Su daño (111) era mayor que el tope que acepta el servidor (108): el servidor la descartaba al guardar la partida y le anotaba al jugador una falta de «objeto inválido». Ahora es de nivel 620, daño 106, y se guarda bien.

**4. Wiki.** Conjuntos, joyería, tabla de experiencia, dragones, Santuario, Valdrak y el arma del dragón dicen 620, y Novedades trae la v619. **Wiki: actualizada.**

**Efectos que tienes que conocer.**
- Los objetos convertidos piden **menos** nivel, así que se pueden usar antes. Forjarlos y comprar los de set cuesta **entre 21 % y 47 % menos** (el que pasa de 1.200 a 620, casi la mitad), porque ese costo crece con el nivel que piden. El valor de venta, la reparación y las joyas de la tienda quedan igual (solo las joyas de Zafiro bajan un 11 % al vender).
- Los conjuntos 7 a 10 de cada clase quedan separados por 80 niveles (380, 460, 540, 620) y la joyería de 70 en 70 al final; los saltos nuevos son más parejos que los viejos.
- Un personaje por encima de 620 queda en 620.

**Qué NO hace.** No toca la tabla de experiencia, el tope de las habilidades (600), los jefes de Hrímland ni los de Sericia, ni tokens, mercado o pagos. No mueve dinero ni toca llaves. La **Torre del Lago** sigue igual: sus pisos son de dificultad, no de nivel del jugador (su etiqueta «Nv 27–9916» no es un nivel que se pueda tener).

**Lo que NO pude verificar.**
- **Cuentas u objetos reales por encima de 620 en Render:** no sé si existen; la línea del registro te lo dirá al arrancar.
- **La dificultad real de los pisos altos del Santuario** con equipo de nivel 620: los números cuadran, pero no jugué esos pisos.
- **Chromebook e iPhone reales.**
- Quien tenga el juego viejo en caché lo ve con los niveles viejos hasta que se actualice (se actualiza solo al abrir); el servidor convierte lo que ese juego le mande.

**Cómo se probó.** Tabla de conversión (**395**), servidor real con partidas viejas y nuevas (**68**), pantalla (**52**) y navegador real contra el servidor real con una partida vieja de verdad (**29**). Además se repitió TODA la cadena de pruebas de la v618 contra la v619 (mercado y pagos, eventos y sorteo, jefes del norte, mundo, app Android, servidor): todo dio lo mismo que en la v618. Las que fallaron una vez se repitieron en las dos versiones y son intermitentes en las dos: la de topes del mercado (el oro regalado llega tarde al servidor), la del mercado de pagos (a veces no lee el QR o se corta por el límite de 12 operaciones por segundo) y la de Ragnarök sin filtros (falló una vez con el procesador cargado y pasó 3 de 3 en cada versión con el procesador tranquilo). Las 4 pruebas con fallos conocidos de antes (wiki en vivo, mercado de pagos, mercado 2 y mundo) fallan igual que en la v618.

---

## 1m · Los celestiales del Zodíaco: UN solo gigante para todos (v620)

**Qué es.** Cambia el **servidor** (`raid.js` **NUEVO**, `world.js`, `market.js`, `server.js`), la **pantalla** (`play.html`, `world-client.js`) y la **wiki**. **Manual Deploy: SÍ** (por el servidor). El relay: **NO**. **Ojo: hay un archivo nuevo, `raid.js`; va en la raíz del repositorio, junto a `world.js`.**

**1. Lo que pediste (28 dic).** Que los celestiales no sean una copia en cada teléfono: que sean UN solo jefe del servidor, que todos peleen contra el mismo cuerpo (en equipo), que el servidor calcule el daño y que el botín grande sea para uno solo. Eso hace esta versión para los celestiales del **mapa principal: Tauro (mayo), Leo (agosto) y Sagitario (diciembre)**.

**2. Cómo queda.**
- **Un solo cuerpo.** El celestial vive en el servidor, como los demás monstruos: misma posición, misma vida, mismas fases y mismos ataques para todos. Lo que le hace uno baja la barra de todos. Los jugadores lejanos solo reciben su estado (vida y si ya cayó); los cercanos lo ven moverse.
- **Mismos ataques de la v618, pero decididos por el servidor:** persigue al que más daño le hace, tajo, onda, embestida, salto, barrera, charcos de veneno y absorción; y las fases al 85, 65, 45, 25 y 10 % (explosión con círculo rojo de aviso → huye 40 s inmune → vuelve más fuerte → furia final). El círculo rojo les aparece a todos los cercanos a la vez.
- **Daño anotado por el servidor.** Cada jugador puede sumar hasta **1.200 de daño por segundo y 50.000 de ráfaga** (el mismo tope de los dragones). Los teléfonos ya no pueden inventar su parte: el sorteo usa solo lo que el servidor anotó.
- **Reinicios.** El servidor guarda la pelea cada pocos segundos. Si lo reinicias (un deploy, por ejemplo) a mitad de la pelea, el celestial vuelve con su vida y el daño ya anotado. Si cae, no renace en la misma ventana.
- **El premio no cambia (v618).** Cae → 30 s de espera → el servidor sortea **UN cofre mítica** entre los que pelearon (al menos 0,2 % de la vida y 1 minuto peleando); los que hicieron al menos 0,05 % reciben **cofre rara + experiencia**; **nadie recibe oro**; el chat global anuncia al ganador.
- **Respaldo.** Si el servidor no tiene el jefe compartido (apagado, versión vieja, sin mundo) o el celestial es de Hrímland, el juego usa el modo anterior (v618) y todo sigue como antes.

**3. Calendario.** Los celestiales siguen durmiendo hasta mayo de 2027 y cada uno despierta solo en el mes de su signo. El primero es **Tauro: 3 de mayo de 2027, 14:14 hora de RD** (105 millones de vida, 4 horas).

**4. Ajustes (variables de Render, opcionales; si no las pones, quedan los valores de fábrica).**
- `RAID_DPS` = daño por segundo que puede sumar cada jugador (fábrica 1200).
- `RAID_BURST` = ráfaga inicial por jugador (fábrica 50000).
- `RAID_DM` = multiplicador del daño del celestial a los jugadores (fábrica 1; con 0,5 pega la mitad).
- `RAID_OFF=1` = apaga el jefe compartido (vuelve el modo local de la v618).

**5. Wiki.** «Celestiales y dragones» explica el celestial compartido y Novedades trae la v620. **Wiki: actualizada.**

**Qué NO hace (queda para las próximas versiones).** No cambia a Aries, Géminis, Capricornio y Acuario (Hrímland): siguen en el modo local de la v618 porque Hrímland todavía no tiene mundo del servidor. Tampoco los dragones del mes (el primero con sorteo, **Glacius el 8 de enero de 2027 a la 01:45 hora de RD**, sigue con el sistema de la v618: por eso la v618 tiene que estar en Render antes de esa fecha), ni Ragnarök, ni las Bestias Celestiales, ni las 12 reliquias. No mueve dinero, no toca tokens, mercado ni pagos.

**Pendiente de tu respuesta.** Te pregunté si cada celestial despierta solo en el mes de su signo (**opción 1**, lo que está ahora) o si todos los de los mapas que ya existen despiertan desde mayo (**opción 2**). Si prefieres la 2, es un cambio chico en el calendario (`ZZ_SM`).

**Lo que NO pude verificar.**
- **Chromebook e iPhone reales.**
- **El equilibrio real:** cuánto daño sacan los jugadores de nivel alto frente al tope de 1.200 por segundo, cuántos jugadores hacen falta para bajar 105 millones de vida y cuánto quita cada explosión. Los números salen de la v618; no los jugué con gente real. Se ajustan con `RAID_DPS`, `RAID_BURST` y `RAID_DM` sin subir código.
- **Muchos jugadores reales a la vez:** simulé 300 alrededor del celestial en el servidor (cada paso de 100 ms tarda una fracción de milisegundo) y probé 5 navegadores reales; no hay una prueba con cientos de teléfonos.
- **La pelea a la hora real:** usé un reloj falso. El primer celestial real despierta el 3 de mayo de 2027.

**Cómo se probó.** El módulo del celestial con reloj falso y jugadores de mentira (**99 bien · 0 mal**), el mundo real con jugadores conectados (**26 bien · 0 mal**), el mundo real junto con el sorteo real (**24 bien · 0 mal**), cinco navegadores reales contra el servidor real (**33 bien · 0 mal**), los topes reales con reinicio del servidor en plena pelea (**10 bien · 0 mal**), el respaldo con el jefe apagado (**7 bien · 0 mal**) y 300 jugadores simulados (**cada paso del servidor (de 100 ms) tardó en promedio menos de 0,1 ms y, en el peor caso, menos de 10 ms**). Batería de regresión completa (todo lo de la v619 repetido contra el código nuevo, 63 grupos de pruebas con servidor y navegadores reales): sin fallas nuevas. Las únicas fallas que salen son las mismas que ya daban en la v618 y la v619 y no tienen que ver con esta versión: 2 del sorteo con jugadores de nivel 700 y 1000 (por encima del tope 620), 1 de la wiki (cuenta 18 filas donde esperaba 17), 1 y 2 del mercado de objetos (un aviso de espera de 24 horas de una wallet nueva y un botón «Comprar») y 2 del mundo en PC (esperan versiones viejas del cliente).

---

## 1n · Subir de nivel cuesta más después del nivel 8, y una perilla para la vida de los celestiales (v621)

**Qué es.** Cambia el **servidor** (`economy.js`, `market.js`), la **pantalla** (`play.html`) y la **wiki** (`wiki.js`, `wiki-data.js`). **Manual Deploy: SÍ** (por el servidor). El relay: **NO**. No hay archivos nuevos.

**1. Lo que pediste (28 dic).** Que cueste más subir de nivel después del nivel 8. Hasta el 8 todo queda como estaba; del 9 en adelante cada nivel pide más muertes.

**2. Cómo queda.**
- Las muertes por nivel de la tabla de antes se multiplican por un factor que vale **×1 hasta el nivel 8** y sube poco a poco (el mismo aumento cada vez que el nivel se duplica) hasta **×2 en el nivel 620**: +21 % en el nivel 20, +42 % en el 50, +58 % en el 100, +74 % en el 200 y +100 % en el 620.
- **Muertes por nivel** (contra criaturas de tu nivel, sin bonos): 1 a 5: ≈ 30 a 55 · 8: ≈ 100 · 10: ≈ 140 · 20: ≈ 360 · 30: ≈ 590 · 50: ≈ 920 · 100: ≈ 1.420 · 200: ≈ 1.910 · 300: ≈ 2.220 · 600: ≈ 2.820 · 620: ≈ 2.850. Antes, en el 620 eran ≈ 1.420.
- **El camino completo**, a 6 muertes por minuto: al nivel 20 ≈ 10 h (antes 10), al 50 ≈ 60 h (antes 50), al 100 ≈ 230 h (antes 160), al 200 ≈ 690 h (antes 440), al 300 ≈ 1.270 h (antes 760), al 620 ≈ 3.550 h (antes 1.940). Un solo nivel en el 620 pasa de ≈ 4,0 h a ≈ 7,9 h.
- **Cómo se hace.** Baja la XP por muerte de las criaturas de más de 8 niveles. **Lo que pide cada nivel no cambia**, así que los niveles que ya tienen los jugadores se quedan, y los premios que son una parte del nivel (misiones, jefes, celestiales) valen lo mismo.
- **Servidor.** `economy.js` lleva la misma curva y su tope anti-trampas de XP por hora la usa: baja en proporción y sigue dejando pasar a quien juega normal.

**3. Perilla nueva de Render: `RAID_HP_MUL`.** Multiplica la vida de los celestiales del **servidor** (Tauro, Leo y Sagitario) sin tocar el código. De fábrica vale **1** (igual que antes: Tauro 105 millones, Leo 120 y Sagitario 140). Acepta de 0,01 a 10; `0,5` = la mitad, `2` = el doble. Se lee al arrancar el servidor y vale para los celestiales que despiertan después; **no la cambies mientras hay uno vivo**. Hrímland (Aries, Géminis, Capricornio y Acuario) no cambia. Para ver si el servidor la leyó, el registro dice `[raid] vida de los celestiales del servidor ×…` (solo cuando no vale 1). Con la vida de fábrica y el tope de daño de 1.200 por segundo hacen falta unas 24 horas-jugador para bajar a Tauro: si ves que con pocos jugadores no cae, baja la perilla; si cae demasiado fácil, súbela. El daño por segundo se afina con `RAID_DPS` (v620).

**4. Dos avisos viejos.** Dos mensajes del juego que nombraban a otra aplicación (el mercado de jugadores y transferir gemas cuando no hay sesión) ahora dicen «tu cuenta». No cambian nada más.

**5. Wiki.** «Farmeo, oro y botín» trae la tabla nueva y su explicación, la XP base de los enemigos de la tabla sale de la curva nueva (Esqueleto 36→33, Gárgola 40→35, Espectro 45→38, Demonio cornudo 50→41, Súcubo 59→46, Archidemonio 65→50), la regla de XP del Submundo quedó corregida (decía 1/700 del nivel, de antes de la v451) y Novedades trae la v621. **Wiki: actualizada.**

**Si quieres otra cifra.** Dime desde qué nivel y cuánto más cuesta al llegar al 620 (por ejemplo «desde el 8, ×1,5» o «el triple»). Es un solo número en la curva: se reconstruye todo y se vuelven a correr las pruebas.

**Qué NO hace.** No toca el equipo, la joyería ni las tiendas (las tiendas solo venden equipo hasta el nivel 90, así que sus precios no cambian con el tope 620), ni los premios de misiones, jefes y celestiales, ni Hrímland ni Sericia. Los dragones elementales no aparecen en el mapa (están apagados en el código desde hace tiempo): no hay nada que compensar en ellos.

**Lo que NO pude verificar.**
- **Chromebook e iPhone reales.**
- **Las horas por nivel:** son una cuenta a 6 muertes por minuto; no las medí jugando.
- **El efecto en los jugadores:** cuántos siguen jugando con la curva nueva y cómo se siente el farmeo al lado de los premios fijos (misiones diarias, cacería: valen lo mismo, pero ahora matar da menos).
- **El equilibrio real de los celestiales:** cuánto daño sacan los héroes de verdad frente al tope de 1.200 por segundo y cuántos jugadores hacen falta; por eso existe la perilla.

**Cómo se probó.** La curva del juego contra la del servidor y contra los textos, en todos los puntos de la escala, del nivel 0,5 al 1.300 (**122 bien · 0 mal**); el tope anti-trampas del servidor real (**4958 bien · 0 mal**); la perilla de la vida, con valores raros y con el celestial del mundo real (**166 bien · 0 mal**); un navegador real midiendo cuántas muertes cuesta de verdad subir cada nivel con las funciones del juego (**42 bien · 0 mal**); la wiki en un navegador real (**20 bien · 0 mal**); y la cadena de regresión completa de la v620 sobre el árbol nuevo (**Batería de regresión completa (todo lo de la v620 repetido contra el código nuevo, 68 grupos de pruebas con servidor y navegadores reales): sin fallas nuevas. Las únicas fallas que salen son las mismas que ya daban en la v618, la v619 y la v620 y no tienen que ver con esta versión: 2 del sorteo con jugadores de nivel 700 y 1000 (por encima del tope 620), 1 de la wiki (cuenta 18 filas donde esperaba 17), 1 y 2 del mercado de objetos (un aviso de espera de 24 horas de una wallet nueva y un botón «Comprar») y 2 del mundo en PC (esperan versiones viejas del cliente). Tres pruebas dieron en esa corrida un resultado distinto al de la v620 y se repitieron en las mismas condiciones sobre la v620 sin tocar y sobre la v621: la del jefe compartido en el mundo real falla a veces por un monstruo común que le pega a un jugador de prueba (4 de 12 corridas con la v620 y 5 de 12 con la v621, siempre por ese motivo), la del mercado de objetos se cortó una vez también con la v620 y con la v621 dio lo de siempre (79 buenas y 1 mala), y la de gemas, mascotas y boletos dio lo de siempre en las dos (15 buenas y 2 malas).**).

---

## 1o · Los celestiales despiertan con las réplicas del Gran Temblor: uno cada mes, a las 9 p. m. (v622)

**Qué es.** Cambia el **servidor** (`market.js`, `raid.js`), la **pantalla** (`play.html`) y la **wiki** (`wiki.js`). **Manual Deploy: SÍ** (por el servidor). El relay: **NO**. No hay archivos nuevos. **Reemplaza** la regla de la v618 («cada celestial en el mes de su signo, desde mayo de 2027»). Este paquete trae todo lo de la v618 a la v621: súbelo una sola vez.

**1. Lo que pediste (29 dic).** Empezar el día del terremoto, que los celestiales despierten con las réplicas, a las 9 p. m. (la hora con más jugadores conectados) y uno cada mes.

**2. Cómo queda.**
- Los centinelas del Zodíaco **duermen hasta el Gran Temblor**: 21 de julio de 2027, a las 12:00 del día, hora de RD. Es el mismo instante en que el juego abre el mar y tiembla la pantalla.
- Esa misma noche, a las **9:00 p. m. (hora de RD)**, despierta el primero: **Leo**. Desde ahí despierta **uno cada mes, siempre a las 9:00 p. m.**, y pelea **4 horas** (hasta la 1:00 a. m.).
- **Orden:** Leo, Sagitario, Capricornio, Acuario, Aries, Tauro, Géminis, y vuelve a empezar con Leo (la vuelta completa son 7 meses). Cáncer, Virgo, Libra, Escorpio y Piscis siguen dormidos hasta que tengan su mapa.
- **Los primeros doce despertares:**
  - **21 de julio de 2027** · Leo · mapa principal (Círculo Zodiacal)
  - **18 de agosto de 2027** · Sagitario · mapa principal (Círculo Zodiacal)
  - **20 de septiembre de 2027** · Capricornio · Hrímland (norte)
  - **22 de octubre de 2027** · Acuario · Hrímland (norte)
  - **2 de noviembre de 2027** · Aries · Hrímland (norte)
  - **4 de diciembre de 2027** · Tauro · mapa principal (Círculo Zodiacal)
  - **5 de enero de 2028** · Géminis · Hrímland (norte)
  - **10 de febrero de 2028** · Leo · mapa principal (Círculo Zodiacal)
  - **17 de marzo de 2028** · Sagitario · mapa principal (Círculo Zodiacal)
  - **19 de abril de 2028** · Capricornio · Hrímland (norte)
  - **22 de mayo de 2028** · Acuario · Hrímland (norte)
  - **1 de junio de 2028** · Aries · Hrímland (norte)
- El día del mes es el de siempre (1 + 2 × el número del signo, o el día siguiente), salvo la noche del terremoto (día 21). La hora ya no se sortea: siempre 9:00 p. m.
- **No cambia:** la vida de cada celestial (100 a 150 millones), el sorteo del cofre mítica, los cofres raros, la experiencia y que nadie recibe oro. Los dragones del mes siguen como siempre.

**3. Avisos.** Diez minutos antes: «En N min llega una réplica del Gran Temblor y despertará …». Al despertar: «¡RÉPLICA DEL GRAN TEMBLOR! La tierra vuelve a temblar y … despierta en …»; la pantalla tiembla unos 3 segundos y el celular vibra. Quien entra cuando ya empezó ve «despertó con una réplica del Gran Temblor» (sin temblor). El chat global del servidor anuncia lo mismo. En los dos textos del Astillero «El mar despertó» se añade: «Y las réplicas siguen: cada mes, de noche, despierta un centinela de piedra del Zodíaco.»

**4. Wiki.** «Celestiales y dragones» trae la nota nueva y la tabla «Los primeros doce despertares» (sale del código real, no está escrita a mano). Novedades trae la v622 arriba, y las entradas viejas de la v618 y la v620 ya no dicen «mayo de 2027». **Wiki: actualizada.**

**Cosas que salen de este calendario y conviene que sepas.**
- **Tres meses seguidos solo en el norte:** septiembre, octubre y noviembre de 2027 (Capricornio, Acuario y Aries) despiertan en Hrímland; el mapa principal no tiene celestial esos meses.
- **Coincidencias con los dragones:** en los cuatro años y medio que revisé coinciden 2 veces: Leo del 10 de febrero de 2028 (9:00 p. m.) con el dragón Glacius, que empieza a las 5:29 p. m.; Capricornio del 20 de marzo de 2031 (9:00 p. m.) con el dragón Ignarax, que empieza a las 11:22 p. m. No lo cambié porque no lo pediste; si prefieres que no coincidan, dímelo y muevo uno de los dos.
- **Cada mes hay uno, pero no todos los meses son del mismo mapa.** Ver la lista de arriba.

**Si quieres otro orden.** El orden es una lista corta (`ZZ_ROT`) que vive en dos archivos (`market.js` y `play.html`). Dime el orden que quieres y se cambia en los dos, se reconstruye todo y se vuelven a correr las pruebas.

**Qué NO hace.** No toca la vida ni los premios de los celestiales, ni los dragones, ni la experiencia, ni el momento del Gran Temblor, ni los cinco celestiales que todavía no tienen mapa.

**Lo que NO pude verificar.**
- **Chromebook e iPhone reales:** el temblor de pantalla y la vibración los probé en un navegador de prueba, no en un celular de verdad.
- **El servidor real de Render con el reloj de 2027:** lo probé con servidores locales y un reloj falso; hasta que llegue la fecha no se puede ver de verdad.
- **Cuántos jugadores hay conectados a las 9 p. m.:** esa hora la dijiste tú; no tengo cómo medirlo.
- **Celulares muy lentos:** el juego avanza por cuadros; en mi prueba, con la máquina ocupada al 100 %, el aviso de la réplica tardó más de lo que la prueba esperaba. En un celular normal no debería notarse, pero no lo pude comprobar.
- **Hrímland en tu servidor:** en mi prueba, al entrar a Hrímland el juego marca «versión distinta» y se recarga solo una o dos veces. Pasa igual en la v617, la v621 y esta (no lo causa esta versión) y no pude comprobar si en tu servidor real pasa igual. Si te pasa, avísame.

**Cómo se probó.** El calendario real del servidor y el texto real del juego, en los dos mapas, en miles de momentos (**28 bien · 0 mal**); el sorteo y el calendario (**87 bien · 2 mal**; las 2 que fallan son las de siempre, jugadores de nivel 700 y 1000, por encima del tope 620); un navegador real con los avisos, el temblor de pantalla y el cierre de la 1:00 a. m. (**24 bien · 0 mal**; una vez dio 23·1 por un error de medición de la propia prueba y la hice exacta); el círculo del mapa principal no se mueve con el terremoto (**5 bien · 0 mal**); el celestial del servidor (**módulo del jefe 100 bien · 0 mal; mundo real con el sorteo 24 bien · 0 mal; perilla de la vida 167 bien · 0 mal**); la wiki en un navegador real (**34 bien · 0 mal**); y la cadena de regresión completa (la de la v621 más las pruebas nuevas de esta versión) sobre el árbol nuevo (**56 pasos dan lo mismo que en la v621 y lo nuevo da 0 mal; las pruebas de topes y de respaldo del jefe compartido las repetí aparte (10 bien · 0 mal y 7 bien · 0 mal) porque en la cadena mis scripts apuntaban a la fecha vieja; las únicas fallas son las que ya existían antes de esta versión: sorteo de nivel 700 y 1000 (2 mal), jefe compartido en el mundo real (1 mal que a veces sale), wiki en vivo (1 mal), compra y venta Karavan (1 y 2 mal, que cambian de una corrida a otra) y mundo en PC (2 mal)**).

---

---

## 1p · KARAVAN primero en la tienda de gemas, marcada y «Recomendada» (v623)

**Qué es.** Cambia solo la **pantalla** (`play.html`) y la **wiki** (`wiki.js`). **Manual Deploy: SÍ** (Render entrega la pantalla desde el repositorio; el servidor no cambia). El relay: **NO**. No hay archivos nuevos. Este paquete **no es acumulado**: la v622 ya está en vivo.

**1. Lo que pediste (1 ene).** KARAVAN tiene que ser el método de pago prioritario, por encima de USDT y BTC, y el juego tiene que promoverlo.

**2. Cómo queda** (menú › Gemas › Comprar):
- La pestaña **◎ KARAVAN va primero**, ocupa toda la fila y lleva **«⭐ Recomendado»**. Después van 💵 USDT y ₿ BTC (antes: USDT, BTC, KARAVAN).
- **Viene marcada:** si el pago con KARAVAN está listo, la tienda abre con KARAVAN elegida (antes abría en USDT). Si el jugador toca otra pestaña, se respeta su elección y el refresco no se la cambia.
- El texto de ayuda de la tienda recomienda pagar con KARAVAN (antes del texto del bono de BTC).
- Si KARAVAN **no está lista**, su pestaña va primera pero sin etiqueta, y la tienda abre en USDT como antes.
- **No cambia:** precios, paquetes, el bono de BTC, topes ni **quién ve** el pago con KARAVAN. Según me contaste, hoy está encendido solo para ti: los demás jugadores ven la tienda **exactamente igual que en la v622** hasta que lo enciendas para todos (panel del master: **Zona GM › Gemas › ◎ Pagos KARAVAN**).

**3. Lo que NO hice (decisión tuya).** Hoy BTC da un **bono de gemas (%)** y KARAVAN no. Si quieres que KARAVAN también gane en precio, dime el porcentaje: eso sí toca el servidor (`pay.js` / `karavan-token.js`) y sería otra versión. → **Resuelto en la v624** (sección 1q).

**Cómo subirla.** Descomprime el zip y sube los 6 archivos a la raíz del repositorio (Add file › Upload files › Commit changes). Luego, en Render: **Manual Deploy › Deploy latest commit** y espera **Live**. Después, en el juego, recarga con Ctrl+Shift+R (o cierra y abre la app) y comprueba: **Menú › Gemas › Comprar** (si tienes el pago con KARAVAN encendido para ti, la primera pestaña debe ser ◎ KARAVAN con «⭐ Recomendado»).

**Qué no pude comprobar.** Un celular real (Chromebook o iPhone): en mi carpeta de pruebas el menú del héroe a 390 px sale angosto también con la v622, así que el ancho de celular lo simulé; un pago real con KARAVAN de principio a fin; la cadena de regresión completa de versiones anteriores (para esta versión solo tenía los archivos del paquete v622); el juego conectado a tu servidor real.

**Cómo se probó.** Los 19 scripts en línea de `play.html` compilan; la tienda de gemas con el texto real de las funciones del juego, antes contra después (**82 bien · 0 mal**; la misma prueba contra la v622 falla en lo nuevo: 68 bien · 14 mal); Chrome real con la página completa y las funciones reales del juego con un servidor de mentira (sin KARAVAN, idéntica a la v622; con KARAVAN lista, abre en KARAVAN; no lista, abre en USDT); capturas en tamaño PC y en ancho de celular simulado; la wiki en Chrome real.

---

## 1q · Bono de gemas por pagar con KARAVAN y el logo en la tienda (v624)

**Qué es.** Cambia el **servidor** (`karavan-token.js`), la **pantalla** (`play.html`) y la **wiki** (`wiki.js`). **Manual Deploy: SÍ** (cambia el servidor). El relay: **NO**. Este paquete **incluye todo lo de la v623** (KARAVAN primero, marcada y «Recomendada»): si ya subiste la v623, esta va encima; si no, esta la reemplaza. No es acumulado más atrás: la v622 ya está en vivo.

**1. Lo que pediste (1 ene).** KARAVAN es el token que sostiene el juego, así que pagar con él tiene que salir más a cuenta: **10 %** de bono ahora, **5 %** más adelante y **10 %** otra vez en eventos y fechas especiales. **BTC 3 %** (5 % en fechas especiales). **USDT sin bono.**

**2. Cómo funciona el bono de KARAVAN.**
- Al pagar con KARAVAN el jugador recibe **gemas de más**: el bono es el % por las gemas del paquete. El **precio en KARAVAN no cambia** y no hay tope de gemas.
- **10 % de fábrica.** Lo cambias en **Zona GM › Gemas › ◎ Pagos KARAVAN**: campo **«Bono de gemas por pagar con KARAVAN (%)»** (0 a 100; 0 = sin bono) › **💾 Guardar**.
- **Gemas enteras.** El 10 % de 1 gema es 0,10, así que el juego entrega gemas **enteras** y **guarda la fracción** en la cuenta del jugador para su próxima compra con KARAVAN (saldo propio, separado del bono de BTC). Con 10 %: **50 USDT → 55 💎**; **10 USDT → 11 💎**; **3 USDT → 3 💎 + 0,30 guardados**; diez compras de 1 USDT → 10 💎 + 1 de bono = 11 💎.
- **Si cambias el % con alguien comprando:** el bono queda fijado al **confirmar**. Si cambias el % entre que el jugador ve la cotización y confirma, el juego le pide revisar el resumen y confirmar otra vez. Una orden que ya se creó conserva el bono con el que nació.
- **Si algo falla al entregar las gemas:** no se acredita nada, la fracción guardada no se toca y la orden queda pendiente para revisión (igual que antes). Al acreditar **a mano** desde la lista de revisión, también suma el bono.
- El jugador ve el bono en la pestaña, en cada paquete, en la cotización («Recibes ahora 55 💎 (incluye +5 de bono)»), en la orden y en la pantalla de «pago recibido». En tu panel ves **«bono entregado N 💎»** y, en cada orden reciente, **«· bono +N»**.

**3. El logo.** La pestaña **◎ KARAVAN** lleva el **logo del token** (`kv-token-sm.webp`, que ya estaba en el repositorio), «⭐ Recomendado» y «🎁 +10 % de bono en gemas». **BTC y USDT siguen con ₿ y 💵**: los logos de Bitcoin y de Tether son marcas de terceros y no los dibujo yo; si quieres los logos, mándame los archivos oficiales y los pongo.

**4. Lo que haces tú en el panel (sin código).**
- **BTC al 3 %:** **Zona GM › Gemas › ₿ Pagos con BTC** › campo **«Bono por pagar en BTC (%)»** = **3** › **💾 Guardar**. (De fábrica está en 10.) Si algún día lo dejas en 0, la pestaña y el texto de ayuda ya no dicen «+0 %».
- **KARAVAN de 10 % a 5 %** cuando quieras: el mismo campo del punto 2.
- **Fechas especiales:** por ahora se sube y se baja **a mano** (KARAVAN 10 %, BTC 5 %; al terminar el evento vuelves a 5 % y 3 %). Si prefieres que cambie solo por calendario, es otra versión.
- **Quién lo ve:** el pago con KARAVAN sigue en **«Solo yo»** hasta que lo pases a **«Todos»** en ese mismo panel. Mientras tanto, los demás jugadores ven la tienda como antes (sin KARAVAN).

**5. No cambia:** precios, paquetes, topes, la Promo Black Friday (no se aplica a KARAVAN), el código del bono de BTC (solo su valor en el panel) y el pago en USDT.

**Cómo subirla.** Descomprime el zip y sube los **7 archivos** a la raíz del repositorio (Add file › Upload files › Commit changes). Luego, en Render: **Manual Deploy › Deploy latest commit** y espera **Live**. Después recarga el juego con Ctrl+Shift+R (o cierra y abre la app) y comprueba: **Menú › Gemas › Comprar** (con el pago con KARAVAN en «Solo yo», lo ves solo tú: la primera pestaña es ◎ KARAVAN con el logo, «⭐ Recomendado» y «🎁 +10 % de bono en gemas»).

**Qué no pude comprobar.** Un celular real (Chromebook o iPhone); un **pago real con KARAVAN de principio a fin** en la cadena (el servidor lo probé con un Solana de mentira y precio fijo); la cadena de regresión completa de versiones anteriores y el `server.js` completo (solo tenía los archivos del paquete v622, no el árbol completo del repositorio); el juego conectado a tu servidor real de Render.

**Cómo se probó.** El módulo **real** `karavan-token.js`, antes contra después, con el almacén, la economía y un Solana de mentira: **80 bien · 0 mal** (control con el módulo viejo: 25 bien · 55 mal); las funciones reales de `play.html`, antes contra después: **177 bien · 0 mal**; los 19 scripts en línea compilan; Chrome real con la página completa y las respuestas reales del servidor: **21 bien · 0 errores** (tienda, cotización, orden, pago recibido y panel del master, de 1 y de 50 USDT); wiki en Chrome real: **18 bien · 0 mal**; capturas vistas una por una.

---

## 1r · Casas de cambio en los pueblos (v625)

**Qué es.** Cambia la **pantalla** (`play.html`) y la **wiki** (`wiki.js`). **El servidor no cambia en esta versión**, pero este paquete **incluye todo lo de la v624** (el bono de gemas de KARAVAN, que sí toca el servidor): por eso, subiendo este zip, haz **Manual Deploy: SÍ**. El relay: **NO**. Si ya subiste la v624, esta va encima; si no, esta la reemplaza. No es acumulado más atrás: la v622 ya está en vivo.

**1. Lo que pediste (1 ene).** Que las tienditas de abajo de cada pueblo (las que parecen mercaditos) sean **casas de cambio**: una para **KARAVAN** (con su logo), otra para **BTC** y otra para **USDT**. El jugador habla con el cambista; el de KARAVAN le da la bienvenida, le explica los beneficios (el bono) y lo manda **directo al mercado oficial de KARAVAN**, para que no compre por error otro token.

**2. Cómo se ve y cómo se usa.**
- De los **5 puestos** del mercado de cada pueblo de los continentes, los del **2.º, 3.º y 4.º** llevan un letrero con «CAMBIO»: **₿ BTC** a la izquierda, **◎ KARAVAN** en el centro (con el logo del token) y **💵 USDT** a la derecha. El 1.º y el 5.º siguen de adorno, con sus vendedores.
- Al **pararse frente a un puesto** (por el lado de abajo, como cuando se le habla a un vendedor) aparece el botón **«Cambista»**. No aparece dentro de edificios, bajo tierra ni en las islas.
- **Cambista de KARAVAN:** da la bienvenida con el nombre del pueblo, explica el **bono de gemas** con el **% que tengas puesto en el panel** (solo si el pago con KARAVAN está encendido para ese jugador; si no, dice que «se está abriendo poco a poco» y no promete nada). Botones: **🔗 Comprar KARAVAN** (abre el mercado de Meteora en una pestaña nueva), **📖 Guía paso a paso** (la wiki), **💎 Pagar gemas con KARAVAN** (abre la tienda ya en la sección Comprar con la pestaña KARAVAN; solo si está encendido), **📋 Copiar dirección** (el mint oficial) y **Despedirse**. Recuerda que la dirección oficial empieza con `HMDM7p` y termina en `b9G5Jt` y que el juego **nunca** pide la frase secreta.
- **Cambistas de BTC y de USDT:** explican ese método (Binance Pay; el BTC con su bono y su mínimo; 1 USDT = 1 gema), dicen que el BTC y el USDT se consiguen en el **exchange de confianza** del jugador (ellos no los venden) y abren la tienda de gemas en la pestaña de ese método. Si el bono de KARAVAN es mayor, lo mencionan.
- Todos los diálogos dicen «Esto es información, no asesoría financiera. No prometemos precios ni ganancias.» Los cambistas **solo informan y abren enlaces o pantallas del juego**: no piden claves, no firman nada.

**3. El botón «Comprar KARAVAN».** Abre el enlace que me mandaste: `https://app.meteora.ag/exchange/HMDM7p5Dt7BEqnVyooMrd5oLqn4xGos48x6idgb9G5Jt` (el mint de KARAVAN en Meteora). **Ábrelo tú una vez** y confirma que muestra el intercambio de KARAVAN; si prefieres mandar a los jugadores a la página de la pool (`https://app.meteora.ag/dammv2/HHoTNALSbV62wdzzB7uwXduW823S575B2sscyMngTYdL`), es cambiar una línea.

**4. Comisiones.** Este enlace es un enlace normal de Meteora: **no te da comisión extra** (la pool ya cobra su 2 % de comisión, que va a la tesorería). Si algún día quieres ganar algo por el BTC o el USDT (enlace de referido de un exchange, por ejemplo), es otra versión y habría que avisarlo a los jugadores.

**5. No cambia:** precios, paquetes, topes, la Promo Black Friday, el servidor, ni quién ve el pago con KARAVAN (sigue en **«Solo yo»** hasta que lo pases a **«Todos»**). **Las islas no tienen casas de cambio.** No hay logos de BTC ni de USDT (son marcas de terceros): si los quieres, mándame los archivos oficiales.

**Cómo subirla.** Descomprime el zip y sube los **7 archivos** a la raíz del repositorio (Add file › Upload files › Commit changes). Luego, en Render: **Manual Deploy › Deploy latest commit** y espera **Live**. Después recarga el juego con Ctrl+Shift+R (o cierra y abre la app) y comprueba: en un pueblo, párate abajo frente al puesto del centro (el del logo) y toca **«◎ Cambista de KARAVAN»**.

**Qué no pude comprobar.** Un celular real (Chromebook o iPhone); que el enlace de Meteora abra un intercambio que funcione (solo probé que el botón abre exactamente ese enlace; esa página no se pudo leer desde mi entorno); un **pago real con KARAVAN de principio a fin** en la cadena; la cadena de regresión completa de versiones anteriores y el `server.js` completo (solo tenía los archivos del paquete v622); el juego conectado a tu servidor real de Render (en mis pruebas la pantalla de carga seguía abierta: dibujé el pueblo con las funciones reales del juego y puse al personaje frente al puesto, sin caminar hasta allí); los pueblos de las islas.

**Cómo se probó.** Las funciones **reales** nuevas (y el `cityAt` real) en un entorno de mentira: **208 bien · 0 mal** (y con errores puestos a propósito, la prueba los detecta todos); los 19 scripts en línea compilan; Chrome real con la página completa: **54 bien · 0 errores de JavaScript** (letreros, botón que se ve y responde al clic en PC y celular, diálogos, enlaces, copiar, tienda en «Comprar», celular de 390 px); wiki en Chrome real: **26 bien · 0 mal**; capturas vistas una por una.

---

## 2 · Mercado USDT con garantía

# Karavan Online (antes Silk Road) — Mercado USDT con garantía (v410) · todo por NUESTRO Binance Pay

Sin MetaMask, sin blockchain, sin contratos. Nosotros somos el intermediario.

## Flujo
1. **Vendedor** publica (objeto, mascota, boleto o gemas) con precio en USDT y escribe su **ID de Binance Pay** y su **usuario de Binance**. El servidor retiene el artículo (garantía).
2. **Comprador** pulsa Comprar → el anuncio queda reservado y se crea una orden con un monto único (precio − 0.01…0.49). Paga ese monto exacto al Pay ID del juego.
3. `pay.js` lee el historial de Binance Pay (API de solo lectura) y al ver el pago: entrega el artículo, avisa al comprador (aviso + buzón), avisa al vendedor y te manda **a ti** (master) una notificación con todos los datos: qué se vendió, quién compró, cuánto pagó, a quién pagar (Pay ID + usuario) y cuánto (precio − 5%).
4. **Tú pagas** al vendedor desde tu Binance y pulsas «Ya pagué» en Mercado USDT → Master. El vendedor recibe el aviso en su buzón.

## Reglas
- Comisión: **5% del precio de venta**, descontada al vendedor y pagada en USDT. Ej.: venta de 100 USDT → vendedor recibe 95.00.
- Precio mínimo 1.00 USDT, máximo 50 000. Máx. 15 anuncios por jugador.
- Reserva/orden: 15 min (PAY_TTL_MIN). Si vence sin pago, el anuncio vuelve a estar disponible.
- Cada pago de Binance se usa una sola vez (ID de transacción). Pagos con monto raro, tarde o sin orden van a **revisión manual** (igual que las gemas).
- Si llega un pago y el artículo ya no está, te llega el aviso «REEMBOLSO NECESARIO» y aparece en la pestaña Master.
- Personajes: el mercado de personajes también verifica el pago solo y aprueba la venta (antes lo aprobaba el master a mano; el comprobante manual sigue como respaldo).
- Gemas por USDT: el vendedor pone N gemas a un precio total en USDT; el comprador paga y recibe las gemas.

## Variables de entorno (las mismas de los pagos de gemas)
BINANCE_API_KEY, BINANCE_SECRET (solo lectura), BINANCE_PAY_ID. Sin ellas el Mercado USDT queda apagado y lo dice en pantalla.

## Archivos
- `usdtmkt.js` (nuevo): anuncios, garantía, buzón, pagos a vendedores.
- `pay.js`: órdenes del mercado (`newMk`) con el mismo verificador de pagos.
- `charmkt.js`: personajes con verificación automática.
- Ya NO se usan: `bnb-payments.js`, `usdt-market-config.js`, `contracts/`, `scripts/deploy-escrow.js` (se pueden borrar).


---

## 3 · Verificador de pagos BNB (opcional)

# Karavan Online (antes Silk Road) v348 — preparación de pagos BNB

## Estado de esta entrega
Se añade `bnb-payments.js`, un verificador de evidencia de transferencia ERC-20 en BNB Smart Chain. **No acredita Gemas, no crea órdenes y no envía ni custodia fondos todavía.** Esta separación es intencional: acreditar dinero sin una orden de servidor e idempotencia sería inseguro.

## Configuración segura inicial (testnet)
Variables de entorno:

- `BNB_PAYMENTS_MODE=test`
- `BSC_CHAIN_ID=97`
- `BSC_RPC_URL=<URL RPC BNB Smart Chain testnet>`
- `BNB_RECEIVER_ADDRESS=0x98Bc386F8276C6fB20792768125a0597847A16AA` (la dirección indicada por el propietario; confirmar que se controla y que se usará en testnet antes de pruebas)
- `BSC_USDT_TOKEN_ADDRESS=<contrato ERC-20 de token de prueba en testnet>`
- `BSC_USDT_DECIMALS=18`
- `BSC_CONFIRMATIONS=12`

No hay un USDT oficial de mainnet que deba asumirse automáticamente en testnet. Debe configurarse el contrato exacto y verificarse en un explorador fiable antes de probar.

## Reglas antes de activar dinero real
1. Crear órdenes de pago exclusivamente en el servidor, vinculadas a una cuenta y un paquete de Gemas fijo.
2. No aceptar del cliente el número de Gemas ni el precio como autoridad.
3. Verificar chain ID, dirección del token, destinatario, importe exacto, hash, recibo exitoso y confirmaciones.
4. Guardar una clave única por hash + índice del log y hacer la acreditación en una operación atómica; no procesar dos veces.
5. Reconciliar con el nodo y conservar un historial auditable. Nunca confiar únicamente en el estado de MetaMask ni en una captura.
6. Probar pagos repetidos, importes incorrectos, token falso, cadena incorrecta, transacción fallida, reorgs y reinicios del servidor.
7. Mantener las claves privadas fuera del servidor del juego. Este módulo no necesita ninguna clave privada.

## API del módulo
```js
const payments = require('./bnb-payments');
console.log(payments.configStatus());
const result = await payments.verifyPayment({ txHash, expectedAmount: '5.00', expectedSender });
```
`verifyPayment` solo verifica la evidencia. El siguiente paso de desarrollo es conectar órdenes persistentes e idempotentes con `E.grantGems(...)` después de validar que el hash no se haya utilizado previamente.

---

## 4 · WhatsApp para recuperar cuentas

# WhatsApp para recuperar cuentas · Karavan Online (v427)

Qué hace: el jugador da su número de WhatsApp al crear la cuenta. Si olvida su contraseña, toca **«Olvidé mi contraseña»**, escribe su usuario (y su número) y el servidor le **envía solo, por WhatsApp, una clave temporal** (ej. `K7QD-4M2X`). Entra con ella, el juego le pide crear una contraseña nueva y listo.

El servidor ya trae todo el código (`whatsapp.js` + `accounts.js`). **Solo falta que elijas un proveedor de envío y pongas sus datos en Render → Environment.** Mientras no lo hagas, el juego funciona igual pero la recuperación queda en modo manual (ver al final).

---

## 1) Opción recomendada: API oficial de WhatsApp (Meta Cloud API)

Es la más estable y la que no te banea el número. Hace falta una cuenta de Meta for Developers / WhatsApp Business y un número que **no** esté en uso en la app normal de WhatsApp.

1. En <https://developers.facebook.com> crea una app tipo **Business** y añade el producto **WhatsApp**. Verifica tu negocio si Meta lo pide (Silk Games Studios).
2. En *WhatsApp → API Setup* añade tu número y copia el **Phone number ID** (no es el número, es un identificador largo) → será `WA_PHONE_ID`.
3. Crea un **token permanente**: Business Settings → Users → **System users** → crea uno (Admin) → *Add assets* (tu app y tu cuenta de WhatsApp, control total) → **Generate token** con los permisos `whatsapp_business_messaging` y `whatsapp_business_management`, sin vencimiento → será `WA_TOKEN`. (El token temporal de 24 h de la pantalla de pruebas NO sirve en producción.)
4. Crea la **plantilla de Autenticación** (obligatoria para escribir a un jugador que no te ha escrito antes):
   - WhatsApp Manager → *Plantillas de mensajes* → **Crear plantilla**.
   - Categoría: **Autenticación**. Nombre: `karavan_clave` (o el que quieras, en minúsculas y con guion bajo). Idioma: **Español (es)**.
   - Botón de código: **Copiar código**. Caducidad del código: **30 minutos** (igual que `WA_TEMP_MIN`). Puedes marcar «Añadir recomendación de seguridad».
   - Envíala a revisión. Las de autenticación suelen aprobarse en minutos.
5. En **Render → tu servicio → Environment** añade:

| Variable | Valor |
|---|---|
| `WA_TOKEN` | el token permanente del paso 3 |
| `WA_PHONE_ID` | el Phone number ID del paso 2 |
| `WA_TEMPLATE` | `karavan_clave` (el nombre exacto de la plantilla aprobada) |
| `WA_TEMPLATE_LANG` | `es` (opcional; es el valor por defecto) |
| `WA_API_VERSION` | opcional (por defecto `v23.0`) |

   Si ya tenías `WA_TOKEN` y `WA_PHONE_ID` para los avisos al dueño, **son los mismos**: solo añade `WA_TEMPLATE`.
6. **Manual Deploy** en Render. Abre `https://karavanonline.com/status`: al final debe decir `whatsapp:meta`. Si dice `whatsapp:no`, falta alguna variable.
7. Pruébalo: crea una cuenta de prueba con tu número → cierra sesión → «Olvidé mi contraseña». En unos segundos te llega el mensaje.

**Cómo lo ve el jugador:** Meta escribe las plantillas de autenticación a su manera: *«K7QD-4M2X es tu código de verificación»*, con un botón «Copiar código». Esa clave es su contraseña temporal (vale 30 minutos y una sola vez). El juego se lo explica en la pantalla de recuperación.

**Costo:** Meta cobra por cada mensaje de plantilla de la categoría Autenticación (el precio depende del país del jugador). Revisa la tarifa vigente de República Dominicana en la página de precios de WhatsApp Business. Tienes límites por número y por IP (abajo), así que nadie puede dispararte el gasto.

---

## 2) Alternativa: Twilio

1. En Twilio activa **WhatsApp** (sandbox para pruebas; en producción, un remitente aprobado) y copia el Account SID y el Auth Token.
2. Variables en Render:

| Variable | Valor |
|---|---|
| `TWILIO_SID` | Account SID |
| `TWILIO_TOKEN` | Auth Token |
| `TWILIO_FROM` | `whatsapp:+1XXXXXXXXXX` (tu remitente) |
| `TWILIO_CONTENT_SID` | (producción) SID de una plantilla aprobada de Autenticación con la variable `{{1}}` = la clave. Si lo dejas vacío se envía texto libre, que solo llega dentro de las 24 h desde que el jugador te escribió o en el sandbox |

3. Manual Deploy y revisa `/status` → `whatsapp:twilio`.

---

## 3) Alternativa: gateway HTTP propio (Evolution API, WhatsApp Web, etc.)

Sirve cualquier servicio al que se le haga un `POST` con JSON. **Ojo:** los gateways no oficiales (basados en WhatsApp Web) pueden hacer que WhatsApp bloquee el número; úsalos bajo tu riesgo.

| Variable | Valor |
|---|---|
| `WA_PROVIDER` | `http` |
| `WA_HTTP_URL` | la URL de envío de tu gateway |
| `WA_HTTP_TOKEN` | (opcional) se envía como `Authorization: Bearer …` |
| `WA_HTTP_HEADERS` | (opcional) JSON con cabeceras extra, ej. `{"apikey":"MI_CLAVE"}` |
| `WA_HTTP_BODY` | (opcional) cuerpo JSON con `{{to}}` (número con código de país, sin +), `{{text}}` (mensaje completo) y `{{code}}` (solo la clave). Ej. Evolution API: `{"number":"{{to}}","text":"{{text}}"}` |

Si no pones `WA_HTTP_BODY`, se manda `{"to","phone","number","message","text","body","code"}` con los mismos datos. Revisa `/status` → `whatsapp:http`.

---

## 4) Otras variables

| Variable | Para qué |
|---|---|
| `WA_PROVIDER` | Fuerza el proveedor: `meta`, `twilio` o `http`. Si no la pones, se detecta sola por las variables que existan |
| `WA_TEMP_MIN` | Minutos que vale la clave temporal (por defecto 30). Si la cambias, cambia también la caducidad de la plantilla de Meta |
| `WA_REQUIRE_EXISTING=1` | Las cuentas **viejas** (sin número) no pueden jugar hasta añadir su WhatsApp. Sin esta variable el juego solo se lo pide con un aviso («Más tarde» lo deja para después) |
| `MASTER_WHATSAPP` / `CALLMEBOT_KEY` | Tu WhatsApp de soporte y su aviso automático (ya existían). Reciben las alertas de recuperación |
| `WA_PROVIDER=test` | **Solo pruebas locales:** en vez de enviar, guarda el mensaje en `outbox_wa.json`. No lo uses en producción (guardaría las claves en texto) |

---

## 5) Reglas y seguridad (ya incluidas)

- El número es **obligatorio** al registrarse (con selector de país; por defecto República Dominicana +1, 809/829/849). Máximo **3 cuentas por número**.
- La clave temporal es una **credencial aparte**, de un solo uso y con vencimiento. La contraseña de siempre **sigue funcionando** hasta que el jugador cree una nueva, así nadie puede dejar fuera a un jugador pidiendo claves.
- Al entrar con la temporal **no se abre sesión**: el juego obliga a crear una contraseña nueva (8 a 64 caracteres). Al guardarla se cierran las demás sesiones.
- La respuesta del servidor es **siempre la misma** («si los datos coinciden, te enviamos…»): no se puede averiguar qué usuarios o números existen.
- Límites por hora: 3 solicitudes por usuario, 5 por número y 8 por IP. La cuenta master no se puede recuperar por este medio.
- Las contraseñas siguen guardadas con scrypt (nadie puede verlas). Pedir una clave temporal también limpia un bloqueo por intentos fallidos de esa cuenta.
- Cambiar el número desde **Cuenta → 📲 WhatsApp de recuperación** exige la contraseña actual.

## 6) Sin proveedor configurado (modo manual)

Si `/status` dice `whatsapp:no`, cuando alguien pide recuperar su cuenta el jugador ve «Avisamos al soporte» y a ti te llega la alerta («📲 Pidieron recuperar contraseña por WhatsApp», con el usuario, el número escrito y si coincide). Entonces: **Zona GM → 🔑 Recuperar cuenta** → escribes el usuario → **🎲 Clave temporal nueva** → **📲 Enviar por WhatsApp** (abre WhatsApp con el mensaje listo hacia el número guardado del jugador).

## 7) Si algo falla

- Mira los logs de Render: `rw: clave temporal pedida para <usuario>` (se generó) y `WhatsApp falló: …` (el proveedor respondió con error; también te llega alerta y la clave queda anulada).
- Meta `132001`/«template does not exist»: el nombre o el idioma de `WA_TEMPLATE` no coinciden con la plantilla aprobada.
- Meta `131030`: en modo desarrollo solo se puede escribir a números de prueba autorizados en *API Setup*.
- Meta `131047`/«re-engagement»: se intentó mandar texto libre fuera de la ventana de 24 h; falta `WA_TEMPLATE`.
- Meta `190`: token vencido o sin permisos; genera uno permanente (paso 3).
- Twilio `63016`/`63007`: remitente o plantilla no aprobados para ese destino.


---

## 5 · Si el juego va lento o el Mercado dice «No se pudo cargar» (v591)

**Qué ve el jugador.** Al abrir el Mercado de la Seda o el de Gemas: si pasan 5 s sin respuesta sale «El servidor está tardando en responder»; si falla sale «No se pudo cargar el mercado» con el **motivo** y el botón **Reintentar ahora**. El juego reintenta solo, y apenas el servidor responde, el mercado aparece.

**Qué revisar tú (página `/status`, la misma de siempre).**
1. **avisos de celulares:** cuando un celular no logra cargar el mercado dos veces seguidas, avisa solo y queda escrito ahí (ejemplo: «mercado objetos: no cargó (2 intentos): el servidor no responde (tardó más de 10 s)»). Eso te dice **a quién y por qué** le falló.
2. **lentitud del servidor:** «retraso máximo en los últimos 10 min» (normal: pocos milisegundos; si pasa de 1 000 ms el servidor se está ahogando), «congelamientos de más de 1,5 s» y «operaciones de más de 250 ms» (con la última que fue lenta).
3. **cortes de conexión:** `1006` = la red del jugador; `1001` = cierre normal (el jugador cerró la pestaña, o el servidor se reinició después de un Manual Deploy); `1013` = demasiadas conexiones desde una misma red.
4. En los **Logs de Render** busca estas líneas: `[lag]` (el servidor se congeló), `[lento]` (una operación tardó), `[límite]` (un jugador pidió más de 12 operaciones por segundo) y `[mercado] sm.list «…» falló` (una parte del listado tenía un dato dañado; el resto del mercado sigue funcionando).

**Si después de un Manual Deploy el mercado se queda un momento en «Cargando…»:** es normal unos segundos mientras el servidor arranca; ahora se arregla solo.

**Si persiste:** mándame el texto de `/status` y lo que dice el aviso en pantalla (el motivo que sale debajo de «No se pudo cargar el mercado»).
