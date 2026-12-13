import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Foto } from '../components/Foto';
import { Icon, Pill, Screen, Sticker, T, tap } from '../components/ui';
import { pesos } from '../lib/catalogo';
import { LIMITE_GRATIS, useStore } from '../lib/store';
import { colors, fonts, radius, space } from '../lib/theme';
import { Publicacion } from '../lib/types';

const STATUS = {
  borrador: { text: 'Lista para subir', bg: colors.solSoft, fg: '#8A5A00' },
  publicada: { text: 'Publicada', bg: colors.violetaSoft, fg: colors.violetaDark },
  vendida: { text: 'Vendida', bg: colors.okSoft, fg: '#0B7A47' },
} as const;

export default function Home() {
  const s = useStore();
  const vendidas = s.publicaciones.filter((p) => p.status === 'vendida');
  const enVenta = s.publicaciones.filter((p) => p.status !== 'vendida');
  const plata = vendidas.reduce((a, p) => a + p.precio, 0);

  const nueva = () => router.push(s.puedeCrear ? '/nueva' : '/pro');

  return (
    <Screen edges={['top', 'bottom', 'left', 'right']}>
      {/* Marca */}
      <View style={st.top}>
        <View style={st.logo}>
          <T v="title" style={{ fontSize: 22 }}>revendé</T>
        </View>
        <Pressable onPress={() => { tap(); router.push('/pro'); }} hitSlop={8}>
          {s.plan === 'pro' ? (
            <Pill text="PRO" icon="flash" bg={colors.ink} fg={colors.lima} />
          ) : (
            <Pill text={`${s.quedanGratis}/${LIMITE_GRATIS} gratis`} icon="flash-outline" bg={colors.chicleSoft} fg="#C2185B" />
          )}
        </Pressable>
      </View>

      <T v="display" style={{ marginBottom: space(2) }}>
        Sacale una foto.{'\n'}
        <T v="display" color={colors.violeta}>Vendelo hoy.</T>
      </T>
      <T v="body" color={colors.muted} style={{ marginBottom: space(6) }}>
        La IA te arma la publicación con título, descripción y precio en 10 segundos.
      </T>

      {/* Botón principal */}
      <Sticker bg={colors.lima} offset={6} onPress={nueva} style={{ paddingVertical: space(6) }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(4) }}>
          <View style={st.camara}>
            <Icon name="camera" size={30} color={colors.lima} />
          </View>
          <View style={{ flex: 1 }}>
            <T v="h" style={{ fontSize: 20, lineHeight: 25 }}>Nueva publicación</T>
            <T v="small" color={colors.ink} style={{ opacity: 0.7 }}>
              {s.puedeCrear ? 'Foto → publicación lista' : 'Se te acabaron las gratis del mes'}
            </T>
          </View>
          <Icon name="arrow-forward" size={24} color={colors.ink} />
        </View>
      </Sticker>

      {/* Números */}
      <View style={st.stats}>
        <Stat n={String(enVenta.length)} label="en venta" />
        <Stat n={String(vendidas.length)} label="vendidas" />
        <Stat n={plata ? pesos(plata) : '$ 0'} label="hiciste" big />
      </View>

      <T v="h" style={{ marginTop: space(4), marginBottom: space(3) }}>Tus cosas</T>
      {s.publicaciones.length === 0 ? (
        <View style={st.vacio}>
          <Icon name="shirt-outline" size={34} color={colors.muted} />
          <T v="small" center style={{ marginTop: space(2) }}>
            Todavía no publicaste nada. Empezá por esa campera que no usás hace un año.
          </T>
        </View>
      ) : (
        s.publicaciones.map((p, i) => <Fila key={p.id} p={p} i={i} />)
      )}
    </Screen>
  );
}

function Stat({ n, label, big }: { n: string; label: string; big?: boolean }) {
  return (
    <View style={[st.stat, big && { flex: 1.6 }]}>
      <T v="h" style={{ fontSize: 19 }} numberOfLines={1}>{n}</T>
      <T v="small">{label}</T>
    </View>
  );
}

function Fila({ p, i }: { p: Publicacion; i: number }) {
  const status = STATUS[p.status];
  return (
    <Sticker offset={3} onPress={() => router.push({ pathname: '/publicacion', params: { id: p.id } })} style={{ padding: space(3) }}>
      <View style={{ flexDirection: 'row', gap: space(3), alignItems: 'center' }}>
        <Foto uri={p.fotos[0]} cat={p.categoria} size={64} seed={i} />
        <View style={{ flex: 1, gap: 4 }}>
          <T v="strong" style={{ fontSize: 15 }}>{p.titulo}</T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <T v="strong" style={{ fontFamily: fonts.bodyBlack }}>{pesos(p.precio)}</T>
            <Pill text={status.text} bg={status.bg} fg={status.fg} />
          </View>
        </View>
      </View>
    </Sticker>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space(6) },
  logo: { backgroundColor: colors.lima, borderWidth: 2, borderColor: colors.ink, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 4, transform: [{ rotate: '-3deg' }] },
  camara: { width: 58, height: 58, borderRadius: 18, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  stats: { flexDirection: 'row', gap: space(2), marginBottom: space(2) },
  stat: { flex: 1, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 2, borderColor: colors.line, padding: space(3) },
  vacio: { alignItems: 'center', padding: space(6), borderRadius: radius.md, borderWidth: 2, borderStyle: 'dashed', borderColor: colors.line },
});
