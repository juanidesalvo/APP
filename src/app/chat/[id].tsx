import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, ScrollViewInstance, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar } from '../../components/Mercado';
import { Icon, T, tap } from '../../components/ui';
import { pesos } from '../../lib/catalogo';
import { chatPorId, producto, vendedor } from '../../lib/mercado';
import { useStore } from '../../lib/store';
import { colors, fonts, radius, space } from '../../lib/theme';

const RAPIDAS = ['¿Sigue disponible?', '¿Hacés envíos?', '¿Me pasás más fotos?', '¿Aceptás una oferta?'];

export default function Chat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = useStore();
  const chat = chatPorId(id);
  const v = vendedor(chat.vendedor);
  const p = producto(chat.producto)!;
  const [texto, setTexto] = useState('');
  const scroll = useRef<ScrollViewInstance>(null);
  const mensajes = [...chat.mensajes, ...(s.chatsExtra[chat.id] ?? [])];
  const { leer } = s;

  useEffect(() => {
    leer(chat.id);
  }, [chat.id, leer]);

  const enviar = (t: string) => {
    if (!t.trim()) return;
    tap();
    s.enviar(chat.id, t.trim());
    setTexto('');
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 50);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper }} edges={['top', 'left', 'right', 'bottom']}>
      <View style={st.top}>
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} hitSlop={10} accessibilityLabel="Volver">
          <Icon name="chevron-back" size={26} color={colors.ink} />
        </Pressable>
        <Avatar v={v} size={40} />
        <Pressable style={{ flex: 1 }} onPress={() => router.push({ pathname: '/vendedor/[id]', params: { id: v.id } })}>
          <T v="strong">{v.nombre}</T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: colors.ok }} />
            <T v="tiny">Responde {v.responde}</T>
          </View>
        </Pressable>
        <Icon name="ellipsis-vertical" size={20} color={colors.ink} />
      </View>

      <Pressable onPress={() => router.push({ pathname: '/producto/[id]', params: { id: p.id } })} style={st.producto}>
        <Image source={p.foto} style={{ width: 46, height: 56, borderRadius: 10 }} />
        <View style={{ flex: 1 }}>
          <T v="strong" numberOfLines={1} style={{ fontSize: 14 }}>{p.titulo}</T>
          <T v="h" style={{ fontSize: 16 }}>{pesos(p.precio)}</T>
        </View>
        <Pressable onPress={() => { tap(); router.push({ pathname: '/comprar/[id]', params: { id: p.id } }); }} style={st.comprar}>
          <T v="tiny" color="#fff" style={{ fontSize: 13 }}>Comprar</T>
        </Pressable>
      </Pressable>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={10}>
        <ScrollView ref={scroll} contentContainerStyle={{ padding: space(4), gap: space(2) }} onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}>
          <T v="tiny" center style={{ marginBottom: space(2) }}>Por tu seguridad, pagá siempre dentro de Revendé.</T>
          {mensajes.map((m, i) => (
            <View key={i} style={[st.burbuja, m.de === 'yo' ? st.yo : st.otro, m.oferta ? st.oferta : null]}>
              {m.oferta ? (
                <>
                  <T v="tiny" color={m.de === 'yo' ? colors.onDark : colors.muted}>Oferta</T>
                  <Text style={[st.ofertaMonto, { color: m.de === 'yo' ? '#fff' : colors.ink }]}>{pesos(m.oferta)}</Text>
                  <T v="tiny" color={m.de === 'yo' ? colors.onDark : colors.muted}>Esperando respuesta</T>
                </>
              ) : (
                <Text style={[st.texto, m.de === 'yo' && { color: '#fff' }]}>{m.texto}</Text>
              )}
              <Text style={[st.hora, m.de === 'yo' && { color: colors.onDark }]}>{m.h}</Text>
            </View>
          ))}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ paddingHorizontal: space(4), gap: space(2), paddingBottom: space(2) }}>
          {RAPIDAS.map((r) => (
            <Pressable key={r} onPress={() => enviar(r)} style={st.rapida}>
              <T v="tiny" color={colors.ink} style={{ fontSize: 13 }}>{r}</T>
            </Pressable>
          ))}
        </ScrollView>
        <View style={st.input}>
          <Icon name="camera-outline" size={24} color={colors.muted} />
          <TextInput value={texto} onChangeText={setTexto} placeholder="Escribí un mensaje" placeholderTextColor={colors.placeholder} style={st.campo} onSubmitEditing={() => enviar(texto)} returnKeyType="send" />
          <Pressable onPress={() => enviar(texto)} style={[st.enviar, !texto.trim() && { opacity: 0.4 }]} accessibilityLabel="Enviar">
            <Icon name="send" size={18} color="#fff" />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space(3), paddingHorizontal: space(4), paddingVertical: space(2), backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: colors.line },
  producto: { flexDirection: 'row', alignItems: 'center', gap: space(3), padding: space(3), paddingHorizontal: space(4), backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: colors.line },
  comprar: { backgroundColor: colors.tomate, borderRadius: radius.pill, paddingHorizontal: 16, paddingVertical: 9 },
  burbuja: { maxWidth: '80%', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 9 },
  yo: { alignSelf: 'flex-end', backgroundColor: colors.ink, borderBottomRightRadius: 6 },
  otro: { alignSelf: 'flex-start', backgroundColor: '#fff', borderBottomLeftRadius: 6 },
  oferta: { minWidth: 160 },
  ofertaMonto: { fontFamily: fonts.display, fontSize: 24, marginVertical: 2 },
  texto: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.ink },
  hora: { fontFamily: fonts.body, fontSize: 10.5, color: colors.muted, alignSelf: 'flex-end', marginTop: 2 },
  rapida: { backgroundColor: '#fff', borderRadius: radius.pill, borderWidth: 1.5, borderColor: colors.line, paddingHorizontal: 12, paddingVertical: 7 },
  input: { flexDirection: 'row', alignItems: 'center', gap: space(3), paddingHorizontal: space(4), paddingVertical: space(2), backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: colors.line },
  campo: { flex: 1, fontFamily: fonts.body, fontSize: 15, color: colors.ink, backgroundColor: colors.paper, borderRadius: radius.pill, paddingHorizontal: 16, height: 42, outlineWidth: 0 },
  enviar: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.tomate, alignItems: 'center', justifyContent: 'center' },
});
