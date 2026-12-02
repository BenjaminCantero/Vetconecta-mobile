// Responsabilidad: tipos request/response de la API de auth (capa DATA).
//
// Forma cruda de los datos tal cual los entrega el backend,
// antes de mapearlos a entidades del dominio.

// -----------------------------------------------------------------------------
// LOGIN
// -----------------------------------------------------------------------------
//
// POST /v1/auth/login → 201. `identifier` acepta correo o RUT.
// El backend no entrega refresh token: el JWT dura 15 minutos.
// No se usa GET /v1/auth/me: hoy responde sin correo ni clientId.

export interface LoginRequestDto {
  identifier: string;
  password: string;
}

export interface LoginResponseDto {
  id: string;
  email: string;
  role: 'owner' | 'vet' | 'reception' | 'admin';
  status: string;
  accessToken: string;
  // Aún no viene; el backend debería incluirlo (ver docs/API.md).
  clientId?: string;
}

// -----------------------------------------------------------------------------
// REGISTRO DE DUEÑO (solo mock: POST /v1/auth/register es un stub)
// -----------------------------------------------------------------------------

export interface RegisterRequestDto {
  nombres: string;
  apellidos: string;
  rut: string;
  email: string;
  telefono: string;
  password: string;
}

// -----------------------------------------------------------------------------
// RECUPERACIÓN DE CONTRASEÑA (solo mock: sin endpoint)
// -----------------------------------------------------------------------------

export interface PasswordResetRequestDto {
  email: string;
}

// -----------------------------------------------------------------------------
// CREAR CONTRASEÑA CON CÓDIGO (solo mock: sin endpoint)
// -----------------------------------------------------------------------------

export interface SetPasswordRequestDto {
  email: string;
  code: string;
  password: string;
}
