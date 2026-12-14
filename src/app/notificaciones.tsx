import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Encabezado } from '../components/Mercado';
import { Icon, T, tap } from '../components/ui';
import { NOTIFICACIONES } from '../lib/mercado';
import { colors, radius, sombra, space } from '../lib/theme';

export default function Notificaciones() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper }} edges={['top', 'left', 'right']}>
      <Encabezado titulo="Notificaciones" />
      <ScrollView contentContainerStyle={{ padding: space(5), gap: space(3) }}>
        {NOTIFICACIONES.map((n, i) => (
          <Pressable key={i} onPress={() => { if (n.producto) { tap(); router.push({ pathname: '/producto/[id]', params: { id: n.producto } }); } }} style={st.card}>
            <View style={[st.icono, { backgroundColor: n.color }]}>
              <Icon name={n.icon} size={22} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <T v="strong">{n.titulo}</T>
              <T v="small" style={{ marginTop: 2 }}>{n.texto}</T>
              <T v="tiny" style={{ marginTop: 6 }}>{n.h}</T>
            </View>
            {i < 2 ? <View style={st.nueva} /> : null}
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  card: { flexDirection: 'row', gap: space(3), backgroundColor: '#fff', borderRadius: radius.lg, padding: space(4), ...sombra },
  icono: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  nueva: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.tomate, marginTop: 6 },
});
