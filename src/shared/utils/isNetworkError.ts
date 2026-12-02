// Responsabilidad: reconocer un error por falta de conexión (capa SHARED).
// Puede venir de cachedRead (OfflineDataError), de Axios sin respuesta,
// traducido por toHttpError (HttpError de tipo network o timeout)
// o como error de dominio de una feature (p. ej. SinConexionError); shared no
// puede importar features, por eso ese caso se reconoce por el nombre.

import { isAxiosError } from 'axios';

import { HttpError } from '../../core/api/httpError';
import { OfflineDataError } from '../../core/network/cachedRead';

const OFFLINE_ERROR_NAMES = new Set(['SinConexionError']);

export function isNetworkError(error: unknown): boolean {
  // Sin red y sin nada guardado de ese recurso.
  if (error instanceof OfflineDataError) return true;

  // Petición que no recibió respuesta (no pasó por toHttpError).
  if (isAxiosError(error)) return !error.response;

  if (error instanceof HttpError) {
    return error.kind === 'network' || error.kind === 'timeout';
  }

  return error instanceof Error && OFFLINE_ERROR_NAMES.has(error.name);
}
