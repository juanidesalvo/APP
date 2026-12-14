import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Encabezado } from '../components/Mercado';
import { Button, Icon, Pill, T, tap } from '../components/ui';
import { pesos } from '../lib/catalogo';
import { producto } from '../lib/mercado';
import { useStore } from '../lib/store';
import { colors, radius, sombra, space } from '../lib/theme';

export default function Compras() {
  const s = useStore();
  const [ahora] = useState(() => Date.now());
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper }} edges={['top', 'left', 'right']}>
      <Encabezado titulo="Mis compras" />
      <ScrollView contentContainerStyle={{ padding: space(5), gap: space(3) }}>
        {s.compras.length ? (
          s.compras.map((c) => {
            const p = producto(c.producto);
            if (!p) return null;
            const dias = Math.floor((ahora - c.fecha) / 86400000);
            const estado = dias >= 4 ? { t: 'Entregado', bg: colors.okSoft, fg: colors.okDark } : dias >= 1 ? { t: 'En camino', bg: colors.cobaltoSoft, fg: colors.cobaltoDark } : { t: 'Preparando el envío', bg: colors.solSoft, fg: colors.solDark };
            return (
              <Pressable key={c.id} onPress={() => { tap(); router.push({ pathname: '/producto/[id]', params: { id: p.id } }); }} style={st.card}>
                <Image source={p.foto} style={{ width: 64, height: 80, borderRadius: 12 }} />
                <View style={{ flex: 1, gap: 4 }}>
                  <T v="strong" numberOfLines={1}>{p.titulo}</T>
                  <T v="small">Pagaste {pesos(c.total)}</T>
                  <Pill text={estado.t} bg={estado.bg} fg={estado.fg} />
                </View>
                <Icon name="chevron-forward" size={18} color={colors.muted} />
              </Pressable>
            );
          })
        ) : (
          <View style={{ alignItems: 'center', paddingTop: space(16) }}>
            <Icon name="bag-handle-outline" size={56} color={colors.muted} />
            <T v="title" center style={{ marginTop: space(4) }}>Todavía no compraste nada</T>
            <T v="small" center style={{ marginTop: space(2) }}>Hay más de 50 prendas esperándote.</T>
            <Button title="Ver prendas" onPress={() => router.replace('/')} style={{ alignSelf: 'stretch', marginTop: space(6) }} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: space(3), backgroundColor: '#fff', borderRadius: radius.lg, padding: space(3), ...sombra },
});
