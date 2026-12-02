// Responsabilidad: superficies compartidas de la app (capa CORE).
// Una sola sombra y un solo radio para todas las tarjetas, así los paneles,
// las citas y las fichas se ven como parte del mismo diseño.

import type { ViewStyle } from 'react-native';

import { colors } from './colors';

export const radii = {
  card: 24,
  inner: 16,
} as const;

// Sombra morada suave. En Android, elevation dibuja la sombra del sistema.
export const cardShadow: ViewStyle = {
  shadowColor: colors.gradientEnd,
  shadowOpacity: 0.1,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 6 },
  elevation: 3,
};

export const cardSurface: ViewStyle = {
  borderRadius: radii.card,
  backgroundColor: colors.appSurface,
  ...cardShadow,
};
