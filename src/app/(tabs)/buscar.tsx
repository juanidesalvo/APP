import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Buscador, Grilla } from '../../components/Mercado';
import { Icon, T, tap } from '../../components/ui';
import { CatId, CATS, descuento, PRODUCTOS } from '../../lib/mercado';
import { useStore } from '../../lib/store';
import { colors, fonts, radius, sombra, space } from '../../lib/theme';

const ORDEN = [
  { k: 'rel', label: 'Más relevantes' },
  { k: 'menor', label: 'Menor precio' },
  { k: 'mayor', label: 'Mayor precio' },
  { k: 'nuevo', label: 'Más nuevos' },
] as const;
type Orden = (typeof ORDEN)[number]['k'];
const TALLES = ['XS', 'S', 'M', 'L', 'XL'];
const POPULARES = ['Nike', 'Campera', 'Levi\'s', 'Vestido', 'Zara', 'Botas', 'Lacoste', 'Buzo'];

const norm = (t: string) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export default function Buscar() {
  const params = useLocalSearchParams<{ cat?: string; filtro?: string }>();
  const s = useStore();
  const { width } = useWindowDimensions();
  const ancho = Math.min(width, 430) - space(10);

  const [q, setQ] = useState('');
  const [cat, setCat] = useState<CatId | null>(null);
  const [talle, setTalle] = useState<string | null>(null);
  const [soloOfertas, setSoloOfertas] = useState(false);
  const [envio, setEnvio] = useState(false);
  const [orden, setOrden] = useState<Orden>('rel');

  // Cuando se llega desde el inicio con una categoría o filtro
  const clave = `${params.cat ?? ''}|${params.filtro ?? ''}`;
  const [vista, setVista] = useState('');
  if (clave !== vista) {
    setVista(clave);
    if (params.cat) setCat(params.cat as CatId);
    if (params.filtro === 'ofertas') setSoloOfertas(true);
    if (params.filtro === 'envio') setEnvio(true);
    if (params.filtro === 'nuevos') setOrden('nuevo');
  }

  const activo = !!(q.trim() || cat || talle || soloOfertas || envio || params.filtro);

  const resultados = useMemo(() => {
    const t = norm(q.trim());
    let r = PRODUCTOS.filter(
      (p) =>
        (!t || norm(`${p.titulo} ${p.marca} ${p.cat}`).includes(t)) &&
        (!cat || p.cat === cat) &&
        (!talle || p.talle === talle) &&
        (!soloOfertas || p.antes) &&
        (!envio || p.envioGratis),
    );
    if (orden === 'menor') r = [...r].sort((a, b) => a.precio - b.precio);
    if (orden === 'mayor') r = [...r].sort((a, b) => b.precio - a.precio);
    if (orden === 'nuevo') r = [...r].sort((a, b) => a.horas - b.horas);
    if (orden === 'rel') r = [...r].sort((a, b) => b.likes + descuento(b) - (a.likes + descuento(a)));
    return r;
  }, [q, cat, talle, soloOfertas, envio, orden]);

  const limpiar = () => {
    setQ('');
    setCat(null);
    setTalle(null);
    setSoloOfertas(false);
    setEnvio(false);
    setOrden('rel');
    router.setParams({ cat: undefined, filtro: undefined });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper }} edges={['top', 'left', 'right']}>
      <View style={{ paddingHorizontal: space(5), paddingTop: space(2) }}>
        <T v="title" style={{ marginBottom: space(3) }}>Buscar</T>
        <Buscador value={q} onChange={setQ} onSubmit={() => s.buscar(q)} />
      </View>

      {activo ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ paddingHorizontal: space(5), gap: space(2), paddingVertical: space(3) }}>
          <Chip label="Limpiar" icon="close" onPress={limpiar} />
          {cat ? <Chip label={CATS.find((c) => c.id === cat)?.label ?? ''} on onPress={() => setCat(null)} icon="close" /> : null}
          <Chip label="Ofertas" on={soloOfertas} onPress={() => setSoloOfertas(!soloOfertas)} />
          <Chip label="Envío gratis" on={envio} onPress={() => setEnvio(!envio)} />
          {TALLES.map((t) => <Chip key={t} label={`Talle ${t}`} on={talle === t} onPress={() => setTalle(talle === t ? null : t)} />)}
        </ScrollView>
      ) : null}

      <ScrollView contentContainerStyle={{ paddingHorizontal: space(5), paddingBottom: 130 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {activo ? (
          <>
            <View style={st.barraOrden}>
              <T v="strong" style={{ fontSize: 14 }}>{resultados.length} {resultados.length === 1 ? 'resultado' : 'resultados'}</T>
              <Pressable
                onPress={() => {
                  tap();
                  const i = ORDEN.findIndex((o) => o.k === orden);
                  setOrden(ORDEN[(i + 1) % ORDEN.length].k);
                }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
              >
                <Icon name="swap-vertical" size={16} color={colors.cobalto} />
                <T v="strong" color={colors.cobalto} style={{ fontSize: 14 }}>{ORDEN.find((o) => o.k === orden)?.label}</T>
              </Pressable>
            </View>
            {resultados.length ? (
              <Grilla items={resultados} ancho={ancho} />
            ) : (
              <View style={st.vacio}>
                <Icon name="search" size={40} color={colors.muted} />
                <T v="h" center style={{ marginTop: space(3) }}>No encontramos nada</T>
                <T v="small" center style={{ marginTop: 4 }}>Probá con otra palabra o sacá algún filtro.</T>
              </View>
            )}
          </>
        ) : (
          <>
            {s.busquedas.length ? (
              <>
                <View style={st.head}>
                  <T v="h">Búsquedas recientes</T>
                  <Pressable onPress={() => { tap(); s.borrarBusquedas(); }} hitSlop={8}>
                    <T v="strong" color={colors.cobalto} style={{ fontSize: 14 }}>Borrar</T>
                  </Pressable>
                </View>
                {s.busquedas.map((b) => (
                  <Pressable key={b} onPress={() => setQ(b)} style={st.reciente}>
                    <Icon name="time-outline" size={18} color={colors.muted} />
                    <T v="body" style={{ flex: 1 }}>{b}</T>
                    <Icon name="arrow-up-outline" size={16} color={colors.muted} style={{ transform: [{ rotate: '-45deg' }] }} />
                  </Pressable>
                ))}
              </>
            ) : null}

            <View style={st.head}>
              <T v="h">Lo que más se busca</T>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(2) }}>
              {POPULARES.map((p) => (
                <Chip key={p} label={p} icon="trending-up" onPress={() => { setQ(p); s.buscar(p); }} />
              ))}
            </View>

            <View style={st.head}>
              <T v="h">Categorías</T>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(3) }}>
              {CATS.map((c) => {
                const foto = PRODUCTOS.find((p) => p.cat === c.id)?.foto;
                const n = PRODUCTOS.filter((p) => p.cat === c.id).length;
                return (
                  <Pressable key={c.id} onPress={() => { tap(); setCat(c.id); }} style={[st.cat, { width: (ancho - space(3)) / 2, backgroundColor: c.bg }]}>
                    <View style={{ flex: 1, padding: space(3) }}>
                      <T v="strong" numberOfLines={1}>{c.label}</T>
                      <T v="tiny" style={{ marginTop: 2 }}>{n} {n === 1 ? 'prenda' : 'prendas'}</T>
                    </View>
                    {foto ? <Image source={foto} style={st.catFoto} /> : null}
                  </Pressable>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Chip({ label, on, onPress, icon }: { label: string; on?: boolean; onPress: () => void; icon?: React.ComponentProps<typeof Icon>['name'] }) {
  return (
    <Pressable onPress={() => { tap(); onPress(); }} style={[st.chip, on && { backgroundColor: colors.ink, borderColor: colors.ink }]}>
      {icon ? <Icon name={icon} size={14} color={on ? '#fff' : colors.ink} /> : null}
      <Text style={[st.chipText, on && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

const st = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#fff', borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 8 },
  chipText: { fontFamily: fonts.bodyBold, fontSize: 13.5, color: colors.ink },
  barraOrden: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space(4) },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: space(6), marginBottom: space(3) },
  reciente: { flexDirection: 'row', alignItems: 'center', gap: space(3), paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.line },
  cat: { height: 92, borderRadius: radius.md, overflow: 'hidden', flexDirection: 'row', ...sombra },
  catFoto: { width: 58, height: 92 },
  vacio: { alignItems: 'center', paddingVertical: space(12) },
});
