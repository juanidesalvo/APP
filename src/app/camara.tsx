import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Image, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Tag } from '../components/Logo';
import { Button, Icon, IconBtn, T, tap } from '../components/ui';
import { useDraft } from '../lib/draft';
import { colors, fonts, radius, space } from '../lib/theme';

const MAX = 4;

export default function Camara() {
  const { d, set } = useDraft();
  const cam = useRef<CameraView>(null);
  const [perm, pedirPermiso] = useCameraPermissions();
  const [disparando, setDisparando] = useState(false);
  const nativa = Platform.OS !== 'web';
  const fotos = d.fotos;
  const lleno = fotos.length >= MAX;

  const agregar = (nuevas: { uri: string; base64?: string | null }[]) => set({ fotos: [...fotos, ...nuevas].slice(0, MAX) });

  const disparar = async () => {
    if (!cam.current || disparando || lleno) return;
    setDisparando(true);
    tap(true);
    try {
      const f = await cam.current.takePictureAsync({ quality: 0.6, base64: true });
      if (f) agregar([{ uri: f.uri, base64: f.base64 }]);
    } finally {
      setDisparando(false);
    }
  };

  const galeria = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6, base64: true, allowsMultipleSelection: true, selectionLimit: MAX - fotos.length });
    if (!res.canceled) agregar(res.assets.map((a) => ({ uri: a.uri, base64: a.base64 })));
  };

  const seguir = () => router.push('/preguntas');

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.ink }}>
      <View style={st.top}>
        <IconBtn icon="close" label="Cerrar" onPress={() => router.back()} bg="rgba(255,255,255,0.12)" fg="#fff" border={false} />
        <View style={{ alignItems: 'center' }}>
          <T v="tiny" color={colors.onDarkMuted}>Paso 1 de 2</T>
          <T v="strong" color="#fff">Fotos</T>
        </View>
        <View style={st.contador}>
          <T v="strong" color={colors.ink} style={{ fontFamily: fonts.bodyBlack, fontSize: 14 }}>{fotos.length}/{MAX}</T>
        </View>
      </View>

      {/* Visor */}
      <View style={st.visor}>
        {nativa && perm?.granted ? (
          <CameraView ref={cam} style={StyleSheet.absoluteFill} facing="back" />
        ) : nativa ? (
          <View style={st.sinPermiso}>
            <Icon name="camera-outline" size={44} color="#fff" />
            <T v="h" color="#fff" center style={{ marginTop: space(3) }}>Necesitamos la cámara</T>
            <T v="small" color={colors.onDark} center style={{ marginTop: 4, marginBottom: space(4) }}>Solo para sacarle fotos a lo que vendés.</T>
            <Button title="Permitir cámara" variant="limon" small onPress={pedirPermiso} />
          </View>
        ) : (
          <View style={st.sinPermiso}>
            <Tag size={70} color={colors.limon} hole={colors.ink} stroke={colors.ink} />
            <T v="h" color="#fff" center style={{ marginTop: space(4) }}>Elegí fotos de tu compu</T>
            <T v="small" color={colors.onDark} center style={{ marginTop: 4, marginBottom: space(4) }}>En el celular se abre la cámara acá mismo.</T>
            <Button title="Elegir fotos" icon="images" variant="limon" small onPress={galeria} />
          </View>
        )}
        {/* Marco guía */}
        <View pointerEvents="none" style={st.marco}>
          <View style={[st.esq, { top: 0, left: 0, borderTopWidth: 5, borderLeftWidth: 5, borderTopLeftRadius: 22 }]} />
          <View style={[st.esq, { top: 0, right: 0, borderTopWidth: 5, borderRightWidth: 5, borderTopRightRadius: 22 }]} />
          <View style={[st.esq, { bottom: 0, left: 0, borderBottomWidth: 5, borderLeftWidth: 5, borderBottomLeftRadius: 22 }]} />
          <View style={[st.esq, { bottom: 0, right: 0, borderBottomWidth: 5, borderRightWidth: 5, borderBottomRightRadius: 22 }]} />
        </View>
        {nativa && perm?.granted ? (
          <View style={st.hint} pointerEvents="none">
            <Icon name="sunny" size={14} color={colors.ink} />
            <T v="tiny" color={colors.ink}>{fotos.length === 0 ? 'Centrá la prenda, con buena luz' : fotos.length === 1 ? 'Ahora sacale a la etiqueta' : 'Algún detalle o de atrás'}</T>
          </View>
        ) : null}
      </View>

      {/* Miniaturas */}
      <View style={{ height: 74, marginTop: space(3) }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: space(5) }}>
          {fotos.map((f, i) => (
            <View key={f.uri + i}>
              <Image source={{ uri: f.uri }} style={st.mini} />
              <Pressable onPress={() => { tap(); set({ fotos: fotos.filter((_, j) => j !== i) }); }} style={st.quitar} hitSlop={8} accessibilityLabel="Quitar foto">
                <Icon name="close" size={13} color={colors.ink} />
              </Pressable>
            </View>
          ))}
          {Array.from({ length: MAX - fotos.length }).map((_, i) => (
            <View key={'v' + i} style={[st.mini, st.miniVacia]} />
          ))}
        </ScrollView>
      </View>

      {/* Controles */}
      <View style={st.controles}>
        <IconBtn icon="images" label="Elegir de la galería" onPress={galeria} bg="rgba(255,255,255,0.12)" fg="#fff" border={false} size={54} />
        {nativa ? (
          <Pressable onPress={disparar} disabled={lleno || !perm?.granted} style={[st.disparo, (lleno || !perm?.granted) && { opacity: 0.4 }]} accessibilityLabel="Sacar foto" accessibilityRole="button">
            <View style={[st.disparoIn, disparando && { transform: [{ scale: 0.85 }] }]} />
          </Pressable>
        ) : (
          <View style={{ width: 82 }} />
        )}
        <Pressable
          onPress={() => { tap(true); seguir(); }}
          style={[st.seguir, fotos.length === 0 && { backgroundColor: 'rgba(255,255,255,0.12)' }]}
          accessibilityRole="button"
          accessibilityLabel={fotos.length ? 'Seguir' : 'Seguir sin foto'}
        >
          {fotos.length ? <Icon name="checkmark" size={30} color={colors.ink} /> : <T v="tiny" color="#fff" center>Sin{'\n'}foto</T>}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space(5), paddingVertical: space(2) },
  contador: { backgroundColor: colors.limon, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6, minWidth: 44, alignItems: 'center' },
  visor: { flex: 1, marginHorizontal: space(4), borderRadius: radius.xl, overflow: 'hidden', backgroundColor: colors.darkCard },
  sinPermiso: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space(8) },
  marco: { position: 'absolute', top: '14%', bottom: '14%', left: '12%', right: '12%' },
  esq: { position: 'absolute', width: 44, height: 44, borderColor: colors.limon },
  hint: { position: 'absolute', bottom: 16, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.limon, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 7 },
  mini: { width: 64, height: 64, borderRadius: 14, borderWidth: 2, borderColor: '#fff' },
  miniVacia: { borderStyle: 'dashed', borderColor: colors.darkLine, backgroundColor: 'transparent' },
  quitar: { position: 'absolute', top: -6, right: -6, width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  controles: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space(8), paddingVertical: space(5) },
  disparo: { width: 82, height: 82, borderRadius: 41, borderWidth: 5, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  disparoIn: { width: 62, height: 62, borderRadius: 31, backgroundColor: colors.tomate },
  seguir: { width: 54, height: 54, borderRadius: 27, backgroundColor: colors.limon, alignItems: 'center', justifyContent: 'center' },
});
