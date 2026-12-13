import { Redirect, router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Fila } from '../../components/Fila';
import { Logo, Tag } from '../../components/Logo';
import { Bar, Button, Icon, Pill, Rise, Screen, Sticker, T, tap } from '../../components/ui';
import { categoria, IDEAS, pesos } from '../../lib/catalogo';
import { useDraft } from '../../lib/draft';
import { LIMITE_GRATIS, mesActual, useStore } from '../../lib/store';
import { colors, fonts, radius, space } from '../../lib/theme';

export default function Inicio() {
  const s = useStore();
  const draft = useDraft();
  if (s.ready && !s.bienvenida) return <Redirect href="/bienvenida" />;

  const mes = mesActual();
  const delMes = s.publicaciones.filter((p) => p.status === 'vendida' && p.vendidaEn && mesKey(p.vendidaEn) === mes);
  const ganado = delMes.reduce((a, p) => a + p.precio, 0);
  const activas = s.publicaciones.filter((p) => p.status !== 'vendida');
  const nombre = s.nombre.split(' ')[0];

  const vender = (cat?: string) => {
    draft.reset();
    if (cat) draft.set({ categoria: cat });
    router.push(s.puedeCrear ? '/camara' : '/pro');
  };

  return (
    <Screen edges={['top', 'left', 'right']}>
      <View style={st.top}>
        <Logo size={24} />
        <Pressable onPress={() => { tap(); router.push('/pro'); }} hitSlop={8}>
          {s.plan === 'pro' ? (
            <Pill text="PRO" icon="flash" bg={colors.ink} fg={colors.limon} />
          ) : (
            <Pill text={`${s.quedanGratis} de ${LIMITE_GRATIS} gratis`} icon="flash-outline" bg={colors.tomateSoft} fg={colors.tomateDark} />
          )}
        </Pressable>
      </View>

      <Rise>
        <T v="small" style={{ marginBottom: 2 }}>{saludo()}{nombre ? `, ${nombre}` : ''}</T>
        <T v="hero" style={{ marginBottom: space(5) }}>Tu placard{'\n'}vale plata.</T>
      </Rise>

      {/* Tarjeta principal */}
      <Rise delay={80}>
        <Sticker bg={colors.tomate} offset={6} style={{ padding: space(5), overflow: 'hidden' }}>
          <View style={st.tagDeco} pointerEvents="none">
            <Tag size={120} color={colors.tomateDark} stroke={colors.tomateDark} hole={colors.tomate} />
          </View>
          <T v="strong" color="#fff" style={{ opacity: 0.85 }}>Ganaste este mes</T>
          <T v="display" color="#fff" style={{ fontSize: 40, lineHeight: 44, marginVertical: 4 }}>{pesos(ganado)}</T>
          <View style={{ marginTop: space(2), marginBottom: 6 }}>
            <Bar value={(ganado / s.meta) * 100} color={colors.limon} track="rgba(0,0,0,0.18)" />
          </View>
          <T v="small" color="#fff" style={{ opacity: 0.85 }}>
            {ganado >= s.meta ? '¡Cumpliste tu meta! 🎉' : `Meta del mes: ${pesos(s.meta)}`}
          </T>
          <Button title="Vender algo ahora" icon="camera" variant="dark" onPress={() => vender()} style={{ marginTop: space(5) }} />
        </Sticker>
      </Rise>

      {/* Lo que más se vende */}
      <View style={st.secHead}>
        <T v="h">Lo que más se vende</T>
        <T v="tiny">datos de ejemplo</T>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -space(5) }} contentContainerStyle={{ paddingHorizontal: space(5), gap: space(3) }}>
        {IDEAS.map((idea) => (
          <Pressable key={idea.titulo} onPress={() => { tap(); vender(idea.cat); }} style={({ pressed }) => [st.idea, { backgroundColor: idea.bg }, pressed && { transform: [{ scale: 0.97 }] }]}>
            <View style={st.ideaIcon}>
              <Icon name={categoria(idea.cat).icon} size={28} color={colors.ink} />
            </View>
            <T v="h" style={{ fontSize: 16, lineHeight: 20 }}>{idea.titulo}</T>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 }}>
              <Icon name="time-outline" size={14} color={colors.ink} />
              <T v="tiny" color={colors.ink}>se venden en ~{idea.dias} días</T>
            </View>
            <T v="strong" style={{ fontFamily: fonts.bodyBlack, marginTop: 2 }}>desde {pesos(idea.desde)}</T>
            <View style={st.ideaGo}>
              <Icon name="arrow-forward" size={16} color="#fff" />
            </View>
          </Pressable>
        ))}
      </ScrollView>

      {/* En venta */}
      <View style={st.secHead}>
        <T v="h">En venta</T>
        {activas.length ? <T v="tiny">{activas.length} {activas.length === 1 ? 'publicación' : 'publicaciones'}</T> : null}
      </View>
      {activas.length === 0 ? (
        <View style={st.vacio}>
          <Tag size={46} color={colors.limon} />
          <T v="strong" center style={{ marginTop: space(3) }}>Todavía no tenés nada en venta</T>
          <T v="small" center style={{ marginTop: 4 }}>Empezá por esa campera que no usás hace un año.</T>
        </View>
      ) : (
        activas.slice(0, 5).map((p, i) => <Fila key={p.id} p={p} i={i} />)
      )}

      {/* Consejo */}
      <View style={st.tip}>
        <Icon name="bulb" size={22} color={colors.ink} />
        <View style={{ flex: 1 }}>
          <T v="strong">Consejo para vender más rápido</T>
          <T v="small" color={colors.ink2}>Sacá la foto con luz de día, sobre un fondo liso, y mostrá la etiqueta de la marca.</T>
        </View>
      </View>
    </Screen>
  );
}

const mesKey = (ts: number) => {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

function saludo() {
  const h = new Date().getHours();
  return h < 12 ? 'Buen día' : h < 20 ? 'Buenas tardes' : 'Buenas noches';
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space(6) },
  tagDeco: { position: 'absolute', right: -12, top: -22, transform: [{ rotate: '14deg' }] },
  secHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: space(5), marginBottom: space(3) },
  idea: { width: 176, borderRadius: radius.lg, borderWidth: 2, borderColor: colors.ink, padding: space(4), paddingBottom: space(5) },
  ideaIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#fff', borderWidth: 2, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center', marginBottom: space(3) },
  ideaGo: { position: 'absolute', right: 12, top: 12, width: 30, height: 30, borderRadius: 15, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  vacio: { alignItems: 'center', padding: space(6), borderRadius: radius.lg, borderWidth: 2, borderStyle: 'dashed', borderColor: '#CFCEC8' },
  tip: { flexDirection: 'row', gap: space(3), alignItems: 'flex-start', backgroundColor: colors.limonSoft, borderRadius: radius.md, padding: space(4), marginTop: space(4), borderWidth: 2, borderColor: colors.limonDark },
});
