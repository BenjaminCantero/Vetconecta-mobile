// Responsabilidad: perfil del dueño (capa DATA).
//   GET   /v1/clients/me
//   PATCH /v1/clients/me  { email, phone }
// Cambio de contraseña: sin endpoint en el backend, solo funciona con mocks.

import { isAxiosError } from 'axios';

import { ENDPOINTS } from '../../../core/api/endpoints';
import { toHttpError } from '../../../core/api/httpError';
import { httpClient } from '../../../core/api/httpClient';
import { ENV } from '../../../core/config/env';
import { FEATURES, FeatureUnavailableError } from '../../../core/config/features';
import { isOnline } from '../../../core/network/connectivity';
import { EmailAlreadyInUseError, IncorrectCurrentPasswordError } from '../domain/profileErrors';
import type {
  ContactUpdate,
  OwnerProfileRepository,
  PasswordChange,
} from '../domain/useOwnerProfile';
import type { OwnerProfile } from '../domain/OwnerProfile';
import type { OwnerProfileDto, UpdateContactDto } from './profileDto';
import { MOCK_CURRENT_PASSWORD, ownerProfileMock } from './profileMock';

const PROFILE_LOAD_MESSAGES = {
  fallback: 'No pudimos cargar tu perfil. Inténtalo nuevamente.',
};

const PROFILE_ERROR_MESSAGES = {
  unauthorized: 'Tu sesión expiró. Vuelve a iniciar sesión para editar tu perfil.',
  fallback: 'No pudimos guardar tus cambios. Inténtalo nuevamente.',
};

// Las escrituras no se dejan en cola: sin red se bloquean con un mensaje (G1).
async function ensureOnline(): Promise<void> {
  if (!(await isOnline())) {
    throw new Error('Sin conexión. Conéctate a internet para guardar tus cambios.');
  }
}

// El backend guarda el celular compacto (+56911111111); la app lo muestra y valida
// como "+56 9 XXXX XXXX".
export function formatChileanMobile(phone: string | null | undefined): string {
  const digits = (phone ?? '').replace(/\D/g, '');
  const match = /^(?:56)?9(\d{4})(\d{4})$/.exec(digits);
  return match ? `+56 9 ${match[1]} ${match[2]}` : (phone ?? '');
}

export function compactPhone(phone: string): string {
  return phone.replace(/\s+/g, '');
}

export function toProfile(dto: OwnerProfileDto): OwnerProfile {
  return {
    fullName: `${dto.firstName ?? ''} ${dto.lastName ?? ''}`.trim(),
    rut: dto.rut,
    email: dto.email,
    phone: formatChileanMobile(dto.phone),
  };
}

function toContactError(error: unknown): Error {
  if (isAxiosError(error) && error.response?.status === 409) {
    return new EmailAlreadyInUseError();
  }
  return toHttpError(error, PROFILE_ERROR_MESSAGES);
}

export const profileRepository: OwnerProfileRepository = {
  async getMyProfile() {
    if (ENV.USE_MOCKS) return toProfile(ownerProfileMock);
    try {
      const { data } = await httpClient.get<OwnerProfileDto>(ENDPOINTS.CLIENTS.ME);
      return toProfile(data);
    } catch (error) {
      throw toHttpError(error, PROFILE_LOAD_MESSAGES);
    }
  },

  async updateContact(contact: ContactUpdate) {
    await ensureOnline();
    const request: UpdateContactDto = {
      email: contact.email.trim(),
      phone: compactPhone(contact.phone),
    };
    if (ENV.USE_MOCKS) {
      if (request.email.toLowerCase() === 'ocupado@vetconecta.cl')
        throw new EmailAlreadyInUseError();
      ownerProfileMock.email = request.email;
      ownerProfileMock.phone = request.phone;
      return toProfile(ownerProfileMock);
    }
    try {
      const { data } = await httpClient.patch<OwnerProfileDto>(ENDPOINTS.CLIENTS.ME, request);
      return toProfile(data);
    } catch (error) {
      throw toContactError(error);
    }
  },

  async changePassword(change: PasswordChange) {
    if (!FEATURES.CHANGE_PASSWORD) {
      throw new FeatureUnavailableError('El cambio de contraseña');
    }
    await ensureOnline();
    if (change.currentPassword !== MOCK_CURRENT_PASSWORD) {
      throw new IncorrectCurrentPasswordError();
    }
  },
};
