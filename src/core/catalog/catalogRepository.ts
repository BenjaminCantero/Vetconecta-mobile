// Responsabilidad: catálogo de la clínica (capa CORE / data compartida).
// Especialidades, veterinarios y contacto oficial vienen de clinic-catalog-service
// y los usan varios dominios (citas, carnet, inicio). Vive en core porque los
// dominios no pueden importarse entre sí.
//
//   GET /v1/catalog/specialties
//   GET /v1/catalog/vets[?specialtyId=]
//   GET /v1/catalog/clinic/contact

import { ENDPOINTS } from '../api/endpoints';
import { httpClient } from '../api/httpClient';
import { toHttpError } from '../api/httpError';
import { ENV } from '../config/env';

export interface SpecialtyDto {
  id: string;
  name: string;
  durationMinutes: number;
  active: boolean;
}

export interface VetDto {
  userId: string;
  firstName: string;
  lastName: string;
  professionalLicense: string | null;
  photoUrl: string | null;
  active: boolean;
}

export interface ClinicContactDto {
  phone: string | null;
  emergencyPhone: string | null;
  whatsapp: string | null;
}

export interface Specialty {
  id: string;
  name: string;
  durationMinutes: number;
}

export interface Veterinarian {
  // userId del veterinario: es el id que esperan disponibilidad y reservas.
  id: string;
  name: string;
}

// El catálogo guarda los nombres en inglés; la app los muestra en español.
const SPECIALTY_LABELS: Record<string, string> = {
  'General Medicine': 'Medicina general',
  Dermatology: 'Dermatología',
  Surgery: 'Cirugía',
  Vaccination: 'Vacunación',
};

export function toSpecialty(dto: SpecialtyDto): Specialty {
  return {
    id: dto.id,
    name: SPECIALTY_LABELS[dto.name] ?? dto.name,
    durationMinutes: dto.durationMinutes,
  };
}

export function toVeterinarian(dto: VetDto): Veterinarian {
  const name = `${dto.firstName ?? ''} ${dto.lastName ?? ''}`.trim();
  return { id: dto.userId, name: name || 'Veterinario' };
}

// --- Datos de ejemplo (solo ENV.USE_MOCKS) ---------------------------------

const SPECIALTIES_MOCK: SpecialtyDto[] = [
  { id: 'esp-general', name: 'General Medicine', durationMinutes: 30, active: true },
  { id: 'esp-vacunas', name: 'Vaccination', durationMinutes: 15, active: true },
  { id: 'esp-dermato', name: 'Dermatology', durationMinutes: 30, active: true },
];

// Los nombres coinciden con los de las citas de ejemplo para simular horas ocupadas.
const VETS_MOCK: (VetDto & { specialtyIds: string[] })[] = [
  {
    userId: 'vet-001',
    firstName: 'Dr. Manuel',
    lastName: 'Soto',
    professionalLicense: 'MV-0001',
    photoUrl: null,
    active: true,
    specialtyIds: ['esp-general', 'esp-vacunas'],
  },
  {
    userId: 'vet-002',
    firstName: 'Dra. Carla',
    lastName: 'Rojas',
    professionalLicense: 'MV-0002',
    photoUrl: null,
    active: true,
    specialtyIds: ['esp-general', 'esp-vacunas'],
  },
  {
    userId: 'vet-003',
    firstName: 'Dr. Ignacio',
    lastName: 'Pérez',
    professionalLicense: 'MV-0003',
    photoUrl: null,
    active: true,
    specialtyIds: ['esp-dermato'],
  },
];

// --- Lecturas ----------------------------------------------------------------

const CATALOG_ERROR_MESSAGES = {
  fallback: 'No se pudo cargar el catálogo de la clínica. Inténtalo más tarde.',
};

async function request<T>(url: string, params?: Record<string, string>): Promise<T> {
  try {
    const { data } = await httpClient.get<T>(url, params ? { params } : undefined);
    return data;
  } catch (error) {
    throw toHttpError(error, CATALOG_ERROR_MESSAGES);
  }
}

async function getSpecialties(): Promise<Specialty[]> {
  const data = ENV.USE_MOCKS
    ? SPECIALTIES_MOCK
    : await request<SpecialtyDto[]>(ENDPOINTS.CATALOG.SPECIALTIES);

  return (Array.isArray(data) ? data : [])
    .filter((item) => item.active !== false)
    .map(toSpecialty)
    .sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

async function getVeterinarians(specialtyId?: string): Promise<Veterinarian[]> {
  let data: VetDto[];

  if (ENV.USE_MOCKS) {
    data = VETS_MOCK.filter((vet) => !specialtyId || vet.specialtyIds.includes(specialtyId));
  } else {
    data = await request<VetDto[]>(
      ENDPOINTS.CATALOG.VETS,
      specialtyId ? { specialtyId } : undefined,
    );
  }

  return (Array.isArray(data) ? data : [])
    .filter((item) => item.active !== false)
    .map(toVeterinarian);
}

// Nombres por id para enriquecer citas y carnet. Si el catálogo falla se devuelve
// un mapa vacío: quien lo usa muestra un texto genérico en vez de romper la pantalla.
async function getVeterinarianNames(): Promise<Map<string, string>> {
  try {
    const vets = await getVeterinarians();
    return new Map(vets.map((vet) => [vet.id, vet.name]));
  } catch {
    return new Map();
  }
}

async function getSpecialtyNames(): Promise<Map<string, string>> {
  try {
    const specialties = await getSpecialties();
    return new Map(specialties.map((item) => [item.id, item.name]));
  } catch {
    return new Map();
  }
}

// Teléfono de emergencia oficial (BR-11). Cae al de ENV si la API no responde.
async function getEmergencyPhone(): Promise<string> {
  if (ENV.USE_MOCKS) return ENV.EMERGENCY_PHONE;

  try {
    const { data } = await httpClient.get<ClinicContactDto>(ENDPOINTS.CATALOG.CLINIC_CONTACT);
    return data?.emergencyPhone || data?.phone || ENV.EMERGENCY_PHONE;
  } catch {
    return ENV.EMERGENCY_PHONE;
  }
}

export const catalogRepository = {
  getSpecialties,
  getVeterinarians,
  getVeterinarianNames,
  getSpecialtyNames,
  getEmergencyPhone,
};
