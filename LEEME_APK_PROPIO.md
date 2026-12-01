# 📲 App propia de Android (APK) · Karavan Online

Esta guía es para sacar la app de Android **firmada con tu propia llave**, sin pasar por Google Play (sin comisiones ni límites de Google). Es la misma web del juego dentro de una app (una «Trusted Web Activity»): el juego sigue actualizándose solo desde tu servidor y el APK casi nunca hay que rehacerlo.

## Lo que ya viene hecho en la v589
- `app.html` → la página de descarga (karavanonline.com/app.html). Mientras no haya APK dice «Muy pronto».
- `/karavan.apk` → la descarga oficial con tu dominio. Se sirve el archivo `karavan.apk` (o cualquier `.apk` que subas junto a `server.js`).
- `/app.json` → datos que usa la página (tamaño y huella SHA-256 del archivo).
- `/.well-known/assetlinks.json` → el «permiso» que le dice a Android que tu dominio y tu app son la misma cosa; sin él la app se abre con una barra de navegador arriba. Sale del archivo `assetlinks.json` (el que te da PWABuilder) o de las variables `ANDROID_PACKAGE` y `ANDROID_SHA256` de Render.
- En la portada aparece el cuadro «App de Android (APK)» **solo cuando ya hay APK publicado**.
- El USDT, los pagos y el juego no se tocaron.

## Lo que haces tú (unos 30 minutos)

### 1. Sube la v589 y haz Manual Deploy
Sube el zip a GitHub como siempre y en Render pulsa **Manual Deploy** (cambió `server.js`). Comprueba:
- `https://karavanonline.com/app.html` abre y dice «Muy pronto».
- `https://karavanonline.com/.well-known/assetlinks.json` muestra `[]`.

### 2. Crea el APK en PWABuilder (gratis)
1. Entra a **pwabuilder.com**, escribe `https://karavanonline.com` y pulsa **Start**.
2. Cuando termine el análisis pulsa **Package for stores** (o «Build My PWA») y elige **Android**.
3. Si te deja escoger entre «Google Play» y otra opción, elige la que **no** es Google Play (suele llamarse «Other Android»).
4. Abre **Options** y rellena así:

| Campo | Qué poner |
|---|---|
| Package ID | `com.karavanonline.app` (⚠ cuando lo publiques ya no se cambia nunca: es la identidad de la app) |
| App name | `Karavan Online` |
| Launcher name | `Karavan` |
| App version / Version code | `1.0.0` / `1` |
| Host | `karavanonline.com` |
| Start URL | `/play.html` |
| Display mode | Fullscreen (si no existe, Standalone) |
| Orientation | Landscape |
| Colores (status bar, navigation, splash) | `#14213d` |
| Notifications, Location delegation, Google Play Billing | **todo apagado** |
| Fallback behavior | Custom Tabs (el que viene por defecto) |
| **Signing key** | **New** (nueva). ⚠ «None» crea un APK **sin firmar** que Android no deja instalar. Alias `karavan`, contraseña larga y organización «Silk Games Studios», país DO |

5. Pulsa **Generate / Download**. Baja el `.zip`.

Dentro suele venir: el **APK firmado**, un **AAB** (no lo necesitas), el archivo de la **llave** (`signing.keystore`), un **archivo con las contraseñas** (`signing-key-info.txt`) y **`assetlinks.json`**.

### 3. Guarda la llave (lo más importante de todo)
- Copia `signing.keystore` y `signing-key-info.txt` a **dos lugares privados** (por ejemplo tu Drive personal y una memoria USB).
- **Nunca** los subas a GitHub (tu repositorio es público), ni los pegues en un chat, ni se los mandes a nadie, ni a mí.
- Si pierdes la llave no podrás actualizar la app con la misma identidad: los jugadores tendrían que desinstalarla e instalar otra (el personaje no se pierde, vive en tu servidor).

### 4. Publica el APK
1. Renombra el APK a **`karavan.apk`** (si no lo renombras también funciona: se usa el `.apk` más nuevo de la raíz).
2. Sube a GitHub, en la raíz junto a `server.js`: **`karavan.apk`** y **`assetlinks.json`** (si `assetlinks.json` viene dentro de una carpeta `.well-known`, sácalo a la raíz). El archivo `assetlinks.json` solo lleva la huella pública de tu firma: es seguro.
3. En Render: **Manual Deploy**.
   *(Alternativa sin subir `assetlinks.json`: en Render → Environment agrega `ANDROID_SHA256` con la huella SHA-256 que dice `signing-key-info.txt`, y vuelve a hacer Manual Deploy.)*

### 5. Pruébalo en un Android
1. Abre `karavanonline.com/app.html` en el celular y toca **Descargar APK**.
2. Ábrelo. Si Android pide permiso: **Ajustes → Permitir de esta fuente** para tu navegador → Instalar. Si sale un aviso de Play Protect: **Más detalles → Instalar de todos modos** (es normal con apps que no vienen de Google Play).
3. Abre **Karavan Online** desde la pantalla de inicio. Debe verse a pantalla completa, **sin barra del navegador**.
   - Si ves una barra arriba, la huella no coincide: revisa `https://karavanonline.com/.well-known/assetlinks.json` (debe mostrar tu huella y `com.karavanonline.app`) y avísame con una captura. Nunca mandes el `.keystore` ni las contraseñas.

## Más adelante
- **Actualizar el juego:** no hace falta tocar el APK; la app abre el juego desde tu servidor.
- **Cambiar ícono, nombre o dirección de la app:** repite PWABuilder con **Signing key = Mine** (subes tu mismo `.keystore`), el **mismo Package ID** y un **Version code mayor** (2, 3…), y reemplaza `karavan.apk` en GitHub.
- **Verificación de desarrolladores de Android (2027):** Google va a pedir que los desarrolladores registren su identidad y sus apps aunque se instalen fuera de Google Play. No revisan el contenido de la app. Quien instale una app sin registrar tendrá que pasar por un proceso largo y con avisos. Antes de que llegue a tu región conviene registrarte en la **Android Developer Console** como distribución completa (pago único de unos US$25 más identificación) y registrar el Package ID `com.karavanonline.app` con tu llave. Por ahora no es urgente.
- **iPhone/iPad:** no existe APK para iOS; allí el juego se instala desde Safari (Compartir → Añadir a pantalla de inicio).
- **Cobros con tarjeta:** la app abre el mismo juego, así que los canales de pago de la web (USDT hoy, tarjeta después) también funcionan dentro de la app; las páginas de pago de otras empresas se abren en una ventana del navegador y vuelven al juego.
