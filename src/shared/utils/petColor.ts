// Responsabilidad: color de identidad de cada mascota (capa SHARED).
// Se elige por la posición de la mascota en la lista del dueño, así dos
// mascotas de la misma casa nunca comparten color. Si no se conoce la
// posición, se usa el nombre. Así la misma mascota tiene siempre el mismo color
// en avatares, selectores y tarjetas, sin guardar nada.

import { colors } from '../../core/theme/colors';

export interface PetColor {
  // Color fuerte: ícono, borde y texto destacado. Contraste AA sobre `tint`.
  main: string;
  // Fondo suave del avatar y de las tarjetas.
  tint: string;
}

export const PET_COLORS: readonly PetColor[] = [
  { main: colors.cardPurple, tint: colors.tintPurple },
  { main: colors.cardSky, tint: '#E0EFF7' },
  { main: colors.cardLeaf, tint: colors.tintGreen },
  { main: colors.cardCoral, tint: colors.tintOrange },
  { main: colors.cardPinkStart, tint: colors.tintPink },
];

export function petColor(name: string, position?: number): PetColor {
  if (position !== undefined && position >= 0) {
    return PET_COLORS[position % PET_COLORS.length];
  }

  const key = name.trim().toLowerCase();
  let hash = 0;

  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }

  return PET_COLORS[hash % PET_COLORS.length];
}
