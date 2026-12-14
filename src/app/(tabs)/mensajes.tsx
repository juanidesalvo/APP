import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar } from '../../components/Mercado';
import { Icon, Segmented, T, tap } from '../../components/ui';
import { pesos } from '../../lib/catalogo';
import { chatPorId, CHATS, NOTIFICACIONES, producto, vendedor } from '../../lib/mercado';
import { useStore } from '../../lib/store';
import { colors, fonts, radius, space } from '../../lib/theme';

type Vista = 'chats' | 'avisos';

export default function Mensajes() {
  const s = useStore();
  const [vista, setVista] = useState<Vista>('chats');
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper }} edges={['top', 'left', 'right']}>
      <View style={{ paddingHorizontal: space(5), paddingTop: space(2), paddingBottom: space(3) }}>
        <T v="title" style={{ marginBottom: space(3) }}>Mensajes</T>
        <Segmented<Vista> options={[{ key: 'chats', label: 'Chats', icon: 'chatbubbles' }, { key: 'avisos', label: 'Novedades', icon: 'notifications' }]} value={vista} onChange={setVista} />
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: 130 }} showsVerticalScrollIndicator={false}>
        {vista === 'chats'
          ? [...Object.keys(s.chatsExtra).filter((k) => k.startsWith('n-')).map(chatPorId).reverse(), ...CHATS].map((c) => {
              const v = vendedor(c.vendedor);
              const p = producto(c.producto)!;
              const todos = [...c.mensajes, ...(s.chatsExtra[c.id] ?? [])];
              const ult = todos[todos.length - 1];
              const sinLeer = c.noLeidos && !s.leidos.includes(c.id) ? c.noLeidos : 0;
              return (
                <Pressable key={c.id} onPress={() => { tap(); router.push({ pathname: '/chat/[id]', params: { id: c.id } }); }} style={({ pressed }) => [st.fila, pressed && { backgroundColor: '#fff' }]}>
                  <View>
                    <Avatar v={v} size={52} />
                    <Image source={p.foto} style={st.mini} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <T v="strong">{v.nombre}</T>
                      <T v="tiny" color={sinLeer ? colors.tomate : colors.muted}>{ult.h}</T>
                    </View>
                    <T v="tiny" numberOfLines={1}>{p.titulo}, {pesos(p.precio)}</T>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(2) }}>
                      <Text style={[st.ult, sinLeer ? { color: colors.ink, fontFamily: fonts.bodyBold } : null]} numberOfLines={1}>
                        {ult.de === 'yo' ? 'Vos: ' : ''}
                        {ult.oferta ? `Ofertaste ${pesos(ult.oferta)}` : ult.texto}
                      </Text>
                      {sinLeer ? (
                        <View style={st.badge}>
                          <Text style={st.badgeText}>{sinLeer}</Text>
                        </View>
                      ) : null}
                    </View>
                  </View>
                </Pressable>
              );
            })
          : NOTIFICACIONES.map((n, i) => (
              <Pressable key={i} onPress={() => { if (n.producto) { tap(); router.push({ pathname: '/producto/[id]', params: { id: n.producto } }); } }} style={st.fila}>
                <View style={[st.notiIcono, { backgroundColor: n.color }]}>
                  <Icon name={n.icon} size={22} color="#fff" />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <T v="strong">{n.titulo}</T>
                    <T v="tiny">{n.h}</T>
                  </View>
                  <T v="small" style={{ marginTop: 2 }}>{n.texto}</T>
                </View>
              </Pressable>
            ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', gap: space(3), paddingHorizontal: space(5), paddingVertical: space(3), borderBottomWidth: 1, borderBottomColor: colors.line },
  mini: { position: 'absolute', right: -8, bottom: -6, width: 24, height: 28, borderRadius: 8, borderWidth: 2, borderColor: colors.paper },
  ult: { flex: 1, fontFamily: fonts.body, fontSize: 14, color: colors.muted },
  badge: { minWidth: 20, height: 20, borderRadius: 10, backgroundColor: colors.tomate, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  badgeText: { fontFamily: fonts.bodyBlack, fontSize: 11, color: '#fff' },
  notiIcono: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
});
