// Responsabilidad: ilustraciones de los estados vacíos, de error y sin conexión
// (capa SHARED). SVG propios en los colores de la marca, sin archivos extra.
// Son decorativas: el mensaje siempre va en texto, así que el lector de
// pantalla las ignora.

import type { ReactElement } from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '../../core/theme/colors';

export type IllustrationKind =
  'noAppointments' | 'noNotifications' | 'noPets' | 'noRecords' | 'offline' | 'error';

interface IllustrationProps {
  kind: IllustrationKind;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

const PURPLE = colors.primary;
const LAVENDER = colors.secondary;
const TINT = colors.tintPurple;
const WHITE = colors.appSurface;
const CORAL = colors.cardCoral;

// Huella: almohadilla y cuatro dedos, centrada en (x, y).
function Paw({ x, y, scale = 1, fill }: { x: number; y: number; scale?: number; fill: string }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${scale})`} fill={fill}>
      <Path d="M0 2c-7 0-13 6-13 11 0 4 3 6 7 6 2 0 4-1 6-1s4 1 6 1c4 0 7-2 7-6 0-5-6-11-13-11z" />
      <Ellipse cx={-11} cy={-6} rx={4} ry={5.5} />
      <Ellipse cx={-4} cy={-13} rx={4} ry={5.5} />
      <Ellipse cx={4} cy={-13} rx={4} ry={5.5} />
      <Ellipse cx={11} cy={-6} rx={4} ry={5.5} />
    </G>
  );
}

// Fondo común: mancha suave y destellos.
function Backdrop() {
  return (
    <G>
      <Circle cx={80} cy={74} r={58} fill={TINT} />
      <Circle cx={22} cy={34} r={5} fill={LAVENDER} />
      <Circle cx={140} cy={28} r={3.5} fill={LAVENDER} />
      <Circle cx={146} cy={112} r={6} fill={TINT} />
      <Path d="M128 54l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill={LAVENDER} />
    </G>
  );
}

function NoAppointments() {
  return (
    <G>
      <Rect x={42} y={38} width={76} height={72} rx={12} fill={WHITE} />
      <Path d="M42 50a12 12 0 0112-12h52a12 12 0 0112 12v8H42z" fill={PURPLE} />
      <Rect x={58} y={30} width={6} height={16} rx={3} fill={colors.gradientEnd} />
      <Rect x={96} y={30} width={6} height={16} rx={3} fill={colors.gradientEnd} />
      <Paw x={80} y={84} scale={0.95} fill={LAVENDER} />
      <Circle cx={116} cy={104} r={13} fill={CORAL} />
      <Path d="M116 98v12M110 104h12" stroke={WHITE} strokeWidth={3} strokeLinecap="round" />
    </G>
  );
}

function NoNotifications() {
  return (
    <G>
      <Path
        d="M80 34c-16 0-27 12-27 28v18l-8 12h70l-8-12V62c0-16-11-28-27-28z"
        fill={WHITE}
        stroke={PURPLE}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <Path d="M71 98a9 9 0 0018 0" fill={PURPLE} />
      {/* Ojos cerrados: la campana está durmiendo. */}
      <Path
        d="M68 66q4 4 8 0M84 66q4 4 8 0"
        stroke={PURPLE}
        strokeWidth={2.5}
        fill="none"
        strokeLinecap="round"
      />
      <SvgText x={112} y={44} fontSize={16} fontWeight="bold" fill={PURPLE}>
        z
      </SvgText>
      <SvgText x={124} y={30} fontSize={12} fontWeight="bold" fill={LAVENDER}>
        z
      </SvgText>
    </G>
  );
}

function NoPets() {
  return (
    <G>
      <Paw x={80} y={76} scale={2} fill={WHITE} />
      <Paw x={80} y={76} scale={1.55} fill={LAVENDER} />
      <Path
        d="M118 40c-3-5-11-4-11 3 0 6 11 12 11 12s11-6 11-12c0-7-8-8-11-3z"
        fill={colors.brandHeart}
      />
    </G>
  );
}

function NoRecords() {
  return (
    <G>
      <Rect x={48} y={30} width={64} height={84} rx={10} fill={WHITE} />
      <Rect x={60} y={46} width={40} height={6} rx={3} fill={LAVENDER} />
      <Rect x={60} y={60} width={30} height={6} rx={3} fill={TINT} />
      <Rect x={60} y={74} width={36} height={6} rx={3} fill={TINT} />
      <Circle cx={104} cy={102} r={16} fill={PURPLE} />
      <Paw x={104} y={104} scale={0.55} fill={WHITE} />
    </G>
  );
}

function Offline() {
  return (
    <G>
      <Path
        d="M52 98h58a18 18 0 002-36 26 26 0 00-50-4 20 20 0 00-10 40z"
        fill={WHITE}
        stroke={PURPLE}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <Path d="M50 46l64 60" stroke={CORAL} strokeWidth={5} strokeLinecap="round" />
    </G>
  );
}

function ErrorArt() {
  return (
    <G>
      <Paw x={70} y={84} scale={1.5} fill={LAVENDER} />
      <Circle cx={110} cy={46} r={20} fill={PURPLE} />
      <SvgText x={110} y={54} fontSize={24} fontWeight="bold" fill={WHITE} textAnchor="middle">
        ?
      </SvgText>
    </G>
  );
}

const ART: Record<IllustrationKind, () => ReactElement> = {
  noAppointments: NoAppointments,
  noNotifications: NoNotifications,
  noPets: NoPets,
  noRecords: NoRecords,
  offline: Offline,
  error: ErrorArt,
};

export function Illustration({ kind, size = 160, style }: IllustrationProps) {
  const Art = ART[kind];

  return (
    <View
      style={style}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      testID={`illustration-${kind}`}
    >
      <Svg width={size} height={(size * 140) / 160} viewBox="0 0 160 140">
        <Backdrop />
        <Art />
      </Svg>
    </View>
  );
}
