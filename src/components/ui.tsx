import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { ComponentProps, ReactNode, useEffect, useRef, useState } from 'react';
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

export const tap = () => {
  if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
};

/* ---------- Texto ---------- */

type TV = 'display' | 'title' | 'h' | 'body' | 'small' | 'strong';
export function T({
  v = 'body',
  children,
  style,
  color,
  center,
  numberOfLines,
}: {
  numberOfLines?: number;
  v?: TV;
  children: ReactNode;
  style?: StyleProp<TextStyle>;
  color?: string;
  center?: boolean;
}) {
  return <Text numberOfLines={numberOfLines} style={[t[v], color ? { color } : null, center && { textAlign: 'center' }, style]}>{children}</Text>;
}

const t = StyleSheet.create({
  display: { fontFamily: fonts.display, fontSize: 34, lineHeight: 38, color: colors.ink, letterSpacing: -0.5 },
  title: { fontFamily: fonts.display, fontSize: 24, lineHeight: 29, color: colors.ink, letterSpacing: -0.3 },
  h: { fontFamily: fonts.displayMid, fontSize: 17, lineHeight: 22, color: colors.ink },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.ink },
  strong: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 22, color: colors.ink },
  small: { fontFamily: fonts.body, fontSize: 14, lineHeight: 19, color: colors.muted },
});

/* ---------- Pantalla ---------- */

export function Screen({
  children,
  footer,
  bg = colors.paper,
  edges = ['bottom', 'left', 'right'],
}: {
  children: ReactNode;
  footer?: ReactNode;
  bg?: string;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
}) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }} edges={edges}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
        {footer ? <View style={s.footer}>{footer}</View> : null}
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
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  bg?: string;
  shadow?: string;
  offset?: number;
  onPress?: () => void;
}) {
  const [down, setDown] = useState(false);
  const body = (
    <View style={{ marginRight: offset, marginBottom: offset + space(3) }}>
      <View style={[s.stickerShadow, { backgroundColor: shadow, top: offset, left: offset, right: -offset, bottom: -offset }]} />
      <View
        style={[
          s.sticker,
          { backgroundColor: bg },
          down && { transform: [{ translateX: offset - 1 }, { translateY: offset - 1 }] },
          style,
        ]}
      >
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

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
  icon,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'lima' | 'chicle' | 'ghost';
  disabled?: boolean;
  icon?: IconName;
}) {
  const [down, setDown] = useState(false);
  const pal = {
    primary: [colors.violeta, colors.violetaDark, '#fff'],
    lima: [colors.lima, colors.limaDark, colors.ink],
    chicle: [colors.chicle, '#D63A7A', '#fff'],
    ghost: [colors.card, colors.line, colors.ink],
  }[variant];
  const [bg, edge, fg] = disabled ? ['#E3E0F0', '#CFCBE3', '#9D99B8'] : pal;
  return (
    <Pressable
      disabled={disabled}
      onPressIn={() => setDown(true)}
      onPressOut={() => setDown(false)}
      onPress={() => {
        tap();
        onPress();
      }}
      accessibilityRole="button"
      style={[s.btnBase, { backgroundColor: edge }]}
    >
      <View
        style={[
          s.btn,
          { backgroundColor: bg, transform: [{ translateY: down ? 0 : -5 }] },
          variant === 'ghost' && { borderWidth: 2, borderColor: colors.line },
        ]}
      >
        {icon ? <Ionicons name={icon} size={20} color={fg} /> : null}
        <Text style={[s.btnText, { color: fg }]}>{title}</Text>
      </View>
    </Pressable>
  );
}

/* ---------- Campos ---------- */

export function Field({ label, hint, ...props }: TextInputProps & { label?: string; hint?: string }) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ marginBottom: space(5) }}>
      {label ? <T v="strong" style={{ marginBottom: 6 }}>{label}</T> : null}
      {hint ? <T v="small" style={{ marginBottom: 8 }}>{hint}</T> : null}
      <TextInput
        placeholderTextColor="#A9A5C6"
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        {...props}
        style={[
          s.input,
          focus && { borderColor: colors.violeta, backgroundColor: '#fff' },
          props.multiline && { minHeight: 110, textAlignVertical: 'top' },
        ]}
      />
    </View>
  );
}

/** Opciones grandes con ícono (una o varias). */
export function Choices({
  options,
  value,
  onChange,
  single,
  columns = 2,
}: {
  options: { label: string; icon: IconName }[];
  value: string[];
  onChange: (v: string[]) => void;
  single?: boolean;
  columns?: 1 | 2;
}) {
  return (
    <View style={s.grid}>
      {options.map((o) => {
        const on = value.includes(o.label);
        return (
          <Pressable
            key={o.label}
            onPress={() => {
              tap();
              if (single) onChange([o.label]);
              else onChange(on ? value.filter((x) => x !== o.label) : [...value, o.label]);
            }}
            style={[s.choice, columns === 1 ? { width: '100%' } : { width: '48%' }, on && s.choiceOn]}
            accessibilityRole={single ? 'radio' : 'checkbox'}
            accessibilityState={{ checked: on }}
          >
            <View style={[s.choiceIcon, on && { backgroundColor: colors.lima }]}>
              <Ionicons name={o.icon} size={20} color={colors.ink} />
            </View>
            <Text style={[s.choiceText, on && { color: '#fff' }]}>{o.label}</Text>
            {on ? <Ionicons name="checkmark-circle" size={20} color={colors.lima}  /> : null}
          </Pressable>
        );
      })}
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
          >
            {on ? <Ionicons name="checkmark" size={15} color={colors.ink} /> : null}
            <Text style={s.chipText}>{o}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Pill({ text, bg = colors.violetaSoft, fg = colors.violetaDark, icon }: { text: string; bg?: string; fg?: string; icon?: IconName }) {
  return (
    <View style={[s.pill, { backgroundColor: bg }]}>
      {icon ? <Ionicons name={icon} size={13} color={fg} /> : null}
      <Text style={[s.pillText, { color: fg }]}>{text}</Text>
    </View>
  );
}

/** Barra de progreso animada. */
export function Bar({ value, color = colors.violeta, track = colors.line, height = 14 }: { value: number; color?: string; track?: string; height?: number }) {
  const w = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(w, { toValue: Math.max(0, Math.min(100, value)), duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [value]);
  return (
    <View style={{ height, borderRadius: radius.pill, backgroundColor: track, overflow: 'hidden' }}>
      <Animated.View
        style={{
          height: '100%',
          borderRadius: radius.pill,
          backgroundColor: color,
          width: w.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
        }}
      >
        <View style={s.barShine} />
      </Animated.View>
    </View>
  );
}

/** Número que sube contando (para puntajes). */
export function CountUp({ to, style, suffix = '' }: { to: number; style?: StyleProp<TextStyle>; suffix?: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = Date.now();
    const step = () => {
      const p = Math.min(1, (Date.now() - start) / 900);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return (
    <Text style={style}>
      {n}
      {suffix}
    </Text>
  );
}

const s = StyleSheet.create({
  scroll: { padding: space(5), paddingBottom: space(10) },
  footer: { paddingHorizontal: space(5), paddingTop: space(3), paddingBottom: space(4), backgroundColor: 'transparent' },
  sticker: { borderWidth: 2, borderColor: colors.ink, borderRadius: radius.md, padding: space(4) },
  stickerShadow: { position: 'absolute', borderRadius: radius.md },
  btnBase: { borderRadius: radius.md, marginTop: space(3), paddingTop: 5 },
  btn: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: radius.md,
  },
  btnText: { fontFamily: fonts.bodyBlack, fontSize: 17, letterSpacing: 0.2 },
  input: {
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: colors.line,
    borderRadius: radius.sm,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 16,
    fontFamily: fonts.body,
    color: colors.ink,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.card,
    minHeight: 64,
  },
  choiceOn: { backgroundColor: colors.violeta, borderColor: colors.ink },
  choiceIcon: { width: 36, height: 36, borderRadius: 11, backgroundColor: colors.paper, alignItems: 'center', justifyContent: 'center' },
  choiceText: { fontFamily: fonts.bodyBold, fontSize: 14.5, color: colors.ink, flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  chipOn: { backgroundColor: colors.lima, borderColor: colors.ink },
  chipText: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.ink },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill },
  pillText: { fontFamily: fonts.bodyBlack, fontSize: 12.5 },
  barShine: { position: 'absolute', top: 3, left: 8, right: 8, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.35)' },
});
