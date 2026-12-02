# Mejora visual de la app autenticada y mensajes sin conexión

Aprobado el 2026-12-02. Objetivo: que las pantallas no se vean vacías, llevando
la identidad del login (degradé morado con ondas) a toda la app y dando a los
estados vacíos, de error y sin conexión un diseño ilustrado.

## Componentes compartidos (`src/shared/components`)

- `BrandGradient`: degradé `gradientStart → gradientEnd` con ondas SVG. Lo usa
  `AuthGradient` (el login no cambia visualmente).
- `ScreenHeader`: fondo `BrandGradient`, título blanco, subtítulo opcional,
  botones translúcidos blancos (campana y acción extra). Admite `children`
  (p. ej. el selector de mascotas) dentro del degradé. El contenido de la
  pantalla se monta encima con bordes superiores redondeados de 28.
- `PetAvatar`: ícono de perro o gato (`MaterialCommunityIcons`) según
  `species`, con un color de la paleta elegido de forma estable a partir del
  nombre (`petColor(name)`). Si hay foto, se muestra la foto.
- `Illustration`: SVG propios con `kind` = `noAppointments`,
  `noNotifications`, `noPets`, `noRecords`, `offline`, `error`. Decorativos
  (ocultos para lectores de pantalla).
- `EmptyState`: ilustración, título, texto y botón opcional.
- `OfflineScreen`: logo de la app en un círculo con degradé y nube tachada,
  "Estás sin conexión", texto amable y "Reintentar".

## Sin conexión

- `QueryState`: con un error de red (`SinConexionError` o un error sin
  respuesta HTTP) muestra `OfflineScreen`; con otro error, `EmptyState` con
  la ilustración `error`. Su API no cambia.
- `OfflineBanner`: tarjeta con ícono en círculo, "Sin conexión" en negrita y
  la fecha de actualización en la segunda línea.

## Pantallas

- Inicio: encabezado de marca con "Hola, <nombre>" y el selector de mascotas;
  ficha de la mascota activa (raza, edad, peso, próximo control); la tarjeta
  punteada pasa a `EmptyState` con `noAppointments`.
- Mascotas, Citas, Avisos, Perfil, Carnet, Detalle y Reservar: encabezado de
  marca y `EmptyState` donde hoy hay texto suelto. En Avisos se ocultan las
  pestañas y "Marcar todos como leídos" mientras no haya avisos.
- El flujo de autenticación no cambia.

## Restricciones

Sin dependencias nuevas, sin cambios de lógica, repositorios ni navegación.
Contraste AA, objetivos táctiles de 48 o más.

## Verificación

Tests de `petColor`, de `QueryState` (sin conexión y error) y de
`EmptyState`; typecheck, lint y la suite completa; capturas en el teléfono
con y sin conexión.
