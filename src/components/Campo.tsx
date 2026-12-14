import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { colors, fonts, radius, space } from '../lib/theme';
import { Icon, IconName, T } from './ui';

/** Campo de formulario con ícono, para registro e inicio de sesión. */
export function Campo({ label, icon, secreto, ...props }: TextInputProps & { label: string; icon: IconName; secreto?: boolean }) {
  const [foco, setFoco] = useState(false);
  const [ver, setVer] = useState(false);
  return (
    <View style={{ marginBottom: space(4) }}>
      <T v="strong" style={{ fontSize: 14, marginBottom: 6 }}>{label}</T>
      <View style={[st.caja, foco && { borderColor: colors.ink }]}>
        <Icon name={icon} size={20} color={foco ? colors.ink : colors.muted} />
        <TextInput
          {...props}
          secureTextEntry={secreto && !ver}
          onFocus={(e) => { setFoco(true); props.onFocus?.(e); }}
          onBlur={(e) => { setFoco(false); props.onBlur?.(e); }}
          placeholderTextColor={colors.placeholder}
          style={st.input}
          accessibilityLabel={label}
        />
        {secreto ? (
          <Pressable onPress={() => setVer(!ver)} hitSlop={10} accessibilityLabel={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
            <Icon name={ver ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function Error({ texto }: { texto: string | null }) {
  if (!texto) return null;
  return (
    <View style={st.error}>
      <Icon name="alert-circle" size={18} color={colors.tomateDark} />
      <T v="strong" color={colors.tomateDark} style={{ flex: 1, fontSize: 14 }}>{texto}</T>
    </View>
  );
}

const st = StyleSheet.create({
  caja: { flexDirection: 'row', alignItems: 'center', gap: space(3), backgroundColor: '#fff', borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.md, paddingHorizontal: space(4), height: 54 },
  input: { flex: 1, fontFamily: fonts.body, fontSize: 16, color: colors.ink, height: 52, outlineWidth: 0 },
  error: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.tomateSoft, borderRadius: radius.sm, padding: space(3), marginBottom: space(4) },
});
