import type { OwnerProfileDto } from './profileDto';

// Datos de ejemplo con la misma forma que GET /v1/clients/me (solo ENV.USE_MOCKS).
export const ownerProfileMock: OwnerProfileDto = {
  id: '22222222-2222-2222-2222-222222222222',
  userId: 'mock-user-id',
  rut: '12.345.678-9',
  firstName: 'Camila',
  lastName: 'Rojas',
  email: 'camila.rojas@correo.cl',
  phone: '+56987654321',
  address: 'Av. Alemania 1234',
  district: 'Temuco',
  active: true,
};

export const MOCK_CURRENT_PASSWORD = 'Vetconecta123';
