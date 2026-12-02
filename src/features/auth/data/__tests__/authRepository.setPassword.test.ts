/* eslint-disable @typescript-eslint/no-require-imports */
import { MOCK_EXPIRED_SETUP_CODE, MOCK_SETUP_CODE } from '../authMock';

jest.mock('../../../../core/network/connectivity', () => ({
  isOnline: jest.fn(),
}));

jest.mock('../../../../core/api/httpClient', () => ({
  httpClient: { post: jest.fn() },
}));

type AuthRepositoryModule = typeof import('../authRepository');

const DATA = { email: ' Dueno@Correo.cl ', code: '482913', password: 'Clave1234' };

// FEATURES se calcula al importar, así que cada modo carga el repositorio de nuevo.
// Los errores se comparan por nombre porque resetModules crea clases nuevas.
function loadRepository(useMocks: boolean, online = true) {
  jest.resetModules();
  jest.doMock('../../../../core/config/env', () => ({ ENV: { USE_MOCKS: useMocks } }));
  (require('../../../../core/network/connectivity').isOnline as jest.Mock).mockResolvedValue(
    online,
  );
  return (require('../authRepository') as AuthRepositoryModule).authRepository;
}

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('authRepository.setPassword', () => {
  describe('mock mode', () => {
    // El mock espera 600 ms para simular la red; se adelantan los timers.
    async function run(data = DATA, online = true) {
      const promise = loadRepository(true, online).setPassword(data);
      promise.catch(() => undefined);
      await jest.runAllTimersAsync();
      return promise;
    }

    it('blocks the request without a connection', async () => {
      await expect(run(DATA, false)).rejects.toThrow('Sin conexión');
    });

    it('accepts the mock code', async () => {
      await expect(run({ ...DATA, code: MOCK_SETUP_CODE })).resolves.toBeUndefined();
    });

    it('rejects a wrong code and an expired code', async () => {
      await expect(run({ ...DATA, code: '111111' })).rejects.toMatchObject({
        name: 'InvalidSetupCodeError',
      });
      await expect(run({ ...DATA, code: MOCK_EXPIRED_SETUP_CODE })).rejects.toMatchObject({
        name: 'ExpiredSetupCodeError',
      });
    });
  });

  describe('API mode', () => {
    it('is not supported by the backend yet', async () => {
      await expect(loadRepository(false).setPassword(DATA)).rejects.toMatchObject({
        name: 'FeatureUnavailableError',
      });
    });
  });
});
