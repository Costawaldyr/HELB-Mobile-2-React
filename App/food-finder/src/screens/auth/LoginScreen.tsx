import AuthShell from "@/components/auth/AuthShell";
import { AuthTextInput } from "@/components/auth/AuthTextInput";
import { PrimaryButton } from "@/components/common/PrimaryButton";
import { COLORS, FONTS, FONT_SIZE, SPACING } from "@/constants/theme";
import { signIn } from "@/services/authService";
import { useAuthStore } from "@/utils/authStore";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function LoginScreen() {
  const { setShouldCreateAccount } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSignIn() {
    setIsLoading(true);
    setErrorMessage(null);
    const error = await signIn(email, password);
    setIsLoading(false);
    // En cas de succès, onAuthStateChanged met le store à jour et le layout change d'écran
    if (error) setErrorMessage(error);
  }

  function goToRegister() {
    setShouldCreateAccount(true);
    router.push("/register");
  }

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to see what people on your Wi-Fi recommend.">
      <View style={styles.form}>
        <AuthTextInput
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          textContentType="emailAddress"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <AuthTextInput
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          textContentType="password"
          autoCorrect={false}
        />

        <Pressable onPress={() => router.push("/forgot-password")} style={styles.forgot} hitSlop={8}>
          <Text style={styles.link}>Forgot password?</Text>
        </Pressable>

        {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}

        <PrimaryButton label="Sign in" onPress={handleSignIn} isLoading={isLoading} disabled={!email || !password} />

        <Pressable onPress={goToRegister} style={styles.secondary} accessibilityRole="button">
          <Text style={styles.secondaryText}>
            No account yet? <Text style={styles.link}>Create one</Text>
          </Text>
        </Pressable>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  form: { gap: SPACING.small, width: "100%" },
  forgot: { alignSelf: "flex-end" },
  link: { color: COLORS.link, fontFamily: FONTS.semibold, fontSize: FONT_SIZE.small },
  error: { color: COLORS.danger, fontFamily: FONTS.medium, fontSize: FONT_SIZE.small, textAlign: "center" },
  secondary: { alignItems: "center", paddingVertical: SPACING.small },
  secondaryText: { color: COLORS.textMuted, fontFamily: FONTS.regular, fontSize: FONT_SIZE.small },
});
