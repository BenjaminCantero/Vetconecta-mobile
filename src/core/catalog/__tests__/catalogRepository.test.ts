import { ENDPOINTS } from '../../api/endpoints';
import { httpClient } from '../../api/httpClient';
import { catalogRepository, toSpecialty, toVeterinarian } from '../catalogRepository';

jest.mock('../../config/env', () => ({
  ENV: {
    API_BASE_URL: 'http://test',
    API_TIMEOUT_MS: 1000,
    USE_MOCKS: false,
    EMERGENCY_PHONE: '+56900000000',
  },
}));

jest.mock('../../api/httpClient', () => ({
  httpClient: { get: jest.fn() },
}));

const get = httpClient.get as jest.Mock;

beforeEach(() => {
  get.mockReset();
});

describe('catalog mappers', () => {
  it('traduce el nombre de la especialidad y conserva los desconocidos', () => {
    expect(
      toSpecialty({ id: 's1', name: 'General Medicine', durationMinutes: 30, active: true }),
    ).toEqual({ id: 's1', name: 'Medicina general', durationMinutes: 30 });
    expect(
      toSpecialty({ id: 's2', name: 'Cardiology', durationMinutes: 45, active: true }).name,
    ).toBe('Cardiology');
  });

  it('usa el userId como id del veterinario', () => {
    expect(
      toVeterinarian({
        userId: 'u1',
        firstName: 'Vet',
        lastName: 'One',
        professionalLicense: 'MV-0001',
        photoUrl: null,
        active: true,
      }),
    ).toEqual({ id: 'u1', name: 'Vet One' });
  });
});

describe('catalogRepository', () => {
  it('filtra veterinarios por especialidad en el backend y descarta inactivos', async () => {
    get.mockResolvedValue({
      data: [
        { userId: 'u1', firstName: 'Vet', lastName: 'One', active: true },
        { userId: 'u2', firstName: 'Old', lastName: 'Vet', active: false },
      ],
    });

    await expect(catalogRepository.getVeterinarians('s1')).resolves.toEqual([
      { id: 'u1', name: 'Vet One' },
    ]);
    expect(get).toHaveBeenCalledWith(ENDPOINTS.CATALOG.VETS, { params: { specialtyId: 's1' } });
  });

  it('usa el teléfono de emergencia oficial y cae al de ENV si falla', async () => {
    get.mockResolvedValueOnce({
      data: { phone: '+56452000000', emergencyPhone: '+56912345678', whatsapp: null },
    });
    await expect(catalogRepository.getEmergencyPhone()).resolves.toBe('+56912345678');

    get.mockRejectedValueOnce(new Error('sin red'));
    await expect(catalogRepository.getEmergencyPhone()).resolves.toBe('+56900000000');
  });
});
