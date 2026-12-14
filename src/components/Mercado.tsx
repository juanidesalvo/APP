import { router } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { pesos } from '../lib/catalogo';
import { descuento, Producto, vendedor, Vendedor } from '../lib/mercado';
import { useStore } from '../lib/store';
import { colors, fonts, radius, space } from '../lib/theme';
import { Icon, IconName, T, tap } from './ui';

/** Botón de me gusta, con el número opcional. */
export function Corazon({ id, size = 18, flotante = true, n }: { id: string; size?: number; flotante?: boolean; n?: number }) {
  const s = useStore();
  const on = s.favoritos.includes(id);
  return (
    <Pressable
      hitSlop={10}
      onPress={() => {
        tap();
        s.toggleFav(id);
      }}
      accessibilityRole="button"
      accessibilityLabel={on ? 'Quitar de favoritos' : 'Agregar a favoritos'}
      style={flotante ? st.corazon : { flexDirection: 'row', alignItems: 'center', gap: 4 }}
    >
      <Icon name={on ? 'heart' : 'heart-outline'} size={size} color={on ? colors.tomate : colors.ink} />
      {n !== undefined ? <Text style={st.likes}>{n + (on ? 1 : 0)}</Text> : null}
    </Pressable>
  );
}

/** Tarjeta de producto para grillas y carruseles. */
export function ProductCard({ p, ancho }: { p: Producto; ancho: number }) {
  const off = descuento(p);
  return (
    <Pressable
      onPress={() => {
        tap();
        router.push({ pathname: '/producto/[id]', params: { id: p.id } });
      }}
      style={({ pressed }) => [{ width: ancho }, pressed && { opacity: 0.85 }]}
      accessibilityRole="button"
      accessibilityLabel={`${p.titulo}, ${pesos(p.precio)}`}
    >
      <View>
        <Image source={p.foto} style={{ width: ancho, height: ancho * 1.3, borderRadius: radius.md, backgroundColor: colors.line }} />
        {off ? (
          <View style={st.off}>
            <Text style={st.offText}>-{off}%</Text>
          </View>
        ) : null}
        <View style={{ position: 'absolute', top: 8, right: 8 }}>
          <Corazon id={p.id} />
        </View>
        {p.envioGratis ? (
          <View style={st.envio}>
            <Icon name="cube" size={12} color={colors.okDark} />
            <Text style={st.envioText}>Envío gratis</Text>
          </View>
        ) : null}
      </View>
      <View style={{ paddingTop: 8, paddingHorizontal: 2, gap: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
          <Text style={st.precio}>{pesos(p.precio)}</Text>
          {p.antes ? <Text style={st.antes}>{pesos(p.antes)}</Text> : null}
        </View>
        <Text style={st.titulo} numberOfLines={1}>{p.titulo}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
          <View style={st.talle}>
            <Text style={st.talleText}>{p.talle}</Text>
          </View>
          <Text style={st.marca} numberOfLines={1}>{p.marca}</Text>
        </View>
      </View>
    </Pressable>
  );
}

/** Grilla de 2 columnas. */
export function Grilla({ items, ancho }: { items: Producto[]; ancho: number }) {
  const col = (ancho - space(3)) / 2;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: space(3), rowGap: space(5) }}>
      {items.map((p) => (
        <ProductCard key={p.id} p={p} ancho={col} />
      ))}
    </View>
  );
}

export function Avatar({ v, size = 40, nombre, color }: { v?: Vendedor; size?: number; nombre?: string; color?: string }) {
  const n = v?.nombre ?? nombre ?? '?';
  const ini = n.split(' ').map((x) => x[0]).slice(0, 2).join('').toUpperCase();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: v?.color ?? color ?? colors.tomate, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontFamily: fonts.bodyBlack, color: '#fff', fontSize: size * 0.38 }}>{ini}</Text>
    </View>
  );
}

export function Estrellas({ n, size = 13 }: { n: number; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 1 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Icon key={i} name={n >= i ? 'star' : n >= i - 0.5 ? 'star-half' : 'star-outline'} size={size} color={colors.sol} />
      ))}
    </View>
  );
}

/** Fila de vendedor: avatar, nombre, estrellas. */
export function VendedorFila({ id, compacto }: { id: string; compacto?: boolean }) {
  const v = vendedor(id);
  return (
    <Pressable onPress={() => { tap(); router.push({ pathname: '/vendedor/[id]', params: { id } }); }} style={{ flexDirection: 'row', alignItems: 'center', gap: space(3) }}>
      <Avatar v={v} size={compacto ? 36 : 48} />
      <View style={{ flex: 1 }}>
        <T v="strong">{v.nombre}</T>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
          <Estrellas n={v.rating} />
          <T v="tiny">{v.rating.toFixed(1)} ({v.resenas})</T>
        </View>
      </View>
      <Icon name="chevron-forward" size={18} color={colors.muted} />
    </Pressable>
  );
}

/** Buscador. Si tiene onPress, es solo un botón que lleva a Buscar. */
export function Buscador({ value, onChange, onSubmit, onPress, autoFocus }: { value?: string; onChange?: (t: string) => void; onSubmit?: () => void; onPress?: () => void; autoFocus?: boolean }) {
  if (onPress)
    return (
      <Pressable onPress={() => { tap(); onPress(); }} style={st.buscador} accessibilityRole="search" accessibilityLabel="Buscar">
        <Icon name="search" size={20} color={colors.muted} />
        <Text style={st.buscadorPh}>Buscá ropa, marcas, talles…</Text>
      </Pressable>
    );
  return (
    <View style={st.buscador}>
      <Icon name="search" size={20} color={colors.muted} />
      <TextInput
        value={value}
        onChangeText={onChange}
        onSubmitEditing={onSubmit}
        placeholder="Buscá ropa, marcas, talles…"
        placeholderTextColor={colors.placeholder}
        style={st.buscadorInput}
        returnKeyType="search"
        autoFocus={autoFocus}
      />
      {value ? (
        <Pressable onPress={() => onChange?.('')} hitSlop={8} accessibilityLabel="Borrar búsqueda">
          <Icon name="close-circle" size={20} color={colors.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function Seccion({ titulo, accion, onAccion }: { titulo: string; accion?: string; onAccion?: () => void }) {
  return (
    <View style={st.seccion}>
      <T v="h" style={{ fontSize: 19 }}>{titulo}</T>
      {accion ? (
        <Pressable onPress={() => { tap(); onAccion?.(); }} hitSlop={8}>
          <T v="strong" color={colors.cobalto} style={{ fontSize: 14 }}>{accion}</T>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Encabezado simple con volver. */
export function Encabezado({ titulo, derecha }: { titulo: string; derecha?: React.ReactNode }) {
  return (
    <View style={st.encabezado}>
      <Pressable onPress={() => { tap(); if (router.canGoBack()) router.back(); else router.replace('/'); }} hitSlop={10} style={st.volver} accessibilityLabel="Volver">
        <Icon name="chevron-back" size={24} color={colors.ink} />
      </Pressable>
      <T v="h" style={{ flex: 1, textAlign: 'center' }} numberOfLines={1}>{titulo}</T>
      <View style={{ minWidth: 40, alignItems: 'flex-end' }}>{derecha}</View>
    </View>
  );
}

export function ItemMenu({ icon, t, sub, onPress, derecha, color = colors.ink }: { icon: IconName; t: string; sub?: string; onPress?: () => void; derecha?: React.ReactNode; color?: string }) {
  return (
    <Pressable onPress={onPress ? () => { tap(); onPress(); } : undefined} style={({ pressed }) => [st.item, pressed && onPress && { backgroundColor: colors.paper }]}>
      <View style={st.itemIcon}>
        <Icon name={icon} size={20} color={color} />
      </View>
      <View style={{ flex: 1 }}>
        <T v="strong" color={color} style={{ fontSize: 15 }}>{t}</T>
        {sub ? <T v="small" style={{ fontSize: 13 }}>{sub}</T> : null}
      </View>
      {derecha ?? (onPress ? <Icon name="chevron-forward" size={18} color={colors.muted} /> : null)}
    </Pressable>
  );
}

const st = StyleSheet.create({
  corazon: { width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.94)', alignItems: 'center', justifyContent: 'center' },
  likes: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.ink },
  off: { position: 'absolute', top: 8, left: 8, backgroundColor: colors.tomate, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 3 },
  offText: { fontFamily: fonts.bodyBlack, fontSize: 12, color: '#fff' },
  envio: { position: 'absolute', bottom: 8, left: 8, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.okSoft, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 3 },
  envioText: { fontFamily: fonts.bodyBold, fontSize: 11, color: colors.okDark },
  precio: { fontFamily: fonts.bodyBlack, fontSize: 17, color: colors.ink },
  antes: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, textDecorationLine: 'line-through' },
  titulo: { fontFamily: fonts.body, fontSize: 14, color: colors.ink2 },
  talle: { borderWidth: 1.5, borderColor: colors.line, borderRadius: 6, paddingHorizontal: 5, paddingVertical: 1 },
  talleText: { fontFamily: fonts.bodyBold, fontSize: 11, color: colors.ink },
  marca: { fontFamily: fonts.body, fontSize: 12.5, color: colors.muted, flex: 1 },
  buscador: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderRadius: radius.pill, paddingHorizontal: 16, height: 48, borderWidth: 1.5, borderColor: colors.line },
  buscadorPh: { fontFamily: fonts.body, fontSize: 15, color: colors.placeholder },
  buscadorInput: { flex: 1, fontFamily: fonts.body, fontSize: 15, color: colors.ink, height: 46, outlineWidth: 0 },
  seccion: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: space(7), marginBottom: space(3) },
  encabezado: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space(3), height: 52, gap: space(2) },
  volver: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  item: { flexDirection: 'row', alignItems: 'center', gap: space(3), paddingVertical: 13, paddingHorizontal: space(4), backgroundColor: '#fff' },
  itemIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: colors.paper, alignItems: 'center', justifyContent: 'center' },
});
