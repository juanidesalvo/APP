import { useState } from 'react';
import { LayoutChangeEvent, StyleProp, Text, View, ViewStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors, fonts } from '../lib/theme';

/**
 * La etiqueta colgante de feria americana, con el precio escrito a mano.
 * Es el gesto fuerte de la marca: se usa solo para precios.
 */
type Size = 'sm' | 'md' | 'lg';
const CONF: Record<Size, { fs: number; h: number; padR: number; hilo: number; sombra: number }> = {
  sm: { fs: 17, h: 36, padR: 10, hilo: 14, sombra: 2 },
  md: { fs: 26, h: 54, padR: 14, hilo: 20, sombra: 3 },
  lg: { fs: 42, h: 80, padR: 18, hilo: 30, sombra: 4 },
};

export function PrecioTag({
  precio,
  size = 'md',
  tilt = -4,
  bg = '#fff',
  ink = colors.ink,
  hilo = true,
  style,
}: {
  precio: string;
  size?: Size;
  tilt?: number;
  bg?: string;
  ink?: string;
  hilo?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const c = CONF[size];
  const punta = Math.round(c.h * 0.42);
  const [w, setW] = useState(0);
  const onLayout = (e: LayoutChangeEvent) => setW(Math.round(e.nativeEvent.layout.width));
  const h = c.h;
  const r = 6;
  const sw = size === 'sm' ? 1.6 : 2;
  const forma = (dx: number) =>
    `M${punta + dx} ${sw + dx} H${w - r - sw + dx} Q${w - sw + dx} ${sw + dx} ${w - sw + dx} ${r + sw + dx} V${h - r - sw + dx} Q${w - sw + dx} ${h - sw + dx} ${w - r - sw + dx} ${h - sw + dx} H${punta + dx} L${sw + dx} ${h / 2 + dx} Z`;
  const agujero = { x: punta * 0.72, y: h / 2, r: Math.max(3, h * 0.075) };

  return (
    <View style={[{ alignSelf: 'flex-start', transform: [{ rotate: `${tilt}deg` }], paddingLeft: hilo ? c.hilo : 0 }, style]} accessibilityLabel={`Precio ${precio}`}>
      <View onLayout={onLayout} style={{ height: h + c.sombra, paddingLeft: punta + agujero.r + 4, paddingRight: c.padR + c.sombra, justifyContent: 'center' }}>
        {w > 0 ? (
          <Svg width={w + c.sombra} height={h + c.sombra} style={{ position: 'absolute', left: 0, top: 0 }}>
            <Path d={forma(c.sombra)} fill={ink} />
            <Path d={forma(0)} fill={bg} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
            <Circle cx={agujero.x} cy={agujero.y} r={agujero.r} fill={colors.paper} stroke={ink} strokeWidth={sw} />
          </Svg>
        ) : null}
        <Text style={{ fontFamily: fonts.mano, fontSize: c.fs, lineHeight: c.fs * 1.25, color: ink, marginTop: -c.sombra, includeFontPadding: false }} numberOfLines={1}>
          {precio}
        </Text>
      </View>
      {hilo && w > 0 ? (
        <Svg width={c.hilo + agujero.x + 2} height={h} style={{ position: 'absolute', left: 0, top: 0 }} pointerEvents="none">
          <Path
            d={`M0 ${h * 0.12} C ${c.hilo * 0.5} ${h * 0.05}, ${c.hilo * 0.6} ${h * 0.5}, ${c.hilo + agujero.x} ${h / 2}`}
            stroke={ink}
            strokeWidth={size === 'lg' ? 2 : 1.4}
            fill="none"
            strokeLinecap="round"
          />
        </Svg>
      ) : null}
    </View>
  );
}
