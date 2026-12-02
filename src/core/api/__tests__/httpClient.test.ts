import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AxiosError,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';

import { StorageKeys } from '../../storage/asyncStorage';
import { secureStorage } from '../../storage/secureStorage';
import { ENDPOINTS } from '../endpoints';
import { httpClient } from '../httpClient';
import { onSessionExpired } from '../sessionEvents';

type FakeReply = { status: number; data?: unknown };

function fakeServer(reply: (config: InternalAxiosRequestConfig) => FakeReply) {
  const adapter = jest.fn(async (config: InternalAxiosRequestConfig) => {
    const { status, data = null } = reply(config);
    const response: AxiosResponse = {
      status,
      statusText: String(status),
      headers: {},
      config,
      data,
    };

    if (status >= 200 && status < 300) {
      return response;
    }

    throw new AxiosError(
      `Request failed with status code ${status}`,
      AxiosError.ERR_BAD_REQUEST,
      config,
      {},
      response,
    );
  });

  httpClient.defaults.adapter = adapter as unknown as AxiosAdapter;

  return adapter;
}

describe('httpClient: token y sesión vencida (I3)', () => {
  let sessionExpired: jest.Mock;
  let unsubscribe: () => void;

  beforeEach(async () => {
    await secureStorage.clearTokens();
    await AsyncStorage.clear();
    sessionExpired = jest.fn();
    unsubscribe = onSessionExpired(sessionExpired);
  });

  afterEach(() => {
    unsubscribe();
  });

  it('adjunta el access token como Bearer', async () => {
    await secureStorage.saveTokens('token-1');
    const adapter = fakeServer(() => ({ status: 200, data: { ok: true } }));

    await httpClient.get(ENDPOINTS.CLIENTS.ME);

    expect(adapter.mock.calls[0][0].headers.Authorization).toBe('Bearer token-1');
  });

  it('un 401 sin token (login fallido) no se trata como sesión vencida', async () => {
    fakeServer(() => ({ status: 401 }));

    await expect(
      httpClient.post(ENDPOINTS.AUTH.LOGIN, { identifier: 'dueno@correo.cl', password: 'mala' }),
    ).rejects.toMatchObject({ response: { status: 401 } });

    expect(sessionExpired).not.toHaveBeenCalled();
  });

  it('un 401 con token cierra la sesión, borra los datos y no reintenta', async () => {
    await secureStorage.saveTokens('vencido');
    await AsyncStorage.setItem(StorageKeys.AUTH_USER, JSON.stringify({ id: 'u1' }));
    const adapter = fakeServer(() => ({ status: 401 }));

    await expect(httpClient.get(ENDPOINTS.PETS.MY_PETS)).rejects.toMatchObject({
      response: { status: 401 },
    });

    expect(adapter).toHaveBeenCalledTimes(1);
    expect(sessionExpired).toHaveBeenCalledTimes(1);
    expect(await secureStorage.getAccessToken()).toBeNull();
    expect(await AsyncStorage.getItem(StorageKeys.AUTH_USER)).toBeNull();
  });

  it('varios 401 simultáneos avisan una sola vez', async () => {
    await secureStorage.saveTokens('vencido');
    fakeServer(() => ({ status: 401 }));

    await Promise.allSettled([
      httpClient.get(ENDPOINTS.PETS.MY_PETS),
      httpClient.get(ENDPOINTS.SCHEDULING.MY_APPOINTMENTS),
      httpClient.get(ENDPOINTS.CLIENTS.ME),
    ]);

    expect(sessionExpired).toHaveBeenCalledTimes(1);
  });

  it('un 403 no toca la sesión', async () => {
    await secureStorage.saveTokens('vigente');
    fakeServer(() => ({ status: 403 }));

    await expect(httpClient.get(ENDPOINTS.CLIENTS.ME)).rejects.toMatchObject({
      response: { status: 403 },
    });

    expect(sessionExpired).not.toHaveBeenCalled();
    expect(await secureStorage.getAccessToken()).toBe('vigente');
  });
});
