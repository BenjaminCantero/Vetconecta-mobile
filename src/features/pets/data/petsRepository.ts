// Responsabilidad: acceso a datos de mascotas (capa DATA).
// Llama a la API vía httpClient (GET, solo lectura) y mapea los DTO recibidos a
// entidades del dominio (Pet, ClinicalEvent).
//
//   GET /v1/clients/me/pets              mascotas del dueño
//   GET /v1/clinical/pets/:petId/carnet  eventos clínicos (carnet e historial)
//   GET /v1/catalog/vets                 nombres de los veterinarios del carnet
//
// Peso y próximo control no vienen en la mascota: se toman del carnet (último
// evento con peso y el próximo control pendiente).

import { httpClient } from '../../../core/api/httpClient';
import { ENDPOINTS } from '../../../core/api/endpoints';
import { toHttpError } from '../../../core/api/httpError';
import { catalogRepository } from '../../../core/catalog/catalogRepository';
import { ENV } from '../../../core/config/env';
import { cachedRead, type CachedResult } from '../../../core/network/cachedRead';
import type { Pet, PetSex, PetSpecies } from '../domain/Pet';
import type { ClinicalEvent, ClinicalEventType } from '../domain/ClinicalEvent';
import type { ClinicalEventDto, PetDto } from './petsDto';
import { clinicalEventsMock, petsMock } from './petsMock';

const PETS_ERROR_MESSAGES = {
  unauthorized: 'Tu sesión expiró. Vuelve a iniciar sesión para ver tus mascotas.',
  fallback: 'No se pudieron cargar tus mascotas. Inténtalo más tarde.',
};

const HEALTH_CARD_ERROR_MESSAGES = {
  unauthorized: 'Tu sesión expiró. Vuelve a iniciar sesión para ver el carnet.',
  forbidden: 'No tienes acceso al carnet de esta mascota.',
  notFound: 'No se encontró el carnet de esta mascota.',
  fallback: 'No se pudo cargar el carnet de salud. Inténtalo más tarde.',
};

const SPECIES: Record<string, PetSpecies> = {
  dog: 'perro',
  perro: 'perro',
  cat: 'gato',
  gato: 'gato',
};

const SEXES: Record<string, PetSex> = {
  male: 'macho',
  macho: 'macho',
  female: 'hembra',
  hembra: 'hembra',
};

// El backend solo registra consultas, vacunas y controles.
const EVENT_TYPES: Record<string, ClinicalEventType> = {
  vaccine: 'vacuna',
  checkup: 'control',
  consultation: 'control',
};

export function toPetSpecies(species: string | null | undefined): PetSpecies {
  return SPECIES[species?.toLowerCase() ?? ''] ?? 'otro';
}

export function toPetSex(sex: string | null | undefined): PetSex {
  return SEXES[sex?.toLowerCase() ?? ''] ?? 'desconocido';
}

export function toClinicalEventType(type: string | null | undefined): ClinicalEventType {
  return EVENT_TYPES[type?.toLowerCase() ?? ''] ?? 'control';
}

export function toNumber(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === '') return null;
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function toPet(dto: PetDto, carnet: ClinicalEventDto[] = []): Pet {
  const byDateDesc = [...carnet].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
  const lastWeight = byDateDesc.map((event) => toNumber(event.weightKg)).find((w) => w !== null);
  const today = new Date().toISOString().slice(0, 10);
  const nextControl = carnet
    .map((event) => event.nextCheckup)
    .filter((date): date is string => Boolean(date) && (date as string) >= today)
    .sort()[0];

  return {
    id: dto.id,
    name: dto.name,
    species: toPetSpecies(dto.species),
    breed: dto.breed?.trim() || 'Sin raza registrada',
    birthDate: dto.birthDate ?? '',
    ownerId: dto.clientId,
    sex: toPetSex(dto.sex),
    // El backend no registra esterilización.
    sterilized: false,
    microchip: dto.microchip ?? null,
    weightKg: lastWeight ?? null,
    nextControlDate: nextControl ?? null,
    photoUrl: dto.photoUrl ?? null,
  };
}

function describeEvent(dto: ClinicalEventDto): string {
  const vaccine = dto.vaccinationDetails?.vaccine;
  const parts = [
    dto.reason,
    dto.diagnosis ? `Diagnóstico: ${dto.diagnosis}` : null,
    dto.notes,
    vaccine && !dto.reason?.includes(vaccine) ? `Vacuna: ${vaccine}` : null,
  ].filter((part): part is string => Boolean(part?.trim()));

  return parts.length ? parts.join('. ') : 'Evento clínico';
}

export function toClinicalEvent(
  dto: ClinicalEventDto,
  vetNames: Map<string, string> = new Map(),
): ClinicalEvent {
  return {
    id: dto.id,
    petId: dto.petId,
    type: toClinicalEventType(dto.type),
    description: describeEvent(dto),
    date: dto.date,
    veterinarian: vetNames.get(dto.veterinarianId) ?? 'Veterinario de la clínica',
  };
}

async function fetchCarnet(petId: string): Promise<ClinicalEventDto[]> {
  if (ENV.USE_MOCKS) {
    return clinicalEventsMock.filter((event) => event.petId === petId);
  }

  const { data } = await httpClient.get<ClinicalEventDto[]>(ENDPOINTS.CLINICAL.CARNET(petId));
  return Array.isArray(data) ? data : [];
}

async function fetchMyPets(): Promise<Pet[]> {
  const pets = ENV.USE_MOCKS
    ? petsMock
    : (await httpClient.get<PetDto[]>(ENDPOINTS.PETS.MY_PETS)).data;

  // Defensa mínima: si la API devuelve algo que no es una lista, se trata
  // como "sin mascotas" en lugar de reventar al mapear.
  const active = (Array.isArray(pets) ? pets : []).filter((pet) => pet.active !== false);

  // El carnet completa peso y próximo control. Si falla, la ficha se muestra igual.
  const carnets = await Promise.allSettled(active.map((pet) => fetchCarnet(pet.id)));

  return active.map((pet, index) => {
    const carnet = carnets[index];
    return toPet(pet, carnet.status === 'fulfilled' ? carnet.value : []);
  });
}

async function fetchHealthCard(petId: string): Promise<ClinicalEvent[]> {
  const [events, vetNames] = await Promise.all([
    fetchCarnet(petId),
    catalogRepository.getVeterinarianNames(),
  ]);

  return events.map((event) => toClinicalEvent(event, vetNames));
}

async function getMyPetsSnapshot(): Promise<CachedResult<Pet[]>> {
  try {
    return await cachedRead({
      resource: 'mascotas',
      fetcher: fetchMyPets,
      offlineMessage: 'Sin conexión. Aún no hay mascotas guardadas en este dispositivo.',
    });
  } catch (error) {
    throw toHttpError(error, PETS_ERROR_MESSAGES);
  }
}

async function getHealthCardSnapshot(petId: string): Promise<CachedResult<ClinicalEvent[]>> {
  try {
    return await cachedRead({
      resource: 'carnet',
      resourceId: petId,
      fetcher: () => fetchHealthCard(petId),
      offlineMessage: 'Sin conexión. Este carnet aún no está guardado en el dispositivo.',
    });
  } catch (error) {
    throw toHttpError(error, HEALTH_CARD_ERROR_MESSAGES);
  }
}

export const petsRepository = {
  getMyPetsSnapshot,
  getHealthCardSnapshot,

  async getMyPets(): Promise<Pet[]> {
    return (await getMyPetsSnapshot()).data;
  },

  async getHealthCard(petId: string): Promise<ClinicalEvent[]> {
    return (await getHealthCardSnapshot(petId)).data;
  },
};
