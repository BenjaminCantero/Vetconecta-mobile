// Responsabilidad: errores de dominio del flujo de auth (capa DOMAIN).
// Los lanza la capa data; presentation muestra su mensaje junto al campo.

export class InvalidSetupCodeError extends Error {
  constructor() {
    super('El código no es correcto. Revisa el correo e inténtalo nuevamente.');
    this.name = 'InvalidSetupCodeError';
  }
}

export class ExpiredSetupCodeError extends Error {
  constructor() {
    super('El código venció. Pide a tu clínica que te envíe uno nuevo.');
    this.name = 'ExpiredSetupCodeError';
  }
}

export class PasswordAlreadySetError extends Error {
  constructor() {
    super('Esta cuenta ya tiene contraseña. Inicia sesión o recupera tu acceso.');
    this.name = 'PasswordAlreadySetError';
  }
}
