// Responsabilidad: constantes con las rutas de la API externa (capa CORE).
// Único lugar donde se escriben paths literales del backend.
//
// Todas las rutas pasan por el api-gateway de VETCONECTA (ENV.API_BASE_URL), que
// valida el JWT y reenvía a cada microservicio según el prefijo /v1/<servicio>.
// Solo se declaran rutas que existen hoy en el gateway; ver docs/API.md para las
// funciones que aún no tienen endpoint.

export const ENDPOINTS = {
  AUTH: {
    LOGIN: '/v1/auth/login',
  },
  CLIENTS: {
    ME: '/v1/clients/me',
  },
  PETS: {
    MY_PETS: '/v1/clients/me/pets',
    DETAIL: (petId: string) => `/v1/pets/${petId}`,
  },
  CLINICAL: {
    CARNET: (petId: string) => `/v1/clinical/pets/${petId}/carnet`,
  },
  CATALOG: {
    SPECIALTIES: '/v1/catalog/specialties',
    VETS: '/v1/catalog/vets',
    // Público: no exige token.
    CLINIC_CONTACT: '/v1/catalog/clinic/contact',
  },
  SCHEDULING: {
    AVAILABILITY: '/v1/scheduling/availability',
    APPOINTMENTS: '/v1/scheduling/appointments',
    MY_APPOINTMENTS: '/v1/scheduling/appointments/me',
    CANCEL: (appointmentId: string) => `/v1/scheduling/appointments/${appointmentId}/cancel`,
  },
} as const;
