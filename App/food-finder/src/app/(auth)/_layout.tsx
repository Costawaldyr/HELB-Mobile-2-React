import { COLORS, FONTS } from "@/constants/theme";
import { useAuthStore } from "@/utils/authStore";
import { Ionicons } from "@expo/vector-icons";
import { Stack, router } from "expo-router";
import { Pressable } from "react-native";

// En-têtes natifs sobres pour les écrans de connexion (même style que AppHeader)
const HEADER_OPTIONS = {
  headerShadowVisible: false,
  headerTintColor: COLORS.text,
  headerTitleStyle: { fontFamily: FONTS.semibold },
  headerStyle: { backgroundColor: COLORS.background },
  headerBackTitle: "Back",
};

export default function AuthLayout() {
  const { shouldCreateAccount } = useAuthStore();

  return (
    <Stack screenOptions={HEADER_OPTIONS}>
      <Stack.Screen
        name="login"
        options={{
          title: "Sign in",
          animationTypeForReplace: "pop",
          headerRight: () => (
            <Pressable
              onPress={() => router.push("/about")}
              accessibilityRole="button"
              accessibilityLabel="About FoodFinder"
              hitSlop={10}
            >
              <Ionicons name="information-circle-outline" size={24} color={COLORS.text} />
            </Pressable>
          ),
        }}
      />

      <Stack.Protected guard={shouldCreateAccount}>
        <Stack.Screen name="register" options={{ title: "Create account" }} />
      </Stack.Protected>

      {/* AppHeader dans l'écran gère le titre et le retour */}
      <Stack.Screen name="forgot-password" options={{ headerShown: false }} />
    </Stack>
  );
}
