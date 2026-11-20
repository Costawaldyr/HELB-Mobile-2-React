import { useAuthStore } from "@/utils/authStore";
import { Ionicons } from "@expo/vector-icons";
import { Stack, router } from "expo-router";
import { Pressable } from "react-native";

export default function AuthLayout() {
  const { shouldCreateAccount } = useAuthStore();

  return (
    <Stack>
      <Stack.Screen
        name="login"
        options={{
          title: "Sign In",
          animationTypeForReplace: "pop",
          headerRight: () => (
            <Pressable
              onPress={() => router.push("/about")}
              style={{ marginRight: 12 }}
            >
              <Ionicons
                name="information-circle-outline"
                size={24}
                color="#000"
              />
            </Pressable>
          ),
        }}
      />

      <Stack.Protected guard={shouldCreateAccount}>
        <Stack.Screen
          name="register"
          options={{
            title: "Sign Up",
            headerShown: true,
          }}
        />
      </Stack.Protected>

      <Stack.Screen
        name="forgot-password"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
}
