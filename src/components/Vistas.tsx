import { View } from 'react-native';
import { pesos } from '../lib/catalogo';
import { colors, radius, space } from '../lib/theme';
import { Publicacion } from '../lib/types';
import { Foto } from './Foto';
import { Icon, T } from './ui';

const inicial = (n: string) => (n.trim()[0] ?? 'R').toUpperCase();

/** Cómo se ve en un posteo de Instagram. */
export function VistaInstagram({ p, nombre, texto }: { p: Publicacion; nombre: string; texto: string }) {
  const user = (nombre || 'tu.placard').toLowerCase().replace(/\s+/g, '.');
  return (
    <View style={v.card}>
      <View style={v.igHead}>
        <View style={v.avatar}><T v="strong" color="#fff" style={{ fontSize: 13 }}>{inicial(nombre)}</T></View>
        <T v="strong" style={{ fontSize: 14, flex: 1 }}>{user}</T>
        <Icon name="ellipsis-horizontal" size={18} color={colors.ink} />
      </View>
      <Foto uri={p.fotos[0]} cat={p.categoria} size={300} h={300} radius={0} border={false} full />
      <View style={{ flexDirection: 'row', gap: 14, padding: 12 }}>
        <Icon name="heart-outline" size={24} color={colors.ink} />
        <Icon name="chatbubble-outline" size={22} color={colors.ink} />
        <Icon name="paper-plane-outline" size={22} color={colors.ink} />
        <View style={{ flex: 1 }} />
        <Icon name="bookmark-outline" size={22} color={colors.ink} />
      </View>
      <View style={{ paddingHorizontal: 12, paddingBottom: 14 }}>
        <T v="body" style={{ fontSize: 14, lineHeight: 19 }} numberOfLines={4}>
          <T v="strong" style={{ fontSize: 14 }}>{user} </T>
          {texto}
        </T>
        <T v="body" color="#2F5FD9" style={{ fontSize: 14, marginTop: 4 }} numberOfLines={1}>{p.hashtags.join(' ')}</T>
      </View>
    </View>
  );
}

/** Cómo se ve como aviso de tienda online (estilo Mercado Libre). */
export function VistaTienda({ p }: { p: Publicacion }) {
  return (
    <View style={v.card}>
      <View style={{ backgroundColor: '#FFF159', paddingHorizontal: 12, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Icon name="search" size={16} color="#333" />
        <View style={{ flex: 1, height: 26, borderRadius: 4, backgroundColor: '#fff' }} />
      </View>
      <View style={{ padding: 14 }}>
        <T v="tiny" color="#888">Usado{p.talle ? ` | Talle ${p.talle}` : ''}</T>
        <T v="strong" style={{ fontSize: 17, lineHeight: 22, marginTop: 4, color: '#222' }}>{p.titulo}</T>
      </View>
      <Foto uri={p.fotos[0]} cat={p.categoria} size={240} h={240} radius={0} border={false} seed={1} full />
      <View style={{ padding: 14, gap: 4 }}>
        <T v="body" style={{ fontSize: 30, lineHeight: 36, color: '#222' }}>{pesos(p.precio)}</T>
        <T v="strong" color="#00A650" style={{ fontSize: 14 }}>Envío a todo el país</T>
        <T v="small">{p.estado} · {p.marca || 'Sin marca'}</T>
        <View style={{ backgroundColor: '#3483FA', borderRadius: 6, paddingVertical: 12, alignItems: 'center', marginTop: 10 }}>
          <T v="strong" color="#fff" style={{ fontSize: 15 }}>Comprar ahora</T>
        </View>
      </View>
    </View>
  );
}

/** Cómo llega por WhatsApp. */
export function VistaWhatsApp({ p, texto }: { p: Publicacion; texto: string }) {
  return (
    <View style={[v.card, { backgroundColor: '#EAE3D9', padding: space(3) }]}>
      <View style={v.burbuja}>
        <Foto uri={p.fotos[0]} cat={p.categoria} size={240} h={200} radius={10} border={false} seed={2} />
        <T v="body" style={{ fontSize: 14.5, lineHeight: 20, marginTop: 8, color: '#111' }} numberOfLines={9}>{texto}</T>
        <View style={{ flexDirection: 'row', alignSelf: 'flex-end', alignItems: 'center', gap: 3, marginTop: 4 }}>
          <T v="tiny" color="#667">12:41</T>
          <Icon name="checkmark-done" size={15} color="#34B7F1" />
        </View>
      </View>
    </View>
  );
}

const v = {
  card: { borderRadius: radius.lg, borderWidth: 2, borderColor: colors.ink, backgroundColor: '#fff', overflow: 'hidden' as const },
  igHead: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 10, padding: 10 },
  avatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.tomate, alignItems: 'center' as const, justifyContent: 'center' as const, borderWidth: 2, borderColor: colors.rosa },
  burbuja: { alignSelf: 'flex-end' as const, maxWidth: '88%' as const, backgroundColor: '#D9FDD3', borderRadius: 12, padding: 6, paddingBottom: 6 },
};
