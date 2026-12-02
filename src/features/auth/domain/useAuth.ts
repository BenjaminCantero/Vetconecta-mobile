// Responsabilidad: casos de uso de autenticación (capa DOMAIN de auth).
//
// Define el contrato AuthRepository, implementado en la capa data.
//
// Expone:
// - sesión activa
// - login
// - registro
// - recuperación de contraseña
// - creación de contraseña con código del correo
// - logout
//
// No conoce Axios, fetch, endpoints ni AsyncStorage.

import { useCallback, useEffect, useState } from 'react';

import type { User } from './User';

// -----------------------------------------------------------------------------
// LOGIN
// -----------------------------------------------------------------------------

export interface Credentials {
  email: string;
  password: string;
}

// -----------------------------------------------------------------------------
// REGISTRO
// -----------------------------------------------------------------------------

export interface RegisterData {
  nombres: string;
  apellidos: string;
  rut: string;
  email: string;
  telefono: string;
  password: string;
}

// -----------------------------------------------------------------------------
// RECUPERACIÓN DE CONTRASEÑA
// -----------------------------------------------------------------------------

export interface PasswordResetData {
  email: string;
}

// -----------------------------------------------------------------------------
// CREAR CONTRASEÑA CON CÓDIGO DEL CORREO
// -----------------------------------------------------------------------------

export interface SetPasswordData {
  email: string;
  code: string;
  password: string;
}

// -----------------------------------------------------------------------------
// CONTRATO DEL REPOSITORIO
// -----------------------------------------------------------------------------

export interface AuthRepository {
  login: (credentials: Credentials) => Promise<{
    user: User;
    accessToken: string;
  }>;

  register: (data: RegisterData) => Promise<void>;

  requestPasswordReset: (data: PasswordResetData) => Promise<void>;

  // Crea la contraseña con el código del correo. No inicia sesión: después
  // el dueño entra por el login de siempre.
  setPassword: (data: SetPasswordData) => Promise<void>;

  getStoredUser: () => Promise<User | null>;

  clearSession: () => Promise<void>;

  // Suscribe un listener que se dispara cuando la API rechaza el token (401).
  // Devuelve la función para desuscribirse.
  onSessionExpired: (listener: () => void) => () => void;
}

// -----------------------------------------------------------------------------
// CASOS DE USO
// -----------------------------------------------------------------------------

export function useAuth(authRepository: AuthRepository) {
  const [user, setUser] = useState<User | null>(null);

  // Solo la recuperación de la sesión guardada: RootNavigator no dibuja nada
  // mientras es true. Las acciones (login, registro...) usan isSubmitting para
  // no desmontar la pantalla y poder mostrar su error.
  const [isLoading, setIsLoading] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);

  // ---------------------------------------------------------------------------
  // RECUPERAR SESIÓN GUARDADA
  // ---------------------------------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    authRepository
      .getStoredUser()
      .then((storedUser) => {
        if (!cancelled) {
          setUser(storedUser);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authRepository]);

  // ---------------------------------------------------------------------------
  // SESIÓN EXPIRADA (401)
  // ---------------------------------------------------------------------------
  //
  // Los tokens ya se borraron en la capa data; al limpiar el usuario,
  // RootNavigator vuelve al flujo de login.

  useEffect(() => authRepository.onSessionExpired(() => setUser(null)), [authRepository]);

  // ---------------------------------------------------------------------------
  // LOGIN
  // ---------------------------------------------------------------------------

  const login = useCallback(
    async (credentials: Credentials) => {
      setIsSubmitting(true);

      try {
        const { user: loggedUser } = await authRepository.login(credentials);

        setUser(loggedUser);

        return loggedUser;
      } finally {
        setIsSubmitting(false);
      }
    },
    [authRepository],
  );

  // ---------------------------------------------------------------------------
  // REGISTRO
  // ---------------------------------------------------------------------------

  const register = useCallback(
    async (data: RegisterData) => {
      setIsSubmitting(true);

      try {
        await authRepository.register(data);
      } finally {
        setIsSubmitting(false);
      }
    },
    [authRepository],
  );

  // ---------------------------------------------------------------------------
  // RECUPERAR CONTRASEÑA
  // ---------------------------------------------------------------------------

  const requestPasswordReset = useCallback(
    async (data: PasswordResetData) => {
      setIsSubmitting(true);

      try {
        await authRepository.requestPasswordReset(data);
      } finally {
        setIsSubmitting(false);
      }
    },
    [authRepository],
  );

  // ---------------------------------------------------------------------------
  // CREAR CONTRASEÑA
  // ---------------------------------------------------------------------------
  //
  // No usa isLoading: RootNavigator deja de renderizar mientras isLoading es
  // true y se perdería la pantalla. La pantalla maneja su propio estado de carga.

  const setPassword = useCallback(
    (data: SetPasswordData) => authRepository.setPassword(data),
    [authRepository],
  );

  // ---------------------------------------------------------------------------
  // LOGOUT
  // ---------------------------------------------------------------------------

  const logout = useCallback(async () => {
    setIsLoading(true);

    try {
      await authRepository.clearSession();

      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, [authRepository]);

  return {
    user,

    isLoading,

    isSubmitting,

    isAuthenticated: !!user,

    login,

    register,

    requestPasswordReset,

    setPassword,

    logout,
  };
}
