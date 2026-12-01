# Entrar con Gmail (Google) · guía de activación · v587

El juego ya trae todo el inicio de sesión con Gmail, pero **está apagado** hasta que el servidor tenga el ID de Google. Mientras no lo tenga, nadie ve botones ni avisos de Gmail y todo sigue igual que antes.

## Cómo funciona (para el jugador)

- **Las dos formas valen y llevan a la MISMA cuenta**: Gmail o usuario y contraseña. El mismo personaje, las mismas gemas.
- **Jugador nuevo**: en «Entrar» o «Crear cuenta» toca el botón de Google. Si ese Gmail no está vinculado a nada, el juego **pregunta** y solo crea la cuenta cuando el jugador confirma. Después puede agregar usuario y contraseña en «Mi cuenta» (pide su WhatsApp, como siempre).
- **Cuenta antigua (usuario y contraseña)**: al entrar, el juego le ofrece **vincular su Gmail** («Más tarde» lo calla 3 días). También puede hacerlo en «Mi cuenta». Nunca se vincula solo por tener el mismo correo: tiene que estar dentro de su cuenta y elegir su Gmail.
- **Cuenta creada con Gmail**: al volver a entrar se le ofrece crear usuario y contraseña (opcional; «Más tarde» lo calla 7 días).

## Lo que tienes que hacer tú (una sola vez)

1. Entra a <https://console.cloud.google.com> con la cuenta de Google de Silk Games Studios y **crea un proyecto** llamado `Karavan Online`.
2. Menú → **Google Auth Platform** (o «APIs y servicios → Pantalla de consentimiento de OAuth») → **Comenzar**.
   - Nombre de la app: `Karavan Online` · correo de asistencia: el tuyo · Público: **Externo** · correo de contacto: el tuyo.
3. Pestaña **Branding**: página principal `https://karavanonline.com` · política de privacidad `https://karavanonline.com/privacidad.html` · términos `https://karavanonline.com/terminos.html` · dominio autorizado `karavanonline.com`.
4. Pestaña **Público (Audience)** → **Publicar la aplicación** (pasarla de «Pruebas» a «En producción»). Si se queda en Pruebas, solo entran los correos que agregues como probadores.
5. Pestaña **Clientes (Clients)** → **Crear cliente** → tipo **Aplicación web** → nombre `Karavan web`.
   - **Orígenes de JavaScript autorizados** (sin barra final): `https://karavanonline.com`, `https://www.karavanonline.com` y `https://silk-road-the-great-adventure.onrender.com`.
   - No hace falta «URI de redireccionamiento».
6. Copia el **ID de cliente** (termina en `.apps.googleusercontent.com`). El «secreto» no se usa.
7. En **Render** → tu servicio → **Environment** → agrega `GOOGLE_CLIENT_ID` = ese ID → guarda y haz **Manual Deploy**.
8. Comprueba: abre `https://silk-road-the-great-adventure.onrender.com/status` → debe decir `google:si`; y en el juego (ventana privada) debe aparecer el botón de Google debajo de «Entrar / Crear cuenta».

No hay que editar `config.js`: el servidor le pasa el ID al juego. (Si algún día quieres fijarlo a mano, `config.js` tiene `googleClientId`.)

Google pide solo lo básico (identificador, correo y nombre): no necesita verificación de la app. **No subas un logo** en la pantalla de consentimiento: con logo Google exige verificación de marca y puede tardar días. Los cambios en la consola de Google pueden tardar desde 5 minutos hasta unas horas en notarse.

## Si algo falla

| Síntoma | Causa y arreglo |
|---|---|
| No aparece el botón | Falta `GOOGLE_CLIENT_ID` en Render o no hiciste Manual Deploy. `/status` debe decir `google:si`. |
| «Error 400: origin_mismatch» | Falta ese dominio en «Orígenes de JavaScript autorizados» (escríbelo exacto, con `https://` y sin barra final). Espera unos minutos. |
| «Acceso bloqueado… solo probadores» | La app sigue en «Pruebas»: publícala (paso 4). |
| El jugador perdió su Gmail | Si tiene usuario y contraseña: entra con ellos. El master puede quitar el Gmail vinculado (Mi cuenta → «Quitar el Gmail vinculado a ese usuario»). Una cuenta creada solo con Gmail no se puede desvincular (se quedaría sin acceso). |
| Un jugador dice «ese Gmail ya está vinculado a otra cuenta» | Cada Gmail va a una sola cuenta. Que entre con Google para usar esa cuenta, o el master lo quita de la otra. |

## Notas de seguridad

- Las cuentas nuevas creadas con Gmail cuentan en el mismo tope de **5 cuentas nuevas por hora y por conexión** que el registro con usuario.
- Las cuentas de Gmail no piden WhatsApp (Google ya las protege); si luego agregan usuario y contraseña, sí se pide, como siempre (máximo 3 cuentas por número).
- Solo se guardan el identificador de Google, el correo y el nombre. No se lee su correo ni sus contactos.
- La cuenta master no se vincula a Gmail desde el juego (sigue con `MASTER_USER` / `MASTER_PASSWORD`).
