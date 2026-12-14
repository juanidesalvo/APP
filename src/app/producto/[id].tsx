import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, Share, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Corazon, Grilla, ProductCard, Seccion, VendedorFila } from '../../components/Mercado';
import { Button, Icon, IconName, T, tap } from '../../components/ui';
import { pesos, redondear } from '../../lib/catalogo';
import { catLabel, chatDeProducto, delVendedor, descripcion, descuento, haceH, parecidos, producto, vendedor } from '../../lib/mercado';
import { useStore } from '../../lib/store';
import { colors, fonts, radius, sombra, space } from '../../lib/theme';

export default function ProductoDetalle() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = producto(id);
  const s = useStore();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const W = Math.min(width, 430);
  const [oferta, setOferta] = useState(false);

  if (!p)
    return (
      <SafeAreaView style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <T v="h">Esta publicación ya no está disponible</T>
        <Button title="Volver al inicio" onPress={() => router.replace('/')} style={{ marginTop: space(4) }} />
      </SafeAreaView>
    );

  const v = vendedor(p.vendedor);
  const off = descuento(p);
  const sigo = s.siguiendo.includes(v.id);
  const masDelVendedor = delVendedor(v.id).filter((x) => x.id !== p.id);
  const chat = chatDeProducto(p.id);

  const ofertar = (monto: number) => {
    tap(true);
    s.enviar(chat, 'Oferta', monto);
    setOferta(false);
    router.push({ pathname: '/chat/[id]', params: { id: chat } });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.paper }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        {/* Foto */}
        <View>
          <Image source={p.foto} style={{ width: W, height: W * 1.15 }} />
          <View style={[st.fotoTop, { top: insets.top + space(2) }]}>
            <Circulo icon="chevron-back" label="Volver" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
            <View style={{ flexDirection: 'row', gap: space(2) }}>
              <Circulo icon="share-outline" label="Compartir" onPress={() => Share.share({ message: `Mirá esto en Revendé: ${p.titulo} a ${pesos(p.precio)}` })} />
              <Corazon id={p.id} size={20} />
            </View>
          </View>
          {off ? (
            <View style={st.off}>
              <Text style={st.offText}>{off}% OFF</Text>
            </View>
          ) : null}
        </View>

        <View style={st.cuerpo}>
          {/* Precio y título */}
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space(2) }}>
            <Text style={st.precio}>{pesos(p.precio)}</Text>
            {p.antes ? <Text style={st.antes}>{pesos(p.antes)}</Text> : null}
          </View>
          <T v="title" style={{ marginTop: 4 }}>{p.titulo}</T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(4), marginTop: space(2) }}>
            <Dato icon="time-outline" t={haceH(p.horas)} />
            <Dato icon="eye-outline" t={`${p.likes * 7 + 23} visitas`} />
            <Corazon id={p.id} flotante={false} n={p.likes} size={16} />
          </View>

          {/* Detalles */}
          <View style={st.tabla}>
            <Fila k="Talle" v={p.talle} />
            <Fila k="Estado" v={p.estado} />
            <Fila k="Marca" v={p.marca} />
            <Fila k="Categoría" v={catLabel(p.cat)} ultima />
          </View>

          {/* Envío y protección */}
          <View style={st.info}>
            <View style={[st.infoIcono, { backgroundColor: colors.okSoft }]}>
              <Icon name="cube-outline" size={22} color={colors.okDark} />
            </View>
            <View style={{ flex: 1 }}>
              <T v="strong" color={p.envioGratis ? colors.okDark : colors.ink}>{p.envioGratis ? 'Envío gratis' : 'Envío desde $ 4.500'}</T>
              <T v="small" style={{ fontSize: 13 }}>Llega en 3 a 5 días hábiles a todo el país.</T>
            </View>
          </View>
          <View style={st.info}>
            <View style={[st.infoIcono, { backgroundColor: colors.cobaltoSoft }]}>
              <Icon name="shield-checkmark-outline" size={22} color={colors.cobalto} />
            </View>
            <View style={{ flex: 1 }}>
              <T v="strong">Compra protegida</T>
              <T v="small" style={{ fontSize: 13 }}>Si no es lo que esperabas, te devolvemos la plata.</T>
            </View>
          </View>

          {/* Descripción */}
          <T v="h" style={{ marginTop: space(6), marginBottom: space(2) }}>Descripción</T>
          <T v="body" color={colors.ink2} style={{ fontSize: 15, lineHeight: 23 }}>{descripcion(p)}</T>

          {/* Vendedor */}
          <View style={st.vendedor}>
            <VendedorFila id={v.id} />
            <View style={st.stats}>
              <Stat n={String(v.ventas)} t="ventas" />
              <Stat n={v.rating.toFixed(1)} t="calificación" />
              <Stat n={v.responde.replace('en ', '')} t="responde" />
            </View>
            <View style={{ flexDirection: 'row', gap: space(2), marginTop: space(4) }}>
              <Button small title={sigo ? 'Siguiendo' : 'Seguir'} icon={sigo ? 'checkmark' : 'person-add-outline'} variant={sigo ? 'ghost' : 'dark'} onPress={() => s.toggleSeguir(v.id)} style={{ flex: 1 }} />
              <Button small title="Preguntar" icon="chatbubble-outline" variant="ghost" onPress={() => router.push({ pathname: '/chat/[id]', params: { id: chat } })} style={{ flex: 1 }} />
            </View>
          </View>
        </View>

        {masDelVendedor.length ? (
          <>
            <View style={{ paddingHorizontal: space(5) }}>
              <Seccion titulo={`Más de ${v.nombre.split(' ')[0]}`} accion="Ver todo" onAccion={() => router.push({ pathname: '/vendedor/[id]', params: { id: v.id } })} />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space(5), gap: space(3) }}>
              {masDelVendedor.map((x) => <ProductCard key={x.id} p={x} ancho={140} />)}
            </ScrollView>
          </>
        ) : null}

        <View style={{ paddingHorizontal: space(5) }}>
          <Seccion titulo="Te puede gustar" />
          <Grilla items={parecidos(p)} ancho={W - space(10)} />
        </View>
      </ScrollView>

      {/* Barra de compra */}
      <View style={[st.barra, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Pressable onPress={() => { tap(); router.push({ pathname: '/chat/[id]', params: { id: chat } }); }} style={st.chatBtn} accessibilityLabel="Mandar mensaje">
          <Icon name="chatbubble-ellipses-outline" size={24} color={colors.ink} />
        </Pressable>
        <Button title="Ofertar" variant="ghost" onPress={() => setOferta(true)} style={{ flex: 1, marginTop: 0 }} />
        <Button title="Comprar" onPress={() => router.push({ pathname: '/comprar/[id]', params: { id: p.id } })} style={{ flex: 1.3, marginTop: 0 }} />
      </View>

      {/* Hoja de oferta */}
      <Modal visible={oferta} transparent animationType="slide" onRequestClose={() => setOferta(false)}>
        <Pressable style={st.fondo} onPress={() => setOferta(false)} />
        <View style={[st.hoja, { paddingBottom: Math.max(insets.bottom, 20) }]}>
          <View style={st.manija} />
          <T v="title">Hacé una oferta</T>
          <T v="small" style={{ marginTop: 4, marginBottom: space(4) }}>Precio publicado: {pesos(p.precio)}. {v.nombre.split(' ')[0]} puede aceptarla, rechazarla o contraofertar.</T>
          {[10, 15, 20].map((pc) => {
            const m = redondear(p.precio * (1 - pc / 100));
            return (
              <Pressable key={pc} onPress={() => ofertar(m)} style={st.opcion}>
                <Text style={st.opcionMonto}>{pesos(m)}</Text>
                <T v="small">{pc}% menos</T>
                <Icon name="chevron-forward" size={18} color={colors.muted} style={{ marginLeft: 'auto' }} />
              </Pressable>
            );
          })}
        </View>
      </Modal>
    </View>
  );
}

function Circulo({ icon, onPress, label }: { icon: IconName; onPress: () => void; label: string }) {
  return (
    <Pressable onPress={() => { tap(); onPress(); }} style={st.circulo} accessibilityLabel={label}>
      <Icon name={icon} size={20} color={colors.ink} />
    </Pressable>
  );
}
const Dato = ({ icon, t }: { icon: IconName; t: string }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
    <Icon name={icon} size={15} color={colors.muted} />
    <T v="tiny" style={{ fontSize: 13 }}>{t}</T>
  </View>
);
const Fila = ({ k, v, ultima }: { k: string; v: string; ultima?: boolean }) => (
  <View style={[st.fila, ultima && { borderBottomWidth: 0 }]}>
    <T v="small">{k}</T>
    <T v="strong" style={{ fontSize: 15 }}>{v}</T>
  </View>
);
const Stat = ({ n, t }: { n: string; t: string }) => (
  <View style={{ flex: 1, alignItems: 'center' }}>
    <T v="h" style={{ fontSize: 16 }}>{n}</T>
    <T v="tiny">{t}</T>
  </View>
);

const st = StyleSheet.create({
  fotoTop: { position: 'absolute', left: space(4), right: space(4), flexDirection: 'row', justifyContent: 'space-between' },
  circulo: { width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.94)', alignItems: 'center', justifyContent: 'center' },
  off: { position: 'absolute', bottom: 36, left: space(5), backgroundColor: colors.tomate, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5 },
  offText: { fontFamily: fonts.bodyBlack, color: '#fff', fontSize: 13 },
  cuerpo: { marginTop: -24, backgroundColor: colors.paper, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: space(5) },
  precio: { fontFamily: fonts.display, fontSize: 32, color: colors.ink, letterSpacing: -0.6 },
  antes: { fontFamily: fonts.body, fontSize: 16, color: colors.muted, textDecorationLine: 'line-through', marginBottom: 5 },
  tabla: { backgroundColor: '#fff', borderRadius: radius.md, paddingHorizontal: space(4), marginTop: space(5), ...sombra },
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: colors.line },
  info: { flexDirection: 'row', alignItems: 'center', gap: space(3), marginTop: space(4) },
  infoIcono: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  vendedor: { backgroundColor: '#fff', borderRadius: radius.lg, padding: space(4), marginTop: space(6), ...sombra },
  stats: { flexDirection: 'row', marginTop: space(4), paddingTop: space(4), borderTopWidth: 1, borderTopColor: colors.line },
  barra: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', gap: space(2), paddingHorizontal: space(4), paddingTop: space(3), backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: colors.line },
  chatBtn: { width: 54, height: 54, borderRadius: 18, borderWidth: 2, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  fondo: { flex: 1, backgroundColor: 'rgba(10,14,50,0.45)' },
  hoja: { backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: space(5), width: '100%', maxWidth: 430, alignSelf: 'center' },
  manija: { width: 40, height: 5, borderRadius: 3, backgroundColor: colors.line, alignSelf: 'center', marginBottom: space(4) },
  opcion: { flexDirection: 'row', alignItems: 'center', gap: space(3), padding: space(4), borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.line, marginBottom: space(2) },
  opcionMonto: { fontFamily: fonts.bodyBlack, fontSize: 18, color: colors.ink },
});
