// Responsabilidad: tipos request/response de la API de reservas (capa DATA).
// POST /v1/scheduling/appointments y PATCH /v1/scheduling/appointments/:id/cancel
// responden una cita (`ApiAppointmentDto`).

export interface BookingRequestDto {
  petId: string;
  vetUserId: string;
  specialtyId: string;
  // ISO 8601 con zona horaria, p. ej. "2026-12-10T09:00:00-03:00".
  startTime: string;
}

// Cuerpo de error común del gateway y los microservicios.
export interface ApiErrorDto {
  statusCode?: number;
  error?: string;
  message?: string | string[];
}
