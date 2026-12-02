// Responsabilidad: título y botones de la pantalla (capa SHARED). Va dentro de
// <BrandHeader>, por eso usa texto blanco y botones translúcidos.
// Admite una acción extra a la izquierda de la campana (ej. cerrar sesión).

import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors } from '../../core/theme/colors';
import { fonts } from '../../core/theme/typography';

interface ScreenHeaderProps {
  title: string;
  eyebrow?: string;
  // Línea bajo el título, p. ej. "2 mascotas".
  subtitle?: string;
  onBellPress?: () => void;
  hasUnread?: boolean;
  extraAction?: {
    icon: ComponentProps<typeof Ionicons>['name'];
    label: string;
    onPress: () => void;
  };
}

export function ScreenHeader({
  title,
  eyebrow,
  subtitle,
  onBellPress,
  hasUnread = false,
  extraAction,
}: ScreenHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.titles}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.title} accessibilityRole="header" allowFontScaling numberOfLines={2}>
          {title}
        </Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>

      {extraAction && (
        <Pressable
          onPress={extraAction.onPress}
          accessibilityRole="button"
          accessibilityLabel={extraAction.label}
          android_ripple={{
            color: 'rgba(255,255,255,0.3)',
            borderless: true,
          }}
          style={styles.bell}
        >
          <Ionicons name={extraAction.icon} size={20} color={colors.textLight} />
        </Pressable>
      )}

      {onBellPress && (
        <Pressable
          onPress={onBellPress}
          accessibilityRole="button"
          accessibilityLabel={
            hasUnread ? 'Notificaciones, tienes notificaciones sin leer' : 'Notificaciones'
          }
          accessibilityHint="Abre la pantalla de notificaciones"
          android_ripple={{
            color: 'rgba(255,255,255,0.3)',
            borderless: true,
          }}
          style={styles.bell}
        >
          <Ionicons name="notifications-outline" size={20} color={colors.textLight} />

          {hasUnread && <View style={styles.dot} />}
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },

  titles: {
    flex: 1,
    minWidth: 0,
  },

  eyebrow: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: 'rgba(255,255,255,0.85)',
  },
  title: {
    fontFamily: fonts.extrabold,
    fontSize: 26,
    color: colors.textLight,
    lineHeight: 34,
  },
  subtitle: {
    marginTop: 2,
    fontFamily: fonts.medium,
    fontSize: 14,
    color: 'rgba(255,255,255,0.85)',
  },

  bell: {
    width: 48,
    height: 48,
    flexShrink: 0,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },

  dot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.danger,
    borderWidth: 1.5,
    borderColor: colors.gradientStart,
  },
});
