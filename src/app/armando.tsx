import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Foto } from '../components/Foto';
import { Icon, T } from '../components/ui';
import { armarPublicacion, modoIA } from '../lib/ia';
import { useDraft } from '../lib/draft';
import { useStore } from '../lib/store';
import { colors, radius, space } from '../lib/theme';
import { Estado } from '../lib/types';

const PASOS = ['Mirando la foto', 'Reconociendo marca y estado', 'Calculando el precio justo', 'Escribiendo la publicación'];
const FOTO = 210;

export default function Armando() {
  const s = useStore();
  const { d, reset } = useDraft();
  const [hecho, setHecho] = useState(0);
  const [scan] = useState(() => new Animated.Value(0));
  const arrancado = useRef(false);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scan, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(scan, { toValue: 0, duration: 1100, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    ).start();
    const t = setInterval(() => setHecho((h) => Math.min(h + 1, PASOS.length)), 650);
    return () => clearInterval(t);
  }, [scan]);

  useEffect(() => {
    if (arrancado.current) return;
    arrancado.current = true;
    const entrada = {
      fotos: d.fotos.map((f) => f.uri),
      fotoBase64: d.fotos[0]?.base64 ?? undefined,
      categoria: d.categoria || 'Otra cosa',
      marca: d.marca === 'Sin marca' ? '' : d.marca,
      talle: d.talle,
      estado: (d.estado || 'Muy bueno') as Estado,
      color: d.color,
    };
    const minimo = new Promise((r) => setTimeout(r, PASOS.length * 650 + 400));
    Promise.all([armarPublicacion(entrada), minimo]).then(([borrador]) => {
      const id = Date.now().toString(36);
      const { fotoBase64: _omit, ...guardar } = entrada;
      s.agregar({ ...guardar, ...borrador, id, status: 'borrador', creada: Date.now() });
      reset();
      if (router.canDismiss()) router.dismissAll();
      router.push({ pathname: '/publicacion', params: { id, nueva: '1' } });
    });
  }, [d, reset, s]);

  const y = scan.interpolate({ inputRange: [0, 1], outputRange: [0, FOTO - 6] });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.cobalto, padding: space(6), justifyContent: 'center' }}>
      <View style={{ alignItems: 'center' }}>
        <View style={{ width: FOTO, height: FOTO }}>
          <Foto uri={d.fotos[0]?.uri} cat={d.categoria || 'Otra cosa'} size={FOTO} radius={radius.xl} />
          <Animated.View style={[st.scan, { transform: [{ translateY: y }] }]} />
          <View style={st.chispa}><Icon name="sparkles" size={26} color={colors.ink} /></View>
        </View>
        <T v="display" color="#fff" center style={{ marginTop: space(8) }}>La IA está{'\n'}armando todo</T>
      </View>
      <View style={st.lista}>
        {PASOS.map((p, i) => {
          const ok = i < hecho;
          const ahora = i === hecho;
          return (
            <View key={p} style={[st.paso, { opacity: ok || ahora ? 1 : 0.45 }]}>
              <View style={[st.check, ok && { backgroundColor: colors.limon, borderColor: colors.limon }]}>
                {ok ? <Icon name="checkmark" size={16} color={colors.ink} /> : null}
              </View>
              <T v="strong" color="#fff">{p}</T>
            </View>
          );
        })}
      </View>
      {modoIA === 'demo' ? <T v="tiny" color={colors.onDark} center style={{ marginTop: space(6) }}>Versión de prueba: la IA real se conecta en el próximo paso.</T> : null}
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  scan: { position: 'absolute', left: 8, right: 8, top: 0, height: 6, borderRadius: 3, backgroundColor: colors.limon, shadowColor: colors.limon, shadowOpacity: 0.9, shadowRadius: 12, shadowOffset: { width: 0, height: 0 } },
  chispa: { position: 'absolute', top: -14, right: -14, width: 52, height: 52, borderRadius: 26, backgroundColor: colors.limon, borderWidth: 2, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  lista: { marginTop: space(8), gap: space(3), alignSelf: 'center' },
  paso: { flexDirection: 'row', alignItems: 'center', gap: space(3) },
  check: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: colors.onDark, alignItems: 'center', justifyContent: 'center' },
});
