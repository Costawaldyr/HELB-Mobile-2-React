import { ToastProvider } from "@/components/feedback/ToastProvider";
import { configureForegroundNotifications } from "@/services/pushService";
import { auth } from "@/firebase/firebase";
import { useAuthStore } from "@/utils/authStore";
import {
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
} from "@expo-google-fonts/montserrat";
import { PTSans_700Bold } from "@expo-google-fonts/pt-sans";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { onAuthStateChanged } from "firebase/auth";
import { useEffect } from "react";

// L'écran de démarrage reste affiché tant que les polices HELB ne sont pas chargées
// (doc : https://docs.expo.dev/develop/user-interface/fonts/)
SplashScreen.preventAutoHideAsync().catch(() => undefined);
configureForegroundNotifications();

export default function RootLayout() {
  const { isLoggedIn, isInitializing, logIn, logOut } = useAuthStore();
  const [fontsLoaded, fontError] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
    PTSans_700Bold,
  });
  // En cas d'erreur de police, on affiche quand même l'app (police système)
  const fontsReady = fontsLoaded || Boolean(fontError);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) =>
      user ? logIn() : logOut(),
    );
    return unsubscribe;
  }, [logIn, logOut]);

  useEffect(() => {
    if (fontsReady && !isInitializing) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [fontsReady, isInitializing]);

  if (isInitializing || !fontsReady) {
    return null;
  }

  return (
    <ToastProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={isLoggedIn} redirectTo="/login">
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="(community)" />
          <Stack.Screen name="recommendation/[id]" />
          <Stack.Screen name="network-check" />
        </Stack.Protected>

        <Stack.Protected guard={!isLoggedIn} redirectTo="/">
          <Stack.Screen name="(auth)" />
        </Stack.Protected>

        {/* Accessible connecté ou non (lien depuis l'écran de connexion) */}
        <Stack.Screen name="about" />
      </Stack>
    </ToastProvider>
  );
}
