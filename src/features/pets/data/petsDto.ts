// Responsabilidad: tipos response de la API de pets (capa DATA).
// Forma cruda tal cual la entrega el backend, antes de mapear a entidades.

// GET /v1/clients/me/pets y GET /v1/pets/:id (clients-pets-service).
export interface PetAgeDto {
  years: number;
  months: number;
  displayAge: string;
}

export interface PetDto {
  id: string;
  clientId: string;
  name: string;
  species: string; // dog | cat | ...
  breed: string | null;
  sex: string | null; // male | female
  birthDate: string | null; // YYYY-MM-DD
  color: string | null;
  microchip: string | null;
  photoUrl: string | null;
  active: boolean;
  age?: PetAgeDto | null;
}

// GET /v1/clinical/pets/:petId/carnet (clinical-records-service).
// Los decimales llegan como string ("12.40").
export interface VaccinationDetailsDto {
  id: string;
  vaccine: string;
  laboratory: string | null;
  batch: string | null;
  boosterDate: string | null;
}

export interface ClinicalEventDto {
  id: string;
  petId: string;
  veterinarianId: string;
  type: string; // consultation | vaccine | checkup
  date: string; // ISO 8601
  weightKg: string | number | null;
  temperatureC: string | number | null;
  reason: string | null;
  diagnosis: string | null;
  notes: string | null;
  nextCheckup: string | null; // YYYY-MM-DD
  vaccinationDetails: VaccinationDetailsDto | null;
}
