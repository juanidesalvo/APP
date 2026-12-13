import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { Foto } from '../components/Foto';
import { TopBar } from '../components/TopBar';
import { Bar, Button, Field, Icon, Pill, Screen, Sticker, T, tap } from '../components/ui';
import { pesos, redondear } from '../lib/catalogo';
import { textoParaCompartir } from '../lib/ia';
import { useStore } from '../lib/store';
import { colors, fonts, radius, space } from '../lib/theme';

export default function PublicacionScreen() {
  const { id, nueva } = useLocalSearchParams<{ id: string; nueva?: string }>();
  const s = useStore();
  const p = s.publicaciones.find((x) => x.id === id);
  const [aviso, setAviso] = useState<string | null>(nueva ? '¡Listo! Revisala y compartila.' : null);

  if (!p)
    return (
      <Screen edges={['top', 'bottom', 'left', 'right']}>
        <TopBar />
        <T v="body">No encontramos esta publicación.</T>
      </Screen>
    );

  const set = (c: Partial<typeof p>) => s.actualizar(p.id, c);
  const avisar = (t: string) => {
    setAviso(t);
    setTimeout(() => setAviso(null), 2500);
  };
  const texto = textoParaCompartir(p, s.plan === 'gratis');
  const rango = p.precioMax - p.precioMin || 1;
  const pos = ((p.precio - p.precioMin) / rango) * 100;
  const paso = p.precio >= 50000 ? 1000 : 500;

  const copiar = async () => {
    await Clipboard.setStringAsync(texto);
    avisar('Copiado. Pegalo en Instagram, WhatsApp o Marketplace.');
  };
  const compartir = async () => {
    try {
      await Share.share({ message: texto });
      if (p.status === 'borrador') set({ status: 'publicada' });
    } catch {
      copiar();
    }
  };

  return (
    <Screen edges={['top', 'bottom', 'left', 'right']}>
      <TopBar title="Tu publicación" />

      {aviso ? (
        <View style={st.aviso}>
          <Icon name="checkmark-circle" size={20} color={colors.ink} />
          <T v="strong" style={{ flex: 1, fontSize: 14.5 }}>{aviso}</T>
        </View>
      ) : null}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space(3), marginBottom: space(5) }}>
        {(p.fotos.length ? p.fotos : ['']).map((u, i) => (
          <Foto key={i} uri={u || undefined} cat={p.categoria} size={p.fotos.length > 1 ? 180 : 230} radius={radius.lg} />
        ))}
      </ScrollView>

      <Pill text="Armada con IA · podés editar todo" icon="sparkles" />
      <View style={{ height: space(3) }} />

      {/* Precio */}
      <Sticker bg={colors.lima} offset={5}>
        <T v="small" color={colors.ink}>Precio sugerido</T>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: space(2) }}>
          <Redondo icon="remove" onPress={() => set({ precio: redondear(p.precio - paso) })} label="Bajar precio" />
          <T v="display" style={{ fontSize: 36 }}>{pesos(p.precio)}</T>
          <Redondo icon="add" onPress={() => set({ precio: redondear(p.precio + paso) })} label="Subir precio" />
        </View>
        <Bar value={pos} color={colors.ink} track="rgba(22,18,58,0.15)" height={10} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
          <T v="small" color={colors.ink}>Se vende rápido {pesos(p.precioMin)}</T>
          <T v="small" color={colors.ink}>{pesos(p.precioMax)} Paciencia</T>
        </View>
      </Sticker>

      <Field label="Título" value={p.titulo} onChangeText={(t) => set({ titulo: t })} maxLength={60} />
      <Field label="Descripción" value={p.descripcion} onChangeText={(t) => set({ descripcion: t })} multiline />
      <View style={st.tags}>
        {p.hashtags.map((h) => (
          <Pill key={h} text={h} bg={colors.card} fg={colors.violetaDark} />
        ))}
      </View>

      {/* Acciones */}
      <Button title="Compartir (Instagram, WhatsApp…)" icon="share-social" onPress={compartir} />
      <Button title="Copiar texto" icon="copy" variant="ghost" onPress={copiar} />
      <Button
        title="Publicar en Mercado Libre"
        icon="storefront"
        variant="ghost"
        onPress={() => avisar('Muy pronto: publicar en Mercado Libre con un toque.')}
      />

      <View style={st.estado}>
        <T v="h" style={{ marginBottom: space(2) }}>¿Cómo va?</T>
        {p.status !== 'vendida' ? (
          <Button
            title="¡La vendí!"
            icon="cash"
            variant="chicle"
            onPress={() => {
              set({ status: 'vendida', vendidaEn: Date.now() });
              avisar(`¡Bien ahí! Sumaste ${pesos(p.precio)}.`);
            }}
          />
        ) : (
          <View style={st.vendida}>
            <Icon name="trophy" size={22} color="#0B7A47" />
            <T v="strong" color="#0B7A47">Vendida por {pesos(p.precio)}</T>
          </View>
        )}
        <Pressable
          onPress={() => {
            tap();
            s.borrar(p.id);
            router.replace('/');
          }}
          style={{ alignSelf: 'center', padding: space(4) }}
        >
          <T v="small" color={colors.chicle} style={{ fontFamily: fonts.bodyBold }}>Borrar publicación</T>
        </Pressable>
      </View>

      {s.plan === 'gratis' ? (
        <Sticker bg={colors.ink} shadow={colors.violeta} onPress={() => router.push('/pro')}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(3) }}>
            <Icon name="flash" size={24} color={colors.lima} />
            <View style={{ flex: 1 }}>
              <T v="strong" color="#fff">Sacá la marca "Publicado con Revendé"</T>
              <T v="small" color="#B9B5DA">Con Pro: publicaciones ilimitadas y sin marca.</T>
            </View>
          </View>
        </Sticker>
      ) : null}
    </Screen>
  );
}

function Redondo({ icon, onPress, label }: { icon: 'add' | 'remove'; onPress: () => void; label: string }) {
  return (
    <Pressable onPress={() => { tap(); onPress(); }} style={st.redondo} accessibilityLabel={label} hitSlop={6}>
      <Icon name={icon} size={24} color={colors.lima} />
    </Pressable>
  );
}

const st = StyleSheet.create({
  aviso: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.lima, borderWidth: 2, borderColor: colors.ink, borderRadius: radius.md, padding: space(3), marginBottom: space(4) },
  redondo: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: -space(2), marginBottom: space(3) },
  estado: { marginTop: space(6), marginBottom: space(4), padding: space(4), borderRadius: radius.md, backgroundColor: colors.card, borderWidth: 2, borderColor: colors.line },
  vendida: { flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center', backgroundColor: colors.okSoft, borderRadius: radius.md, padding: space(4) },
});
