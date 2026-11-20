import { auth } from "@/firebase/firebase";
import { useAuthStore } from "@/utils/authStore";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { onAuthStateChanged } from "firebase/auth";
import { useEffect } from "react";

export default function RootLayout() {
  const { isLoggedIn, isInitializing, logIn, logOut } = useAuthStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) =>
      user ? logIn() : logOut(),
    );
    return unsubscribe;
  }, [logIn, logOut]);

  if (isInitializing) {
    return null;
  }

  return (
    <>
      <StatusBar style="auto" />
      <Stack>
        <Stack.Protected guard={isLoggedIn} redirectTo="/login">
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="(community)" options={{ headerShown: false }} />
          <Stack.Screen name="recommendation/[id]" options={{ headerShown: false }} />
          <Stack.Screen name="network-check" options={{ headerShown: false }} />
        </Stack.Protected>

        <Stack.Protected guard={!isLoggedIn} redirectTo="/">
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </>
  );
}
