// Responsabilidad: acceso a datos de autenticación.
// Capa DATA.
//
// Implementa el contrato AuthRepository definido en el dominio.
//
// Contra la API (api-gateway de VETCONECTA):
//   POST /v1/auth/login
// Sin endpoint todavía (solo funcionan con ENV.USE_MOCKS):
//   registro, recuperar contraseña, crear contraseña con código.

import { isAxiosError } from 'axios';

import { ENDPOINTS } from '../../../core/api/endpoints';
import { httpClient } from '../../../core/api/httpClient';
import { toHttpError } from '../../../core/api/httpError';
import { onSessionExpired } from '../../../core/api/sessionEvents';
import { ENV } from '../../../core/config/env';
import { FEATURES, FeatureUnavailableError } from '../../../core/config/features';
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
import { ExpiredSetupCodeError, InvalidSetupCodeError } from '../domain/authErrors';

import type { User } from '../domain/User';

import type {
  LoginRequestDto,
  LoginResponseDto,
  RegisterRequestDto,
  PasswordResetRequestDto,
  SetPasswordRequestDto,
} from './authDto';
import { MOCK_EXPIRED_SETUP_CODE, MOCK_SETUP_CODE } from './authMock';

const LOGIN_ERROR_MESSAGES = {
  unauthorized: 'Correo o contraseña incorrectos.',
  forbidden: 'Tu cuenta no está habilitada. Contacta a tu clínica.',
  fallback: 'No pudimos iniciar sesión. Revisa tus datos e inténtalo de nuevo.',
};

function simulateNetwork(ms = 800): Promise<void> {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

// -----------------------------------------------------------------------------
// MAPPERS
// -----------------------------------------------------------------------------

export function toUser(dto: LoginResponseDto): User {
  return {
    id: dto.id,
    email: dto.email,
    role: dto.role,
    clientId: dto.clientId,
  };
}

function toLoginError(error: unknown): Error {
  // 400: el backend rechazó el formato (p. ej. contraseña de menos de 6 caracteres).
  // Para el dueño es lo mismo que datos incorrectos.
  if (isAxiosError(error) && error.response?.status === 400) {
    return new Error(LOGIN_ERROR_MESSAGES.unauthorized);
  }
  return toHttpError(error, LOGIN_ERROR_MESSAGES);
}

function mockLoginResponse(credentials: Credentials): LoginResponseDto {
  return {
    id: 'mock-user-id',
    email: credentials.email,
    role: 'owner',
    status: 'active',
    accessToken: 'mock-access-token',
    clientId: 'mock-client-id',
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
    let response: LoginResponseDto;

    if (ENV.USE_MOCKS) {
      response = mockLoginResponse(credentials);
    } else {
      const request: LoginRequestDto = {
        identifier: credentials.email.trim().toLowerCase(),
        password: credentials.password,
      };

      try {
        ({ data: response } = await httpClient.post<LoginResponseDto>(
          ENDPOINTS.AUTH.LOGIN,
          request,
        ));
      } catch (error) {
        throw toLoginError(error);
      }

      if (typeof response?.accessToken !== 'string' || !response.accessToken) {
        throw new Error(LOGIN_ERROR_MESSAGES.fallback);
      }

      // La app es solo para dueños de mascotas.
      if (response.role !== 'owner') {
        throw new Error('Esta app es para dueños de mascotas. Usa el portal web de la clínica.');
      }
    }

    const user = toUser(response);

    await secureStorage.saveTokens(response.accessToken);

    await asyncStorage.setItem(StorageKeys.AUTH_USER, user);

    return { user, accessToken: response.accessToken };
  },

  // ---------------------------------------------------------------------------
  // REGISTRO (solo mock)
  // ---------------------------------------------------------------------------

  async register(data: RegisterData) {
    if (!FEATURES.REGISTER) {
      throw new Error(
        'El registro desde la app aún no está habilitado. Tu clínica debe crear tu cuenta.',
      );
    }

    const request: RegisterRequestDto = {
      nombres: data.nombres,
      apellidos: data.apellidos,
      rut: data.rut,
      email: data.email,
      telefono: data.telefono,
      password: data.password,
    };

    console.log('Registro simulado:', request.email);

    await simulateNetwork();
  },

  // ---------------------------------------------------------------------------
  // RECUPERACIÓN DE CONTRASEÑA (solo mock)
  // ---------------------------------------------------------------------------

  async requestPasswordReset(data: PasswordResetData) {
    if (!FEATURES.PASSWORD_RESET) {
      throw new FeatureUnavailableError('La recuperación de contraseña');
    }

    const request: PasswordResetRequestDto = { email: data.email };

    console.log('Recuperación de contraseña simulada:', request.email);

    await simulateNetwork();
  },

  // ---------------------------------------------------------------------------
  // CREAR CONTRASEÑA CON CÓDIGO DEL CORREO (solo mock)
  // ---------------------------------------------------------------------------

  async setPassword(data: SetPasswordData) {
    if (!FEATURES.SET_PASSWORD) {
      throw new FeatureUnavailableError('La creación de contraseña desde la app');
    }

    if (!(await isOnline())) {
      throw new Error('Sin conexión. Conéctate a internet para crear tu contraseña.');
    }

    const request: SetPasswordRequestDto = {
      email: data.email.trim().toLowerCase(),
      code: data.code.trim(),
      password: data.password,
    };

    await simulateNetwork(600);
    if (request.code === MOCK_EXPIRED_SETUP_CODE) throw new ExpiredSetupCodeError();
    if (request.code !== MOCK_SETUP_CODE) throw new InvalidSetupCodeError();
  },

  // ---------------------------------------------------------------------------
  // SESIÓN GUARDADA
  // ---------------------------------------------------------------------------

  async getStoredUser() {
    await removeLegacySessionData();

    // Un usuario sin token no sirve: la sesión se perdió o venció.
    const token = await secureStorage.getAccessToken();

    if (!token) {
      return null;
    }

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
