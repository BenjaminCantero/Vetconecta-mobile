import {
  AxiosError,
  AxiosHeaders,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';

import { ENDPOINTS } from '../../../../core/api/endpoints';
import { httpClient } from '../../../../core/api/httpClient';
import { secureStorage } from '../../../../core/storage/secureStorage';
import { authRepository } from '../authRepository';

jest.mock('../../../../core/config/env', () => ({
  ENV: { USE_MOCKS: false, API_BASE_URL: 'http://test', API_TIMEOUT_MS: 1000 },
}));

jest.mock('../../../../core/api/httpClient', () => ({
  httpClient: { post: jest.fn() },
}));

const post = httpClient.post as jest.Mock;

function responseError(status: number): AxiosError {
  const config = { headers: new AxiosHeaders() } as InternalAxiosRequestConfig;
  const response = { status, statusText: '', headers: {}, config, data: null } as AxiosResponse;
  return new AxiosError(`status ${status}`, 'ERR_BAD_REQUEST', config, {}, response);
}

const LOGIN_RESPONSE = {
  id: '55555555-5555-5555-5555-555555555553',
  email: 'dueno1@vetconecta.cl',
  role: 'owner',
  status: 'active',
  emailVerifiedAt: null,
  lastLoginAt: null,
  createdAt: '2026-10-01T00:00:00.000Z',
  updatedAt: '2026-10-01T00:00:00.000Z',
  accessToken: 'jwt-real',
};

beforeEach(async () => {
  post.mockReset();
  await secureStorage.clearTokens();
});

describe('authRepository.login (API)', () => {
  it('envía identifier normalizado y guarda solo el access token', async () => {
    post.mockResolvedValue({ status: 201, data: LOGIN_RESPONSE });

    const { user } = await authRepository.login({
      email: ' Dueno1@Vetconecta.cl ',
      password: 'secreta',
    });

    expect(post).toHaveBeenCalledWith(ENDPOINTS.AUTH.LOGIN, {
      identifier: 'dueno1@vetconecta.cl',
      password: 'secreta',
    });
    expect(user).toEqual({
      id: LOGIN_RESPONSE.id,
      email: LOGIN_RESPONSE.email,
      role: 'owner',
      clientId: undefined,
    });
    expect(await secureStorage.getAccessToken()).toBe('jwt-real');
  });

  it.each([400, 401])('traduce %i a credenciales incorrectas', async (status) => {
    post.mockRejectedValue(responseError(status));

    await expect(
      authRepository.login({ email: 'dueno1@vetconecta.cl', password: 'mala' }),
    ).rejects.toThrow('Correo o contraseña incorrectos.');
  });

  it('rechaza cuentas que no son de dueño', async () => {
    post.mockResolvedValue({ status: 201, data: { ...LOGIN_RESPONSE, role: 'vet' } });

    await expect(
      authRepository.login({ email: 'vet1@vetconecta.cl', password: 'secreta' }),
    ).rejects.toThrow('dueños de mascotas');
    expect(await secureStorage.getAccessToken()).toBeNull();
  });
});
