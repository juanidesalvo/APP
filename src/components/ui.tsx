import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { ComponentProps, ReactNode, useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts, radius, space } from '../lib/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];
export const Icon = Ionicons;

export const tap = (fuerte = false) => {
  if (Platform.OS === 'web') return;
  Haptics.impactAsync(fuerte ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
};
export const festejo = () => {
  if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
};

/* ---------- Texto ---------- */

type TV = 'hero' | 'display' | 'title' | 'h' | 'body' | 'small' | 'strong' | 'tiny';
export function T({
  v = 'body',
  children,
  style,
  color,
  center,
  numberOfLines,
}: {
  v?: TV;
  children: ReactNode;
  style?: StyleProp<TextStyle>;
  color?: string;
  center?: boolean;
  numberOfLines?: number;
}) {
  return (
    <Text numberOfLines={numberOfLines} style={[t[v], color ? { color } : null, center && { textAlign: 'center' }, style]}>
      {children}
    </Text>
  );
}

const t = StyleSheet.create({
  hero: { fontFamily: fonts.display, fontSize: 44, lineHeight: 44, color: colors.ink, letterSpacing: -1.2 },
  display: { fontFamily: fonts.display, fontSize: 32, lineHeight: 34, color: colors.ink, letterSpacing: -0.8 },
  title: { fontFamily: fonts.display, fontSize: 23, lineHeight: 27, color: colors.ink, letterSpacing: -0.4 },
  h: { fontFamily: fonts.bodyBlack, fontSize: 18, lineHeight: 23, color: colors.ink, letterSpacing: -0.2 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.ink },
  strong: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 22, color: colors.ink },
  small: { fontFamily: fonts.body, fontSize: 14, lineHeight: 19, color: colors.muted },
  tiny: { fontFamily: fonts.bodyBold, fontSize: 12, lineHeight: 15, color: colors.muted },
});

/* ---------- Pantalla ---------- */

export function Screen({
  children,
  footer,
  bg = colors.paper,
  edges = ['top', 'bottom', 'left', 'right'],
  pad = true,
}: {
  children: ReactNode;
  footer?: ReactNode;
  bg?: string;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
  pad?: boolean;
}) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }} edges={edges}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={pad ? s.scroll : { paddingBottom: space(10) }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
        {footer ? <View style={[s.footer, { backgroundColor: bg }]}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/* ---------- Sticker: tarjeta con borde de tinta y sombra dura ---------- */

export function Sticker({
  children,
  style,
  bg = colors.card,
  shadow = colors.ink,
  offset = 4,
  onPress,
  mb = space(3),
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  bg?: string;
  shadow?: string;
  offset?: number;
  onPress?: () => void;
  mb?: number;
}) {
  const [down, setDown] = useState(false);
  const body = (
    <View style={{ marginRight: offset, marginBottom: offset + mb }}>
      <View style={[s.stickerShadow, { backgroundColor: shadow, top: offset, left: offset, right: -offset, bottom: -offset }]} />
      <View style={[s.sticker, { backgroundColor: bg }, down && { transform: [{ translateX: offset - 1 }, { translateY: offset - 1 }] }, style]}>
        {children}
      </View>
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      onPressIn={() => setDown(true)}
      onPressOut={() => setDown(false)}
      accessibilityRole="button"
    >
      {body}
    </Pressable>
  );
}

/* ---------- Botón gordito (se hunde al tocarlo) ---------- */

type BV = 'primary' | 'dark' | 'limon' | 'cobalto' | 'ghost' | 'light';
const PAL: Record<BV, [string, string, string]> = {
  primary: [colors.tomate, colors.tomateDark, '#fff'],
  dark: [colors.ink, '#000', '#fff'],
  limon: [colors.limon, colors.limonDark, colors.ink],
  cobalto: [colors.cobalto, colors.cobaltoDark, '#fff'],
  ghost: [colors.card, colors.line, colors.ink],
  light: ['rgba(255,255,255,0.14)', 'rgba(255,255,255,0.06)', '#fff'],
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
  icon,
  iconRight,
  small,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: BV;
  disabled?: boolean;
  icon?: IconName;
  iconRight?: IconName;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const [down, setDown] = useState(false);
  const [bg, edge, fg] = disabled ? [colors.disabled, colors.disabledEdge, colors.disabledText] : PAL[variant];
  return (
    <Pressable
      disabled={disabled}
      onPressIn={() => setDown(true)}
      onPressOut={() => setDown(false)}
      onPress={() => {
        tap(true);
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={[s.btnBase, { backgroundColor: edge }, style]}
    >
      <View
        style={[
          s.btn,
          small && { paddingVertical: 11 },
          { backgroundColor: bg, transform: [{ translateY: down ? 0 : -5 }] },
          variant === 'ghost' && { borderWidth: 2, borderColor: colors.line },
        ]}
      >
        {icon ? <Ionicons name={icon} size={small ? 18 : 21} color={fg} /> : null}
        <Text style={[s.btnText, small && { fontSize: 15 }, { color: fg }]}>{title}</Text>
        {iconRight ? <Ionicons name={iconRight} size={small ? 18 : 21} color={fg} /> : null}
      </View>
    </Pressable>
  );
}

/** Botón redondo con ícono. */
export function IconBtn({
  icon,
  onPress,
  label,
  bg = colors.card,
  fg = colors.ink,
  size = 44,
  border = true,
}: {
  icon: IconName;
  onPress: () => void;
  label: string;
  bg?: string;
  fg?: string;
  size?: number;
  border?: boolean;
}) {
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        { width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' },
        border && { borderWidth: 2, borderColor: colors.ink },
        pressed && { transform: [{ scale: 0.92 }] },
      ]}
    >
      <Ionicons name={icon} size={size * 0.46} color={fg} />
    </Pressable>
  );
}

/* ---------- Campos ---------- */

export function Field({ label, hint, ...props }: TextInputProps & { label?: string; hint?: string }) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ marginBottom: space(4) }}>
      {label ? <T v="strong" style={{ marginBottom: 6 }}>{label}</T> : null}
      {hint ? <T v="small" style={{ marginBottom: 8 }}>{hint}</T> : null}
      <TextInput
        placeholderTextColor={colors.placeholder}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        {...props}
        style={[s.input, focus && { borderColor: colors.ink, backgroundColor: '#fff' }, props.multiline && { minHeight: 140, textAlignVertical: 'top' }]}
      />
    </View>
  );
}

export function Pill({ text, bg = colors.cobaltoSoft, fg = colors.cobaltoDark, icon }: { text: string; bg?: string; fg?: string; icon?: IconName }) {
  return (
    <View style={[s.pill, { backgroundColor: bg }]}>
      {icon ? <Ionicons name={icon} size={13} color={fg} /> : null}
      <Text style={[s.pillText, { color: fg }]}>{text}</Text>
    </View>
  );
}

export function Chips({ options, value, onChange }: { options: string[]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <View style={s.chips}>
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <Pressable
            key={o}
            onPress={() => {
              tap();
              onChange(on ? value.filter((x) => x !== o) : [...value, o]);
            }}
            style={[s.chip, on && s.chipOn]}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on }}
          >
            {on ? <Ionicons name="checkmark" size={15} color={colors.ink} /> : null}
            <Text style={s.chipText}>{o}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Control segmentado (pestañas chiquitas). */
export function Segmented<K extends string>({ options, value, onChange, dark }: { options: { key: K; label: string; icon?: IconName }[]; value: K; onChange: (k: K) => void; dark?: boolean }) {
  return (
    <View style={[s.seg, dark && { backgroundColor: colors.ink2 }]}>
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Pressable
            key={o.key}
            onPress={() => {
              tap();
              onChange(o.key);
            }}
            style={[s.segItem, on && { backgroundColor: dark ? colors.limon : colors.ink }]}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
          >
            {o.icon ? <Ionicons name={o.icon} size={15} color={on ? (dark ? colors.ink : '#fff') : dark ? colors.onDark : colors.muted} /> : null}
            <Text style={[s.segText, { color: on ? (dark ? colors.ink : '#fff') : dark ? colors.onDark : colors.muted }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Barra de progreso animada. */
export function Bar({ value, color = colors.tomate, track = colors.line, height = 12 }: { value: number; color?: string; track?: string; height?: number }) {
  const [w] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(w, { toValue: Math.max(0, Math.min(100, value)), duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [value, w]);
  return (
    <View style={{ height, borderRadius: radius.pill, backgroundColor: track, overflow: 'hidden' }}>
      <Animated.View style={{ height: '100%', borderRadius: radius.pill, backgroundColor: color, width: w.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) }} />
    </View>
  );
}

/** Aparece deslizando desde abajo (para entradas de pantalla). */
export function Rise({ children, delay = 0, style }: { children: ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  const [a] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(a, { toValue: 1, duration: 420, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [a, delay]);
  return (
    <Animated.View style={[style, { opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}

/** Aviso flotante que se va solo. */
export function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  const [a] = useState(() => new Animated.Value(0));
  const show = (m: string) => {
    setMsg(m);
    a.setValue(0);
    Animated.sequence([
      Animated.spring(a, { toValue: 1, useNativeDriver: true, friction: 7 }),
      Animated.delay(2200),
      Animated.timing(a, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start(() => setMsg(null));
  };
  const node = msg ? (
    <Animated.View pointerEvents="none" style={[s.toast, { opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [-30, 0] }) }] }]}>
      <Ionicons name="checkmark-circle" size={20} color={colors.limon} />
      <Text style={s.toastText}>{msg}</Text>
    </Animated.View>
  ) : null;
  return { show, node };
}

const s = StyleSheet.create({
  scroll: { padding: space(5), paddingBottom: space(12) },
  footer: { paddingHorizontal: space(5), paddingTop: space(2), paddingBottom: space(3) },
  sticker: { borderWidth: 2, borderColor: colors.ink, borderRadius: radius.md, padding: space(4) },
  stickerShadow: { position: 'absolute', borderRadius: radius.md },
  btnBase: { borderRadius: radius.md, marginTop: space(3), paddingTop: 5 },
  btn: { flexDirection: 'row', gap: 8, justifyContent: 'center', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 18, borderRadius: radius.md },
  btnText: { fontFamily: fonts.bodyBlack, fontSize: 17 },
  input: { backgroundColor: colors.card, borderWidth: 2, borderColor: colors.line, borderRadius: radius.sm, paddingHorizontal: 14, paddingVertical: 13, fontSize: 16, fontFamily: fonts.body, color: colors.ink },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 15, paddingVertical: 10, borderRadius: radius.pill, borderWidth: 2, borderColor: colors.line, backgroundColor: colors.card },
  chipOn: { backgroundColor: colors.limon, borderColor: colors.ink },
  chipText: { fontFamily: fonts.bodyBold, fontSize: 14.5, color: colors.ink },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill },
  pillText: { fontFamily: fonts.bodyBlack, fontSize: 12.5 },
  seg: { flexDirection: 'row', backgroundColor: colors.disabled, borderRadius: radius.pill, padding: 4 },
  segItem: { flex: 1, flexDirection: 'row', gap: 5, alignItems: 'center', justifyContent: 'center', paddingVertical: 9, borderRadius: radius.pill },
  segText: { fontFamily: fonts.bodyBlack, fontSize: 13.5 },
  toast: { position: 'absolute', top: 54, left: 20, right: 20, zIndex: 50, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.ink, borderRadius: radius.md, paddingVertical: 14, paddingHorizontal: 16 },
  toastText: { fontFamily: fonts.bodyBold, fontSize: 15, color: '#fff', flex: 1 },
});
