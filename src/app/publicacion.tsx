import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Dimensions, Pressable, ScrollView, Share, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Confeti } from '../components/Confeti';
import { Foto } from '../components/Foto';
import { STATUS } from '../components/Fila';
import { PrecioTag } from '../components/PrecioTag';
import { Button, festejo, Icon, IconBtn, Pill, Rise, Segmented, T, tap, useToast } from '../components/ui';
import { VistaInstagram, VistaTienda, VistaWhatsApp } from '../components/Vistas';
import { diasParaVender, pesos, redondear } from '../lib/catalogo';
import { textoParaCompartir } from '../lib/ia';
import { useStore } from '../lib/store';
import { colors, fonts, radius, space } from '../lib/theme';

type Vista = 'ig' | 'tienda' | 'wa';
const ANCHO = Math.min(Dimensions.get('window').width, 480);

export default function PublicacionScreen() {
  const { id, nueva } = useLocalSearchParams<{ id: string; nueva?: string }>();
  const s = useStore();
  const p = s.publicaciones.find((x) => x.id === id);
  const toast = useToast();
  const [vista, setVista] = useState<Vista>('ig');
  const [editando, setEditando] = useState(false);
  const [foto, setFoto] = useState(0);

  useEffect(() => {
    if (nueva) festejo();
  }, [nueva]);

  if (!p)
    return (
      <SafeAreaView style={{ flex: 1, padding: space(5) }}>
        <IconBtn icon="arrow-back" label="Volver" onPress={() => router.replace('/')} />
        <T v="body" style={{ marginTop: space(5) }}>No encontramos esta publicación.</T>
      </SafeAreaView>
    );

  const set = (c: Partial<typeof p>) => s.actualizar(p.id, c);
  const texto = textoParaCompartir(p, s.plan === 'gratis');
  const rango = Math.max(1, p.precioMax - p.precioMin);
  const pos = Math.max(0, Math.min(1, (p.precio - p.precioMin) / rango));
  const dias = diasParaVender(pos);
  const zona = pos < 0.34 ? 'Precio para vender rápido' : pos < 0.67 ? 'Precio justo' : 'Precio con paciencia';
  const paso = p.precio >= 50000 ? 1000 : 500;
  const fotos = p.fotos.length ? p.fotos : [''];
  const status = STATUS[p.status];

  const copiar = async () => {
    await Clipboard.setStringAsync(texto);
    toast.show('Copiado. Pegalo donde quieras.');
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
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper }} edges={['top', 'left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={{ paddingBottom: space(8) }} showsVerticalScrollIndicator={false}>
        {/* Fotos */}
        <View>
          <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onScroll={(e) => setFoto(Math.round(e.nativeEvent.contentOffset.x / ANCHO))} scrollEventThrottle={32}>
            {fotos.map((u, i) => (
              <View key={i} style={{ width: ANCHO, padding: space(4), paddingBottom: 0 }}>
                <Foto uri={u || undefined} cat={p.categoria} size={ANCHO - space(8)} h={330} radius={radius.xl} />
              </View>
            ))}
          </ScrollView>
          <View style={st.fotoTop}>
            <IconBtn icon="arrow-back" label="Volver" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
            <Pill text={status.text} bg={status.bg} fg={status.fg} />
          </View>
          {fotos.length > 1 ? (
            <View style={st.dots}>
              {fotos.map((_, i) => <View key={i} style={[st.dot, i === foto && { width: 20, backgroundColor: colors.ink }]} />)}
            </View>
          ) : null}
        </View>

        <View style={{ paddingHorizontal: space(5) }}>
          {nueva ? (
            <Rise>
              <View style={st.lista}>
                <Icon name="sparkles" size={18} color={colors.ink} />
                <T v="strong" style={{ flex: 1 }}>¡Lista para vender! La armó la IA, revisala.</T>
              </View>
            </Rise>
          ) : null}

          {/* Título */}
          {editando ? (
            <TextInput value={p.titulo} onChangeText={(t) => set({ titulo: t })} maxLength={60} style={st.tituloInput} autoFocus multiline />
          ) : (
            <T v="title" style={{ marginTop: space(4) }}>{p.titulo}</T>
          )}
          <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginTop: space(2) }}>
            {[p.estado, p.talle && `Talle ${p.talle}`, p.marca, p.color].filter(Boolean).map((x) => (
              <Pill key={String(x)} text={String(x)} bg="#fff" fg={colors.ink} />
            ))}
          </View>

          {/* Precio: la etiqueta colgante */}
          <View style={st.precio}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <T v="strong">Precio sugerido</T>
              <Pill text={`vendés en ~${dias} ${dias === 1 ? 'día' : 'días'}`} icon="time" bg={colors.limon} fg={colors.ink} />
            </View>
            <View style={{ alignItems: 'center', marginTop: space(5), marginBottom: space(6) }}>
              <PrecioTag precio={pesos(p.precio)} size="lg" tilt={-4} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(3) }}>
              <IconBtn icon="remove" label="Bajar precio" onPress={() => set({ precio: Math.max(500, redondear(p.precio - paso)) })} size={40} />
              <View style={{ flex: 1, paddingTop: 16 }}>
                <View style={st.zonas}>
                  <View style={[st.zona, { backgroundColor: colors.ok }]} />
                  <View style={[st.zona, { backgroundColor: colors.sol }]} />
                  <View style={[st.zona, { backgroundColor: colors.tomate }]} />
                  <View style={[st.marcador, { left: `${pos * 100}%` }]} />
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
                  <T v="tiny">{pesos(p.precioMin)}</T>
                  <T v="tiny" color={colors.ink}>{zona}</T>
                  <T v="tiny">{pesos(p.precioMax)}</T>
                </View>
              </View>
              <IconBtn icon="add" label="Subir precio" onPress={() => set({ precio: redondear(p.precio + paso) })} size={40} />
            </View>
          </View>

          {/* Vista previa */}
          <T v="h" style={{ marginTop: space(6), marginBottom: space(3) }}>Así se va a ver</T>
          <Segmented<Vista>
            options={[
              { key: 'ig', label: 'Instagram', icon: 'logo-instagram' },
              { key: 'tienda', label: 'Tienda', icon: 'storefront' },
              { key: 'wa', label: 'WhatsApp', icon: 'logo-whatsapp' },
            ]}
            value={vista}
            onChange={setVista}
          />
          <View style={{ marginTop: space(3) }}>
            {vista === 'ig' ? <VistaInstagram p={p} nombre={s.nombre} texto={p.descripcion} /> : vista === 'tienda' ? <VistaTienda p={p} /> : <VistaWhatsApp p={p} texto={texto} />}
          </View>

          {/* Texto */}
          <View style={st.secHead}>
            <T v="h">Descripción</T>
            <Pressable onPress={() => { tap(); setEditando(!editando); }} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Icon name={editando ? 'checkmark' : 'create-outline'} size={18} color={colors.cobalto} />
              <T v="strong" color={colors.cobalto}>{editando ? 'Listo' : 'Editar'}</T>
            </Pressable>
          </View>
          {editando ? (
            <TextInput value={p.descripcion} onChangeText={(t) => set({ descripcion: t })} multiline style={st.desc} />
          ) : (
            <View style={st.descVer}>
              <T v="body" style={{ fontSize: 15, lineHeight: 22 }}>{p.descripcion}</T>
              <T v="body" color={colors.cobalto} style={{ fontSize: 14, marginTop: space(2) }}>{p.hashtags.join(' ')}</T>
            </View>
          )}

          {/* Estado de la venta */}
          <View style={st.secHead}>
            <T v="h">¿Cómo va la venta?</T>
          </View>
          {p.status === 'vendida' ? (
            <View style={st.vendida}>
              <Icon name="trophy" size={26} color={colors.okDark} />
              <View style={{ flex: 1 }}>
                <T v="h" color={colors.okDark}>Vendida por {pesos(p.precio)}</T>
                <T v="small" color={colors.okDark}>Sumada a lo que ganaste este mes.</T>
              </View>
            </View>
          ) : (
            <View style={{ flexDirection: 'row', gap: space(3) }}>
              <Button
                title="¡La vendí!"
                icon="cash"
                variant="limon"
                style={{ flex: 1 }}
                onPress={() => {
                  set({ status: 'vendida', vendidaEn: Date.now() });
                  festejo();
                  toast.show(`¡Bien ahí! Sumaste ${pesos(p.precio)}.`);
                }}
              />
              {p.status === 'borrador' ? (
                <Button title="Ya la subí" icon="checkmark" variant="ghost" style={{ flex: 1 }} onPress={() => set({ status: 'publicada' })} />
              ) : null}
            </View>
          )}

          {s.plan === 'gratis' ? (
            <Pressable onPress={() => { tap(); router.push('/pro'); }} style={st.pro}>
              <Icon name="flash" size={22} color={colors.limon} />
              <View style={{ flex: 1 }}>
                <T v="strong" color="#fff">Sacá “Publicado con Revendé”</T>
                <T v="small" color={colors.onDark}>Con Pro tus textos salen sin marca.</T>
              </View>
              <Icon name="chevron-forward" size={20} color="#fff" />
            </Pressable>
          ) : null}

          <Pressable onPress={() => { tap(); s.borrar(p.id); router.replace('/'); }} style={{ alignSelf: 'center', padding: space(5) }}>
            <T v="strong" color={colors.tomateDark} style={{ fontSize: 14 }}>Borrar publicación</T>
          </Pressable>
        </View>
      </ScrollView>

      {/* Barra de acciones */}
      <View style={st.acciones}>
        <IconBtn icon="copy-outline" label="Copiar texto" onPress={copiar} size={56} />
        <Button title="Compartir" icon="share-social" onPress={compartir} style={{ flex: 1, marginTop: 0 }} />
      </View>

      {nueva ? <Confeti /> : null}
      {toast.node}
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  fotoTop: { position: 'absolute', top: space(7), left: space(7), right: space(7), flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dots: { flexDirection: 'row', gap: 5, alignSelf: 'center', marginTop: space(3) },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.disabledEdge },
  lista: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.limon, borderWidth: 2, borderColor: colors.ink, borderRadius: radius.md, padding: space(3), marginTop: space(4) },
  tituloInput: { marginTop: space(4), fontFamily: fonts.display, fontSize: 23, lineHeight: 27, color: colors.ink, borderBottomWidth: 2, borderBottomColor: colors.cobalto, paddingBottom: 6 },
  precio: { backgroundColor: '#fff', borderRadius: radius.lg, padding: space(5), marginTop: space(5), borderWidth: 2, borderColor: colors.ink },
  zonas: { flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'visible', gap: 3 },
  zona: { flex: 1, borderRadius: 5 },
  marcador: { position: 'absolute', top: -7, marginLeft: -12, width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff', borderWidth: 4, borderColor: colors.ink },
  secHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: space(7), marginBottom: space(3) },
  desc: { backgroundColor: '#fff', borderWidth: 2, borderColor: colors.cobalto, borderRadius: radius.md, padding: space(4), minHeight: 180, textAlignVertical: 'top', fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.ink },
  descVer: { backgroundColor: '#fff', borderRadius: radius.md, padding: space(4), borderWidth: 2, borderColor: colors.line },
  vendida: { flexDirection: 'row', alignItems: 'center', gap: space(3), backgroundColor: colors.okSoft, borderRadius: radius.md, padding: space(4), borderWidth: 2, borderColor: colors.ok },
  pro: { flexDirection: 'row', alignItems: 'center', gap: space(3), backgroundColor: colors.ink, borderRadius: radius.md, padding: space(4), marginTop: space(6) },
  acciones: { flexDirection: 'row', gap: space(3), alignItems: 'center', paddingHorizontal: space(5), paddingTop: space(3), paddingBottom: space(3), backgroundColor: '#fff', borderTopWidth: 2, borderTopColor: colors.ink },
});
