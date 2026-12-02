// Responsabilidad: encabezado de marca de las pantallas de la app (capa SHARED).
// Degradé morado con ondas (el mismo del login) que respeta la barra de estado.
// El contenido de la pantalla va en <ScreenSheet>, que sube sobre el degradé
// con las esquinas redondeadas.

import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../core/theme/colors';
import { BrandGradient } from './BrandGradient';

// Cuánto se monta la hoja de contenido sobre el degradé.
const SHEET_OVERLAP = 24;

interface BrandHeaderProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function BrandHeader({ children, style }: BrandHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <BrandGradient
      wavesOpacity={0.16}
      wavesTop={insets.top}
      style={[styles.header, { paddingTop: insets.top + 12 }, style]}
    >
      {children}
    </BrandGradient>
  );
}

interface ScreenSheetProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function ScreenSheet({ children, style }: ScreenSheetProps) {
  return <View style={[styles.sheet, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingBottom: SHEET_OVERLAP + 18,
    gap: 14,
  },

  sheet: {
    flex: 1,
    marginTop: -SHEET_OVERLAP,
    paddingTop: 20,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: colors.appBackground,
    overflow: 'hidden',
  },
});
