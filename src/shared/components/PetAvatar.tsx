// Responsabilidad: avatar circular de mascota (capa SHARED).
// Con foto muestra la foto; sin foto, el ícono de su especie sobre el color
// propio de la mascota (usePetColor), para que cada una se reconozca de un vistazo.

import {
  Image,
  StyleSheet,
  View,
  type ImageStyle,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

import { colors } from '../../core/theme/colors';
import { usePetColor } from '../hooks/usePetColor';

export type PetAvatarSpecies = 'perro' | 'gato' | 'otro';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

const SPECIES_ICON: Record<PetAvatarSpecies, IconName> = {
  perro: 'dog',
  gato: 'cat',
  otro: 'paw',
};

interface PetAvatarProps {
  // Con el id, el color sale del lugar de la mascota en la lista del dueño.
  id?: string;
  name: string;
  photoUrl?: string | null;
  species?: PetAvatarSpecies;
  size?: number;
  selected?: boolean;
  style?: StyleProp<ViewStyle & ImageStyle>;
}

export function PetAvatar({
  id,
  name,
  photoUrl,
  species = 'otro',
  size = 64,
  selected = false,
  style,
}: PetAvatarProps) {
  const palette = usePetColor({ id, name });
  const circle = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };
  const ring = selected && { borderWidth: Math.max(2, size * 0.04), borderColor: palette.main };

  if (photoUrl) {
    return (
      <Image
        source={{ uri: photoUrl }}
        style={[styles.avatar, circle, ring, style]}
        accessibilityLabel={`Foto de ${name}`}
      />
    );
  }

  return (
    <View
      style={[styles.avatar, circle, { backgroundColor: palette.tint }, ring, style]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={name}
    >
      <MaterialCommunityIcons
        name={SPECIES_ICON[species]}
        size={size * 0.56}
        color={palette.main}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
