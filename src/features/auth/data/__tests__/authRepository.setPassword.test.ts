import {
  AxiosError,
  AxiosHeaders,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';

import { ENDPOINTS } from '../../../../core/api/endpoints';
import { httpClient } from '../../../../core/api/httpClient';
import { HttpError } from '../../../../core/api/httpError';
import { ENV } from '../../../../core/config/env';
import { isOnline } from '../../../../core/network/connectivity';
import {
  ExpiredSetupCodeError,
  InvalidSetupCodeError,
  PasswordAlreadySetError,
} from '../../domain/authErrors';
import { MOCK_EXPIRED_SETUP_CODE, MOCK_SETUP_CODE } from '../authMock';
import { authRepository } from '../authRepository';

jest.mock('../../../../core/config/env', () => ({
  ENV: { USE_MOCKS: true },
}));

jest.mock('../../../../core/network/connectivity', () => ({
  isOnline: jest.fn(),
}));

jest.mock('../../../../core/api/httpClient', () => ({
  httpClient: { post: jest.fn() },
}));

const online = isOnline as jest.Mock;
const post = httpClient.post as jest.Mock;

const DATA = { email: ' Dueno@Correo.cl ', code: '482913', password: 'Clave1234' };

function responseError(status: number): AxiosError {
  const config = { headers: new AxiosHeaders() } as InternalAxiosRequestConfig;
  const response = { status, statusText: '', headers: {}, config, data: null } as AxiosResponse;
  return new AxiosError(`status ${status}`, 'ERR_BAD_REQUEST', config, {}, response);
}

beforeEach(() => {
  jest.useFakeTimers();
  online.mockResolvedValue(true);
  post.mockReset();
});

afterEach(() => {
  jest.useRealTimers();
});

// El mock espera 600 ms para simular la red; se adelantan los timers.
async function run(data = DATA) {
  const promise = authRepository.setPassword(data);
  promise.catch(() => undefined);
  await jest.runAllTimersAsync();
  return promise;
}

describe('authRepository.setPassword', () => {
  it('blocks the request without a connection', async () => {
    online.mockResolvedValue(false);

    await expect(run()).rejects.toThrow('Sin conexión');
    expect(post).not.toHaveBeenCalled();
  });

  describe('mock mode', () => {
    beforeEach(() => {
      ENV.USE_MOCKS = true;
    });

    it('accepts the mock code', async () => {
      await expect(run({ ...DATA, code: MOCK_SETUP_CODE })).resolves.toBeUndefined();
    });

    it('rejects a wrong code and an expired code', async () => {
      await expect(run({ ...DATA, code: '111111' })).rejects.toBeInstanceOf(InvalidSetupCodeError);
      await expect(run({ ...DATA, code: MOCK_EXPIRED_SETUP_CODE })).rejects.toBeInstanceOf(
        ExpiredSetupCodeError,
      );
    });
  });

  describe('API mode', () => {
    beforeEach(() => {
      ENV.USE_MOCKS = false;
    });

    it('posts the normalized email, the code and the password', async () => {
      post.mockResolvedValue({ status: 204 });

      await run();

      expect(post).toHaveBeenCalledWith(ENDPOINTS.AUTH.SET_PASSWORD, {
        email: 'dueno@correo.cl',
        code: '482913',
        password: 'Clave1234',
      });
    });

    it.each([
      [400, InvalidSetupCodeError],
      [422, InvalidSetupCodeError],
      [410, ExpiredSetupCodeError],
      [409, PasswordAlreadySetError],
    ])('maps HTTP %i to a domain error', async (status, ErrorType) => {
      post.mockRejectedValue(responseError(status));

      await expect(run()).rejects.toBeInstanceOf(ErrorType);
    });

    it('falls back to HttpError for server failures', async () => {
      post.mockRejectedValue(responseError(500));

      await expect(run()).rejects.toBeInstanceOf(HttpError);
    });
  });
});
