import { router } from 'expo-router';
import { View } from 'react-native';
import { pesos } from '../lib/catalogo';
import { colors, fonts, space } from '../lib/theme';
import { Publicacion } from '../lib/types';
import { Foto, hace } from './Foto';
import { Icon, Pill, Sticker, T } from './ui';

export const STATUS = {
  borrador: { text: 'Lista para subir', bg: colors.solSoft, fg: '#8A5A00' },
  publicada: { text: 'En venta', bg: colors.cobaltoSoft, fg: colors.cobaltoDark },
  vendida: { text: 'Vendida', bg: colors.okSoft, fg: '#0B7A47' },
} as const;

/** Una publicación en una lista. */
export function Fila({ p, i }: { p: Publicacion; i: number }) {
  const status = STATUS[p.status];
  return (
    <Sticker offset={3} onPress={() => router.push({ pathname: '/publicacion', params: { id: p.id } })} style={{ padding: space(3) }}>
      <View style={{ flexDirection: 'row', gap: space(3), alignItems: 'center' }}>
        <Foto uri={p.fotos[0]} cat={p.categoria} size={68} seed={i} />
        <View style={{ flex: 1, gap: 3 }}>
          <T v="strong" style={{ fontSize: 15 }} numberOfLines={2}>{p.titulo}</T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <T v="strong" style={{ fontFamily: fonts.bodyBlack, fontSize: 16 }}>{pesos(p.precio)}</T>
            <Pill text={status.text} bg={status.bg} fg={status.fg} />
          </View>
          <T v="tiny">{hace(p.vendidaEn ?? p.creada)}</T>
        </View>
        <Icon name="chevron-forward" size={20} color={colors.muted} />
      </View>
    </Sticker>
  );
}
