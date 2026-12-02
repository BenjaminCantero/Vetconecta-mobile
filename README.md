# Vetconecta-mobile

App móvil de VetConecta para dueños de mascotas: mascotas, carnet veterinario, historial clínico y citas. Construida con Expo (SDK 57), React Native y TypeScript.

La arquitectura (capas, dominios y reglas de frontera) está documentada en [src/README.md](src/README.md).

## Requisitos

- **Node.js** `20.19.4+`, `22.13+` o `24.3+` (lo exige React Native 0.86).
- **npm** (viene con Node).
- Para correr en Android: **Android Studio** con un emulador configurado o un dispositivo físico con depuración USB, y **JDK 17**.
- Para correr en iOS: macOS con **Xcode**.

## Instalación

```bash
git clone <url-del-repositorio>
cd Vetconecta-mobile
npm install
```

## Variables de entorno

La app usa por defecto la API real: el api-gateway de VETCONECTA en `https://api-vetconecta.inf.uct.cl` (Swagger en `/docs`). No necesita configuración.

Para demos sin backend, o mientras alguna ruta falle, se pueden activar los **datos mock** en un archivo `.env.local` en la raíz (ya está ignorado por git):

```bash
EXPO_PUBLIC_USE_MOCKS=true
```

| Variable                      | Por defecto                         | Uso                                                                |
| ----------------------------- | ----------------------------------- | ------------------------------------------------------------------ |
| `EXPO_PUBLIC_USE_MOCKS`       | `false`                             | `true` para usar datos mock en vez de la API                       |
| `EXPO_PUBLIC_API_BASE_URL`    | `https://api-vetconecta.inf.uct.cl` | URL base del api-gateway                                           |
| `EXPO_PUBLIC_EMERGENCY_PHONE` | `+56912345678`                      | Teléfono de respaldo si no se puede leer el contacto de la clínica |

Qué funciona contra la API, qué está oculto y qué falta en el backend: [docs/API.md](docs/API.md).

Después de cambiar estas variables hay que reiniciar el servidor con `npx expo start --clear`.

## Iniciar el proyecto

El proyecto usa `expo-dev-client`, así que se ejecuta como **development build** (una app propia instalada en el emulador o dispositivo), no dentro de Expo Go.

### Primera vez: compilar e instalar la app

Con el emulador abierto o el dispositivo conectado:

```bash
npm run android   # compila e instala la app en Android
npm run ios       # solo en macOS
```

Este paso genera la carpeta nativa (`android/` o `ios/`), tarda varios minutos y deja el servidor de desarrollo corriendo. Solo hay que repetirlo si se agrega una dependencia con código nativo.

### Día a día

Con la app ya instalada, basta con levantar el servidor y abrirla:

```bash
npm start
```

En la terminal: `a` abre en Android, `r` recarga, `m` abre el menú de desarrollo.

### Alternativa con Expo Go

```bash
npx expo start --go
```

Solo funciona si la versión de Expo Go instalada en el teléfono soporta el SDK 57. Si muestra "Project is incompatible with this version of Expo Go", usar la development build.

## Scripts

| Comando                        | Qué hace                                                |
| ------------------------------ | ------------------------------------------------------- |
| `npm start`                    | Servidor de desarrollo (Metro)                          |
| `npm run android`              | Compila e instala la app en Android                     |
| `npm run ios`                  | Compila e instala la app en iOS (macOS)                 |
| `npm run lint`                 | ESLint, incluidas las reglas de frontera entre dominios |
| `npm run format`               | Formatea el código con Prettier                         |
| `npm run format:check`         | Comprueba el formato sin modificar archivos             |
| `npm run typecheck`            | Verifica tipos de TypeScript                            |
| `npm test -- --ci --runInBand` | Ejecuta los tests como lo hace CI                       |

`npm run web` existe en `package.json`, pero la web no está configurada (faltan `react-dom` y `react-native-web`).

## CI/CD

GitHub Actions automatiza las comprobaciones y los builds de Expo:

- **CI** (`.github/workflows/ci.yml`) se ejecuta en cada pull request y en cada push a `Develop` o `main`. Instala dependencias de forma reproducible y valida lint, formato, tipos y tests.
- **CD** (`.github/workflows/eas-build.yml`) crea un build EAS de **preview Android** al integrar en `Develop`, y uno de **producción Android** al integrar en `main`. También puede ejecutarse manualmente desde la pestaña **Actions**, escogiendo plataforma y perfil.

### Configuración única de CD

1. Crear una cuenta/proyecto en [Expo](https://expo.dev/) con acceso al proyecto `vetconecta-mobile`.
2. Generar un token personal de Expo y guardarlo en GitHub: **Settings → Secrets and variables → Actions → New repository secret**, con el nombre `EXPO_TOKEN`.
3. Si se usan notificaciones Android, subir `google-services.json` como variable de entorno de tipo **file** en EAS con el nombre `GOOGLE_SERVICES_JSON`. No se sube al repositorio.
4. En GitHub, proteger `Develop` y `main`: exigir el check **Lint, tipos y tests** antes del merge y bloquear pushes directos a `main`.

Los builds terminados y sus enlaces de instalación se consultan en el dashboard de Expo. La subida a Google Play o App Store queda separada y debe hacerse tras aprobar un build de producción, usando `eas submit`; así no se publica una versión por cada merge.

## Sesión y manejo de errores HTTP

Todo pasa por `src/core/api`: los repositorios no manejan tokens ni códigos de estado.

- **401 de una petición con token:** el backend no tiene refresh token y el JWT dura 15 minutos. `httpClient` borra la sesión local (tokens, usuario y caché) y la app vuelve al login. Si llegan varios 401 a la vez, la sesión se cierra una sola vez.
- **401 sin token** (por ejemplo, login con contraseña incorrecta): no cierra nada; lo maneja el repositorio.
- **403:** el dueño tiene sesión, pero no permiso. No cierra la sesión ni dice "tu sesión expiró".
- **`toHttpError`** devuelve un `HttpError` con `kind` (`network`, `timeout`, `unauthorized`, `forbidden`, `notFound`, `conflict`, `unprocessableEntity`, `server`, `unknown`) e `isRetryable`, para que la pantalla pueda ofrecer "Reintentar" solo cuando tiene sentido.

**Pendiente en el backend:** refresh token o un JWT más largo (ver [docs/API.md](docs/API.md)).

## Crear contraseña con el código del correo

Cuando la clínica registra a un dueño, el backend le envía un correo con un **código de 6 dígitos** y un enlace que abre la app:

```
vetconecta://crear-contrasena?email=dueno%40correo.cl
```

El enlace abre la pantalla **Crea tu contraseña** (`CreatePasswordScreen`) con el correo ya escrito. El dueño escribe el código, elige su contraseña y vuelve al **login de siempre** con el correo precargado. La app no inicia sesión sola. La configuración del enlace está en `src/core/navigation/linking.ts`.

- **Probar en el emulador Android:** `adb shell am start -a android.intent.action.VIEW -d "vetconecta://crear-contrasena?email=dueno%40correo.cl"`.
- **Con datos mock** (`EXPO_PUBLIC_USE_MOCKS=true`; contra la API real esta pantalla responde que la función no está disponible): `123456` es un código válido y `000000` uno vencido. Cualquier otro código es incorrecto.
- **El esquema `vetconecta://` es nativo:** después de cambiarlo hay que recompilar la app (`npx expo prebuild` y `npm run android`). Con Expo Go el enlace es `exp://<ip>:8081/--/crear-contrasena?...`.
- **Gmail y otros clientes de correo pueden no abrir enlaces `vetconecta://`.** Lo recomendado es que el correo apunte a una página `https://` que redirija a la app, o configurar App Links / Universal Links en ese dominio. La app ya acepta el prefijo `https://app.vetconecta.com`, pero falta publicar `assetlinks.json` y `apple-app-site-association`.

**Pendiente en el backend:** ningún microservicio implementa todavía este flujo, así que con la API real la pantalla está deshabilitada. La propuesta de contrato es `POST /v1/auth/set-password` (ruta pública en el api-gateway) con `{ email, code, password }`, que responde `204`. Los errores que espera son: `400`/`422` para un código incorrecto, `410` para un código vencido y `409` si la cuenta ya tiene contraseña. El backend también tiene que generar el código, enviarlo por correo (notifications-service) y darle una fecha de vencimiento.

## Problemas comunes

- **`Cannot find module 'babel-preset-expo'`** o módulos faltantes tras `npm install`: algunas versiones de npm no instalan todas las dependencias transitivas. Borrar `node_modules` y `package-lock.json` y volver a correr `npm install`, o instalar el paquete faltante con `npx expo install <paquete>`.
- **`npm run lint` falla con `Cannot find module 'eslint-plugin-boundaries'`**: faltan dependencias de desarrollo. Correr `npm install`.
- **Cambios que no se reflejan** (variables de entorno, configuración de Babel o NativeWind): `npx expo start --clear`.

## Convención Git

### Evolución del flujo

**Modalidad inicial:** cada integrante trabajaba en su propia rama personal y se traían los cambios entre ramas directamente (rama ↔ rama), sin una rama de integración común.

**Modalidad vigente:** se incorpora una rama `develop` como punto único de integración. `main` queda reservado para el producto final.

### Ramas

- **main** — Producto final. Intocable durante el desarrollo. Solo recibe código estable al cierre del sprint. Nunca se trabaja directo sobre ella.
- **develop** — Rama de integración. Punto de encuentro del trabajo de todos; es la fuente de verdad del estado actual del equipo.
- **Ramas personales** (`NicoArriagada`, `BenjaCantero`, `RicardoGarces`) — Cada integrante trabaja en la suya y resuelve ahí sus tareas asignadas.

### Ciclo de trabajo

**Antes de empezar / retomar** — traer lo último integrado a tu rama:

    git fetch origin
    git merge origin/develop

**Al terminar una tarea** — commitearla (un commit por tarea) y llevarla a `develop`:

    git add <archivos de la tarea>     # selectivo: solo lo de esa tarea
    git commit -m "feat(B5): ..."
    git checkout develop
    git pull
    git merge <tu-rama-personal>
    git push origin develop
    git checkout <tu-rama-personal>

Luego **avisar al equipo** que `develop` se actualizó, para que los demás la integren a sus ramas.

**Regla de oro:** sincronizar seguido. Mientras más tiempo pasa sin subir a `develop` ni bajar de ella, más grande y difícil es el merge posterior.

### Convención de commits

**Un commit por tarea específica.** Aunque una sesión abarque varias tareas, cada una se commitea por separado usando `git add` selectivo. Así el historial deja claro qué commit resolvió qué.

Formato (Conventional Commits):

    <tipo>(<código-tarea>): <descripción breve, en minúscula, sin punto final>

Tipos: `feat` (funcionalidad), `fix` (corrección), `docs` (documentación), `refactor`, `chore`, `test`.

Ejemplos:

    feat(B2): agregar caso de uso usePets sobre el servicio GET de mascotas
    feat(B3): agregar servicio de lectura del carnet y eventos clínicos
    feat(B5): manejo de estados de carga, error y respuesta vacía en GET
    fix(C1): ajustar pantallas de bienvenida, login y recuperar acceso
    docs(A3): documentar flujo de ramas y convenciones del equipo

### Cierre de sprint

Al final del sprint, `develop` se fusiona a `main`, que queda con el producto integrado y estable, listo para entregar.

## Notificaciones push (FCM / APNs)

La app recibe recordatorios de citas y controles con [`expo-notifications`](https://docs.expo.dev/versions/v57.0.0/sdk/notifications/). El backend (Web H1) los envía por **Firebase Cloud Messaging** usando el **mismo proyecto de Firebase** que la app.

> **No subir credenciales al repositorio.** `google-services.json`, `GoogleService-Info.plist`, las claves `.p8` y las cuentas de servicio de Firebase están en `.gitignore`. Se comparten por el canal privado del equipo.

### Configuración (una vez por integrante)

1. Pedir a Web H1 acceso como miembro del proyecto de Firebase.
2. **Android:** en Firebase → _Configuración del proyecto_ → _Tus apps_, la app Android debe estar registrada con el package `com.anonymous.vetconectamobile` (el de `app.json`). Descargar `google-services.json` y dejarlo en la **raíz del repo**.
3. Instalar la librería (solo la primera vez que se integra esta rama):

   ```bash
   npx expo install expo-notifications
   ```

4. Compilar la development build (las push **no funcionan en Expo Go** en Android):

   ```bash
   npm run android
   ```

   Si falta `google-services.json`, la app compila igual pero sin push (lo avisa `app.config.js`).

### iOS (solo si el equipo tiene cuenta de Apple Developer pagada)

- En Apple Developer → _Keys_, crear una clave con **Apple Push Notifications service (APNs)** y descargar el `.p8` (se descarga una sola vez). Anotar el _Key ID_ y el _Team ID_.
- Registrar la app iOS en Firebase con el bundle `com.anonymous.vetconectamobile` y cargar la clave `.p8` en _Cloud Messaging → Configuración de apps de Apple_.
- **Limitación conocida:** con `expo-notifications`, iOS entrega un token de **APNs**, no de FCM. La consola de Firebase solo envía a tokens de FCM, así que en iOS el envío de prueba debe hacerse con APNs directo. La app informa al backend el tipo de token (`proveedor: 'fcm' | 'apns'`).

### Probar desde la consola de Firebase

1. Abrir la app, iniciar sesión y aceptar el permiso. En la consola de Metro aparece:

   ```
   [push] Token android del dispositivo:
   <token>
   ```

2. En Firebase → _Messaging_ → nueva campaña de _Notificaciones_: escribir título y texto.
3. En _Opciones adicionales_: canal de Android `recordatorios` y, en _Datos personalizados_, la clave `citaId` con el id de una cita (con los mocks: `cita-005`).
4. Volver al primer paso → _Enviar mensaje de prueba_ → pegar el token.

| Estado de la app                       | Qué debe pasar                                                           |
| -------------------------------------- | ------------------------------------------------------------------------ |
| Abierta                                | Aparece el banner del sistema                                            |
| En segundo plano                       | Aparece en la bandeja; al tocarla abre _Mis citas_ con la cita destacada |
| Cerrada (deslizada fuera de recientes) | Igual que en segundo plano; si no hay sesión, primero pide login         |

Sin `citaId`, al tocar se abre la pestaña _Avisos_ (centro de notificaciones). No usar _Forzar detención_ para probar "cerrada": Android no entrega notificaciones a una app detenida a la fuerza hasta que se abra de nuevo.
