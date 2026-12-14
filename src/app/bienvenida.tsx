import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Logo } from '../components/Logo';
import { PrecioTag } from '../components/PrecioTag';
import { Button, T } from '../components/ui';
import { producto } from '../lib/mercado';
import { colors, fonts, radius, space } from '../lib/theme';

const SLIDES = [
  { titulo: 'Comprá y vendé ropa usada', texto: 'Miles de prendas de marca a precios que no vas a encontrar en ningún shopping.', fotos: ['u13', 'u30', 'u52'], precio: '$ 89.000' },
  { titulo: 'Una foto y listo', texto: 'La IA escribe el título, la descripción y te dice a cuánto venderlo.', fotos: ['u47', 'u22', 'u39'], precio: '$ 130.000' },
  { titulo: 'Seguro de punta a punta', texto: 'Pagás dentro de la app y, si no es lo que esperabas, te devolvemos la plata.', fotos: ['u07', 'u20', 'u26'], precio: '$ 75.000' },
];

export default function Bienvenida() {
  const { width } = useWindowDimensions();
  const W = Math.min(width, 430);
  const [i, setI] = useState(0);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <View style={st.top}>
        <Logo size={22} />
        <Pressable onPress={() => router.push('/login')} hitSlop={10}>
          <T v="strong" color={colors.muted}>Iniciar sesión</T>
        </Pressable>
      </View>

      <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onScroll={(e) => setI(Math.round(e.nativeEvent.contentOffset.x / W))} scrollEventThrottle={32} style={{ flex: 1 }}>
        {SLIDES.map((s) => (
          <View key={s.titulo} style={{ width: W, paddingHorizontal: space(6), justifyContent: 'center' }}>
            <View style={st.collage}>
              <Image source={producto(s.fotos[0])!.foto} style={[st.foto, { width: 170, height: 220, left: 10, top: 20, transform: [{ rotate: '-6deg' }] }]} />
              <Image source={producto(s.fotos[1])!.foto} style={[st.foto, { width: 150, height: 195, right: 8, top: 0, transform: [{ rotate: '5deg' }] }]} />
              <Image source={producto(s.fotos[2])!.foto} style={[st.foto, { width: 130, height: 160, right: 40, top: 170, transform: [{ rotate: '-2deg' }] }]} />
              <PrecioTag precio={s.precio} size="md" tilt={-8} bg={colors.limon} style={{ position: 'absolute', left: 30, top: 230 }} />
            </View>
            <Text style={st.titulo}>{s.titulo}</Text>
            <T v="body" color={colors.muted} style={{ marginTop: space(3), fontSize: 16.5, lineHeight: 24 }}>{s.texto}</T>
          </View>
        ))}
      </ScrollView>

      <View style={{ paddingHorizontal: space(6), paddingBottom: space(4) }}>
        <View style={st.dots}>
          {SLIDES.map((s, k) => <View key={s.titulo} style={[st.dot, k === i && { width: 22, backgroundColor: colors.tomate }]} />)}
        </View>
        <Button title="Crear cuenta gratis" onPress={() => router.push('/registro')} />
        <Button title="Ya tengo cuenta" variant="ghost" onPress={() => router.push('/login')} />
        <T v="tiny" center style={{ marginTop: space(4) }}>Al continuar aceptás los términos y la política de privacidad.</T>
      </View>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: space(6), paddingVertical: space(3) },
  collage: { height: 360, marginBottom: space(6) },
  foto: { position: 'absolute', borderRadius: radius.lg, borderWidth: 4, borderColor: '#fff', boxShadow: '0px 10px 30px rgba(24,33,110,0.18)' },
  titulo: { fontFamily: fonts.display, fontSize: 32, lineHeight: 36, color: colors.ink, letterSpacing: -0.8 },
  dots: { flexDirection: 'row', gap: 6, alignSelf: 'center', marginBottom: space(3) },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.disabledEdge },
});
