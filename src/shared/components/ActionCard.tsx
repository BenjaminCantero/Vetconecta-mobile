// Responsabilidad: tarjeta de acción con ícono, título y detalle (capa SHARED).
//
// Tres tonos:
// - solid: fondo con el color de la maqueta.
// - soft: fondo teñido con el color e ícono en sólido.
// - quiet: superficie blanca con el color en el ícono.
//
// Todas llevan la sombra común y el ícono grande y transparente de fondo.
// La tarjeta completa funciona como botón.
// El realce al tocar utiliza android_ripple.

import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors } from '../../core/theme/colors';
import { cardShadow, radii } from '../../core/theme/surfaces';
import { fonts } from '../../core/theme/typography';

interface ActionCardProps {
  title: string;
  subtitle: string;
  actionLabel: string;
  color: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  onPress: () => void;
  tone?: 'solid' | 'soft' | 'quiet';
  value?: string;
  style?: StyleProp<ViewStyle>;
}

export function ActionCard({
  title,
  subtitle,
  actionLabel,
  color,
  icon,
  onPress,
  tone = 'solid',
  value,
  style,
}: ActionCardProps) {
  const solid = tone === 'solid';
  const palette = TONES[tone](color);

  const accessibleLabel = [title, value, subtitle].filter(Boolean).join('. ');

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibleLabel}
      accessibilityHint={actionLabel}
      android_ripple={{
        color: solid ? 'rgba(255,255,255,0.18)' : `${color}33`,
      }}
      style={[styles.card, { backgroundColor: palette.background }, style]}
    >
      {/* Ícono grande de fondo: decorativo. */}
      <View
        style={styles.watermark}
        pointerEvents="none"
        importantForAccessibility="no-hide-descendants"
      >
        <Ionicons name={icon} size={92} color={palette.watermark} />
      </View>

      <View style={styles.topRow}>
        <View style={[styles.iconCircle, { backgroundColor: palette.iconBackground }]}>
          <Ionicons name={icon} size={19} color={palette.icon} />
        </View>

        <View style={[styles.chevron, { backgroundColor: palette.chevronBackground }]}>
          <Ionicons name="chevron-forward" size={16} color={palette.chevron} />
        </View>
      </View>

      <View>
        {value !== undefined && (
          <Text style={[styles.value, { color: palette.primary }]}>{value}</Text>
        )}

        <Text style={[styles.title, { color: palette.primary }]}>{title}</Text>

        <Text style={[styles.subtitle, { color: palette.secondary }]}>{subtitle}</Text>
      </View>
    </Pressable>
  );
}

// Mezcla un color #RRGGBB con blanco. Da el mismo tono que un color
// semitransparente sobre blanco, pero opaco: en Android la sombra (elevation)
// se ve a través de un fondo semitransparente.
function tintOf(hex: string, amount: number): string {
  const value = Number.parseInt(hex.slice(1, 7), 16);
  const mix = (channel: number) => Math.round(channel * amount + 255 * (1 - amount));
  const r = mix((value >> 16) & 255);
  const g = mix((value >> 8) & 255);
  const b = mix(value & 255);

  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

interface TonePalette {
  background: string;
  iconBackground: string;
  icon: string;
  primary: string;
  secondary: string;
  watermark: string;
  chevronBackground: string;
  chevron: string;
}

const TONES: Record<NonNullable<ActionCardProps['tone']>, (color: string) => TonePalette> = {
  solid: (color) => ({
    background: color,
    iconBackground: 'rgba(255,255,255,0.24)',
    icon: colors.textLight,
    primary: colors.textLight,
    secondary: colors.textLight,
    watermark: 'rgba(255,255,255,0.16)',
    chevronBackground: 'rgba(255,255,255,0.22)',
    chevron: colors.textLight,
  }),

  soft: (color) => ({
    background: tintOf(color, 0.14),
    iconBackground: color,
    icon: colors.textLight,
    primary: colors.appTitle,
    secondary: colors.appMuted,
    watermark: `${color}1A`,
    chevronBackground: colors.appSurface,
    chevron: color,
  }),

  quiet: (color) => ({
    background: colors.appSurface,
    iconBackground: `${color}1F`,
    icon: color,
    primary: colors.appTitle,
    secondary: colors.appMuted,
    watermark: `${color}12`,
    chevronBackground: `${color}1F`,
    chevron: color,
  }),
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 48,
    minHeight: 128,
    borderRadius: radii.card,
    padding: 16,
    gap: 14,
    justifyContent: 'space-between',
    overflow: 'hidden',
    ...cardShadow,
  },

  watermark: {
    position: 'absolute',
    right: -14,
    bottom: -16,
    transform: [{ rotate: '-12deg' }],
  },

  chevron: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },

  value: {
    marginBottom: 2,
    fontFamily: fonts.extrabold,
    fontSize: 30,
    lineHeight: 36,
  },

  title: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 20,
  },

  subtitle: {
    marginTop: 3,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 19,
  },
});
