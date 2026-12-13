import type { BottomTabBarProps } from 'expo-router/build/layouts/Tabs';
import { router, Tabs } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName, tap } from '../../components/ui';
import { useDraft } from '../../lib/draft';
import { useStore } from '../../lib/store';
import { colors, fonts } from '../../lib/theme';

const TABS: Record<string, { label: string; icon: IconName; iconOn: IconName }> = {
  index: { label: 'Inicio', icon: 'home-outline', iconOn: 'home' },
  ventas: { label: 'Mis ventas', icon: 'bar-chart-outline', iconOn: 'bar-chart' },
  perfil: { label: 'Perfil', icon: 'person-outline', iconOn: 'person' },
};

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.paper } }} tabBar={(p) => <Barra {...p} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="ventas" />
      <Tabs.Screen name="perfil" />
    </Tabs>
  );
}

/** Barra de abajo con el botón de vender en el medio. */
function Barra({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const draft = useDraft();
  const s = useStore();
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
        <Icon name={on ? conf.iconOn : conf.icon} size={23} color={on ? colors.ink : colors.onDarkMuted} />
        <Text style={[st.label, { color: on ? colors.ink : colors.onDarkMuted }]}>{conf.label}</Text>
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
        <Icon name="camera" size={28} color="#fff" />
      </Pressable>
      <Text style={[st.label, { color: colors.tomate, marginTop: 2 }]}>Vender</Text>
    </View>
  );
  return (
    <View style={[st.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {items[0]}
      {items[1]}
      {vender}
      {items[2]}
    </View>
  );
}

const st = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'flex-end', backgroundColor: '#fff', borderTopWidth: 2, borderTopColor: colors.ink, paddingTop: 8 },
  item: { flex: 1, alignItems: 'center', gap: 3 },
  label: { fontFamily: fonts.bodyBlack, fontSize: 11.5 },
  vender: {
    width: 62,
    height: 62,
    borderRadius: 31,
    marginTop: -30,
    backgroundColor: colors.tomate,
    borderWidth: 3,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.ink,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
  },
});
