import { ENDPOINTS } from '../../../../core/api/endpoints';
import { httpClient } from '../../../../core/api/httpClient';
import { ENV } from '../../../../core/config/env';
import { isOnline } from '../../../../core/network/connectivity';
import { EmailAlreadyInUseError, IncorrectCurrentPasswordError } from '../../domain/profileErrors';
import { MOCK_CURRENT_PASSWORD, ownerProfileMock } from '../profileMock';
import { formatChileanMobile, profileRepository } from '../profileRepository';

// FEATURES se calcula al importar con USE_MOCKS=true; las pruebas de API cambian
// USE_MOCKS en caliente, que el repositorio lee en cada llamada.
jest.mock('../../../../core/config/env', () => ({
  ENV: { USE_MOCKS: true },
}));

jest.mock('../../../../core/network/connectivity', () => ({
  isOnline: jest.fn(),
}));

jest.mock('../../../../core/api/httpClient', () => ({
  httpClient: { get: jest.fn(), patch: jest.fn() },
}));

const online = isOnline as jest.Mock;
const get = httpClient.get as jest.Mock;
const patch = httpClient.patch as jest.Mock;

const API_PROFILE = {
  id: '22222222-2222-2222-2222-222222222222',
  userId: '55555555-5555-5555-5555-555555555553',
  rut: '12.345.678-9',
  firstName: 'Owner',
  lastName: 'One',
  email: 'dueno1@vetconecta.cl',
  phone: '+56911111111',
  address: 'Av. Alemania 1234',
  district: 'Temuco',
  active: true,
};

beforeEach(() => {
  online.mockResolvedValue(true);
  get.mockReset();
  patch.mockReset();
});

describe('formatChileanMobile', () => {
  it.each([
    ['+56911111111', '+56 9 1111 1111'],
    ['56987654321', '+56 9 8765 4321'],
    ['+56 9 8765 4321', '+56 9 8765 4321'],
    ['452123456', '452123456'],
    [null, ''],
  ])('%s → %s', (input, expected) => {
    expect(formatChileanMobile(input)).toBe(expected);
  });
});

describe('profileRepository (API)', () => {
  beforeEach(() => {
    ENV.USE_MOCKS = false;
  });

  afterAll(() => {
    ENV.USE_MOCKS = true;
  });

  it('lee GET /v1/clients/me y arma el nombre completo', async () => {
    get.mockResolvedValue({ data: API_PROFILE });

    await expect(profileRepository.getMyProfile()).resolves.toEqual({
      fullName: 'Owner One',
      rut: '12.345.678-9',
      email: 'dueno1@vetconecta.cl',
      phone: '+56 9 1111 1111',
    });
    expect(get).toHaveBeenCalledWith(ENDPOINTS.CLIENTS.ME);
  });

  it('guarda con PATCH /v1/clients/me y el teléfono compacto', async () => {
    patch.mockResolvedValue({ data: { ...API_PROFILE, phone: '+56922223333' } });

    const profile = await profileRepository.updateContact({
      email: ' dueno1@vetconecta.cl ',
      phone: '+56 9 2222 3333',
    });

    expect(patch).toHaveBeenCalledWith(ENDPOINTS.CLIENTS.ME, {
      email: 'dueno1@vetconecta.cl',
      phone: '+56922223333',
    });
    expect(profile.phone).toBe('+56 9 2222 3333');
  });
});

describe('profileRepository (mock)', () => {
  const originalEmail = ownerProfileMock.email;
  const originalPhone = ownerProfileMock.phone;

  afterEach(() => {
    ownerProfileMock.email = originalEmail;
    ownerProfileMock.phone = originalPhone;
  });

  it('blocks contact and password changes without a connection', async () => {
    online.mockResolvedValue(false);

    await expect(
      profileRepository.updateContact({ email: 'nuevo@correo.cl', phone: '+56 9 1111 2222' }),
    ).rejects.toThrow('Sin conexión');

    await expect(
      profileRepository.changePassword({
        currentPassword: MOCK_CURRENT_PASSWORD,
        newPassword: 'Nueva123',
      }),
    ).rejects.toThrow('Sin conexión');

    expect(ownerProfileMock.email).toBe(originalEmail);
  });

  it('updates only contact fields', async () => {
    const originalRut = ownerProfileMock.rut;
    const profile = await profileRepository.updateContact({
      email: 'nuevo@correo.cl',
      phone: '+56 9 1111 2222',
    });

    expect(profile.email).toBe('nuevo@correo.cl');
    expect(profile.phone).toBe('+56 9 1111 2222');
    expect(ownerProfileMock.rut).toBe(originalRut);
  });

  it('reports an email conflict', async () => {
    await expect(
      profileRepository.updateContact({
        email: 'ocupado@vetconecta.cl',
        phone: '+56 9 1111 2222',
      }),
    ).rejects.toBeInstanceOf(EmailAlreadyInUseError);
  });

  it('checks the current password before accepting a new one', async () => {
    await expect(
      profileRepository.changePassword({ currentPassword: 'incorrecta', newPassword: 'Nueva123' }),
    ).rejects.toBeInstanceOf(IncorrectCurrentPasswordError);

    await expect(
      profileRepository.changePassword({
        currentPassword: MOCK_CURRENT_PASSWORD,
        newPassword: 'Nueva123',
      }),
    ).resolves.toBeUndefined();
  });
});
