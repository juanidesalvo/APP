import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Logo } from '../../components/Logo';
import { Avatar, Buscador, Grilla, ProductCard } from '../../components/Mercado';
import { Icon, T, tap } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { useDraft } from '../../lib/draft';
import { CatId, CATS, delVendedor, populares, producto, PRODUCTOS, recientes, VENDEDORES } from '../../lib/mercado';
import { useStore } from '../../lib/store';
import { colors, fonts, radius, space } from '../../lib/theme';

export default function Inicio() {
  const auth = useAuth();
  const s = useStore();
  const draft = useDraft();
  const { width } = useWindowDimensions();
  const W = Math.min(width, 430);
  const ancho = W - space(10);
  const [cat, setCat] = useState<CatId | null>(null);
  const nombre = (auth.user?.nombre ?? '').split(' ')[0];

  const feed = cat ? PRODUCTOS.filter((p) => p.cat === cat) : populares();
  const hero = producto('u13')!;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 130 }} showsVerticalScrollIndicator={false} stickyHeaderIndices={[1]}>
        {/* Encabezado */}
        <View style={{ paddingHorizontal: space(5) }}>
          <View style={st.top}>
            <Logo size={20} />
            <View style={{ flexDirection: 'row', gap: space(1) }}>
              <Pressable onPress={() => { tap(); router.push('/favoritos'); }} style={st.icono} accessibilityLabel="Favoritos">
                <Icon name="heart-outline" size={24} color={colors.ink} />
              </Pressable>
              <Pressable onPress={() => { tap(); router.push('/notificaciones'); }} style={st.icono} accessibilityLabel="Notificaciones">
                <Icon name="notifications-outline" size={24} color={colors.ink} />
                <View style={st.dot} />
              </Pressable>
            </View>
          </View>
          <T v="small" style={{ fontSize: 15 }}>Hola{nombre ? `, ${nombre}` : ''}</T>
          <Text style={st.titulo}>¿Qué buscás hoy?</Text>
          <Buscador onPress={() => router.push('/(tabs)/buscar')} />
        </View>

        {/* Categorías (fijas al hacer scroll) */}
        <View style={{ backgroundColor: '#fff' }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space(5), gap: space(2), paddingVertical: space(4) }}>
            <Chip label="Para vos" on={!cat} onPress={() => setCat(null)} />
            {CATS.map((c) => (
              <Chip key={c.id} label={c.label} on={cat === c.id} onPress={() => setCat(cat === c.id ? null : c.id)} />
            ))}
          </ScrollView>
        </View>

        {!cat ? (
          <>
            {/* Vendedores, estilo historias */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space(5), gap: space(4), paddingBottom: space(5) }}>
              {[...VENDEDORES].sort((a, b) => b.ventas - a.ventas).map((v) => (
                <Pressable key={v.id} onPress={() => { tap(); router.push({ pathname: '/vendedor/[id]', params: { id: v.id } }); }} style={{ alignItems: 'center', width: 64 }}>
                  <View style={[st.anillo, s.siguiendo.includes(v.id) && { borderColor: colors.line }]}>
                    {delVendedor(v.id)[0] ? <Image source={delVendedor(v.id)[0].foto} style={{ width: 54, height: 54, borderRadius: 27 }} /> : <Avatar v={v} size={54} />}
                  </View>
                  <T v="tiny" color={colors.ink} style={{ marginTop: 6, fontSize: 12 }} numberOfLines={1}>{v.nombre.split(' ')[0]}</T>
                </Pressable>
              ))}
            </ScrollView>

            {/* Editorial */}
            <View style={{ paddingHorizontal: space(5) }}>
              <Pressable onPress={() => { tap(); setCat('camperas'); }} style={st.hero}>
                <Image source={hero.foto} style={StyleSheet.absoluteFill} resizeMode="cover" />
                <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.55)']} style={StyleSheet.absoluteFill} start={{ x: 0, y: 0.35 }} end={{ x: 0, y: 1 }} />
                <View style={{ padding: space(5) }}>
                  <Text style={st.heroChico}>Temporada otoño</Text>
                  <Text style={st.heroTitulo}>Abrigos que{'\n'}vuelven a salir</Text>
                  <View style={st.heroBtn}>
                    <Text style={st.heroBtnText}>Ver camperas</Text>
                  </View>
                </View>
              </Pressable>
            </View>

            {/* Recién llegado */}
            <View style={st.seccion}>
              <Text style={st.seccionTitulo}>Recién llegado</Text>
              <Pressable onPress={() => { tap(); router.push({ pathname: '/(tabs)/buscar', params: { filtro: 'nuevos' } }); }} hitSlop={8}>
                <T v="strong" color={colors.muted} style={{ fontSize: 14 }}>Ver todo</T>
              </Pressable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space(5), gap: space(3) }}>
              {recientes().slice(0, 10).map((p) => <ProductCard key={p.id} p={p} ancho={138} alto={1.28} />)}
            </ScrollView>

            {/* Vender */}
            <View style={{ paddingHorizontal: space(5) }}>
              <Pressable
                onPress={() => {
                  tap();
                  draft.reset();
                  router.push(s.puedeCrear ? '/camara' : '/pro');
                }}
                style={st.vender}
              >
                <View style={{ flex: 1 }}>
                  <T v="strong" style={{ fontSize: 16 }}>¿Ropa que ya no usás?</T>
                  <T v="small" style={{ marginTop: 2 }}>Sacale una foto y la publicamos por vos.</T>
                </View>
                <View style={st.venderBtn}>
                  <Icon name="camera" size={16} color="#fff" />
                  <Text style={st.venderBtnText}>Vender</Text>
                </View>
              </Pressable>
            </View>

            <View style={st.seccion}>
              <Text style={st.seccionTitulo}>Para vos</Text>
            </View>
          </>
        ) : (
          <View style={[st.seccion, { marginTop: 0 }]}>
            <Text style={st.seccionTitulo}>{CATS.find((c) => c.id === cat)?.label}</Text>
            <T v="small">{feed.length} {feed.length === 1 ? 'prenda' : 'prendas'}</T>
          </View>
        )}

        <View style={{ paddingHorizontal: space(5) }}>
          <Grilla items={feed} ancho={ancho} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={() => { tap(); onPress(); }} style={[st.chip, on && { backgroundColor: colors.ink }]} accessibilityRole="tab" accessibilityState={{ selected: on }}>
      <Text style={[st.chipText, on && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: space(2), marginBottom: space(5) },
  icono: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 8, right: 9, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.tomate, borderWidth: 1.5, borderColor: '#fff' },
  titulo: { fontFamily: fonts.bodyBlack, fontSize: 30, lineHeight: 34, color: colors.ink, letterSpacing: -0.9, marginTop: 2, marginBottom: space(4) },
  chip: { borderRadius: radius.pill, paddingHorizontal: 16, paddingVertical: 9, backgroundColor: '#F1F2F5' },
  chipText: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.ink },
  anillo: { padding: 2, borderRadius: 32, borderWidth: 2, borderColor: colors.tomate },
  hero: { height: 230, borderRadius: 24, overflow: 'hidden', justifyContent: 'flex-end', backgroundColor: '#ECEDF1' },
  heroChico: { fontFamily: fonts.bodyBold, fontSize: 13, color: 'rgba(255,255,255,0.85)' },
  heroTitulo: { fontFamily: fonts.bodyBlack, fontSize: 26, lineHeight: 29, color: '#fff', letterSpacing: -0.6, marginTop: 4 },
  heroBtn: { alignSelf: 'flex-start', backgroundColor: '#fff', borderRadius: radius.pill, paddingHorizontal: 16, paddingVertical: 9, marginTop: space(3) },
  heroBtnText: { fontFamily: fonts.bodyBlack, fontSize: 13.5, color: colors.ink },
  seccion: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingHorizontal: space(5), marginTop: space(8), marginBottom: space(4) },
  seccionTitulo: { fontFamily: fonts.bodyBlack, fontSize: 21, color: colors.ink, letterSpacing: -0.5 },
  vender: { flexDirection: 'row', alignItems: 'center', gap: space(3), backgroundColor: '#F6F3EE', borderRadius: 20, padding: space(4), marginTop: space(8) },
  venderBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.tomate, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 10 },
  venderBtnText: { fontFamily: fonts.bodyBlack, fontSize: 14, color: '#fff' },
});
