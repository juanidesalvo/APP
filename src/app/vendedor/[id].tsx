import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, Encabezado, Estrellas, Grilla } from '../../components/Mercado';
import { Button, Icon, Segmented, T } from '../../components/ui';
import { chatDeProducto, delVendedor, vendedor } from '../../lib/mercado';
import { useStore } from '../../lib/store';
import { colors, radius, sombra, space } from '../../lib/theme';

const RESENAS = [
  { n: 'Flor', t: 'Todo perfecto, llegó rapidísimo y tal cual las fotos.', e: 5, h: 'hace 3 días' },
  { n: 'Nico', t: 'Muy buena onda, respondió todo al toque.', e: 5, h: 'hace 1 semana' },
  { n: 'Valen', t: 'La prenda impecable. Recomendado.', e: 4.5, h: 'hace 2 semanas' },
];
type Vista = 'venta' | 'resenas';

export default function PerfilVendedor() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const v = vendedor(id);
  const s = useStore();
  const { width } = useWindowDimensions();
  const [vista, setVista] = useState<Vista>('venta');
  const items = delVendedor(v.id);
  const sigo = s.siguiendo.includes(v.id);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper }} edges={['top', 'left', 'right']}>
      <Encabezado titulo={v.nombre} derecha={<Icon name="share-outline" size={22} color={colors.ink} />} />
      <ScrollView contentContainerStyle={{ padding: space(5), paddingTop: space(2), paddingBottom: space(12) }} showsVerticalScrollIndicator={false}>
        <View style={st.card}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(4) }}>
            <Avatar v={v} size={72} />
            <View style={{ flex: 1 }}>
              <T v="title">{v.nombre}</T>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                <Estrellas n={v.rating} size={15} />
                <T v="small">{v.rating.toFixed(1)} ({v.resenas})</T>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
                <Icon name="location-outline" size={14} color={colors.muted} />
                <T v="small">{v.barrio}</T>
              </View>
            </View>
          </View>
          <View style={st.stats}>
            <Stat n={String(v.ventas)} t="Ventas" />
            <Stat n={String(v.seguidores + (sigo ? 1 : 0))} t="Seguidores" />
            <Stat n={String(items.length)} t="En venta" />
          </View>
          <View style={{ flexDirection: 'row', gap: space(2) }}>
            <Button small title={sigo ? 'Siguiendo' : 'Seguir'} icon={sigo ? 'checkmark' : 'person-add-outline'} variant={sigo ? 'ghost' : 'dark'} onPress={() => s.toggleSeguir(v.id)} style={{ flex: 1 }} />
            <Button small title="Mensaje" icon="chatbubble-outline" variant="ghost" onPress={() => items[0] && router.push({ pathname: '/chat/[id]', params: { id: chatDeProducto(items[0].id) } })} style={{ flex: 1 }} />
          </View>
          <View style={st.badges}>
            <Badge icon="flash" t={`Responde ${v.responde}`} />
            <Badge icon="cube" t="Envía en 24 h" />
            {v.ventas > 100 ? <Badge icon="ribbon" t="Top vendedor" /> : null}
          </View>
        </View>

        <View style={{ marginVertical: space(5) }}>
          <Segmented<Vista> options={[{ key: 'venta', label: `En venta (${items.length})` }, { key: 'resenas', label: `Reseñas (${v.resenas})` }]} value={vista} onChange={setVista} />
        </View>

        {vista === 'venta' ? (
          <Grilla items={items} ancho={Math.min(width, 430) - space(10)} />
        ) : (
          RESENAS.map((r) => (
            <View key={r.n} style={[st.card, { marginBottom: space(3) }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(3) }}>
                <Avatar nombre={r.n} size={36} color={colors.cobalto} />
                <View style={{ flex: 1 }}>
                  <T v="strong">{r.n}</T>
                  <Estrellas n={r.e} size={12} />
                </View>
                <T v="tiny">{r.h}</T>
              </View>
              <T v="body" style={{ marginTop: space(2), fontSize: 15 }}>{r.t}</T>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const Stat = ({ n, t }: { n: string; t: string }) => (
  <View style={{ flex: 1, alignItems: 'center' }}>
    <T v="h">{n}</T>
    <T v="tiny">{t}</T>
  </View>
);
const Badge = ({ icon, t }: { icon: React.ComponentProps<typeof Icon>['name']; t: string }) => (
  <View style={st.badge}>
    <Icon name={icon} size={13} color={colors.cobalto} />
    <T v="tiny" color={colors.cobaltoDark}>{t}</T>
  </View>
);

const st = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: radius.lg, padding: space(4), ...sombra },
  stats: { flexDirection: 'row', marginVertical: space(4), paddingVertical: space(3), borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.line },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: space(2), marginTop: space(4) },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.cobaltoSoft, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 5 },
});
