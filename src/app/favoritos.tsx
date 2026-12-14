import { router } from 'expo-router';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Encabezado, Grilla } from '../components/Mercado';
import { Button, Icon, T } from '../components/ui';
import { PRODUCTOS } from '../lib/mercado';
import { useStore } from '../lib/store';
import { colors, space } from '../lib/theme';

export default function Favoritos() {
  const s = useStore();
  const { width } = useWindowDimensions();
  const items = s.favoritos.map((id) => PRODUCTOS.find((p) => p.id === id)).filter((p) => !!p);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.paper }} edges={['top', 'left', 'right']}>
      <Encabezado titulo="Favoritos" />
      <ScrollView contentContainerStyle={{ padding: space(5), paddingBottom: space(12) }}>
        {items.length ? (
          <>
            <T v="small" style={{ marginBottom: space(4) }}>Te avisamos si alguna baja de precio.</T>
            <Grilla items={items} ancho={Math.min(width, 430) - space(10)} />
          </>
        ) : (
          <View style={{ alignItems: 'center', paddingTop: space(16) }}>
            <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: colors.tomateSoft, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="heart" size={40} color={colors.tomate} />
            </View>
            <T v="title" center style={{ marginTop: space(5) }}>Guardá lo que te gusta</T>
            <T v="small" center style={{ marginTop: space(2), maxWidth: 280 }}>Tocá el corazón en cualquier prenda y la vas a encontrar acá.</T>
            <Button title="Explorar prendas" onPress={() => router.replace('/(tabs)/buscar')} style={{ marginTop: space(6), alignSelf: 'stretch' }} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
