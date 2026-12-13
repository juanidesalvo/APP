import { useEffect, useState } from 'react';
import { Animated, Dimensions, Easing, StyleSheet, View } from 'react-native';
import { colors } from '../lib/theme';

const COLS = [colors.tomate, colors.limon, colors.cobalto, colors.rosa, colors.sol];
const N = 36;

/** Lluvia de papelitos, una sola vez. */
export function Confeti() {
  const [a] = useState(() => new Animated.Value(0));
  const [piezas] = useState(() =>
    Array.from({ length: N }, (_, i) => ({
      x: Math.random(),
      delay: Math.random() * 0.25,
      giro: (Math.random() - 0.5) * 900,
      deriva: (Math.random() - 0.5) * 120,
      w: 7 + Math.random() * 7,
      h: 10 + Math.random() * 10,
      c: COLS[i % COLS.length],
    })),
  );
  useEffect(() => {
    Animated.timing(a, { toValue: 1, duration: 2600, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [a]);
  const { width, height } = Dimensions.get('window');
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {piezas.map((p, i) => {
        const t = a.interpolate({ inputRange: [0, p.delay, 1], outputRange: [0, 0, 1], extrapolate: 'clamp' });
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              left: p.x * Math.min(width, 480),
              top: -20,
              width: p.w,
              height: p.h,
              borderRadius: 2,
              backgroundColor: p.c,
              opacity: t.interpolate({ inputRange: [0, 0.8, 1], outputRange: [1, 1, 0] }),
              transform: [
                { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, height * 0.9] }) },
                { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, p.deriva] }) },
                { rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${p.giro}deg`] }) },
              ],
            }}
          />
        );
      })}
    </View>
  );
}
