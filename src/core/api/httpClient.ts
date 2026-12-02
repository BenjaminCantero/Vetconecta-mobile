// Responsabilidad: cliente Axios base (capa CORE / infraestructura).
// Único punto de la app que crea la instancia de Axios para la API. Los repositorios
// de cada feature (capa data) importan `httpClient`, nunca Axios directo.
//
// Interceptores JWT (B1, I3):
//  - request:  adjunta el access token en cada llamada saliente.
//  - response: ante un 401 de una petición que llevaba token, la sesión venció. El
//              backend no ofrece refresh token, así que se limpia la sesión y se avisa
//              vía sessionEvents para volver al login.

import { create, isAxiosError, type InternalAxiosRequestConfig } from 'axios';

import { ENV } from '../config/env';
import { secureStorage } from '../storage/secureStorage';
import { clearSessionData } from '../storage/sessionStorage';
import { notifySessionExpired } from './sessionEvents';

const BEARER_PREFIX = 'Bearer ';

export const httpClient = create({
  baseURL: ENV.API_BASE_URL,
  timeout: ENV.API_TIMEOUT_MS,
});

function getSentToken(config: InternalAxiosRequestConfig | undefined): string | null {
  const header = config?.headers?.Authorization;

  if (typeof header !== 'string' || !header.startsWith(BEARER_PREFIX)) {
    return null;
  }

  return header.slice(BEARER_PREFIX.length);
}

// Varios 401 simultáneos comparten un único cierre de sesión.
let ending: Promise<void> | null = null;

function endSessionOnce(): Promise<void> {
  if (!ending) {
    ending = clearSessionData()
      .then(() => notifySessionExpired())
      .finally(() => {
        ending = null;
      });
  }

  return ending;
}

// Request: adjunta el token JWT en cada petición saliente
httpClient.interceptors.request.use(async (config) => {
  const token = await secureStorage.getAccessToken();

  if (token) {
    config.headers.Authorization = `${BEARER_PREFIX}${token}`;
  }

  return config;
});

// Response: un 401 con token enviado significa sesión vencida
httpClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!isAxiosError(error) || error.response?.status !== 401) {
      return Promise.reject(error);
    }

    // Sin token (p. ej. login con contraseña incorrecta) no hay sesión que cerrar.
    const sentToken = getSentToken(error.config);

    // Si el token ya cambió (otro login o logout en curso), este 401 es de una sesión anterior.
    if (sentToken && sentToken === (await secureStorage.getAccessToken())) {
      await endSessionOnce();
    }

    return Promise.reject(error);
  },
);
