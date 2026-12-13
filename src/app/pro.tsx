import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Tag } from '../components/Logo';
import { PrecioTag } from '../components/PrecioTag';
import { Button, festejo, Icon, IconBtn, T, tap } from '../components/ui';
import { LIMITE_GRATIS, useStore } from '../lib/store';
import { colors, fonts, radius, space } from '../lib/theme';

const FILAS: { t: string; gratis: string | boolean; pro: string | boolean }[] = [
  { t: 'Publicaciones con IA', gratis: `${LIMITE_GRATIS} por mes`, pro: 'Ilimitadas' },
  { t: 'Texto sin “Publicado con Revendé”', gratis: false, pro: true },
  { t: 'Precio sugerido y vista previa', gratis: true, pro: true },
  { t: 'Fondo blanco en las fotos', gratis: false, pro: 'Pronto' },
  { t: 'Publicar en Mercado Libre con un toque', gratis: false, pro: 'Pronto' },
];

const PLANES = [
  { id: 'anio', titulo: 'Anual', precio: '$ 39.990', sub: '$ 3.333 por mes, ahorrás 33 %', badge: 'El más elegido' },
  { id: 'mes', titulo: 'Mensual', precio: '$ 4.990', sub: 'por mes' },
];

export default function Pro() {
  const s = useStore();
  const [plan, setPlan] = useState('anio');
  const cerrar = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.ink }} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={{ paddingBottom: space(6) }} showsVerticalScrollIndicator={false}>
        <View style={[st.hero, { backgroundColor: colors.tomate }]}>
          <View style={st.heroTop}>
            <IconBtn icon="close" label="Cerrar" onPress={cerrar} bg="rgba(0,0,0,0.18)" fg="#fff" border={false} />
            {s.plan === 'pro' ? <View style={st.activo}><T v="tiny" color={colors.ink}>Pro activo</T></View> : null}
          </View>
          <View style={st.heroTag}><Tag size={140} color={colors.limon} hole={colors.tomate} /></View>
          <T v="hero" color="#fff" style={{ marginTop: 6, maxWidth: 260 }}>Vendé{'\n'}sin límite.</T>
          <T v="body" color="#fff" style={{ marginTop: space(2), opacity: 0.95, maxWidth: 270 }}>
            {s.plan === 'pro' ? 'Ya tenés todo desbloqueado.' : s.quedanGratis > 0 ? `Te quedan ${s.quedanGratis} publicaciones gratis este mes.` : 'Usaste tus publicaciones gratis de este mes.'}
          </T>
        </View>

        <View style={{ padding: space(5) }}>
          {/* Comparación */}
          <View style={st.tabla}>
            <View style={[st.fila, { borderBottomColor: colors.darkLine }]}>
              <View style={{ flex: 1 }} />
              <T v="tiny" color={colors.onDarkMuted} style={st.col}>Gratis</T>
              <T v="tiny" color={colors.limon} style={st.col}>Pro</T>
            </View>
            {FILAS.map((f, i) => (
              <View key={f.t} style={[st.fila, i === FILAS.length - 1 && { borderBottomWidth: 0 }]}>
                <T v="strong" color="#fff" style={{ flex: 1, fontSize: 14.5 }}>{f.t}</T>
                <Celda v={f.gratis} />
                <Celda v={f.pro} pro />
              </View>
            ))}
          </View>

          {s.plan !== 'pro' ? (
            <View style={{ gap: space(3), marginTop: space(6) }}>
              {PLANES.map((p) => {
                const on = plan === p.id;
                return (
                  <Pressable key={p.id} onPress={() => { tap(); setPlan(p.id); }} style={[st.plan, on && st.planOn]} accessibilityRole="radio" accessibilityState={{ checked: on }}>
                    <View style={[st.radio, on && { backgroundColor: colors.limon, borderColor: colors.limon }]}>{on ? <Icon name="checkmark" size={16} color={colors.ink} /> : null}</View>
                    <View style={{ flex: 1 }}>
                      <T v="h" color="#fff">{p.titulo}</T>
                      <T v="small" color={colors.onDark}>{p.sub}</T>
                    </View>
                    <PrecioTag precio={p.precio} size="sm" tilt={on ? -6 : -2} bg={on ? colors.limon : '#fff'} hilo={false} />
                    {p.badge ? <View style={st.badge}><T v="tiny" color={colors.ink} style={{ fontSize: 10.5 }}>{p.badge}</T></View> : null}
                  </Pressable>
                );
              })}
            </View>
          ) : null}
        </View>
      </ScrollView>

      <View style={{ paddingHorizontal: space(5), paddingBottom: space(2) }}>
        {s.plan === 'pro' ? (
          <Button title="Volver al plan gratis" variant="light" onPress={() => { s.volverAGratis(); cerrar(); }} />
        ) : (
          <>
            <Button title="Probar 7 días gratis" variant="limon" icon="flash" onPress={() => { s.activarPro(); festejo(); cerrar(); }} />
            <T v="tiny" color={colors.onDarkMuted} center style={{ marginTop: space(3) }}>Versión de prueba: no se cobra nada. Cancelás cuando quieras.</T>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

function Celda({ v, pro }: { v: string | boolean; pro?: boolean }) {
  if (v === true) return <View style={st.col}><Icon name="checkmark-circle" size={22} color={pro ? colors.limon : colors.onDarkMuted} /></View>;
  if (v === false) return <View style={st.col}><Icon name="remove" size={20} color={colors.onDarkMuted} /></View>;
  return <T v="tiny" color={pro ? colors.limon : colors.onDark} style={[st.col, { fontFamily: fonts.bodyBlack }]}>{v}</T>;
}

const st = StyleSheet.create({
  hero: { padding: space(5), paddingBottom: space(8), borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl, overflow: 'hidden' },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space(6) },
  heroTag: { position: 'absolute', right: -8, top: 70, transform: [{ rotate: '16deg' }] },
  activo: { backgroundColor: colors.limon, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 5 },
  tabla: { backgroundColor: colors.darkCard, borderRadius: radius.lg, padding: space(4), borderWidth: 1, borderColor: colors.darkLine },
  fila: { flexDirection: 'row', alignItems: 'center', paddingVertical: space(3), borderBottomWidth: 1, borderBottomColor: colors.darkLine, gap: space(2) },
  col: { width: 70, alignItems: 'center', textAlign: 'center' },
  plan: { flexDirection: 'row', alignItems: 'center', gap: space(3), padding: space(4), borderRadius: radius.md, borderWidth: 2, borderColor: colors.darkLine },
  planOn: { borderColor: colors.limon, backgroundColor: colors.darkCard },
  radio: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: colors.onDarkMuted, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: -11, right: 14, backgroundColor: colors.limon, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 3 },
});
