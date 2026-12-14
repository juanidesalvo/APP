import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Fila } from '../components/Fila';
import { Encabezado } from '../components/Mercado';
import { Tag } from '../components/Logo';
import { Screen, Segmented, T } from '../components/ui';
import { pesos } from '../lib/catalogo';
import { useStore } from '../lib/store';
import { colors, radius, space } from '../lib/theme';

type Filtro = 'todas' | 'venta' | 'vendidas';
const SEMANA = 7 * 24 * 3600 * 1000;

export default function Ventas() {
  const s = useStore();
  const [filtro, setFiltro] = useState<Filtro>('todas');
  const vendidas = s.publicaciones.filter((p) => p.status === 'vendida');
  const total = vendidas.reduce((a, p) => a + p.precio, 0);
  const prom = vendidas.length ? total / vendidas.length : 0;

  // Últimas 6 semanas
  const [ahora] = useState(() => Date.now());
  const semanas = Array.from({ length: 6 }, (_, i) => {
    const hasta = ahora - (5 - i) * SEMANA;
    const desde = hasta - SEMANA;
    const monto = vendidas.filter((p) => (p.vendidaEn ?? 0) > desde && (p.vendidaEn ?? 0) <= hasta).reduce((a, p) => a + p.precio, 0);
    return { monto, label: i === 5 ? 'Esta' : `-${5 - i}` };
  });
  const max = Math.max(1, ...semanas.map((x) => x.monto));

  const lista = s.publicaciones.filter((p) => (filtro === 'todas' ? true : filtro === 'venta' ? p.status !== 'vendida' : p.status === 'vendida'));

  return (
    <Screen edges={['top', 'left', 'right']} pad={false}>
      <Encabezado titulo="Mis ventas" />
      <View style={{ paddingHorizontal: space(5) }}>

      <View style={st.total}>
        <T v="strong" color={colors.onDark}>Ganaste en total</T>
        <T v="hero" color={colors.limon} style={{ marginTop: 4 }}>{pesos(total)}</T>
        <View style={st.kpis}>
          <Kpi n={String(vendidas.length)} l="vendidas" />
          <Kpi n={String(s.publicaciones.length - vendidas.length)} l="en venta" />
          <Kpi n={prom ? pesos(prom) : '–'} l="promedio" />
        </View>

        <T v="tiny" color={colors.onDark} style={{ marginTop: space(5), marginBottom: space(2) }}>Últimas 6 semanas</T>
        <View style={st.chart}>
          {semanas.map((w, i) => (
            <View key={i} style={st.col}>
              <T v="tiny" color={w.monto ? '#fff' : colors.onDarkMuted} style={{ fontSize: 10 }}>{w.monto ? `${Math.round(w.monto / 1000)}k` : ''}</T>
              <View style={[st.barra, { height: Math.max(6, (w.monto / max) * 110), backgroundColor: i === 5 ? colors.limon : w.monto ? colors.tomate : colors.ink2 }]} />
              <T v="tiny" color={colors.onDark} style={{ fontSize: 11 }}>{w.label}</T>
            </View>
          ))}
        </View>
      </View>

      <View style={{ marginTop: space(6), marginBottom: space(4) }}>
        <Segmented<Filtro>
          options={[
            { key: 'todas', label: 'Todas' },
            { key: 'venta', label: 'En venta' },
            { key: 'vendidas', label: 'Vendidas' },
          ]}
          value={filtro}
          onChange={setFiltro}
        />
      </View>

      {lista.length === 0 ? (
        <View style={st.vacio}>
          <Tag size={46} color={colors.limon} />
          <T v="strong" center style={{ marginTop: space(3) }}>{filtro === 'vendidas' ? 'Todavía no vendiste nada' : 'No hay publicaciones acá'}</T>
          <T v="small" center style={{ marginTop: 4 }}>Tocá el botón de la cámara para arrancar.</T>
        </View>
      ) : (
        lista.map((p, i) => <Fila key={p.id} p={p} i={i} />)
      )}
      </View>
    </Screen>
  );
}

function Kpi({ n, l }: { n: string; l: string }) {
  return (
    <View style={{ flex: 1 }}>
      <T v="h" color="#fff" numberOfLines={1}>{n}</T>
      <T v="tiny" color={colors.onDark}>{l}</T>
    </View>
  );
}

const st = StyleSheet.create({
  total: { backgroundColor: colors.ink, borderRadius: radius.lg, padding: space(5) },
  kpis: { flexDirection: 'row', gap: space(3), marginTop: space(4), paddingTop: space(4), borderTopWidth: 1, borderTopColor: colors.darkLine },
  chart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 150, gap: 8 },
  col: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 4 },
  barra: { width: '100%', borderRadius: 8 },
  vacio: { alignItems: 'center', padding: space(6), borderRadius: radius.lg, borderWidth: 2, borderStyle: 'dashed', borderColor: colors.disabledEdge },
});
