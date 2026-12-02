# Integración con la API de VETCONECTA

La app móvil consume únicamente el **api-gateway** de VETCONECTA:
`https://api-vetconecta.inf.uct.cl` (Swagger en `/docs`). Las rutas están en
`src/core/api/endpoints.ts`. Todo lo descrito aquí se verificó contra el gateway
desplegado y contra el código del repositorio VETCONECTA el 2026-12-02.

## Cobertura por funcionalidad

| Funcionalidad                         | Endpoint                                                        | Estado                                                      |
| ------------------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------- |
| Iniciar sesión                        | `POST /v1/auth/login`                                           | Funciona (con correo)                                       |
| Perfil del dueño                      | `GET /v1/clients/me`                                            | Funciona                                                    |
| Editar contacto                       | `PATCH /v1/clients/me` `{ email, phone }`                       | Conectado; no probado en producción para no modificar datos |
| Mis mascotas                          | `GET /v1/clients/me/pets`                                       | Funciona                                                    |
| Carnet e historial                    | `GET /v1/clinical/pets/:petId/carnet`                           | Funciona                                                    |
| Especialidades                        | `GET /v1/catalog/specialties`                                   | Funciona                                                    |
| Veterinarios                          | `GET /v1/catalog/vets?specialtyId=`                             | Funciona                                                    |
| Teléfono de emergencia                | `GET /v1/catalog/clinic/contact`                                | Funciona (con token)                                        |
| Disponibilidad                        | `GET /v1/scheduling/availability?specialtyId=&vetId=&from=&to=` | Funciona                                                    |
| Reservar hora                         | `POST /v1/scheduling/appointments`                              | Implementado; el backend responde **403** (ver 1)           |
| Mis citas                             | `GET /v1/scheduling/appointments/me`                            | Implementado; el backend responde **403** (ver 1)           |
| Cancelar cita                         | `PATCH /v1/scheduling/appointments/:id/cancel`                  | Implementado; depende de 1                                  |
| Registro                              | `POST /v1/auth/register`                                        | Oculto: el endpoint es un stub (ver 4)                      |
| Recuperar, crear o cambiar contraseña | —                                                               | Oculto: no hay endpoint (ver 5)                             |
| Calificar cita                        | —                                                               | Oculto: no hay endpoint (ver 6)                             |
| Registrar token push                  | —                                                               | No se envía: no hay endpoint (ver 7)                        |
| Centro de avisos                      | —                                                               | Lista vacía: no hay endpoint (ver 7)                        |
| Recordatorios de medicación           | —                                                               | Oculto: no existe en el backend                             |

"Oculto" significa que con la API real la app no muestra el punto de entrada y
el repositorio responde con un error claro. Con `EXPO_PUBLIC_USE_MOCKS=true`
todas estas funciones se pueden ver con datos de ejemplo. Las banderas están en
`src/core/config/features.ts`.

## Decisiones de la app

- **Sin refresh token.** Un 401 con token cierra la sesión y vuelve al login.
- **No se usa `GET /v1/auth/me`.** Hoy responde `email: ""` y sin `clientId`. El perfil sale de `GET /v1/clients/me`.
- **Solo dueños.** Si el login responde un rol distinto de `owner`, la app no entra.
- **Nombres del catálogo.** Las especialidades vienen en inglés y la app las traduce. El veterinario del carnet y de las citas se resuelve con `GET /v1/catalog/vets` (el id es `userId`).
- **Horas.** La disponibilidad se muestra con la hora local de la clínica que viene en `startTime` (`-03:00`), y ese mismo `startTime` se envía al reservar.
- **Mascota.** El peso y el próximo control se toman del carnet. Esterilización no existe en el backend y se muestra como no registrada.
- **Mis citas con 403.** La pantalla muestra "Mis citas no está disponible" y el inicio sigue funcionando.

## Pendientes en el backend (VETCONECTA)

Ordenados por impacto en la app.

### 1. Incluir `clientId` en el JWT (bloqueante)

`auth-service/src/modules/auth/services/auth.service.ts`, método `login`: el
payload firmado solo tiene `sub`, `email` y `role`. `JwtPayload` ya declara
`clientId?` y scheduling lo exige (BR-8). Sin él:

- `GET /v1/scheduling/appointments/me` responde `403 "El usuario no tiene un client_id asociado (BR-8)"`.
- `POST /v1/scheduling/appointments` responde `403 "La mascota no pertenece a tu cuenta (BR-8)"`.

Propuesta: si `role === 'owner'`, buscar el cliente por `userId` en
clients-pets-service y firmar `clientId`. Hace falta una ruta interna, por ejemplo
`GET /internal/clients/by-user/:userId`, porque hoy la interna solo expone pets.
Conviene devolver también `clientId` en la respuesta del login.

### 2. Login con RUT roto

El mismo `login` resuelve el RUT llamando a `${clientsServiceUrl}/v1/clients/id/:rut`,
ruta que no existe en clients-pets-service (sus rutas son `''`, `me`, `me/pets` y
`:id`). Con un RUT siempre responde 401. Se arregla con una ruta interna de
búsqueda por RUT. La app hoy pide correo; cuando esto funcione puede aceptar RUT.

### 3. TTL del JWT

`auth.module.ts` firma con `expiresIn: '15m'` y no hay refresh. El dueño debe
volver a iniciar sesión cada 15 minutos. Opciones: subir a 1 h o más, o
implementar `POST /v1/auth/refresh` con refresh token.

### 4. Registro

`POST /v1/auth/register` devuelve un mensaje de ejemplo y no crea la cuenta.
Si las cuentas las crea la clínica (`POST /v1/clients`, roles reception/admin),
basta con confirmarlo y la app deja el registro oculto.

### 5. Contraseñas

No hay endpoints para recuperar, crear con código ni cambiar la contraseña.
La app ya tiene las pantallas. Contratos propuestos:

- `POST /v1/auth/password-reset` `{ email }`, siempre `204`.
- `POST /v1/auth/set-password` `{ email, code, password }`: `204`; `400` si el código es incorrecto, `410` si venció, `409` si la cuenta ya tiene contraseña.
- `PATCH /v1/auth/me/password` `{ currentPassword, newPassword }`: `204`; `400` si la contraseña actual no coincide (no `401`, para no confundirlo con la sesión vencida).

### 6. Calificaciones

No existe endpoint. Propuesta: `POST /v1/scheduling/appointments/:id/rating`
`{ stars: 1..5, comment? }`, solo para citas `completed`, una vez por cita
(`409` si ya existe), y que `GET .../appointments/me` incluya la calificación.

### 7. Notificaciones

notifications-service solo expone `/internal/reminders`; ya tiene las entidades
`device-token` y `user-notification`, pero ningún controller público. Faltan:

- `POST /v1/notifications/devices` `{ token, platform: 'android'|'ios', provider: 'fcm'|'apns' }`.
- `GET /v1/notifications/me` y `PATCH /v1/notifications/me/read` `{ ids }` para el centro de avisos.

### 8. Menores

- **Contacto público:** el gateway declara pública `GET /v1/catalog/clinic`, pero la ruta real es `/v1/catalog/clinic/contact`, y el controller además usa `JwtHeadersGuard`. Hoy responde 401 sin token. La app lo llama con sesión, así que no bloquea; solo hay que definir si debe ser pública.
- **`GET /v1/auth/me`:** responde `email: ""`, la clave `rol` en vez de `role` y no trae `clientId`.
- **Correo del perfil:** `PATCH /v1/clients/me` cambia el correo del cliente, pero el login usa el correo de `auth.users`. Hay que definir si se sincronizan o si el correo no se edita desde la app.
- **Swagger:** `/docs` no lista las rutas de clients-pets-service (`/v1/clients`, `/v1/pets`), aunque funcionan.
- **Esterilización y peso:** la mascota no tiene `sterilized` ni `weightKg`. La app toma el peso del carnet; la esterilización no se puede mostrar.

## Verificación manual

```bash
BASE=https://api-vetconecta.inf.uct.cl
# Usar una cuenta de prueba; no dejar credenciales en el repositorio.
TOK=$(curl -s -X POST $BASE/v1/auth/login -H 'Content-Type: application/json' \
  -d "{\"identifier\":\"$VET_TEST_EMAIL\",\"password\":\"$VET_TEST_PASSWORD\"}" \
  | node -pe 'JSON.parse(require("fs").readFileSync(0)).accessToken')

curl -s $BASE/v1/clients/me -H "Authorization: Bearer $TOK"
curl -s $BASE/v1/clients/me/pets -H "Authorization: Bearer $TOK"
curl -s $BASE/v1/catalog/specialties -H "Authorization: Bearer $TOK"
curl -s $BASE/v1/scheduling/appointments/me -H "Authorization: Bearer $TOK"   # hoy 403
```

Después: `npm run typecheck && npm run lint && npm test -- --ci --runInBand`.
