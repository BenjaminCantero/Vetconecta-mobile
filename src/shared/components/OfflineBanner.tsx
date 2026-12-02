// Responsabilidad: avisar que los datos en pantalla vienen de la caché (capa
// SHARED, G1). "Sin conexión" y, debajo, cuándo se actualizaron los datos.

import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors } from '../../core/theme/colors';
import { fonts } from '../../core/theme/typography';
import { formatDayMonthTime } from '../utils/formatDate';

interface OfflineBannerProps {
  updatedAt: string | null;
  style?: StyleProp<ViewStyle>;
}

export function OfflineBanner({ updatedAt, style }: OfflineBannerProps) {
  const detail = updatedAt
    ? `Te mostramos los datos del ${formatDayMonthTime(updatedAt)}.`
    : 'Te mostramos los últimos datos guardados.';

  return (
    <View
      style={[styles.banner, style]}
      accessible
      accessibilityRole="alert"
      accessibilityLabel={`Sin conexión. ${detail}`}
    >
      <View style={styles.icon}>
        <Ionicons name="cloud-offline" size={20} color={colors.textLight} />
      </View>

      <View style={styles.texts}>
        <Text style={styles.title}>Sin conexión</Text>
        <Text style={styles.text}>{detail}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    padding: 12,
    backgroundColor: colors.tintOrange,
    borderWidth: 1,
    borderColor: '#F3D3B5',
  },

  icon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.statusPending,
    alignItems: 'center',
    justifyContent: 'center',
  },

  texts: {
    flex: 1,
    gap: 2,
  },

  title: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.statusPending,
  },

  text: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: colors.statusPending,
  },
});
