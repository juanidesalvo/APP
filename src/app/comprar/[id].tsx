import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Confeti } from '../../components/Confeti';
import { Encabezado } from '../../components/Mercado';
import { Button, festejo, Icon, IconName, T, tap } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { pesos, redondear } from '../../lib/catalogo';
import { producto, vendedor } from '../../lib/mercado';
import { useStore } from '../../lib/store';
import { colors, radius, sombra, space } from '../../lib/theme';

const ENTREGAS = [
  { k: 'casa', icon: 'home-outline', t: 'Envío a domicilio', sub: 'Llega en 3 a 5 días hábiles' },
  { k: 'punto', icon: 'storefront-outline', t: 'Retiro en punto de entrega', sub: 'Más barato, retirás cerca de tu casa' },
] as const;
const PAGOS = [
  { k: 'mp', icon: 'wallet-outline', t: 'Mercado Pago' },
  { k: 'tarjeta', icon: 'card-outline', t: 'Tarjeta de crédito o débito' },
  { k: 'transf', icon: 'swap-horizontal-outline', t: 'Transferencia' },
] as const;

export default function Comprar() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = producto(id)!;
  const auth = useAuth();
  const s = useStore();
  const [entrega, setEntrega] = useState<'casa' | 'punto'>('casa');
  const [pago, setPago] = useState<'mp' | 'tarjeta' | 'transf'>('mp');
  const [listo, setListo] = useState(false);

  const envio = p.envioGratis ? 0 : entrega === 'casa' ? 4500 : 2900;
  const proteccion = redondear(p.precio * 0.04);
  const total = p.precio + envio + proteccion;

  if (listo)
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper, padding: space(6), justifyContent: 'center' }}>
        <Confeti />
        <View style={{ alignItems: 'center' }}>
          <View style={st.ok}>
            <Icon name="checkmark" size={48} color="#fff" />
          </View>
          <T v="display" center style={{ marginTop: space(6) }}>¡Compra lista!</T>
          <T v="body" center color={colors.muted} style={{ marginTop: space(2), maxWidth: 300 }}>
            Le avisamos a {vendedor(p.vendedor).nombre.split(' ')[0]}. Te vamos a mandar el seguimiento del envío por mensaje.
          </T>
          <View style={[st.card, { flexDirection: 'row', alignItems: 'center', gap: space(3), marginTop: space(6), alignSelf: 'stretch' }]}>
            <Image source={p.foto} style={{ width: 54, height: 66, borderRadius: 10 }} />
            <View style={{ flex: 1 }}>
              <T v="strong" numberOfLines={1}>{p.titulo}</T>
              <T v="small">Pagaste {pesos(total)}</T>
            </View>
          </View>
        </View>
        <Button title="Seguir comprando" onPress={() => router.dismissTo('/')} style={{ marginTop: space(8) }} />
        <Button title="Ver mis compras" variant="ghost" onPress={() => router.replace('/compras')} />
      </SafeAreaView>
    );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper }} edges={['top', 'left', 'right', 'bottom']}>
      <Encabezado titulo="Confirmar compra" />
      <ScrollView contentContainerStyle={{ padding: space(5), paddingTop: space(2), gap: space(5) }}>
        <View style={[st.card, { flexDirection: 'row', gap: space(3), alignItems: 'center' }]}>
          <Image source={p.foto} style={{ width: 64, height: 80, borderRadius: 12 }} />
          <View style={{ flex: 1 }}>
            <T v="strong" numberOfLines={2}>{p.titulo}</T>
            <T v="small">Talle {p.talle}, {p.marca}</T>
            <T v="h" style={{ marginTop: 4 }}>{pesos(p.precio)}</T>
          </View>
        </View>

        <View>
          <T v="h" style={{ marginBottom: space(3) }}>¿Cómo lo recibís?</T>
          {ENTREGAS.map((e) => (
            <Opcion key={e.k} icon={e.icon} t={e.t} sub={e.k === 'casa' ? `${auth.user?.barrio || 'Tu dirección'}. ${e.sub}` : e.sub} on={entrega === e.k} onPress={() => setEntrega(e.k)} />
          ))}
        </View>

        <View>
          <T v="h" style={{ marginBottom: space(3) }}>Medio de pago</T>
          {PAGOS.map((m) => (
            <Opcion key={m.k} icon={m.icon} t={m.t} on={pago === m.k} onPress={() => setPago(m.k)} />
          ))}
        </View>

        <View style={st.card}>
          <Linea k="Producto" v={pesos(p.precio)} />
          <Linea k="Envío" v={envio ? pesos(envio) : 'Gratis'} verde={!envio} />
          <Linea k="Compra protegida" v={pesos(proteccion)} />
          <View style={{ height: 1, backgroundColor: colors.line, marginVertical: space(3) }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <T v="h">Total</T>
            <T v="h">{pesos(total)}</T>
          </View>
        </View>
        <T v="tiny" center>Versión de prueba: no se cobra nada.</T>
      </ScrollView>
      <View style={{ paddingHorizontal: space(5), paddingBottom: space(2) }}>
        <Button
          title={`Pagar ${pesos(total)}`}
          icon="lock-closed"
          onPress={() => {
            s.comprar(p.id, total);
            festejo();
            setListo(true);
          }}
        />
      </View>
    </SafeAreaView>
  );
}

function Opcion({ icon, t, sub, on, onPress }: { icon: IconName; t: string; sub?: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={() => { tap(); onPress(); }} style={[st.opcion, on && { borderColor: colors.ink, backgroundColor: '#fff' }]} accessibilityRole="radio" accessibilityState={{ checked: on }}>
      <Icon name={icon} size={22} color={colors.ink} />
      <View style={{ flex: 1 }}>
        <T v="strong" style={{ fontSize: 15 }}>{t}</T>
        {sub ? <T v="small" style={{ fontSize: 13 }}>{sub}</T> : null}
      </View>
      <View style={[st.radio, on && { borderColor: colors.tomate }]}>{on ? <View style={st.radioIn} /> : null}</View>
    </Pressable>
  );
}
const Linea = ({ k, v, verde }: { k: string; v: string; verde?: boolean }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
    <T v="body" color={colors.muted}>{k}</T>
    <T v="strong" color={verde ? colors.okDark : colors.ink}>{v}</T>
  </View>
);

const st = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: radius.lg, padding: space(4), ...sombra },
  opcion: { flexDirection: 'row', alignItems: 'center', gap: space(3), padding: space(4), borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.line, marginBottom: space(2), backgroundColor: colors.paper },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.disabledEdge, alignItems: 'center', justifyContent: 'center' },
  radioIn: { width: 11, height: 11, borderRadius: 6, backgroundColor: colors.tomate },
  ok: { width: 96, height: 96, borderRadius: 48, backgroundColor: colors.ok, alignItems: 'center', justifyContent: 'center' },
});
