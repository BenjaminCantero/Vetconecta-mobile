// Mappers puros de mascotas y carnet contra las respuestas reales del gateway.

import type { ClinicalEventDto, PetDto } from '../petsDto';
import { toClinicalEvent, toNumber, toPet } from '../petsRepository';

jest.mock('../../../../core/config/env', () => ({
  ENV: { API_BASE_URL: 'http://test', API_TIMEOUT_MS: 1000, USE_MOCKS: false },
}));

jest.mock('../../../../core/api/httpClient', () => ({
  httpClient: { get: jest.fn() },
}));

const POLO: PetDto = {
  id: '33333333-3333-3333-3333-333333333331',
  clientId: '22222222-2222-2222-2222-222222222222',
  name: 'Polo',
  species: 'dog',
  breed: 'Labrador',
  sex: 'male',
  birthDate: '2025-05-10',
  color: 'Dorado',
  microchip: '985112345678901',
  photoUrl: null,
  active: true,
  age: { years: 1, months: 6, displayAge: '1 año y 6 meses' },
};

const CHECKUP: ClinicalEventDto = {
  id: 'e2',
  petId: POLO.id,
  veterinarianId: 'vet-1',
  type: 'checkup',
  date: '2026-11-02T13:00:00.000Z',
  weightKg: '12.40',
  temperatureC: '38.5',
  reason: 'Control de crecimiento',
  diagnosis: null,
  notes: 'Peso acorde a la edad.',
  nextCheckup: null,
  vaccinationDetails: null,
};

const VACCINE: ClinicalEventDto = {
  ...CHECKUP,
  id: 'e1',
  type: 'vaccine',
  date: '2026-08-04T14:00:00.000Z',
  weightKg: '6.80',
  reason: 'Vacuna múltiple',
  notes: 'Sin reacciones adversas.',
  nextCheckup: '2999-12-12',
  vaccinationDetails: {
    id: 'v1',
    vaccine: 'Múltiple (DHPPi)',
    laboratory: 'Zoetis',
    batch: 'LOT-2026-A1',
    boosterDate: '2999-12-12',
  },
};

describe('toPet', () => {
  it('traduce especie y sexo, y no inventa datos', () => {
    expect(toPet(POLO)).toEqual({
      id: POLO.id,
      name: 'Polo',
      species: 'perro',
      breed: 'Labrador',
      birthDate: '2025-05-10',
      ownerId: POLO.clientId,
      sex: 'macho',
      sterilized: false,
      microchip: '985112345678901',
      weightKg: null,
      nextControlDate: null,
      photoUrl: null,
    });
  });

  it.each([
    ['cat', 'female', 'gato', 'hembra'],
    ['bird', null, 'otro', 'desconocido'],
  ])('%s/%s → %s/%s', (species, sex, expectedSpecies, expectedSex) => {
    const pet = toPet({ ...POLO, species, sex });
    expect(pet.species).toBe(expectedSpecies);
    expect(pet.sex).toBe(expectedSex);
  });

  it('toma el último peso y el próximo control desde el carnet', () => {
    const pet = toPet(POLO, [VACCINE, CHECKUP]);
    expect(pet.weightKg).toBe(12.4);
    expect(pet.nextControlDate).toBe('2999-12-12');
  });

  it('tolera raza y fecha de nacimiento vacías', () => {
    const pet = toPet({ ...POLO, breed: null, birthDate: null });
    expect(pet.breed).toBe('Sin raza registrada');
    expect(pet.birthDate).toBe('');
  });
});

describe('toClinicalEvent', () => {
  const names = new Map([['vet-1', 'Vet One']]);

  it('mapea tipos del backend y resuelve el veterinario', () => {
    expect(toClinicalEvent(CHECKUP, names)).toEqual({
      id: 'e2',
      petId: POLO.id,
      type: 'control',
      description: 'Control de crecimiento. Peso acorde a la edad.',
      date: CHECKUP.date,
      veterinarian: 'Vet One',
    });
    expect(toClinicalEvent(VACCINE, names).type).toBe('vacuna');
    expect(toClinicalEvent({ ...CHECKUP, type: 'consultation' }, names).type).toBe('control');
  });

  it('incluye la vacuna y usa un texto genérico sin veterinario conocido', () => {
    const event = toClinicalEvent({ ...VACCINE, reason: null, notes: null, veterinarianId: 'x' });
    expect(event.description).toBe('Vacuna: Múltiple (DHPPi)');
    expect(event.veterinarian).toBe('Veterinario de la clínica');
  });
});

describe('toNumber', () => {
  it.each([
    ['12.40', 12.4],
    [7, 7],
    [null, null],
    ['', null],
    ['abc', null],
  ])('%s → %s', (input, expected) => {
    expect(toNumber(input)).toBe(expected);
  });
});
