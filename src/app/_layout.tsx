import { Archivo_500Medium } from "@expo-google-fonts/archivo/500Medium";
import { Archivo_700Bold } from "@expo-google-fonts/archivo/700Bold";
import { Archivo_800ExtraBold } from "@expo-google-fonts/archivo/800ExtraBold";
import { Archivo_900Black } from "@expo-google-fonts/archivo/900Black";
import { PermanentMarker_400Regular } from "@expo-google-fonts/permanent-marker/400Regular";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, View } from "react-native";
import { AuthProvider } from "../lib/auth";
import { DraftProvider } from "../lib/draft";
import { StoreProvider } from "../lib/store";
import { colors } from "../lib/theme";

export default function RootLayout() {
  const [loaded] = useFonts({
    Archivo_500Medium,
    Archivo_700Bold,
    Archivo_800ExtraBold,
    Archivo_900Black,
    PermanentMarker_400Regular,
  });

  if (!loaded)
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.tomate,
        }}
      >
        <ActivityIndicator color="#fff" />
      </View>
    );

  return (
    <AuthProvider>
      <StoreProvider>
        <DraftProvider>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.paper },
              animation: "slide_from_right",
            }}
          >
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="bienvenida" options={{ animation: "fade" }} />
            <Stack.Screen
              name="camara"
              options={{
                animation: "slide_from_bottom",
                contentStyle: { backgroundColor: colors.ink },
              }}
            />
            <Stack.Screen
              name="armando"
              options={{ animation: "fade", gestureEnabled: false }}
            />
            <Stack.Screen
              name="pro"
              options={{ animation: "slide_from_bottom" }}
            />
            <Stack.Screen
              name="comprar/[id]"
              options={{ animation: "slide_from_bottom" }}
            />
            <Stack.Screen name="registro" />
            <Stack.Screen name="login" />
          </Stack>
        </DraftProvider>
      </StoreProvider>
    </AuthProvider>
  );
}
