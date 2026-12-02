// GET /v1/clients/me → 200 (clients-pets-service, solo rol owner).
export interface OwnerProfileDto {
  id: string;
  userId: string;
  rut: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  address: string | null;
  district: string | null;
  active: boolean;
}

// PATCH /v1/clients/me. El backend rechaza cambios de RUT y nombre (BR-15).
export interface UpdateContactDto {
  email: string;
  phone: string;
}
