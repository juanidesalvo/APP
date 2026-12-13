import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Foto } from '../components/Foto';
import { Bar, Button, Icon, IconBtn, Rise, T, tap } from '../components/ui';
import { CATEGORIAS, categoria, COLORES, ESTADOS, MARCAS_RAPIDAS, TALLES_CALZADO, TALLES_ROPA } from '../lib/catalogo';
import { useDraft } from '../lib/draft';
import { useStore } from '../lib/store';
import { colors, fonts, radius, space } from '../lib/theme';
import { Estado } from '../lib/types';

const PASOS = ['categoria', 'estado', 'marca', 'talle', 'color'] as const;
const TITULOS: Record<(typeof PASOS)[number], string> = {
  categoria: '¿Qué vas a vender?',
  estado: '¿En qué estado está?',
  marca: '¿De qué marca es?',
  talle: '¿Qué talle?',
  color: '¿De qué color?',
};
const AYUDA: Record<(typeof PASOS)[number], string> = {
  categoria: 'Elegí lo más parecido.',
  estado: 'Ser honesto con el estado evita reclamos.',
  marca: 'La marca es lo que más sube el precio.',
  talle: 'Lo primero que pregunta la gente.',
  color: 'Ayuda a que te encuentren en las búsquedas.',
};

export default function Preguntas() {
  const s = useStore();
  const { d, set } = useDraft();
  const [i, setI] = useState(0);
  const paso = PASOS[i];
  const calzado = d.categoria ? categoria(d.categoria).calzado : false;

  const siguiente = () => {
    if (i < PASOS.length - 1) setI(i + 1);
    else if (s.puedeCrear) router.replace('/armando');
    else router.replace('/pro');
  };
  const elegir = (c: Parameters<typeof set>[0]) => {
    tap();
    set(c);
    setTimeout(siguiente, 160);
  };
  const atras = () => (i === 0 ? router.back() : setI(i - 1));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper }}>
      <View style={st.top}>
        <IconBtn icon="arrow-back" label="Atrás" onPress={atras} />
        <View style={{ flex: 1 }}>
          <Bar value={((i + 1) / PASOS.length) * 100} color={colors.tomate} height={12} />
        </View>
        {d.fotos[0] ? <Foto uri={d.fotos[0].uri} cat={d.categoria} size={44} radius={12} /> : <Foto cat={d.categoria || 'Otra cosa'} size={44} radius={12} />}
      </View>

      <ScrollView contentContainerStyle={{ padding: space(5), paddingBottom: space(10) }} keyboardShouldPersistTaps="handled">
        <Rise key={paso}>
          <T v="tiny" style={{ marginBottom: 6 }}>PASO 2 DE 2 · PREGUNTA {i + 1} DE {PASOS.length}</T>
          <T v="display">{TITULOS[paso]}</T>
          <T v="small" style={{ marginTop: 6, marginBottom: space(6) }}>{AYUDA[paso]}</T>

          {paso === 'categoria' ? (
            <View style={st.grid}>
              {CATEGORIAS.map((c) => {
                const on = d.categoria === c.label;
                return (
                  <Pressable key={c.label} onPress={() => elegir({ categoria: c.label, talle: '' })} style={[st.tile, on && st.tileOn]} accessibilityRole="radio" accessibilityState={{ checked: on }}>
                    <View style={[st.tileIcon, on && { backgroundColor: colors.limon }]}>
                      <Icon name={c.icon} size={30} color={colors.ink} />
                    </View>
                    <T v="strong" color={on ? '#fff' : colors.ink} style={{ fontSize: 15 }}>{c.label}</T>
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          {paso === 'estado' ? (
            <View style={{ gap: space(3) }}>
              {ESTADOS.map((e) => {
                const on = d.estado === e.label;
                return (
                  <Pressable key={e.label} onPress={() => elegir({ estado: e.label as Estado })} style={[st.fila, on && st.tileOn]} accessibilityRole="radio" accessibilityState={{ checked: on }}>
                    <View style={[st.filaIcon, on && { backgroundColor: colors.limon }]}>
                      <Icon name={e.icon} size={24} color={colors.ink} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <T v="h" color={on ? '#fff' : colors.ink} style={{ fontSize: 17 }}>{e.label}</T>
                      <T v="small" color={on ? '#C9C8D0' : colors.muted}>{e.frase.charAt(0).toUpperCase() + e.frase.slice(1)}</T>
                    </View>
                    {on ? <Icon name="checkmark-circle" size={24} color={colors.limon} /> : null}
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          {paso === 'marca' ? (
            <View>
              <View style={st.buscar}>
                <Icon name="search" size={20} color={colors.muted} />
                <TextInput
                  value={d.marca}
                  onChangeText={(t) => set({ marca: t })}
                  placeholder="Escribí la marca"
                  placeholderTextColor="#A6A5AD"
                  autoCapitalize="words"
                  style={st.buscarInput}
                  returnKeyType="next"
                  onSubmitEditing={siguiente}
                />
              </View>
              <View style={st.marcas}>
                {MARCAS_RAPIDAS.map((m) => {
                  const on = d.marca.toLowerCase() === m.toLowerCase();
                  return (
                    <Pressable key={m} onPress={() => elegir({ marca: m })} style={[st.marca, on && st.marcaOn]}>
                      <T v="strong" style={{ fontFamily: fonts.bodyBlack, fontSize: 15 }}>{m}</T>
                    </Pressable>
                  );
                })}
              </View>
              <Button title={d.marca ? 'Seguir' : 'No sé / sin marca'} variant={d.marca ? 'dark' : 'ghost'} iconRight="arrow-forward" onPress={() => { if (!d.marca) set({ marca: 'Sin marca' }); siguiente(); }} />
            </View>
          ) : null}

          {paso === 'talle' ? (
            <View>
              <View style={st.talles}>
                {(calzado ? TALLES_CALZADO : TALLES_ROPA).map((t) => {
                  const on = d.talle === t;
                  return (
                    <Pressable key={t} onPress={() => elegir({ talle: t })} style={[st.talle, on && st.tileOn, t === 'Único' && { width: 'auto', paddingHorizontal: 18 }]} accessibilityRole="radio" accessibilityState={{ checked: on }}>
                      <T v="h" color={on ? '#fff' : colors.ink} style={{ fontSize: 18 }}>{t}</T>
                    </Pressable>
                  );
                })}
              </View>
              <Pressable onPress={() => elegir({ talle: '' })} style={{ alignSelf: 'center', padding: space(4) }}>
                <T v="strong" color={colors.muted}>No tiene talle</T>
              </Pressable>
            </View>
          ) : null}

          {paso === 'color' ? (
            <View>
              <View style={st.colores}>
                {COLORES.map((c) => {
                  const on = d.color === c.label;
                  return (
                    <Pressable key={c.label} onPress={() => elegir({ color: c.label })} style={st.color} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={c.label}>
                      <View style={[st.swatch, on && st.swatchOn]}>
                        {c.hex === 'multi' ? (
                          <View style={{ flex: 1, flexDirection: 'row', borderRadius: 30, overflow: 'hidden' }}>
                            {['#FF4F2B', '#FFB21F', '#E4FF3F', '#3341FF', '#FF8AD0'].map((h) => <View key={h} style={{ flex: 1, backgroundColor: h }} />)}
                          </View>
                        ) : (
                          <View style={{ flex: 1, borderRadius: 30, backgroundColor: c.hex }} />
                        )}
                        {on ? <View style={st.swatchCheck}><Icon name="checkmark" size={16} color={colors.ink} /></View> : null}
                      </View>
                      <T v="tiny" color={colors.ink}>{c.label}</T>
                    </Pressable>
                  );
                })}
              </View>
              <Pressable onPress={() => elegir({ color: '' })} style={{ alignSelf: 'center', padding: space(4) }}>
                <T v="strong" color={colors.muted}>Saltar</T>
              </Pressable>
            </View>
          ) : null}
        </Rise>
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space(3), paddingHorizontal: space(5), paddingTop: space(2) },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  tile: { width: '48%', borderRadius: radius.lg, borderWidth: 2, borderColor: colors.ink, backgroundColor: '#fff', padding: space(4), gap: space(3), minHeight: 122 },
  tileOn: { backgroundColor: colors.ink },
  tileIcon: { width: 52, height: 52, borderRadius: 16, backgroundColor: colors.paper, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.ink },
  fila: { flexDirection: 'row', alignItems: 'center', gap: space(3), borderRadius: radius.lg, borderWidth: 2, borderColor: colors.ink, backgroundColor: '#fff', padding: space(4) },
  filaIcon: { width: 46, height: 46, borderRadius: 14, backgroundColor: colors.paper, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.ink },
  buscar: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderWidth: 2, borderColor: colors.ink, borderRadius: radius.md, paddingHorizontal: 14 },
  buscarInput: { flex: 1, paddingVertical: 15, fontSize: 18, fontFamily: fonts.bodyBold, color: colors.ink },
  marcas: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: space(4), marginBottom: space(2) },
  marca: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: radius.md, borderWidth: 2, borderColor: colors.line, backgroundColor: '#fff' },
  marcaOn: { backgroundColor: colors.limon, borderColor: colors.ink },
  talles: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  talle: { width: 64, height: 64, borderRadius: 18, borderWidth: 2, borderColor: colors.ink, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  colores: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space(4) },
  color: { width: '25%', alignItems: 'center', gap: 6 },
  swatch: { width: 60, height: 60, borderRadius: 30, borderWidth: 2, borderColor: colors.ink, padding: 3 },
  swatchOn: { borderWidth: 4, borderColor: colors.tomate },
  swatchCheck: { position: 'absolute', right: -6, bottom: -4, width: 26, height: 26, borderRadius: 13, backgroundColor: colors.limon, borderWidth: 2, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
});
