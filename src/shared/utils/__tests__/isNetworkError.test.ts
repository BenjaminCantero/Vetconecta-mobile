import { AxiosError } from 'axios';

import { HttpError } from '../../../core/api/httpError';
import { OfflineDataError } from '../../../core/network/cachedRead';
import { isNetworkError } from '../isNetworkError';

jest.mock('../../../core/network/connectivity', () => ({ isOnline: jest.fn() }));

class SinConexionError extends Error {
  constructor() {
    super('sin red');
    this.name = 'SinConexionError';
  }
}

describe('isNetworkError', () => {
  it.each([
    ['caché vacía sin red', new OfflineDataError('sin datos')],
    ['Axios sin respuesta', new AxiosError('Network Error', 'ERR_NETWORK')],
    ['HttpError de red', new HttpError('sin red', 'network')],
    ['HttpError por timeout', new HttpError('lento', 'timeout')],
    ['error de dominio de una feature', new SinConexionError()],
  ])('reconoce %s', (_, error) => {
    expect(isNetworkError(error)).toBe(true);
  });

  it.each([
    ['403', new HttpError('sin permiso', 'forbidden', 403)],
    ['500', new HttpError('falló', 'server', 500)],
    ['un Error común', new Error('otro')],
    ['un valor que no es Error', 'texto'],
  ])('no confunde %s con falta de conexión', (_, error) => {
    expect(isNetworkError(error)).toBe(false);
  });
});
