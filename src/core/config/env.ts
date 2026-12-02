// Responsabilidad: configuración de entorno (capa CORE).
// Centraliza baseURL y demás variables de entorno para no hardcodear
// valores en el resto de la app.

export const ENV = {
  // api-gateway de VETCONECTA. Es remoto y HTTPS: sirve igual en Android, iOS y web.
  API_BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL ?? 'https://api-vetconecta.inf.uct.cl',
  API_TIMEOUT_MS: 15000,
  // Por defecto la app usa la API real. EXPO_PUBLIC_USE_MOCKS=true sirve datos de
  // ejemplo para demos o mientras alguna ruta del backend no responde.
  USE_MOCKS: process.env.EXPO_PUBLIC_USE_MOCKS === 'true',
  // Teléfono de respaldo para la tarjeta de emergencia, si no se puede leer el
  // contacto de la clínica desde la API.
  EMERGENCY_PHONE: process.env.EXPO_PUBLIC_EMERGENCY_PHONE ?? '+56912345678',
};
