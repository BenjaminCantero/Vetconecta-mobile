// Responsabilidad: tarjeta destacada de la próxima cita (feature home).
// Es el elemento principal del inicio y lleva el degradé de marca: la fecha se dibuja como hoja de
// calendario para que se lea de un vistazo cuándo es la cita.

import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { DateLeaf } from '../../../../shared/components/DateLeaf';
import { dateLeafParts, formatDaysUntil } from '../../../../shared/utils/formatDate';
import { colors } from '../../../../core/theme/colors';
import { cardShadow, radii } from '../../../../core/theme/surfaces';
import { fonts } from '../../../../core/theme/typography';

interface HeroAppointmentCardProps {
  date: string;
  petName: string;
  reason: string;
  veterinarian: string;
  onPress: () => void;
}

export function HeroAppointmentCard({
  date,
  petName,
  reason,
  veterinarian,
  onPress,
}: HeroAppointmentCardProps) {
  const { time } = dateLeafParts(date);
  const { width, fontScale } = useWindowDimensions();

  const useVerticalLayout = fontScale >= 1.3 || width < 340;

  return (
    <LinearGradient
      colors={[colors.gradientStart, colors.gradientEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      {/* Marca de agua: queda recortada por el borde de la tarjeta. */}
      <Ionicons
        name="paw"
        size={150}
        color="rgba(255,255,255,0.18)"
        style={styles.watermark}
        importantForAccessibility="no"
      />

      <View style={[styles.body, useVerticalLayout && styles.bodyVertical]}>
        <DateLeaf isoDate={date} accent={colors.gradientEnd} size="large" />

        <View style={[styles.texts, useVerticalLayout && styles.textsVertical]}>
          <Text style={styles.reason}>{reason}</Text>

          <Text style={styles.petName}>Próxima cita de {petName}</Text>

          <Text style={styles.detail}>{veterinarian}</Text>

          <View style={styles.timeRow}>
            <Ionicons name="time-outline" size={15} color={colors.textLight} />

            <Text style={styles.time}>
              {time} h, {formatDaysUntil(date)}
            </Text>
          </View>
        </View>
      </View>

      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Ver cita de ${petName}`}
        android_ripple={{ color: colors.tintPurple }}
        style={styles.button}
      >
        <Text style={styles.buttonLabel}>Ver cita</Text>
      </Pressable>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.card,
    padding: 20,
    overflow: 'hidden',
    ...cardShadow,
  },

  watermark: {
    position: 'absolute',
    right: -28,
    bottom: -34,
    transform: [{ rotate: '-18deg' }],
  },

  petName: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: 'rgba(255,255,255,0.92)',
  },

  body: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 0,
  },

  bodyVertical: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },

  texts: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },

  textsVertical: {
    flex: 0,
    width: '100%',
  },

  reason: {
    fontFamily: fonts.extrabold,
    fontSize: 21,
    lineHeight: 26,
    color: colors.textLight,
  },

  detail: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: 'rgba(255,255,255,0.92)',
  },

  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 8,
  },

  time: {
    flexShrink: 1,
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.textLight,
  },

  button: {
    alignSelf: 'flex-start',
    marginTop: 18,
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 22,
    borderRadius: 999,
    backgroundColor: colors.appSurface,
  },

  buttonLabel: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.appHeading,
  },
});
