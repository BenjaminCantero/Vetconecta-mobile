// Contrato real de GET /v1/scheduling/appointments/me: paginación { data, meta },
// estados del backend, nombres desde el catálogo y aviso ante el 403 (BR-8).

import { AxiosError, type AxiosResponse } from 'axios';

import { ENDPOINTS } from '../../../../core/api/endpoints';
import { httpClient } from '../../../../core/api/httpClient';
import type { ApiAppointmentDto } from '../appointmentsDto';
import {
  APPOINTMENTS_UNAVAILABLE_NOTICE,
  appointmentsRepository,
  canRateAppointment,
  fromApiAppointment,
} from '../appointmentsRepository';

jest.mock('../../../../core/config/env', () => ({
  ENV: { API_BASE_URL: 'http://test', API_TIMEOUT_MS: 1000, USE_MOCKS: false },
}));

jest.mock('../../../../core/api/httpClient', () => ({
  httpClient: { get: jest.fn() },
}));

// Sin sesión cachedRead llama directo al fetcher.
jest.mock('../../../../core/storage/sessionStorage', () => ({
  getCurrentAccountId: jest.fn().mockResolvedValue(null),
}));

jest.mock('../../../../core/catalog/catalogRepository', () => ({
  catalogRepository: {
    getSpecialtyNames: jest.fn().mockResolvedValue(new Map([['esp-1', 'Medicina general']])),
    getVeterinarianNames: jest.fn().mockResolvedValue(new Map([['vet-1', 'Vet One']])),
  },
}));

const get = httpClient.get as jest.Mock;

function dto(overrides: Partial<ApiAppointmentDto> = {}): ApiAppointmentDto {
  return {
    id: 'cita-1',
    petId: 'pet-1',
    clientId: 'client-1',
    vetUserId: 'vet-1',
    specialtyId: 'esp-1',
    startTime: '2026-12-10T12:00:00.000Z',
    endTime: '2026-12-10T12:30:00.000Z',
    status: 'booked',
    ...overrides,
  };
}

function page(items: ApiAppointmentDto[], pageNumber: number, totalPages: number) {
  return {
    data: {
      data: items,
      meta: { total: items.length, page: pageNumber, limit: 50, totalPages },
    },
  };
}

beforeEach(() => {
  get.mockReset();
});

describe('fromApiAppointment', () => {
  it.each([
    ['booked', 'reservada'],
    ['confirmed', 'confirmada'],
    ['completed', 'completada'],
    ['cancelled', 'cancelada'],
    ['no_show', 'no_asistio'],
    ['otro', 'pendiente'],
  ])('estado %s → %s', (status, expected) => {
    expect(fromApiAppointment(dto({ status })).status).toBe(expected);
  });

  it('usa nombres del catálogo y cae a textos genéricos', () => {
    const names = {
      specialties: new Map([['esp-1', 'Medicina general']]),
      vets: new Map([['vet-1', 'Vet One']]),
    };

    expect(fromApiAppointment(dto(), names)).toMatchObject({
      reason: 'Medicina general',
      specialty: 'Medicina general',
      veterinarian: 'Vet One',
      date: '2026-12-10T12:00:00.000Z',
    });
    expect(fromApiAppointment(dto({ vetUserId: 'x', specialtyId: 'y' }), names)).toMatchObject({
      reason: 'Consulta veterinaria',
      veterinarian: 'Veterinario de la clínica',
    });
  });

  it('las citas reales no se ofrecen para calificar', () => {
    expect(canRateAppointment(fromApiAppointment(dto({ status: 'completed' })))).toBe(false);
  });
});

describe('appointmentsRepository.getAppointmentsSnapshot (API)', () => {
  it('recorre todas las páginas con limit 50', async () => {
    get
      .mockResolvedValueOnce(page([dto({ id: 'a' })], 1, 2))
      .mockResolvedValueOnce(page([dto({ id: 'b' })], 2, 2));

    const snapshot = await appointmentsRepository.getAppointmentsSnapshot();

    expect(snapshot.appointments.map((item) => item.id)).toEqual(['a', 'b']);
    expect(get).toHaveBeenNthCalledWith(1, ENDPOINTS.SCHEDULING.MY_APPOINTMENTS, {
      params: { page: 1, limit: 50 },
    });
    expect(get).toHaveBeenNthCalledWith(2, ENDPOINTS.SCHEDULING.MY_APPOINTMENTS, {
      params: { page: 2, limit: 50 },
    });
  });

  it('403 (sin client_id): devuelve lista vacía con aviso en vez de error', async () => {
    get.mockRejectedValue(
      new AxiosError('forbidden', '403', undefined, undefined, { status: 403 } as AxiosResponse),
    );

    await expect(appointmentsRepository.getAppointmentsSnapshot()).resolves.toEqual({
      appointments: [],
      isOffline: false,
      updatedAt: null,
      notice: APPOINTMENTS_UNAVAILABLE_NOTICE,
    });
  });
});
