import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Share, StyleSheet, Switch, TextInput, View } from 'react-native';
import { Tag } from '../../components/Logo';
import { Button, Icon, IconName, Pill, Screen, Sticker, T, tap, useToast } from '../../components/ui';
import { pesos } from '../../lib/catalogo';
import { LIMITE_GRATIS, useStore } from '../../lib/store';
import { colors, fonts, radius, space } from '../../lib/theme';

const METAS = [50000, 100000, 150000, 300000, 500000];

export default function Perfil() {
  const s = useStore();
  const toast = useToast();
  const [avisos, setAvisos] = useState(true);
  const [borrar, setBorrar] = useState(false);
  const vendidas = s.publicaciones.filter((p) => p.status === 'vendida').length;
  const codigo = 'REVENDE-' + (s.nombre.split(' ')[0] || 'AMIGO').toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').slice(0, 10);

  const invitar = async () => {
    try {
      await Share.share({ message: `Estoy vendiendo lo que no uso con Revendé: le sacás una foto y la IA te arma la publicación. Usá mi código ${codigo} y los dos tenemos 1 mes de Pro gratis.` });
    } catch {}
  };
  const siguienteMeta = () => s.setPerfil({ meta: METAS[(METAS.indexOf(s.meta) + 1) % METAS.length] });

  return (
    <Screen edges={['top', 'left', 'right']}>
      <View style={st.head}>
        <View style={st.avatar}>
          <T v="display" color="#fff">{(s.nombre.trim()[0] ?? 'R').toUpperCase()}</T>
        </View>
        <View style={{ flex: 1 }}>
          <TextInput value={s.nombre} onChangeText={(t) => s.setPerfil({ nombre: t })} placeholder="Tu nombre" placeholderTextColor={colors.placeholder} style={st.nombre} />
          <T v="small">{vendidas} {vendidas === 1 ? 'venta' : 'ventas'} y {s.publicaciones.length} {s.publicaciones.length === 1 ? 'publicación' : 'publicaciones'}</T>
        </View>
      </View>

      {/* Plan */}
      {s.plan === 'pro' ? (
        <Sticker bg={colors.ink} shadow={colors.limon}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(3) }}>
            <Icon name="flash" size={26} color={colors.limon} />
            <View style={{ flex: 1 }}>
              <T v="h" color="#fff">Revendé Pro</T>
              <T v="small" color={colors.onDark}>Publicaciones ilimitadas y sin marca.</T>
            </View>
            <Pill text="ACTIVO" bg={colors.limon} fg={colors.ink} />
          </View>
        </Sticker>
      ) : (
        <Sticker bg="#fff" onPress={() => router.push('/pro')}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(3) }}>
            <View style={st.planIcon}><Icon name="flash-outline" size={22} color={colors.ink} /></View>
            <View style={{ flex: 1 }}>
              <T v="h">Plan gratis</T>
              <T v="small">Te quedan {s.quedanGratis} de {LIMITE_GRATIS} este mes</T>
            </View>
            <Pill text="Pasate a Pro" bg={colors.tomate} fg="#fff" />
          </View>
        </Sticker>
      )}

      {/* Invitar */}
      <View style={st.invitar}>
        <View style={st.invitarTag}><Tag size={96} color={colors.limonDark} stroke={colors.limonDark} hole={colors.limon} /></View>
        <T v="title">Invitá y ganá{'\n'}1 mes de Pro</T>
        <T v="small" color={colors.ink2} style={{ marginTop: 6, maxWidth: '75%' }}>Por cada amigo que publique algo con tu código, los dos tienen un mes gratis.</T>
        <Pressable
          onPress={async () => { tap(); await Clipboard.setStringAsync(codigo); toast.show('Código copiado'); }}
          style={st.codigo}
          accessibilityRole="button"
        >
          <T v="strong" style={{ fontFamily: fonts.bodyBlack, letterSpacing: 1 }}>{codigo}</T>
          <Icon name="copy-outline" size={18} color={colors.ink} />
        </Pressable>
        <Button title="Invitar amigos" icon="share-social" variant="dark" onPress={invitar} />
      </View>

      {/* Ajustes */}
      <T v="h" style={{ marginTop: space(7), marginBottom: space(3) }}>Ajustes</T>
      <View style={st.lista}>
        <Item icon="flag-outline" t="Meta del mes" valor={pesos(s.meta)} onPress={siguienteMeta} />
        <Item icon="notifications-outline" t="Avisarme cuando conviene bajar el precio" derecha={<Switch value={avisos} onValueChange={setAvisos} trackColor={{ true: colors.ok, false: colors.disabledEdge }} />} />
        <Item icon="sparkles-outline" t="Ver la bienvenida de nuevo" onPress={() => { s.setPerfil({ bienvenida: false }); router.replace('/bienvenida'); }} />
        <Item icon="help-circle-outline" t="Ayuda" onPress={() => toast.show('Pronto: ayuda por WhatsApp.')} />
        <Item
          icon="trash-outline"
          t={borrar ? 'Tocá de nuevo para borrar todo' : 'Borrar todos mis datos'}
          peligro
          ultimo
          onPress={() => {
            if (!borrar) return setBorrar(true);
            s.resetAll();
            router.replace('/bienvenida');
          }}
        />
      </View>
      <T v="tiny" center style={{ marginTop: space(6) }}>Revendé v0.3, prototipo</T>
      {toast.node}
    </Screen>
  );
}

function Item({ icon, t, valor, derecha, onPress, peligro, ultimo }: { icon: IconName; t: string; valor?: string; derecha?: React.ReactNode; onPress?: () => void; peligro?: boolean; ultimo?: boolean }) {
  return (
    <Pressable onPress={onPress ? () => { tap(); onPress(); } : undefined} style={[st.item, !ultimo && { borderBottomWidth: 1, borderBottomColor: colors.line }]} accessibilityRole={onPress ? 'button' : undefined}>
      <Icon name={icon} size={21} color={peligro ? colors.tomateDark : colors.ink} />
      <T v="strong" color={peligro ? colors.tomateDark : colors.ink} style={{ flex: 1, fontSize: 15 }}>{t}</T>
      {valor ? <T v="strong" color={colors.muted} style={{ fontSize: 15 }}>{valor}</T> : null}
      {derecha ?? (onPress && !peligro ? <Icon name="chevron-forward" size={18} color={colors.muted} /> : null)}
    </Pressable>
  );
}

const st = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space(4), marginBottom: space(6) },
  avatar: { width: 76, height: 76, borderRadius: 38, backgroundColor: colors.tomate, borderWidth: 3, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  nombre: { fontFamily: fonts.display, fontSize: 24, color: colors.ink, paddingVertical: 2 },
  planIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.limon, borderWidth: 2, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  invitar: { backgroundColor: colors.limon, borderRadius: radius.lg, borderWidth: 2, borderColor: colors.ink, padding: space(5), marginTop: space(3), overflow: 'hidden' },
  invitarTag: { position: 'absolute', right: -8, top: -22, transform: [{ rotate: '16deg' }] },
  codigo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fff', borderWidth: 2, borderColor: colors.ink, borderStyle: 'dashed', borderRadius: radius.sm, paddingHorizontal: 14, paddingVertical: 12, marginTop: space(4) },
  lista: { backgroundColor: '#fff', borderRadius: radius.md, borderWidth: 2, borderColor: colors.line },
  item: { flexDirection: 'row', alignItems: 'center', gap: space(3), paddingHorizontal: space(4), paddingVertical: space(4) },
});
