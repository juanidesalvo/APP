import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Foto } from '../components/Foto';
import { TopBar } from '../components/TopBar';
import { Button, Chips, Choices, Field, Icon, Screen, T, tap } from '../components/ui';
import { CATEGORIAS, categoria, COLORES, ESTADOS, MARCAS_RAPIDAS, TALLES_CALZADO, TALLES_ROPA } from '../lib/catalogo';
import { armarPublicacion } from '../lib/ia';
import { useStore } from '../lib/store';
import { colors, radius, space } from '../lib/theme';
import { Estado } from '../lib/types';

const MAX_FOTOS = 4;

export default function Nueva() {
  const s = useStore();
  const [fotos, setFotos] = useState<{ uri: string; base64?: string | null }[]>([]);
  const [cat, setCat] = useState<string[]>([]);
  const [marca, setMarca] = useState('');
  const [talle, setTalle] = useState<string[]>([]);
  const [est, setEst] = useState<string[]>([]);
  const [color, setColor] = useState<string[]>([]);
  const [pensando, setPensando] = useState(false);

  const agregarFotos = async (camara: boolean) => {
    const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.6, base64: true };
    if (camara) {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) return;
    }
    const res = camara
      ? await ImagePicker.launchCameraAsync(opts)
      : await ImagePicker.launchImageLibraryAsync({ ...opts, allowsMultipleSelection: true, selectionLimit: MAX_FOTOS - fotos.length });
    if (res.canceled) return;
    setFotos((f) => [...f, ...res.assets.map((a) => ({ uri: a.uri, base64: a.base64 }))].slice(0, MAX_FOTOS));
  };

  const listo = cat.length > 0 && est.length > 0;
  const esCalzado = cat[0] ? categoria(cat[0]).calzado : false;

  const armar = async () => {
    if (!s.puedeCrear) return router.replace('/pro');
    setPensando(true);
    const entrada = {
      fotos: fotos.map((f) => f.uri),
      fotoBase64: fotos[0]?.base64 ?? undefined,
      categoria: cat[0],
      marca,
      talle: talle[0] ?? '',
      estado: est[0] as Estado,
      color: color[0] ?? '',
    };
    const borrador = await armarPublicacion(entrada);
    const id = Date.now().toString(36);
    const { fotoBase64, ...sinBase64 } = entrada;
    s.agregar({ ...sinBase64, ...borrador, id, status: 'borrador', creada: Date.now() });
    router.replace({ pathname: '/publicacion', params: { id, nueva: '1' } });
  };

  if (pensando) return <Pensando foto={fotos[0]?.uri} cat={cat[0]} />;

  return (
    <Screen
      edges={['top', 'bottom', 'left', 'right']}
      footer={<Button title="Armar publicación con IA" icon="sparkles" onPress={armar} disabled={!listo} />}
    >
      <TopBar title="Nueva publicación" />

      <Paso n={1} titulo="Fotos" ayuda="Con buena luz y fondo liso se vende el doble. Hasta 4." />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space(3), paddingBottom: space(2) }}>
        {fotos.map((f, i) => (
          <View key={f.uri + i}>
            <Foto uri={f.uri} cat={cat[0] ?? ''} size={96} />
            <Pressable onPress={() => { tap(); setFotos(fotos.filter((_, j) => j !== i)); }} style={st.quitar} hitSlop={8} accessibilityLabel="Quitar foto">
              <Icon name="close" size={14} color="#fff" />
            </Pressable>
          </View>
        ))}
        {fotos.length < MAX_FOTOS ? (
          <>
            {Platform.OS !== 'web' ? <Agregar icon="camera" label="Sacar foto" onPress={() => agregarFotos(true)} /> : null}
            <Agregar icon="images" label="Galería" onPress={() => agregarFotos(false)} />
          </>
        ) : null}
      </ScrollView>

      <Paso n={2} titulo="¿Qué es?" />
      <Choices options={CATEGORIAS.map((c) => ({ label: c.label, icon: c.icon }))} value={cat} onChange={(v) => { setCat(v); setTalle([]); }} single />

      <Paso n={3} titulo="Estado" />
      <Choices options={ESTADOS.map((e) => ({ label: e.label, icon: e.icon }))} value={est} onChange={setEst} single />

      <Paso n={4} titulo="Marca" ayuda="Si es de marca, ponela: sube el precio." />
      <Field placeholder="Ej: Nike, Zara, Rapsodia" value={marca} onChangeText={setMarca} autoCapitalize="words" />
      <View style={{ marginTop: -space(3), marginBottom: space(2) }}>
        <Chips options={MARCAS_RAPIDAS} value={marca ? [marca] : []} onChange={(v) => setMarca(v[v.length - 1] ?? '')} />
      </View>

      <Paso n={5} titulo="Talle" />
      <Chips options={esCalzado ? TALLES_CALZADO : TALLES_ROPA} value={talle} onChange={(v) => setTalle(v.slice(-1))} />

      <Paso n={6} titulo="Color" ayuda="Opcional." />
      <Chips options={COLORES} value={color} onChange={(v) => setColor(v.slice(-1))} />
      <View style={{ height: space(4) }} />
    </Screen>
  );
}

function Paso({ n, titulo, ayuda }: { n: number; titulo: string; ayuda?: string }) {
  return (
    <View style={{ marginTop: space(6), marginBottom: space(3) }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(2) }}>
        <View style={st.num}><T v="strong" style={{ fontSize: 13 }}>{n}</T></View>
        <T v="h">{titulo}</T>
      </View>
      {ayuda ? <T v="small" style={{ marginTop: 4, marginLeft: 34 }}>{ayuda}</T> : null}
    </View>
  );
}

function Agregar({ icon, label, onPress }: { icon: 'camera' | 'images'; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={() => { tap(); onPress(); }} style={st.agregar} accessibilityRole="button">
      <Icon name={icon} size={26} color={colors.violeta} />
      <T v="small" color={colors.violetaDark} style={{ fontWeight: '700' }}>{label}</T>
    </Pressable>
  );
}

const PASOS = ['Mirando la foto…', 'Buscando precios parecidos…', 'Escribiendo la publicación…'];

function Pensando({ foto, cat }: { foto?: string; cat?: string }) {
  const [i, setI] = useState(0);
  const [giro] = useState(() => new Animated.Value(0));
  const [pulso] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const t = setInterval(() => setI((x) => Math.min(x + 1, PASOS.length - 1)), 800);
    Animated.loop(Animated.timing(giro, { toValue: 1, duration: 2400, easing: Easing.linear, useNativeDriver: true })).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulso, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(pulso, { toValue: 0, duration: 600, useNativeDriver: true }),
      ]),
    ).start();
    return () => clearInterval(t);
  }, [giro, pulso]);
  const rotate = giro.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const scale = pulso.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] });
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.violeta, alignItems: 'center', justifyContent: 'center', padding: space(8) }}>
      <View style={{ width: 220, height: 220, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={[st.aro, { transform: [{ rotate }] }]} />
        <Animated.View style={{ transform: [{ scale }] }}>
          <Foto uri={foto} cat={cat ?? ''} size={150} radius={radius.lg} />
        </Animated.View>
        <View style={st.chispa}><Icon name="sparkles" size={22} color={colors.ink} /></View>
      </View>
      <T v="title" color="#fff" center style={{ marginTop: space(8) }}>{PASOS[i]}</T>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: space(5) }}>
        {PASOS.map((_, j) => (
          <View key={j} style={{ width: j === i ? 28 : 10, height: 10, borderRadius: 5, backgroundColor: j <= i ? colors.lima : 'rgba(255,255,255,0.3)' }} />
        ))}
      </View>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  num: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.lima, borderWidth: 2, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  agregar: { width: 96, height: 96, borderRadius: 14, borderWidth: 2, borderStyle: 'dashed', borderColor: colors.violeta, backgroundColor: colors.violetaSoft, alignItems: 'center', justifyContent: 'center', gap: 4 },
  quitar: { position: 'absolute', top: -6, right: -6, width: 24, height: 24, borderRadius: 12, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  aro: { position: 'absolute', width: 210, height: 210, borderRadius: 105, borderWidth: 4, borderColor: colors.lima, borderStyle: 'dashed' },
  chispa: { position: 'absolute', top: 18, right: 18, width: 44, height: 44, borderRadius: 22, backgroundColor: colors.lima, borderWidth: 2, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
});
