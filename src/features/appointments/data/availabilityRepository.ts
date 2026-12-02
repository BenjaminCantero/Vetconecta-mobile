// Responsabilidad: acceso a disponibilidad (DATA).
//   GET /v1/scheduling/availability?specialtyId=&vetId=&from=YYYY-MM-DD&to=YYYY-MM-DD
// Para un día se pide from = to = fecha. Cada bloque trae su hora con el offset de
// la clínica; la hora visible se toma tal cual de ese texto (no de la zona del
// teléfono) y el startTime se envía sin cambios al reservar.
// En mocks, excluye los horarios ya reservados para el mismo profesional.

import { httpClient } from '../../../core/api/httpClient';
import { ENDPOINTS } from '../../../core/api/endpoints';
import { toHttpError } from '../../../core/api/httpError';
import { catalogRepository } from '../../../core/catalog/catalogRepository';
import { ENV } from '../../../core/config/env';
import type { AvailabilitySlot } from '../domain/useAvailability';
import type { AvailabilitySlotDto } from './availabilityDto';
import { availabilityMock } from './availabilityMock';
import { appointmentsMock } from './appointmentsMock';

export interface AvailabilityQuery {
  petId: string;
  specialty: string; // specialtyId
  veterinarian: string; // userId del veterinario
  date: string; // YYYY-MM-DD
}

const AVAILABILITY_ERROR_MESSAGES = {
  unauthorized: 'Tu sesión expiró. Vuelve a iniciar sesión para ver la disponibilidad.',
  fallback: 'No se pudo cargar la disponibilidad. Inténtalo más tarde.',
};

// Offset de Chile continental usado solo para armar los bloques de ejemplo.
const MOCK_OFFSET = '-03:00';

export function toAvailabilitySlot(dto: AvailabilitySlotDto): AvailabilitySlot | null {
  const hour = dto?.startTime?.slice(11, 16);
  if (!hour || !/^\d{2}:\d{2}$/.test(hour)) return null;
  return { hour, startTime: dto.startTime };
}

async function getMockAvailability(query: AvailabilityQuery): Promise<AvailabilitySlotDto[]> {
  const vets = await catalogRepository.getVeterinarians();
  const selectedVet = vets.find((vet) => vet.id === query.veterinarian);
  const occupiedHours = new Set(
    appointmentsMock
      .filter(
        (appointment) =>
          (appointment.veterinario === query.veterinarian ||
            appointment.veterinario === selectedVet?.name) &&
          appointment.fecha.slice(0, 10) === query.date &&
          appointment.estado !== 'cancelada',
      )
      .map((appointment) => appointment.fecha.slice(11, 16)),
  );
  return availabilityMock.horas
    .filter((hour) => !occupiedHours.has(hour))
    .map((hour) => ({
      startTime: `${query.date}T${hour}:00${MOCK_OFFSET}`,
      endTime: `${query.date}T${hour}:00${MOCK_OFFSET}`,
    }));
}

export const availabilityRepository = {
  async getAvailability(query: AvailabilityQuery): Promise<AvailabilitySlot[]> {
    let slots: AvailabilitySlotDto[];

    if (ENV.USE_MOCKS) {
      slots = await getMockAvailability(query);
    } else {
      try {
        ({ data: slots } = await httpClient.get<AvailabilitySlotDto[]>(
          ENDPOINTS.SCHEDULING.AVAILABILITY,
          {
            params: {
              specialtyId: query.specialty,
              vetId: query.veterinarian,
              from: query.date,
              to: query.date,
            },
          },
        ));
      } catch (error) {
        throw toHttpError(error, AVAILABILITY_ERROR_MESSAGES);
      }
    }

    return (Array.isArray(slots) ? slots : [])
      .filter((slot) => slot?.startTime?.slice(0, 10) === query.date)
      .map(toAvailabilitySlot)
      .filter((slot): slot is AvailabilitySlot => slot !== null);
  },
};
