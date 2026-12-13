import { Image, View } from 'react-native';
import { categoria } from '../lib/catalogo';
import { colors } from '../lib/theme';
import { Icon } from './ui';

const FONDOS = [colors.lima, colors.violetaSoft, colors.chicleSoft, colors.solSoft, colors.okSoft];

/** Foto de la prenda, o un dibujo del tipo de prenda si todavía no hay foto. */
export function Foto({ uri, cat, size, radius = 14, seed = 0 }: { uri?: string; cat: string; size: number; radius?: number; seed?: number }) {
  if (uri) return <Image source={{ uri }} style={{ width: size, height: size, borderRadius: radius, borderWidth: 2, borderColor: colors.ink }} />;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        borderWidth: 2,
        borderColor: colors.ink,
        backgroundColor: FONDOS[seed % FONDOS.length],
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon name={categoria(cat).icon} size={size * 0.45} color={colors.ink} />
    </View>
  );
}
