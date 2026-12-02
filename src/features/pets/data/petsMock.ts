// Responsabilidad: datos de ejemplo de mascotas y carnet (capa DATA).
// Reproducen la forma exacta de GET /v1/clients/me/pets y
// GET /v1/clinical/pets/:id/carnet, para que el mapeo a entidades del dominio
// sea el mismo con mock y con backend. Los ids coinciden con el mock de citas.
// Se usan solo con ENV.USE_MOCKS.

import type { ClinicalEventDto, PetDto } from './petsDto';

export const petsMock: PetDto[] = [
  {
    id: 'mascota-001',
    clientId: 'mock-client-id',
    name: 'Rocky',
    species: 'dog',
    breed: 'Labrador retriever',
    sex: 'male',
    birthDate: '2021-03-12',
    color: 'Dorado',
    microchip: '941000028491023',
    photoUrl: null,
    active: true,
  },
  {
    id: 'mascota-002',
    clientId: 'mock-client-id',
    name: 'Luna',
    species: 'cat',
    breed: 'Siamés',
    sex: 'female',
    birthDate: '2024-11-02',
    color: 'Crema',
    microchip: '941000028491024',
    photoUrl: null,
    active: true,
  },
];

function event(
  partial: Pick<ClinicalEventDto, 'id' | 'petId' | 'veterinarianId' | 'type' | 'date'> &
    Partial<ClinicalEventDto>,
): ClinicalEventDto {
  return {
    weightKg: null,
    temperatureC: null,
    reason: null,
    diagnosis: null,
    notes: null,
    nextCheckup: null,
    vaccinationDetails: null,
    ...partial,
  };
}

export const clinicalEventsMock: ClinicalEventDto[] = [
  event({
    id: 'evento-001',
    petId: 'mascota-001',
    veterinarianId: 'vet-001',
    type: 'vaccine',
    date: '2025-09-20T10:00:00.000Z',
    reason: 'Vacuna antirrábica anual',
    vaccinationDetails: {
      id: 'vac-001',
      vaccine: 'Antirrábica',
      laboratory: 'Zoetis',
      batch: 'LOT-2025-R1',
      boosterDate: '2026-09-20',
    },
  }),
  event({
    id: 'evento-002',
    petId: 'mascota-001',
    veterinarianId: 'vet-001',
    type: 'checkup',
    date: '2025-09-20T10:30:00.000Z',
    weightKg: '31.00',
    notes: 'Control anual: peso 31 kg, sin observaciones',
    nextCheckup: '2026-10-15',
  }),
  event({
    id: 'evento-003',
    petId: 'mascota-001',
    veterinarianId: 'vet-002',
    type: 'consultation',
    date: '2026-02-08T15:00:00.000Z',
    reason: 'Cojera tras torcedura',
    diagnosis: 'Esguince leve',
    notes: 'Antiinflamatorio por 7 días tras torcedura',
  }),
  event({
    id: 'evento-004',
    petId: 'mascota-002',
    veterinarianId: 'vet-002',
    type: 'vaccine',
    date: '2025-01-15T09:00:00.000Z',
    reason: 'Vacuna triple felina, primera dosis',
  }),
  event({
    id: 'evento-005',
    petId: 'mascota-002',
    veterinarianId: 'vet-002',
    type: 'checkup',
    date: '2025-06-13T11:00:00.000Z',
    weightKg: '6.00',
    notes: 'Control post operatorio, retiro de puntos',
    nextCheckup: '2026-09-28',
  }),
];
