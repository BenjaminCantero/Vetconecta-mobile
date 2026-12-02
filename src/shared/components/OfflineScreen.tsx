// Responsabilidad: pantalla sin conexión (capa SHARED). Se muestra cuando no
// hay red y tampoco hay datos guardados que enseñar. Lleva el logo de la app y
// vuelve a cargar sola en cuanto el teléfono recupera la conexión.

import { useEffect } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { subscribeToReconnect } from '../../core/network/connectivity';
import { colors } from '../../core/theme/colors';
import { fonts } from '../../core/theme/typography';
import { callClinic } from '../utils/callClinic';
import { BrandGradient } from './BrandGradient';
import { Button } from './Button';

const LOGO = require('../../../assets/images/logo.png');

interface OfflineScreenProps {
  onRetry?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function OfflineScreen({ onRetry, style }: OfflineScreenProps) {
  useEffect(() => (onRetry ? subscribeToReconnect(onRetry) : undefined), [onRetry]);

  return (
    <View style={[styles.container, style]}>
      <View
        style={styles.badgeArea}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <BrandGradient style={styles.halo} wavesOpacity={0.25}>
          <View style={styles.logoCircle}>
            <Image source={LOGO} style={styles.logo} resizeMode="contain" />
          </View>
        </BrandGradient>

        <View style={styles.cloud}>
          <Ionicons name="cloud-offline" size={22} color={colors.textLight} />
        </View>
      </View>

      <View accessible accessibilityRole="alert" style={styles.texts}>
        <Text style={styles.title}>Estás sin conexión</Text>
        <Text style={styles.message}>
          Revisa tu Wi-Fi o tus datos móviles. Apenas vuelva la señal, cargamos todo de nuevo.
        </Text>
      </View>

      {onRetry ? <Button label="Reintentar" onPress={onRetry} style={styles.action} /> : null}

      <Pressable
        onPress={callClinic}
        accessibilityRole="button"
        accessibilityHint="Abre el teléfono para llamar a la clínica"
        android_ripple={{ color: colors.secondary }}
        style={styles.tip}
      >
        <Ionicons name="call" size={16} color={colors.appHeading} />
        <Text style={styles.tipText}>
          ¿Es una urgencia? Toca aquí para llamar a la clínica, no necesitas internet.
        </Text>
      </Pressable>
    </View>
  );
}

const HALO = 132;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 24,
    gap: 10,
  },

  badgeArea: {
    marginBottom: 12,
  },

  halo: {
    width: HALO,
    height: HALO,
    borderRadius: HALO / 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.appSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  logo: {
    width: 66,
    height: 61,
  },

  cloud: {
    position: 'absolute',
    right: -4,
    bottom: 2,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.cardCoral,
    borderWidth: 3,
    borderColor: colors.appBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },

  texts: {
    alignItems: 'center',
    gap: 8,
  },

  title: {
    fontFamily: fonts.extrabold,
    fontSize: 22,
    color: colors.appTitle,
    textAlign: 'center',
  },

  message: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: colors.appMuted,
    textAlign: 'center',
    maxWidth: 320,
  },

  action: {
    marginTop: 10,
    minWidth: 180,
    borderRadius: 999,
  },

  tip: {
    minHeight: 48,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 18,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: colors.tintPurple,
    maxWidth: 340,
  },

  tipText: {
    flexShrink: 1,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: colors.appHeading,
  },
});
