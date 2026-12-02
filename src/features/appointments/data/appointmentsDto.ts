// Responsabilidad: tipos de la API de citas (capa DATA).

// --- API real (scheduling-service) ------------------------------------------

export type ApiAppointmentStatus = 'booked' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';

// Cita tal como la devuelven GET /v1/scheduling/appointments/me,
// POST /v1/scheduling/appointments y PATCH .../:id/cancel.
export interface ApiAppointmentDto {
  id: string;
  petId: string;
  clientId: string;
  vetUserId: string;
  specialtyId: string;
  startTime: string; // ISO 8601
  endTime: string; // ISO 8601
  status: ApiAppointmentStatus | string;
  channel?: string;
  cancelledAt?: string | null;
}

export interface PaginatedDto<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// --- Datos de ejemplo (solo ENV.USE_MOCKS) ------------------------------------
// Forma previa del contrato, que conservan los mocks de citas y calificaciones.
// No existe endpoint de calificaciones en el backend.

export interface AppointmentRatingDto {
  estrellas: number;
  comentario?: string | null;
}

export interface AppointmentDto {
  id: string;
  id_mascota: string;
  fecha: string;
  motivo: string;
  estado: string;
  veterinario: string;

  // Indica si la cita ya fue calificada.
  calificada?: boolean;

  // Información de la calificación registrada.
  calificacion?: AppointmentRatingDto | null;
}
