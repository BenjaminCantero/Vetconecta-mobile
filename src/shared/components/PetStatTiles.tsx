// Responsabilidad: casillas de datos de una mascota (capa SHARED).
// Ícono, valor y etiqueta sobre el color propio de la mascota. Las usan la
// ficha del inicio, la de Mis mascotas y la del detalle.

import type { ComponentProps } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { colors } from '../../core/theme/colors';
import { radii } from '../../core/theme/surfaces';
import { fonts } from '../../core/theme/typography';
import { usePetColor } from '../hooks/usePetColor';

export interface PetStatTile {
  icon: ComponentProps<typeof MaterialCommunityIcons>['name'];
  label: string;
  value: string;
}

interface PetStatTilesProps {
  pet: { id?: string; name: string };
  items: PetStatTile[];
}

export function PetStatTiles({ pet, items }: PetStatTilesProps) {
  const { fontScale } = useWindowDimensions();
  const palette = usePetColor(pet);

  return (
    <View style={[styles.row, fontScale >= 1.3 && styles.column]}>
      {items.map((item) => (
        <View
          key={item.label}
          accessible
          accessibilityLabel={`${item.label}: ${item.value}`}
          style={[styles.tile, { backgroundColor: palette.tint }]}
        >
          <MaterialCommunityIcons name={item.icon} size={20} color={palette.main} />
          <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
            {item.value}
          </Text>
          <Text style={styles.label}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 10,
  },

  column: {
    flexDirection: 'column',
  },

  tile: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: radii.inner,
  },

  value: {
    marginTop: 2,
    fontFamily: fonts.extrabold,
    fontSize: 15,
    color: colors.appTitle,
  },

  label: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.appMuted,
    textAlign: 'center',
  },
});
