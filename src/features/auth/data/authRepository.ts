// Responsabilidad: acceso a datos de autenticación.
// Capa DATA.
//
// Implementa el contrato AuthRepository definido en el dominio.
//
// Actualmente usa respuestas mock porque los endpoints reales
// todavía no están disponibles.
//
// Cuando el backend esté operativo, los mocks serán reemplazados por:
//
// POST /v1/auth/login
// POST /v1/auth/register
// POST /v1/auth/password-reset
// POST /v1/auth/logout
// POST /v1/auth/refresh
// POST /v1/auth/set-password

import { isAxiosError } from 'axios';

import { ENDPOINTS } from '../../../core/api/endpoints';
import { httpClient } from '../../../core/api/httpClient';
import { toHttpError } from '../../../core/api/httpError';
import { onSessionExpired } from '../../../core/api/sessionEvents';
import { ENV } from '../../../core/config/env';
import { isOnline } from '../../../core/network/connectivity';
import { StorageKeys, asyncStorage } from '../../../core/storage/asyncStorage';
import { secureStorage } from '../../../core/storage/secureStorage';
import { clearSessionData, removeLegacySessionData } from '../../../core/storage/sessionStorage';

import type {
  AuthRepository,
  Credentials,
  RegisterData,
  PasswordResetData,
  SetPasswordData,
} from '../domain/useAuth';
import {
  ExpiredSetupCodeError,
  InvalidSetupCodeError,
  PasswordAlreadySetError,
} from '../domain/authErrors';

import type { User } from '../domain/User';

import type {
  LoginResponseDto,
  RegisterRequestDto,
  PasswordResetRequestDto,
  SetPasswordRequestDto,
} from './authDto';
import { MOCK_EXPIRED_SETUP_CODE, MOCK_SETUP_CODE } from './authMock';

const SET_PASSWORD_ERROR_MESSAGES = {
  fallback: 'No pudimos crear tu contraseña. Inténtalo nuevamente.',
};

// 400 y 422: código incorrecto. 410: vencido. 409: la cuenta ya tenía contraseña.
function toSetPasswordError(error: unknown): Error {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    if (status === 400 || status === 422) return new InvalidSetupCodeError();
    if (status === 410) return new ExpiredSetupCodeError();
    if (status === 409) return new PasswordAlreadySetError();
  }
  return toHttpError(error, SET_PASSWORD_ERROR_MESSAGES);
}

// -----------------------------------------------------------------------------
// MAPPERS
// -----------------------------------------------------------------------------

function toUser(dto: LoginResponseDto['user']): User {
  return {
    id: dto.id,
    email: dto.email,
    role: dto.role,
    clientId: dto.clientId,
  };
}

// -----------------------------------------------------------------------------
// REPOSITORY
// -----------------------------------------------------------------------------

export const authRepository: AuthRepository = {
  // ---------------------------------------------------------------------------
  // LOGIN
  // ---------------------------------------------------------------------------

  async login(credentials: Credentials) {
    // MOCK TEMPORAL
    //
    // En producción:
    //
    // POST /v1/auth/login
    //
    // {
    //   email,
    //   password
    // }

    const mockResponse: LoginResponseDto = {
      accessToken: 'mock-access-token',

      refreshToken: 'mock-refresh-token',

      user: {
        id: 'mock-user-id',

        email: credentials.email,

        role: 'owner',

        clientId: 'mock-client-id',
      },
    };

    const user = toUser(mockResponse.user);

    await secureStorage.saveTokens(mockResponse.accessToken, mockResponse.refreshToken);

    await asyncStorage.setItem(StorageKeys.AUTH_USER, user);

    return {
      user,

      accessToken: mockResponse.accessToken,

      refreshToken: mockResponse.refreshToken,
    };
  },

  // ---------------------------------------------------------------------------
  // REGISTRO
  // ---------------------------------------------------------------------------

  async register(data: RegisterData) {
    const request: RegisterRequestDto = {
      nombres: data.nombres,

      apellidos: data.apellidos,

      rut: data.rut,

      email: data.email,

      telefono: data.telefono,

      password: data.password,
    };

    // MOCK TEMPORAL
    //
    // En producción:
    //
    // POST /v1/auth/register
    //
    // auth-service creará la identidad del usuario
    // y coordinará internamente la creación del
    // perfil con clients-pets-service.

    console.log('Registro simulado:', request);

    await new Promise<void>((resolve) => setTimeout(resolve, 800));
  },

  // ---------------------------------------------------------------------------
  // RECUPERACIÓN DE CONTRASEÑA
  // ---------------------------------------------------------------------------

  async requestPasswordReset(data: PasswordResetData) {
    const request: PasswordResetRequestDto = {
      email: data.email,
    };

    // MOCK TEMPORAL
    //
    // En producción:
    //
    // POST /v1/auth/password-reset
    //
    // auth-service recibe el correo y coordina
    // internamente el proceso de recuperación.
    //
    // notifications-service será responsable
    // del envío del correo.

    console.log('Recuperación de contraseña simulada:', request);

    await new Promise<void>((resolve) => setTimeout(resolve, 800));
  },

  // ---------------------------------------------------------------------------
  // CREAR CONTRASEÑA CON CÓDIGO DEL CORREO
  // ---------------------------------------------------------------------------

  async setPassword(data: SetPasswordData) {
    if (!(await isOnline())) {
      throw new Error('Sin conexión. Conéctate a internet para crear tu contraseña.');
    }

    const request: SetPasswordRequestDto = {
      email: data.email.trim().toLowerCase(),
      code: data.code.trim(),
      password: data.password,
    };

    if (ENV.USE_MOCKS) {
      await new Promise<void>((resolve) => setTimeout(resolve, 600));
      if (request.code === MOCK_EXPIRED_SETUP_CODE) throw new ExpiredSetupCodeError();
      if (request.code !== MOCK_SETUP_CODE) throw new InvalidSetupCodeError();
      return;
    }

    try {
      await httpClient.post(ENDPOINTS.AUTH.SET_PASSWORD, request);
    } catch (error) {
      throw toSetPasswordError(error);
    }
  },

  // ---------------------------------------------------------------------------
  // SESIÓN GUARDADA
  // ---------------------------------------------------------------------------

  async getStoredUser() {
    await removeLegacySessionData();

    return asyncStorage.getItem<User>(StorageKeys.AUTH_USER);
  },

  // ---------------------------------------------------------------------------
  // CERRAR SESIÓN
  // ---------------------------------------------------------------------------

  async clearSession() {
    await clearSessionData();
  },

  // ---------------------------------------------------------------------------
  // SESIÓN EXPIRADA
  // ---------------------------------------------------------------------------
  //
  // httpClient ya borró la sesión y la caché al recibir un 401; aquí solo se reenvía el
  // aviso para que el dominio cierre la sesión en memoria.

  onSessionExpired(listener: () => void) {
    return onSessionExpired(listener);
  },
};
