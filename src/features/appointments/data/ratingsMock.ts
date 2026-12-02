// Responsabilidad: calificaciones simuladas (capa DATA, solo ENV.USE_MOCKS).
// El backend no tiene endpoint de calificaciones: este módulo guarda la
// calificación en la cita mock en memoria y responde como lo haría la API.

import type { AppointmentRating } from '../domain/Appointment';
import { appointmentsMock } from './appointmentsMock';

export type MockRatingResult = 'ok' | 'not-found' | 'already-rated' | 'not-completed';

const COMPLETED = ['realizada', 'completada'];

export async function saveMockRating(
  appointmentId: string,
  rating: AppointmentRating,
): Promise<MockRatingResult> {
  const appointment = appointmentsMock.find((item) => item.id === appointmentId);

  if (!appointment) return 'not-found';
  if (appointment.calificada || appointment.calificacion) return 'already-rated';
  if (!COMPLETED.includes(appointment.estado)) return 'not-completed';

  appointment.calificada = true;
  appointment.calificacion = rating;
  return 'ok';
}
