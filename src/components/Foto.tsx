import { Image, View } from 'react-native';
import { categoria } from '../lib/catalogo';
import { colors } from '../lib/theme';
import { Icon } from './ui';

const FONDOS = [colors.limon, colors.tomateSoft, colors.cobaltoSoft, colors.rosaSoft, colors.solSoft];

/** Foto de la prenda, o un dibujo del tipo de prenda si todavía no hay foto. */
export function Foto({ uri, cat, size, h, radius = 14, seed = 0, border = true, full }: { uri?: string; cat: string; size: number; h?: number; radius?: number; seed?: number; border?: boolean; full?: boolean }) {
  const box = { width: full ? ('100%' as const) : size, height: h ?? size, borderRadius: radius, borderWidth: border ? 2 : 0, borderColor: colors.ink };
  if (uri) return <Image source={{ uri }} style={box} resizeMode="cover" />;
  return (
    <View style={[box, { backgroundColor: FONDOS[seed % FONDOS.length], alignItems: 'center', justifyContent: 'center' }]}>
      <Icon name={categoria(cat).icon} size={Math.min(size, h ?? size) * 0.42} color={colors.ink} />
    </View>
  );
}

/** "hace 3 días" */
export function hace(ts: number) {
  const min = Math.round((Date.now() - ts) / 60000);
  if (min < 1) return 'recién';
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? 'ayer' : `hace ${d} días`;
}
