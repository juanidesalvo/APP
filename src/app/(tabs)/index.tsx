import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, Buscador, Grilla, ProductCard, Seccion } from '../../components/Mercado';
import { Icon, T, tap } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { pesos } from '../../lib/catalogo';
import { useDraft } from '../../lib/draft';
import { CATS, ofertas, populares, PRODUCTOS, producto, recientes, VENDEDORES } from '../../lib/mercado';
import { useStore } from '../../lib/store';
import { colors, fonts, radius, sombra, space } from '../../lib/theme';

const BANNERS = [
  { id: 'liq', bg: colors.tomate, fg: '#fff', chip: 'Liquidación de invierno', titulo: 'Hasta 40% off\nen camperas', cta: 'Ver ofertas', foto: 'p23', accion: 'ofertas' },
  { id: 'ia', bg: colors.cobalto, fg: '#fff', chip: 'Nuevo', titulo: 'Vendé en 1 minuto\ncon una foto', cta: 'Probar ahora', foto: 'p36', accion: 'vender' },
  { id: 'envio', bg: colors.limon, fg: colors.ink, chip: 'Envío gratis', titulo: 'Más de 100 prendas\ncon envío gratis', cta: 'Ver todo', foto: 'p41', accion: 'envio' },
] as const;

export default function Inicio() {
  const auth = useAuth();
  const s = useStore();
  const draft = useDraft();
  const { width } = useWindowDimensions();
  const W = Math.min(width, 430);
  const ancho = W - space(10);
  const [banner, setBanner] = useState(0);
  const nombre = (auth.user?.nombre ?? '').split(' ')[0];

  const abrirBanner = (a: string) => {
    if (a === 'vender') {
      draft.reset();
      router.push(s.puedeCrear ? '/camara' : '/pro');
    } else router.push({ pathname: '/(tabs)/buscar', params: { filtro: a } });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper }} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 130 }} showsVerticalScrollIndicator={false}>
        <View style={{ paddingHorizontal: space(5) }}>
          {/* Encabezado */}
          <View style={st.top}>
            <Pressable onPress={() => router.push('/(tabs)/perfil')} style={{ flexDirection: 'row', alignItems: 'center', gap: space(3), flex: 1 }}>
              <Avatar nombre={auth.user?.nombre || 'Vos'} size={44} color={colors.tomate} />
              <View style={{ flex: 1 }}>
                <T v="small" style={{ fontSize: 13 }}>Hola{nombre ? `, ${nombre}` : ''} 👋</T>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                  <Icon name="location" size={14} color={colors.tomate} />
                  <T v="strong" numberOfLines={1} style={{ fontSize: 15 }}>{auth.user?.barrio || 'Argentina'}</T>
                  <Icon name="chevron-down" size={14} color={colors.ink} />
                </View>
              </View>
            </Pressable>
            <Pressable onPress={() => { tap(); router.push('/favoritos'); }} style={st.iconoTop} accessibilityLabel="Favoritos">
              <Icon name="heart-outline" size={22} color={colors.ink} />
            </Pressable>
            <Pressable onPress={() => { tap(); router.push('/notificaciones'); }} style={st.iconoTop} accessibilityLabel="Notificaciones">
              <Icon name="notifications-outline" size={22} color={colors.ink} />
              <View style={st.dot} />
            </Pressable>
          </View>

          <View style={{ flexDirection: 'row', gap: space(2) }}>
            <View style={{ flex: 1 }}>
              <Buscador onPress={() => router.push('/(tabs)/buscar')} />
            </View>
            <Pressable onPress={() => { tap(); router.push('/(tabs)/buscar'); }} style={st.filtro} accessibilityLabel="Filtros">
              <Icon name="options-outline" size={22} color="#fff" />
            </Pressable>
          </View>
        </View>

        {/* Banners */}
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={(e) => setBanner(Math.round(e.nativeEvent.contentOffset.x / W))}
          scrollEventThrottle={32}
          style={{ marginTop: space(5) }}
        >
          {BANNERS.map((b) => (
            <View key={b.id} style={{ width: W, paddingHorizontal: space(5) }}>
              <Pressable onPress={() => { tap(); abrirBanner(b.accion); }} style={[st.banner, { backgroundColor: b.bg }]}>
                <View style={{ flex: 1, padding: space(5), justifyContent: 'space-between' }}>
                  <View style={[st.chip, { backgroundColor: b.fg === '#fff' ? 'rgba(255,255,255,0.2)' : 'rgba(24,33,110,0.1)' }]}>
                    <Text style={[st.chipText, { color: b.fg }]}>{b.chip}</Text>
                  </View>
                  <Text style={[st.bannerTitulo, { color: b.fg }]}>{b.titulo}</Text>
                  <View style={[st.bannerCta, { backgroundColor: b.fg === '#fff' ? '#fff' : colors.ink }]}>
                    <Text style={[st.bannerCtaText, { color: b.fg === '#fff' ? b.bg : '#fff' }]}>{b.cta}</Text>
                  </View>
                </View>
                <Image source={producto(b.foto)!.foto} style={st.bannerFoto} />
              </Pressable>
            </View>
          ))}
        </ScrollView>
        <View style={st.dots}>
          {BANNERS.map((b, i) => <View key={b.id} style={[st.dotB, i === banner && { width: 18, backgroundColor: colors.ink }]} />)}
        </View>

        {/* Categorías */}
        <View style={{ paddingHorizontal: space(5) }}>
          <Seccion titulo="Categorías" accion="Ver todas" onAccion={() => router.push('/(tabs)/buscar')} />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space(5), gap: space(4) }}>
          {CATS.map((c) => {
            const foto = PRODUCTOS.find((p) => p.cat === c.id)?.foto;
            return (
              <Pressable key={c.id} onPress={() => { tap(); router.push({ pathname: '/(tabs)/buscar', params: { cat: c.id } }); }} style={{ alignItems: 'center', width: 68 }}>
                <View style={[st.catCirculo, { backgroundColor: c.bg }]}>
                  {foto ? <Image source={foto} style={{ width: 64, height: 64, borderRadius: 32 }} /> : null}
                </View>
                <T v="tiny" color={colors.ink} style={{ marginTop: 6, fontSize: 12 }} numberOfLines={1}>{c.label}</T>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Ofertas */}
        <View style={{ paddingHorizontal: space(5) }}>
          <Seccion titulo="Ofertas del día 🔥" accion="Ver todo" onAccion={() => router.push({ pathname: '/(tabs)/buscar', params: { filtro: 'ofertas' } })} />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space(5), gap: space(3) }}>
          {ofertas().map((p) => <ProductCard key={p.id} p={p} ancho={150} />)}
        </ScrollView>

        {/* Tu placard */}
        <View style={{ paddingHorizontal: space(5) }}>
          <Pressable onPress={() => { tap(); router.push('/ventas'); }} style={st.placard}>
            <View style={st.placardIcono}>
              <Icon name="wallet" size={24} color={colors.ink} />
            </View>
            <View style={{ flex: 1 }}>
              <T v="small" style={{ fontSize: 13 }}>Tus ventas</T>
              <T v="h">{s.publicaciones.filter((p) => p.status === 'vendida').length ? pesos(s.publicaciones.filter((p) => p.status === 'vendida').reduce((a, p) => a + p.precio, 0)) + ' ganados' : 'Tu placard vale plata'}</T>
            </View>
            <View style={st.placardBtn}>
              <T v="tiny" color="#fff">{s.publicaciones.length ? 'Ver' : 'Empezar'}</T>
            </View>
          </Pressable>
        </View>

        {/* Más buscado */}
        <View style={{ paddingHorizontal: space(5) }}>
          <Seccion titulo="Lo más buscado" accion="Ver todo" onAccion={() => router.push({ pathname: '/(tabs)/buscar', params: { filtro: 'populares' } })} />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space(5), gap: space(3) }}>
          {populares().slice(0, 10).map((p) => <ProductCard key={p.id} p={p} ancho={150} />)}
        </ScrollView>

        {/* Vendedores */}
        <View style={{ paddingHorizontal: space(5) }}>
          <Seccion titulo="Vendedores destacados" />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space(5), gap: space(3), paddingBottom: 4 }}>
          {[...VENDEDORES].sort((a, b) => b.ventas - a.ventas).map((v) => {
            const sigo = s.siguiendo.includes(v.id);
            return (
              <Pressable key={v.id} onPress={() => { tap(); router.push({ pathname: '/vendedor/[id]', params: { id: v.id } }); }} style={st.vendedor}>
                <Avatar v={v} size={54} />
                <T v="strong" style={{ marginTop: space(2), fontSize: 14 }} numberOfLines={1}>{v.nombre.split(' ')[0]}</T>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                  <Icon name="star" size={12} color={colors.sol} />
                  <T v="tiny">{v.rating.toFixed(1)} · {v.ventas} ventas</T>
                </View>
                <Pressable onPress={() => { tap(); s.toggleSeguir(v.id); }} style={[st.seguir, sigo && { backgroundColor: colors.paper }]}>
                  <T v="tiny" color={sigo ? colors.ink : '#fff'}>{sigo ? 'Siguiendo' : 'Seguir'}</T>
                </Pressable>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Recién publicado */}
        <View style={{ paddingHorizontal: space(5) }}>
          <Seccion titulo="Recién publicado" />
          <Grilla items={recientes().slice(0, 20)} ancho={ancho} />
          <Pressable onPress={() => { tap(); router.push('/(tabs)/buscar'); }} style={st.verMas}>
            <T v="strong">Ver las {PRODUCTOS.length} prendas</T>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space(2), paddingTop: space(2), marginBottom: space(4) },
  iconoTop: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', ...sombra },
  dot: { position: 'absolute', top: 10, right: 11, width: 9, height: 9, borderRadius: 5, backgroundColor: colors.tomate, borderWidth: 2, borderColor: '#fff' },
  filtro: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  banner: { height: 172, borderRadius: radius.lg, overflow: 'hidden', flexDirection: 'row' },
  bannerFoto: { width: 140, height: 172 },
  chip: { alignSelf: 'flex-start', borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 },
  chipText: { fontFamily: fonts.bodyBold, fontSize: 11.5 },
  bannerTitulo: { fontFamily: fonts.display, fontSize: 21, lineHeight: 24, letterSpacing: -0.4 },
  bannerCta: { alignSelf: 'flex-start', borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 8 },
  bannerCtaText: { fontFamily: fonts.bodyBlack, fontSize: 13 },
  dots: { flexDirection: 'row', gap: 5, alignSelf: 'center', marginTop: space(3) },
  dotB: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.disabledEdge },
  catCirculo: { width: 64, height: 64, borderRadius: 32, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  placard: { flexDirection: 'row', alignItems: 'center', gap: space(3), backgroundColor: '#fff', borderRadius: radius.lg, padding: space(4), marginTop: space(7), ...sombra },
  placardIcono: { width: 48, height: 48, borderRadius: 16, backgroundColor: colors.limon, alignItems: 'center', justifyContent: 'center' },
  placardBtn: { backgroundColor: colors.tomate, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 8 },
  vendedor: { width: 128, alignItems: 'center', backgroundColor: '#fff', borderRadius: radius.lg, padding: space(4), ...sombra, marginBottom: 12 },
  seguir: { marginTop: space(3), backgroundColor: colors.ink, borderRadius: radius.pill, paddingHorizontal: 16, paddingVertical: 7 },
  verMas: { marginTop: space(6), alignItems: 'center', paddingVertical: 14, borderRadius: radius.pill, borderWidth: 1.5, borderColor: colors.line, backgroundColor: '#fff' },
});
