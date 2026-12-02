// Pruebas unitarias de bookingRepository (D2) con respuestas HTTP simuladas:
// 201, 409, 400, 401, 403 y sin red, más el bloqueo de envíos duplicados y la
// cancelación con PATCH, contra el contrato de scheduling-service.

import { AxiosError, type AxiosResponse } from 'axios';

import { ENDPOINTS } from '../../../../core/api/endpoints';
import { httpClient } from '../../../../core/api/httpClient';
import { isOnline } from '../../../../core/network/connectivity';
import {
  HoraNoDisponibleError,
  ReservaInvalidaError,
  SinConexionError,
} from '../../domain/bookingErrors';
import type { BookingRequest } from '../../domain/useBookAppointment';
import type { ApiAppointmentDto } from '../appointmentsDto';
import { bookingRepository } from '../bookingRepository';

jest.mock('../../../../core/config/env', () => ({
  ENV: { API_BASE_URL: 'http://test', API_TIMEOUT_MS: 1000, USE_MOCKS: false },
}));

jest.mock('../../../../core/api/httpClient', () => ({
  httpClient: { post: jest.fn(), patch: jest.fn() },
}));

jest.mock('../../../../core/network/connectivity', () => ({
  isOnline: jest.fn(),
}));

jest.mock('../../../../core/catalog/catalogRepository', () => ({
  catalogRepository: {
    getSpecialtyNames: jest.fn().mockResolvedValue(new Map([['esp-1', 'Medicina general']])),
    getVeterinarianNames: jest.fn().mockResolvedValue(new Map([['vet-1', 'Vet One']])),
  },
}));

const post = httpClient.post as jest.Mock;
const patch = httpClient.patch as jest.Mock;
const online = isOnline as jest.Mock;

const request: BookingRequest = {
  petId: 'pet-1',
  veterinarianId: 'vet-1',
  specialtyId: 'esp-1',
  date: '2026-12-10',
  hour: '09:00',
  startTime: '2026-12-10T09:00:00-03:00',
};

const bookedDto: ApiAppointmentDto = {
  id: 'cita-1',
  petId: 'pet-1',
  clientId: 'client-1',
  vetUserId: 'vet-1',
  specialtyId: 'esp-1',
  startTime: '2026-12-10T12:00:00.000Z',
  endTime: '2026-12-10T12:30:00.000Z',
  status: 'booked',
  channel: 'app',
  cancelledAt: null,
};

function httpError(status: number, data?: unknown): AxiosError {
  return new AxiosError('error', String(status), undefined, undefined, {
    status,
    data,
  } as AxiosResponse);
}

beforeEach(() => {
  jest.clearAllMocks();
  online.mockResolvedValue(true);
});

describe('bookingRepository.reserve', () => {
  it('201: envía el contrato del backend y devuelve la cita reservada', async () => {
    post.mockResolvedValue({ status: 201, data: bookedDto });

    const appointment = await bookingRepository.reserve(request);

    expect(post).toHaveBeenCalledWith(ENDPOINTS.SCHEDULING.APPOINTMENTS, {
      petId: 'pet-1',
      vetUserId: 'vet-1',
      specialtyId: 'esp-1',
      startTime: '2026-12-10T09:00:00-03:00',
    });
    expect(appointment).toMatchObject({
      id: 'cita-1',
      status: 'reservada',
      veterinarian: 'Vet One',
      specialty: 'Medicina general',
      date: bookedDto.startTime,
    });
  });

  it('409: lanza HoraNoDisponibleError', async () => {
    post.mockRejectedValue(httpError(409));

    await expect(bookingRepository.reserve(request)).rejects.toBeInstanceOf(HoraNoDisponibleError);
  });

  it('400: lanza ReservaInvalidaError con el mensaje del backend', async () => {
    post.mockRejectedValue(httpError(400, { statusCode: 400, message: ['La fecha ya pasó.'] }));

    const promise = bookingRepository.reserve(request);

    await expect(promise).rejects.toBeInstanceOf(ReservaInvalidaError);
    await expect(promise).rejects.toThrow('La fecha ya pasó.');
  });

  it('400 sin cuerpo: usa el mensaje por defecto', async () => {
    post.mockRejectedValue(httpError(400));

    await expect(bookingRepository.reserve(request)).rejects.toThrow(
      'Revisa los datos de la reserva e inténtalo de nuevo.',
    );
  });

  it('401: devuelve un mensaje de sesión expirada', async () => {
    post.mockRejectedValue(httpError(401));

    await expect(bookingRepository.reserve(request)).rejects.toThrow(
      'Tu sesión expiró. Vuelve a iniciar sesión para reservar tu hora.',
    );
  });

  it('403 (BR-8): explica que la cuenta aún no puede reservar', async () => {
    post.mockRejectedValue(
      httpError(403, { message: 'La mascota no pertenece a tu cuenta (BR-8).' }),
    );

    await expect(bookingRepository.reserve(request)).rejects.toThrow(
      'Tu cuenta aún no puede reservar desde la app. Llama a la clínica para agendar.',
    );
  });

  it('sin red: lanza SinConexionError y no envía nada', async () => {
    online.mockResolvedValue(false);

    await expect(bookingRepository.reserve(request)).rejects.toBeInstanceOf(SinConexionError);
    expect(post).not.toHaveBeenCalled();
  });

  it('bloquea un segundo envío mientras el primero está en curso', async () => {
    let resolvePost: (value: unknown) => void = () => {};
    post.mockReturnValue(new Promise((resolve) => (resolvePost = resolve)));

    const first = bookingRepository.reserve(request);
    const second = bookingRepository.reserve(request);

    resolvePost({ status: 201, data: bookedDto });

    await expect(first).resolves.toMatchObject({ id: 'cita-1' });
    await expect(second).resolves.toMatchObject({ id: 'cita-1' });
    expect(post).toHaveBeenCalledTimes(1);
  });

  it('permite reservar de nuevo cuando el envío anterior terminó', async () => {
    post.mockRejectedValueOnce(httpError(409));
    post.mockResolvedValueOnce({ status: 201, data: bookedDto });

    await expect(bookingRepository.reserve(request)).rejects.toBeInstanceOf(HoraNoDisponibleError);
    await expect(bookingRepository.reserve(request)).resolves.toMatchObject({ id: 'cita-1' });
    expect(post).toHaveBeenCalledTimes(2);
  });
});

describe('bookingRepository.cancel', () => {
  it('llama a PATCH /v1/scheduling/appointments/:id/cancel sin cuerpo', async () => {
    patch.mockResolvedValue({ status: 200, data: { ...bookedDto, status: 'cancelled' } });

    const appointment = await bookingRepository.cancel('cita-1');

    expect(patch).toHaveBeenCalledWith('/v1/scheduling/appointments/cita-1/cancel');
    expect(appointment.status).toBe('cancelada');
  });

  it('409: la cita ya no se puede cancelar', async () => {
    patch.mockRejectedValue(httpError(409));

    await expect(bookingRepository.cancel('cita-1')).rejects.toThrow(
      'Esta cita ya no se puede cancelar.',
    );
  });

  it('sin red: lanza SinConexionError y no envía nada', async () => {
    online.mockResolvedValue(false);

    await expect(bookingRepository.cancel('cita-1')).rejects.toBeInstanceOf(SinConexionError);
    expect(patch).not.toHaveBeenCalled();
  });
});
