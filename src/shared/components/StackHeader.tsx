// Responsabilidad: encabezado de marca de las pantallas internas (capa SHARED).
// Botón volver, título y subtítulo sobre el degradé; lo que vaya en children
// (p. ej. el selector de mascotas o el progreso) se dibuja debajo.

import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors } from '../../core/theme/colors';
import { fonts } from '../../core/theme/typography';
import { BrandHeader } from './BrandHeader';

interface StackHeaderProps {
  title: string;
  subtitle?: string;
  onBack: () => void;
  backDisabled?: boolean;
  children?: ReactNode;
}

export function StackHeader({
  title,
  subtitle,
  onBack,
  backDisabled = false,
  children,
}: StackHeaderProps) {
  return (
    <BrandHeader>
      <View style={styles.row}>
        <Pressable
          onPress={onBack}
          disabled={backDisabled}
          accessibilityRole="button"
          accessibilityLabel="Volver"
          accessibilityHint="Regresa a la pantalla anterior"
          accessibilityState={{ disabled: backDisabled }}
          android_ripple={{ color: 'rgba(255,255,255,0.3)', borderless: true }}
          style={[styles.back, backDisabled && styles.disabled]}
        >
          <Ionicons name="chevron-back" size={24} color={colors.textLight} />
        </Pressable>

        <View style={styles.titles}>
          <Text accessibilityRole="header" style={styles.title} numberOfLines={2}>
            {title}
          </Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
      </View>

      {children}
    </BrandHeader>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  back: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },

  disabled: {
    opacity: 0.5,
  },

  titles: {
    flex: 1,
    minWidth: 0,
  },

  title: {
    fontFamily: fonts.extrabold,
    fontSize: 22,
    lineHeight: 28,
    color: colors.textLight,
  },

  subtitle: {
    marginTop: 2,
    fontFamily: fonts.medium,
    fontSize: 14,
    color: 'rgba(255,255,255,0.85)',
  },
});
