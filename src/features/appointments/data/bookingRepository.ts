// Responsabilidad: escritura de citas (DATA).
//   POST  /v1/scheduling/appointments              { petId, vetUserId, specialtyId, startTime }
//   PATCH /v1/scheduling/appointments/:id/cancel   (sin cuerpo)
//
// Hoy el backend responde 403 (BR-8) porque el JWT no trae clientId; el código ya
// sigue el contrato y funcionará en cuanto el backend lo incluya.

import { isAxiosError } from 'axios';
import { httpClient } from '../../../core/api/httpClient';
import { ENDPOINTS } from '../../../core/api/endpoints';
import { toHttpError } from '../../../core/api/httpError';
import { catalogRepository } from '../../../core/catalog/catalogRepository';
import { ENV } from '../../../core/config/env';
import { isOnline } from '../../../core/network/connectivity';
import type { Appointment } from '../domain/Appointment';
import {
  HoraNoDisponibleError,
  ReservaInvalidaError,
  SinConexionError,
} from '../domain/bookingErrors';
import type { BookingRequest } from '../domain/useBookAppointment';
import type { ApiAppointmentDto, AppointmentDto } from './appointmentsDto';
import { appointmentsMock } from './appointmentsMock';
import { availabilityMock } from './availabilityMock';
import { fromApiAppointment, loadCatalogNames, toAppointment } from './appointmentsRepository';
import type { ApiErrorDto, BookingRequestDto } from './bookingDto';

const RESERVE_ERROR_MESSAGES = {
  unauthorized: 'Tu sesión expiró. Vuelve a iniciar sesión para reservar tu hora.',
  forbidden: 'Tu cuenta aún no puede reservar desde la app. Llama a la clínica para agendar.',
  notFound: 'La mascota, el veterinario o la especialidad ya no están disponibles.',
  fallback: 'No se pudo reservar la hora. Inténtalo más tarde.',
};

const CANCEL_ERROR_MESSAGES = {
  unauthorized: 'Tu sesión expiró. Vuelve a iniciar sesión para cancelar tu cita.',
  forbidden: 'No tienes permiso para cancelar esta cita.',
  notFound: 'La cita ya no existe.',
  conflict: 'Esta cita ya no se puede cancelar.',
  fallback: 'No se pudo cancelar la cita. Inténtalo más tarde.',
};

export function toBookingRequestDto(request: BookingRequest): BookingRequestDto {
  return {
    petId: request.petId,
    vetUserId: request.veterinarianId,
    specialtyId: request.specialtyId,
    startTime: request.startTime,
  };
}

function apiMessage(data: ApiErrorDto | undefined): string | null {
  const message = Array.isArray(data?.message) ? data?.message[0] : data?.message;
  return typeof message === 'string' && message.trim() ? message : null;
}

function toReserveError(error: unknown): Error {
  if (isAxiosError<ApiErrorDto>(error)) {
    const status = error.response?.status;
    if (status === 409) return new HoraNoDisponibleError();
    if (status === 400) {
      const message = apiMessage(error.response?.data);
      return message ? new ReservaInvalidaError(message) : new ReservaInvalidaError();
    }
  }
  return toHttpError(error, RESERVE_ERROR_MESSAGES);
}

function toCancelError(error: unknown): Error {
  if (isAxiosError<ApiErrorDto>(error) && error.response?.status === 400) {
    return new ReservaInvalidaError(
      apiMessage(error.response?.data) ?? 'Esta cita ya no se puede cancelar.',
    );
  }
  return toHttpError(error, CANCEL_ERROR_MESSAGES);
}

async function ensureOnline(): Promise<void> {
  if (!(await isOnline())) throw new SinConexionError();
}

// --- Mock (ENV.USE_MOCKS) -----------------------------------------------------

async function reserveMock(request: BookingRequest): Promise<Appointment> {
  const dateTime = new Date(`${request.date}T${request.hour}:00`);
  if (
    !request.petId ||
    !request.veterinarianId ||
    !request.specialtyId ||
    !/^\d{4}-\d{2}-\d{2}$/.test(request.date) ||
    !/^\d{2}:\d{2}$/.test(request.hour) ||
    !Number.isFinite(dateTime.getTime()) ||
    dateTime.getTime() <= Date.now()
  ) {
    throw new ReservaInvalidaError(
      'Selecciona una mascota, especialidad, veterinario y una fecha futura válida.',
    );
  }

  const [vets, specialties] = await Promise.all([
    catalogRepository.getVeterinarians(request.specialtyId),
    catalogRepository.getSpecialties(),
  ]);
  const veterinarian = vets.find((item) => item.id === request.veterinarianId);
  if (!veterinarian) {
    throw new ReservaInvalidaError('El veterinario no atiende la especialidad seleccionada.');
  }

  if (!availabilityMock.horas.includes(request.hour)) throw new HoraNoDisponibleError();

  const occupied = appointmentsMock.some(
    (appointment) =>
      appointment.estado !== 'cancelada' &&
      (appointment.veterinario === request.veterinarianId ||
        appointment.veterinario === veterinarian.name) &&
      appointment.fecha.slice(0, 10) === request.date &&
      appointment.fecha.slice(11, 16) === request.hour,
  );
  if (occupied) throw new HoraNoDisponibleError();

  const appointment: AppointmentDto = {
    id: `mock-${Date.now()}`,
    id_mascota: request.petId,
    fecha: `${request.date}T${request.hour}:00`,
    motivo: specialties.find((item) => item.id === request.specialtyId)?.name ?? 'Consulta',
    estado: 'reservada',
    veterinario: veterinarian.name,
  };
  appointmentsMock.push(appointment);
  return toAppointment(appointment);
}

function cancelMock(appointmentId: string): Appointment {
  const appointment = appointmentsMock.find((dto) => dto.id === appointmentId);
  if (!appointment) throw new Error(CANCEL_ERROR_MESSAGES.notFound);
  const isFuture = new Date(appointment.fecha).getTime() > Date.now();
  if (!['reservada', 'confirmada'].includes(appointment.estado) || !isFuture) {
    throw new ReservaInvalidaError('Esta cita ya no se puede cancelar.');
  }
  appointment.estado = 'cancelada';
  return toAppointment(appointment);
}

// --- API ------------------------------------------------------------------------

async function sendReservation(request: BookingRequest): Promise<Appointment> {
  await ensureOnline();

  if (ENV.USE_MOCKS) return reserveMock(request);

  let created: ApiAppointmentDto;
  try {
    ({ data: created } = await httpClient.post<ApiAppointmentDto>(
      ENDPOINTS.SCHEDULING.APPOINTMENTS,
      toBookingRequestDto(request),
    ));
  } catch (error) {
    throw toReserveError(error);
  }

  return fromApiAppointment(created, await loadCatalogNames());
}

let pendingReservation: Promise<Appointment> | null = null;

export const bookingRepository = {
  reserve(request: BookingRequest): Promise<Appointment> {
    if (!pendingReservation) {
      pendingReservation = sendReservation(request).finally(() => {
        pendingReservation = null;
      });
    }
    return pendingReservation;
  },

  async cancel(appointmentId: string): Promise<Appointment> {
    await ensureOnline();

    if (ENV.USE_MOCKS) return cancelMock(appointmentId);

    let cancelled: ApiAppointmentDto;
    try {
      ({ data: cancelled } = await httpClient.patch<ApiAppointmentDto>(
        ENDPOINTS.SCHEDULING.CANCEL(appointmentId),
      ));
    } catch (error) {
      throw toCancelError(error);
    }

    return fromApiAppointment(cancelled, await loadCatalogNames());
  },
};
