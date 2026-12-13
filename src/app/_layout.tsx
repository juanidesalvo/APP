import { ArchivoBlack_400Regular } from '@expo-google-fonts/archivo-black/400Regular';
import { Manrope_500Medium } from '@expo-google-fonts/manrope/500Medium';
import { Manrope_700Bold } from '@expo-google-fonts/manrope/700Bold';
import { Manrope_800ExtraBold } from '@expo-google-fonts/manrope/800ExtraBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { DraftProvider } from '../lib/draft';
import { StoreProvider } from '../lib/store';
import { colors } from '../lib/theme';

export default function RootLayout() {
  const [loaded] = useFonts({ ArchivoBlack_400Regular, Manrope_500Medium, Manrope_700Bold, Manrope_800ExtraBold });

  if (!loaded)
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.tomate }}>
        <ActivityIndicator color="#fff" />
      </View>
    );

  return (
    <StoreProvider>
      <DraftProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper }, animation: 'slide_from_right' }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="bienvenida" options={{ animation: 'fade' }} />
          <Stack.Screen name="camara" options={{ animation: 'slide_from_bottom', contentStyle: { backgroundColor: colors.ink } }} />
          <Stack.Screen name="armando" options={{ animation: 'fade', gestureEnabled: false }} />
          <Stack.Screen name="pro" options={{ animation: 'slide_from_bottom' }} />
        </Stack>
      </DraftProvider>
    </StoreProvider>
  );
}
