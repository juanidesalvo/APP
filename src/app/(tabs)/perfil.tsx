import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Fila } from '../../components/Fila';
import { Avatar, ItemMenu } from '../../components/Mercado';
import { Button, Icon, T, tap, useToast } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { pesos } from '../../lib/catalogo';
import { useDraft } from '../../lib/draft';
import { LIMITE_GRATIS, useStore } from '../../lib/store';
import { colors, radius, sombra, space } from '../../lib/theme';

export default function Perfil() {
  const s = useStore();
  const auth = useAuth();
  const draft = useDraft();
  const toast = useToast();
  const [avisos, setAvisos] = useState(true);
  const u = auth.user;
  const vendidas = s.publicaciones.filter((p) => p.status === 'vendida');
  const ganado = vendidas.reduce((a, p) => a + p.precio, 0);
  const nombre = u?.nombre || 'Tu perfil';
  const codigo = 'REVENDE-' + (nombre.split(' ')[0] || 'AMIGO').toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').slice(0, 10);

  const vender = () => {
    draft.reset();
    router.push(s.puedeCrear ? '/camara' : '/pro');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper }} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 130 }} showsVerticalScrollIndicator={false}>
        <View style={{ paddingHorizontal: space(5) }}>
          <View style={st.top}>
            <T v="title">Mi cuenta</T>
            <Pressable onPress={() => { tap(); router.push('/editar-perfil'); }} style={st.iconoTop} accessibilityLabel="Editar perfil">
              <Icon name="settings-outline" size={21} color={colors.ink} />
            </Pressable>
          </View>

          {/* Cabecera */}
          <View style={st.card}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(4) }}>
              <Avatar nombre={nombre} size={68} color={colors.tomate} />
              <View style={{ flex: 1 }}>
                <T v="title" numberOfLines={1}>{nombre}</T>
                <T v="small" numberOfLines={1}>{u?.email}</T>
                {u?.barrio ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 }}>
                    <Icon name="location-outline" size={13} color={colors.muted} />
                    <T v="tiny">{u.barrio}</T>
                  </View>
                ) : null}
              </View>
            </View>
            <View style={st.stats}>
              <Stat n={String(s.publicaciones.filter((p) => p.status !== 'vendida').length)} t="En venta" />
              <Stat n={String(vendidas.length)} t="Vendidas" />
              <Stat n={String(s.compras.length)} t="Compras" />
              <Stat n={String(s.siguiendo.length)} t="Siguiendo" />
            </View>
            <Pressable onPress={() => { tap(); router.push('/ventas'); }} style={st.ganado}>
              <View style={st.ganadoIcono}>
                <Icon name="trending-up" size={20} color={colors.ink} />
              </View>
              <View style={{ flex: 1 }}>
                <T v="tiny" color={colors.onDark}>Ganaste vendiendo</T>
                <T v="h" color="#fff">{pesos(ganado)}</T>
              </View>
              <T v="strong" color={colors.limon} style={{ fontSize: 14 }}>Ver ventas</T>
            </Pressable>
          </View>

          {/* Plan */}
          <Pressable onPress={() => { tap(); router.push('/pro'); }} style={[st.plan, s.plan === 'pro' && { backgroundColor: colors.ink }]}>
            <Icon name="flash" size={24} color={s.plan === 'pro' ? colors.limon : colors.tomate} />
            <View style={{ flex: 1 }}>
              <T v="strong" color={s.plan === 'pro' ? '#fff' : colors.ink}>{s.plan === 'pro' ? 'Revendé Pro activo' : 'Plan gratis'}</T>
              <T v="small" color={s.plan === 'pro' ? colors.onDark : colors.muted} style={{ fontSize: 13 }}>
                {s.plan === 'pro' ? 'Publicaciones con IA ilimitadas' : `Te quedan ${s.quedanGratis} de ${LIMITE_GRATIS} publicaciones con IA este mes`}
              </T>
            </View>
            {s.plan !== 'pro' ? (
              <View style={st.proBtn}>
                <T v="tiny" color="#fff">Pasate a Pro</T>
              </View>
            ) : null}
          </Pressable>

          {/* Mis publicaciones */}
          <View style={st.head}>
            <T v="h">Mis publicaciones</T>
            {s.publicaciones.length ? (
              <Pressable onPress={() => { tap(); router.push('/ventas'); }} hitSlop={8}>
                <T v="strong" color={colors.cobalto} style={{ fontSize: 14 }}>Ver todas</T>
              </Pressable>
            ) : null}
          </View>
          {s.publicaciones.length ? (
            s.publicaciones.slice(0, 3).map((p, i) => <Fila key={p.id} p={p} i={i} />)
          ) : (
            <View style={st.vacio}>
              <Icon name="camera-outline" size={34} color={colors.tomate} />
              <T v="strong" center style={{ marginTop: space(2) }}>Publicá tu primera prenda</T>
              <T v="small" center style={{ marginTop: 2 }}>Sacale una foto y la IA arma la publicación.</T>
              <Button small title="Vender algo" icon="add" onPress={vender} style={{ alignSelf: 'stretch' }} />
            </View>
          )}
        </View>

        {/* Menú */}
        <T v="h" style={{ marginTop: space(7), marginBottom: space(3), paddingHorizontal: space(5) }}>Mi actividad</T>
        <View style={st.lista}>
          <ItemMenu icon="bag-handle-outline" t="Mis compras" sub={s.compras.length ? `${s.compras.length} ${s.compras.length === 1 ? 'compra' : 'compras'}` : undefined} onPress={() => router.push('/compras')} />
          <ItemMenu icon="heart-outline" t="Favoritos" sub={s.favoritos.length ? `${s.favoritos.length} guardados` : undefined} onPress={() => router.push('/favoritos')} />
          <ItemMenu icon="bar-chart-outline" t="Mis ventas y ganancias" onPress={() => router.push('/ventas')} />
          <ItemMenu icon="notifications-outline" t="Notificaciones" onPress={() => router.push('/notificaciones')} />
        </View>

        <T v="h" style={{ marginTop: space(7), marginBottom: space(3), paddingHorizontal: space(5) }}>Cuenta</T>
        <View style={st.lista}>
          <ItemMenu icon="person-outline" t="Datos personales" onPress={() => router.push('/editar-perfil')} />
          <ItemMenu icon="gift-outline" t="Invitá amigos y ganá Pro" sub={codigo} onPress={async () => {
            await Clipboard.setStringAsync(codigo);
            toast.show('Código copiado');
            Share.share({ message: `Vendé lo que no usás con Revendé: una foto y la IA arma la publicación. Usá mi código ${codigo} y tenemos 1 mes de Pro gratis.` }).catch(() => {});
          }} />
          <ItemMenu icon="pricetags-outline" t="Avisarme si baja un favorito" derecha={<Switch value={avisos} onValueChange={setAvisos} trackColor={{ true: colors.ok, false: colors.disabledEdge }} />} />
          <ItemMenu icon="help-buoy-outline" t="Ayuda" onPress={() => toast.show('Pronto: ayuda por WhatsApp.')} />
          <ItemMenu icon="document-text-outline" t="Términos y privacidad" onPress={() => toast.show('Pronto.')} />
          <ItemMenu icon="log-out-outline" t="Cerrar sesión" color={colors.tomateDark} onPress={async () => { await auth.salir(); router.replace('/bienvenida'); }} />
        </View>
        <T v="tiny" center style={{ marginTop: space(6) }}>Revendé v0.4 {auth.modo === 'demo' ? '(cuentas de prueba)' : ''}</T>
      </ScrollView>
      {toast.node}
    </SafeAreaView>
  );
}

const Stat = ({ n, t }: { n: string; t: string }) => (
  <View style={{ flex: 1, alignItems: 'center' }}>
    <T v="h" style={{ fontSize: 18 }}>{n}</T>
    <T v="tiny">{t}</T>
  </View>
);

const st = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: space(2), marginBottom: space(4) },
  iconoTop: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', ...sombra },
  card: { backgroundColor: '#fff', borderRadius: radius.lg, padding: space(4), ...sombra },
  stats: { flexDirection: 'row', marginVertical: space(4), paddingVertical: space(3), borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.line },
  ganado: { flexDirection: 'row', alignItems: 'center', gap: space(3), backgroundColor: colors.ink, borderRadius: radius.md, padding: space(3) },
  ganadoIcono: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.limon, alignItems: 'center', justifyContent: 'center' },
  plan: { flexDirection: 'row', alignItems: 'center', gap: space(3), backgroundColor: colors.tomateSoft, borderRadius: radius.lg, padding: space(4), marginTop: space(4) },
  proBtn: { backgroundColor: colors.tomate, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 7 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: space(7), marginBottom: space(3) },
  vacio: { alignItems: 'center', backgroundColor: '#fff', borderRadius: radius.lg, padding: space(5), ...sombra },
  lista: { backgroundColor: '#fff', marginHorizontal: space(5), borderRadius: radius.lg, overflow: 'hidden', ...sombra },
});

