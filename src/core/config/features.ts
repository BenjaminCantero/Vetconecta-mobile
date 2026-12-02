// Responsabilidad: qué funciones de la app tienen respaldo en la API (capa CORE).
//
// El api-gateway de VETCONECTA todavía no expone endpoints para algunas funciones.
// Con datos mock (ENV.USE_MOCKS) se pueden mostrar; contra la API real se ocultan
// sus puntos de entrada y el repositorio responde con FeatureUnavailableError.
// Cuando el backend publique la ruta, basta con conectar el repositorio y poner
// la bandera en true. Detalle de lo que falta en docs/API.md.

import { ENV } from './env';

export const FEATURES = {
  // POST /v1/auth/register es un stub: no crea cuentas.
  REGISTER: ENV.USE_MOCKS,
  // Sin endpoints de recuperar, crear ni cambiar contraseña.
  PASSWORD_RESET: ENV.USE_MOCKS,
  SET_PASSWORD: ENV.USE_MOCKS,
  CHANGE_PASSWORD: ENV.USE_MOCKS,
  // Sin endpoint de calificaciones.
  RATINGS: ENV.USE_MOCKS,
  // notifications-service no expone rutas públicas (solo /internal/reminders).
  NOTIFICATION_CENTER: ENV.USE_MOCKS,
  PUSH_REGISTRATION: ENV.USE_MOCKS,
  // No existe ningún servicio de recordatorios de medicación.
  MEDICATION_REMINDERS: ENV.USE_MOCKS,
} as const;

export class FeatureUnavailableError extends Error {
  constructor(feature: string) {
    super(`${feature} aún no está disponible. Consulta con tu clínica.`);
    this.name = 'FeatureUnavailableError';
  }
}
