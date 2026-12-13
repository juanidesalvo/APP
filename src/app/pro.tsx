import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { TopBar } from '../components/TopBar';
import { Button, Icon, IconName, Pill, Screen, T, tap } from '../components/ui';
import { LIMITE_GRATIS, useStore } from '../lib/store';
import { colors, fonts, radius, space } from '../lib/theme';

const BENEFICIOS: { icon: IconName; t: string }[] = [
  { icon: 'infinite', t: 'Publicaciones ilimitadas con IA' },
  { icon: 'eye-off', t: 'Sin la marca "Publicado con Revendé"' },
  { icon: 'color-wand', t: 'Fondo limpio en tus fotos (pronto)' },
  { icon: 'storefront', t: 'Publicar en Mercado Libre con un toque (pronto)' },
];

const PLANES = [
  { id: 'mes', titulo: 'Mensual', precio: '$ 4.990', detalle: 'por mes' },
  { id: 'anio', titulo: 'Anual', precio: '$ 39.990', detalle: 'por año · ahorrás 33 %', top: true },
];

export default function Pro() {
  const s = useStore();
  const [plan, setPlan] = useState('anio');

  if (s.plan === 'pro')
    return (
      <Screen bg={colors.ink} edges={['top', 'bottom', 'left', 'right']}>
        <TopBar color="#fff" />
        <Pill text="PRO ACTIVO" icon="flash" bg={colors.lima} fg={colors.ink} />
        <T v="display" color="#fff" style={{ marginTop: space(4) }}>Vendé sin límite.</T>
        <T v="body" color="#B9B5DA" style={{ marginTop: space(2) }}>Versión de prueba: no se cobró nada.</T>
        <Button title="Volver al plan gratis" variant="ghost" onPress={() => { s.volverAGratis(); router.back(); }} />
      </Screen>
    );

  return (
    <Screen
      bg={colors.ink}
      edges={['top', 'bottom', 'left', 'right']}
      footer={
        <View>
          <Button title="Probar 3 días gratis" variant="lima" icon="flash" onPress={() => { s.activarPro(); router.back(); }} />
          <T v="small" color="#8D89B3" center style={{ marginTop: space(2) }}>
            Versión de prueba: no se cobra nada. Después se cancela cuando quieras.
          </T>
        </View>
      }
    >
      <TopBar color="#fff" />
      <Pill text="REVENDÉ PRO" icon="flash" bg={colors.lima} fg={colors.ink} />
      <T v="display" color="#fff" style={{ marginTop: space(4) }}>
        Vaciá el placard.{'\n'}
        <T v="display" color={colors.lima}>Llenate de plata.</T>
      </T>
      <T v="body" color="#B9B5DA" style={{ marginTop: space(2), marginBottom: space(6) }}>
        {s.quedanGratis > 0 ? `Te quedan ${s.quedanGratis} de ${LIMITE_GRATIS} publicaciones gratis este mes.` : `Usaste tus ${LIMITE_GRATIS} publicaciones gratis de este mes.`}
      </T>

      {BENEFICIOS.map((b) => (
        <View key={b.t} style={st.beneficio}>
          <View style={st.bIcon}><Icon name={b.icon} size={18} color={colors.ink} /></View>
          <T v="strong" color="#fff" style={{ flex: 1 }}>{b.t}</T>
        </View>
      ))}

      <View style={{ gap: space(3), marginTop: space(6) }}>
        {PLANES.map((p) => {
          const on = plan === p.id;
          return (
            <Pressable key={p.id} onPress={() => { tap(); setPlan(p.id); }} style={[st.plan, on && st.planOn]} accessibilityRole="radio" accessibilityState={{ checked: on }}>
              <View style={[st.radio, on && { backgroundColor: colors.lima, borderColor: colors.lima }]}>
                {on ? <Icon name="checkmark" size={16} color={colors.ink} /> : null}
              </View>
              <View style={{ flex: 1 }}>
                <T v="strong" color="#fff">{p.titulo}</T>
                <T v="small" color="#B9B5DA">{p.detalle}</T>
              </View>
              <T v="h" color="#fff" style={{ fontFamily: fonts.display }}>{p.precio}</T>
              {p.top ? <View style={st.badge}><T v="small" color={colors.ink} style={{ fontFamily: fonts.bodyBlack, fontSize: 11 }}>EL MÁS ELEGIDO</T></View> : null}
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const st = StyleSheet.create({
  beneficio: { flexDirection: 'row', alignItems: 'center', gap: space(3), marginBottom: space(3) },
  bIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: colors.lima, alignItems: 'center', justifyContent: 'center' },
  plan: { flexDirection: 'row', alignItems: 'center', gap: space(3), padding: space(4), borderRadius: radius.md, borderWidth: 2, borderColor: '#3A3566' },
  planOn: { borderColor: colors.lima, backgroundColor: '#221D52' },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: '#5C578C', alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: -11, right: 14, backgroundColor: colors.lima, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 2, borderWidth: 2, borderColor: colors.ink },
});
