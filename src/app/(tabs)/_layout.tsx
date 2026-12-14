import type { BottomTabBarProps } from 'expo-router/build/layouts/Tabs';
import { Redirect, router, Tabs } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName, tap } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { useDraft } from '../../lib/draft';
import { CHATS } from '../../lib/mercado';
import { useStore } from '../../lib/store';
import { colors, fonts, sombraFuerte } from '../../lib/theme';

const TABS: Record<string, { label: string; icon: IconName; iconOn: IconName }> = {
  index: { label: 'Inicio', icon: 'home-outline', iconOn: 'home' },
  buscar: { label: 'Buscar', icon: 'search-outline', iconOn: 'search' },
  mensajes: { label: 'Mensajes', icon: 'chatbubbles-outline', iconOn: 'chatbubbles' },
  perfil: { label: 'Perfil', icon: 'person-outline', iconOn: 'person' },
};

export default function TabsLayout() {
  const auth = useAuth();
  if (auth.ready && !auth.user) return <Redirect href="/bienvenida" />;
  return (
    <Tabs screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.paper } }} tabBar={(p) => <Barra {...p} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="buscar" />
      <Tabs.Screen name="mensajes" />
      <Tabs.Screen name="perfil" />
    </Tabs>
  );
}

/** Barra flotante con el botón de vender en el medio. */
function Barra({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const draft = useDraft();
  const s = useStore();
  const sinLeer = CHATS.filter((c) => c.noLeidos && !s.leidos.includes(c.id)).length;

  const items = state.routes.map((r, i) => {
    const conf = TABS[r.name];
    const on = state.index === i;
    return (
      <Pressable
        key={r.key}
        onPress={() => {
          tap();
          if (!on) navigateToTab(r.key);
        }}
        style={st.item}
        accessibilityRole="tab"
        accessibilityState={{ selected: on }}
        accessibilityLabel={conf.label}
      >
        <View>
          <Icon name={on ? conf.iconOn : conf.icon} size={23} color={on ? '#fff' : colors.onDarkMuted} />
          {r.name === 'mensajes' && sinLeer ? (
            <View style={st.badge}>
              <Text style={st.badgeText}>{sinLeer}</Text>
            </View>
          ) : null}
        </View>
        <Text style={[st.label, { color: on ? '#fff' : colors.onDarkMuted }]}>{conf.label}</Text>
        {on ? <View style={st.punto} /> : null}
      </Pressable>
    );
  });

  const vender = (
    <View key="vender" style={st.item}>
      <Pressable
        onPress={() => {
          tap(true);
          draft.reset();
          router.push(s.puedeCrear ? '/camara' : '/pro');
        }}
        style={({ pressed }) => [st.vender, pressed && { transform: [{ scale: 0.94 }] }]}
        accessibilityRole="button"
        accessibilityLabel="Vender algo"
      >
        <Icon name="add" size={32} color="#fff" />
      </Pressable>
    </View>
  );

  return (
    <View style={[st.wrap, { paddingBottom: Math.max(insets.bottom, 12) }]} pointerEvents="box-none">
      <View style={st.bar}>
        {items[0]}
        {items[1]}
        {vender}
        {items[2]}
        {items[3]}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 14 },
  bar: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.ink, borderRadius: 30, height: 68, paddingHorizontal: 6, ...sombraFuerte },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, height: 68 },
  label: { fontFamily: fonts.bodyBold, fontSize: 10.5 },
  punto: { position: 'absolute', bottom: 6, width: 4, height: 4, borderRadius: 2, backgroundColor: colors.limon },
  vender: { width: 54, height: 54, borderRadius: 27, backgroundColor: colors.tomate, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: colors.ink2 },
  badge: { position: 'absolute', top: -4, right: -9, minWidth: 17, height: 17, borderRadius: 9, backgroundColor: colors.tomate, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  badgeText: { fontFamily: fonts.bodyBlack, fontSize: 10, color: '#fff' },
});
