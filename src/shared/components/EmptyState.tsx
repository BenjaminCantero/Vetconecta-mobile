// Responsabilidad: estado vacío o de error con ilustración (capa SHARED).
// Reemplaza los textos sueltos: ilustración, título, texto y una acción
// opcional para que la pantalla nunca quede en blanco.

import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '../../core/theme/colors';
import { fonts } from '../../core/theme/typography';
import { Button } from './Button';
import { Illustration, type IllustrationKind } from './Illustration';

interface EmptyStateProps {
  illustration: IllustrationKind;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  // Tarjeta blanca (dentro de una lista) o sin fondo (pantalla completa).
  variant?: 'card' | 'plain';
  // Para errores: el lector de pantalla lo anuncia como alerta.
  isAlert?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function EmptyState({
  illustration,
  title,
  message,
  actionLabel,
  onAction,
  variant = 'plain',
  isAlert = false,
  style,
}: EmptyStateProps) {
  return (
    <View style={[styles.container, variant === 'card' && styles.card, style]}>
      <Illustration kind={illustration} size={variant === 'card' ? 136 : 168} />

      <View
        style={styles.texts}
        accessible
        accessibilityRole={isAlert ? 'alert' : undefined}
        accessibilityLiveRegion="polite"
      >
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        {message ? <Text style={styles.message}>{message}</Text> : null}
      </View>

      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} style={styles.action} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    gap: 6,
  },

  card: {
    borderRadius: 24,
    backgroundColor: colors.appSurface,
    borderWidth: 1,
    borderColor: colors.appDivider,
  },

  texts: {
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },

  title: {
    fontFamily: fonts.extrabold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.appTitle,
    textAlign: 'center',
  },

  message: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.appMuted,
    textAlign: 'center',
    maxWidth: 320,
  },

  action: {
    marginTop: 12,
    minWidth: 180,
    borderRadius: 999,
  },
});
