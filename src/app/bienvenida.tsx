import { router } from 'expo-router';
import { ReactNode, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Foto } from '../components/Foto';
import { Logo, Tag } from '../components/Logo';
import { Button, Icon, IconName, Rise, T, tap } from '../components/ui';
import { pesos } from '../lib/catalogo';
import { useStore } from '../lib/store';
import { colors, fonts, radius, space } from '../lib/theme';

const SLIDES: { bg: string; fg: string; titulo: string; texto: string; arte: () => ReactNode }[] = [
  { bg: colors.tomate, fg: '#fff', titulo: 'Tu placard\nvale plata.', texto: 'Lo que no usás hace meses, alguien lo está buscando ahora.', arte: () => <ArtePlacard /> },
  { bg: colors.cobalto, fg: '#fff', titulo: 'Una foto.\nUna publicación.', texto: 'La IA escribe el título, la descripción y te dice a cuánto venderlo.', arte: () => <ArteIA /> },
  { bg: colors.limon, fg: colors.ink, titulo: 'Compartila\ndonde quieras.', texto: 'Instagram, WhatsApp, Marketplace o Mercado Libre. Con un toque.', arte: () => <ArteRedes /> },
];

const METAS = [50000, 150000, 300000];

export default function Bienvenida() {
  const s = useStore();
  const [i, setI] = useState(0);
  const [nombre, setNombre] = useState(s.nombre);
  const [meta, setMeta] = useState(s.meta);

  if (i < SLIDES.length) {
    const sl = SLIDES[i];
    const dark = sl.fg === '#fff';
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: sl.bg }}>
        <View style={st.head}>
          <Logo size={20} light={dark} />
          <Pressable onPress={() => { tap(); setI(SLIDES.length); }} hitSlop={10}>
            <T v="strong" color={sl.fg} style={{ opacity: 0.8 }}>Saltar</T>
          </Pressable>
        </View>
        <View key={i} style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Rise>{sl.arte()}</Rise>
        </View>
        <Rise key={'t' + i} delay={120} style={{ paddingHorizontal: space(6) }}>
          <T v="hero" color={sl.fg} style={{ fontSize: 40, lineHeight: 42 }}>{sl.titulo}</T>
          <T v="body" color={sl.fg} style={{ marginTop: space(3), opacity: 0.9, fontSize: 17, lineHeight: 24 }}>{sl.texto}</T>
        </Rise>
        <View style={st.foot}>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {SLIDES.map((_, j) => (
              <View key={j} style={{ width: j === i ? 26 : 9, height: 9, borderRadius: 5, backgroundColor: sl.fg, opacity: j === i ? 1 : 0.35 }} />
            ))}
          </View>
          <Pressable onPress={() => { tap(true); setI(i + 1); }} style={[st.next, { backgroundColor: dark ? '#fff' : colors.ink }]} accessibilityRole="button" accessibilityLabel="Siguiente">
            <Icon name="arrow-forward" size={26} color={dark ? colors.ink : '#fff'} />
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const listo = () => {
    s.setPerfil({ nombre: nombre.trim(), meta, bienvenida: true });
    router.replace('/');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper }}>
      <View style={{ flex: 1, padding: space(6) }}>
        <Rise>
          <Tag size={56} />
          <T v="display" style={{ marginTop: space(5) }}>¿Cómo te llamás?</T>
          <TextInput
            value={nombre}
            onChangeText={setNombre}
            placeholder="Tu nombre"
            placeholderTextColor="#B5B4BB"
            autoFocus
            autoCapitalize="words"
            style={st.nombre}
          />
        </Rise>
        <Rise delay={120}>
          <T v="h" style={{ marginTop: space(8), marginBottom: space(3) }}>¿Cuánto querés juntar por mes?</T>
          <View style={{ flexDirection: 'row', gap: space(2) }}>
            {METAS.map((m) => {
              const on = m === meta;
              return (
                <Pressable key={m} onPress={() => { tap(); setMeta(m); }} style={[st.meta, on && st.metaOn]} accessibilityRole="radio" accessibilityState={{ checked: on }}>
                  <T v="strong" style={{ fontFamily: fonts.bodyBlack, fontSize: 15 }}>{pesos(m)}</T>
                </Pressable>
              );
            })}
          </View>
          <T v="small" style={{ marginTop: space(2) }}>Lo vas a ver en el inicio. Lo cambiás cuando quieras.</T>
        </Rise>
      </View>
      <View style={{ padding: space(5) }}>
        <Button title="Empezar a vender" iconRight="arrow-forward" onPress={listo} />
      </View>
    </SafeAreaView>
  );
}

/* ---------- Ilustraciones ---------- */

function Precio({ text, rot, bg = colors.limon, style }: { text: string; rot: string; bg?: string; style?: object }) {
  return (
    <View style={[st.precio, { backgroundColor: bg, transform: [{ rotate: rot }] }, style]}>
      <T v="strong" style={{ fontFamily: fonts.bodyBlack, fontSize: 15 }}>{text}</T>
    </View>
  );
}

function ArtePlacard() {
  return (
    <View style={{ width: 300, height: 290 }}>
      <View style={[st.abs, { left: 10, top: 40, transform: [{ rotate: '-10deg' }] }]}>
        <Foto cat="Buzo / Campera" size={140} radius={22} seed={2} />
      </View>
      <View style={[st.abs, { right: 6, top: 10, transform: [{ rotate: '8deg' }] }]}>
        <Foto cat="Zapatillas" size={150} radius={22} seed={0} />
      </View>
      <View style={[st.abs, { left: 84, top: 140, transform: [{ rotate: '-2deg' }] }]}>
        <Foto cat="Cartera / Mochila" size={138} radius={22} seed={3} />
      </View>
      <Precio text="$ 45.000" rot="-8deg" style={{ position: 'absolute', right: 16, top: 150 }} />
      <Precio text="$ 30.000" rot="6deg" bg="#fff" style={{ position: 'absolute', left: 0, top: 18 }} />
    </View>
  );
}

function ArteIA() {
  return (
    <View style={{ width: 300, height: 290, alignItems: 'center', justifyContent: 'center' }}>
      <View style={[st.tarjeta, { transform: [{ rotate: '-4deg' }] }]}>
        <Foto cat="Zapatillas" size={236} h={120} radius={14} seed={0} />
        <View style={{ height: 12, width: '85%', backgroundColor: colors.ink, borderRadius: 6, marginTop: 14 }} />
        <View style={{ height: 10, width: '60%', backgroundColor: colors.line, borderRadius: 5, marginTop: 8 }} />
        <View style={{ height: 10, width: '72%', backgroundColor: colors.line, borderRadius: 5, marginTop: 6 }} />
        <T v="title" style={{ marginTop: 10 }}>$ 86.500</T>
      </View>
      <View style={[st.chispa]}>
        <Icon name="sparkles" size={30} color={colors.ink} />
      </View>
    </View>
  );
}

function ArteRedes() {
  const redes: { icon: IconName; bg: string; fg: string; x: number; y: number; r: string }[] = [
    { icon: 'logo-instagram', bg: colors.rosa, fg: colors.ink, x: 20, y: 30, r: '-8deg' },
    { icon: 'logo-whatsapp', bg: colors.ok, fg: '#fff', x: 170, y: 10, r: '9deg' },
    { icon: 'storefront', bg: colors.sol, fg: colors.ink, x: 40, y: 165, r: '6deg' },
    { icon: 'logo-facebook', bg: colors.cobalto, fg: '#fff', x: 180, y: 160, r: '-7deg' },
  ];
  return (
    <View style={{ width: 300, height: 290 }}>
      {redes.map((r) => (
        <View key={r.icon} style={[st.red, { left: r.x, top: r.y, backgroundColor: r.bg, transform: [{ rotate: r.r }] }]}>
          <Icon name={r.icon} size={52} color={r.fg} />
        </View>
      ))}
      <View style={[st.abs, { left: 108, top: 102 }]}>
        <Tag size={86} color={colors.tomate} hole={colors.limon} />
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: space(6), paddingTop: space(2) },
  foot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: space(6) },
  next: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.ink },
  abs: { position: 'absolute' },
  precio: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 2, borderColor: colors.ink },
  tarjeta: { width: 268, backgroundColor: '#fff', borderRadius: radius.lg, borderWidth: 2, borderColor: colors.ink, padding: 16 },
  chispa: { position: 'absolute', top: 6, right: 12, width: 64, height: 64, borderRadius: 32, backgroundColor: colors.limon, borderWidth: 2, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  red: { position: 'absolute', width: 104, height: 104, borderRadius: 30, borderWidth: 2, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  nombre: { marginTop: space(4), fontFamily: fonts.display, fontSize: 30, color: colors.ink, borderBottomWidth: 3, borderBottomColor: colors.ink, paddingVertical: 8 },
  meta: { flex: 1, alignItems: 'center', paddingVertical: 14, borderRadius: radius.md, borderWidth: 2, borderColor: colors.line, backgroundColor: '#fff' },
  metaOn: { backgroundColor: colors.limon, borderColor: colors.ink },
});
