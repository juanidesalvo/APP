import Svg, { Circle, Path } from 'react-native-svg';
import { Text, View } from 'react-native';
import { colors, fonts } from '../lib/theme';

/** La etiqueta de precio de Revendé (forma sola). */
export function Tag({ size = 40, color = colors.tomate, hole = colors.paper, stroke = colors.ink }: { size?: number; color?: string; hole?: string; stroke?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Path
        d="M44 8 H84 a8 8 0 0 1 8 8 V56 a8 8 0 0 1 -2.3 5.7 L56 95.4 a8 8 0 0 1 -11.3 0 L4.6 55.3 a8 8 0 0 1 0 -11.3 L38.3 10.3 A8 8 0 0 1 44 8 Z"
        fill={color}
        stroke={stroke}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <Circle cx={72} cy={28} r={9} fill={hole} stroke={stroke} strokeWidth={5} />
    </Svg>
  );
}

/** Logo completo: etiqueta + "revendé". */
export function Logo({ size = 26, light }: { size?: number; light?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: size * 0.3 }}>
      <Tag size={size * 1.25} hole={light ? colors.ink : colors.paper} stroke={light ? '#fff' : colors.ink} />
      <Text style={{ fontFamily: fonts.display, fontSize: size, color: light ? '#fff' : colors.ink, letterSpacing: -0.8, marginTop: -2 }}>revendé</Text>
    </View>
  );
}
