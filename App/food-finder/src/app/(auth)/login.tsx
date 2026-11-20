import { PrimaryButton } from "@/components/Buttons/PrimaryButton";
import { AuthTextInput } from "@/components/TextInput/AuthTextInput";
import { ImageLogo } from "@/constants/MyGlobals";
import { signIn } from "@/services/authService";
import { useAuthStore } from "@/utils/authStore";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function LoginScreen() {
  const { setShouldCreateAccount } = useAuthStore();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSignIn = async () => {
    setIsLoading(true);
    setErrorMessage(null);

    const error = await signIn(email, password);
    setIsLoading(false);

    // En cas de succès, onAuthStateChanged met le store à jour et le layout change d'écran
    if (error) {
      setErrorMessage(error);
    }
  };

  const handleGoogleSignIn = () => {
    alert("Google sign-in is not configured yet");
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { paddingTop: insets.top }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={insets.top + 20}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.brand}>
            <Image source={ImageLogo} style={styles.logo} />
            <Text style={styles.brandSmall}>Food</Text>
            <Text style={styles.brandBig}>Finder</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.title}>Welcome to food Finder</Text>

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
              autoCorrect={false}
            />

            <Pressable onPress={() => router.push("/forgot-password")} style={styles.forgotPassword}>
              <Text style={styles.forgotPasswordText}>Forgot password?</Text>
            </Pressable>

            {errorMessage && <Text style={styles.error}>{errorMessage}</Text>}

            <PrimaryButton
              label="Sign In"
              onPress={handleSignIn}
              isLoading={isLoading}
            />

            <Pressable style={styles.googleButton} onPress={handleGoogleSignIn}>
              <Text style={styles.googleButtonText}>Continue with Google</Text>
            </Pressable>

            <Pressable
              style={styles.secondaryButton}
              onPress={() => {
                setShouldCreateAccount(true);
                router.push("/register");
              }}
            >
              <Text style={styles.secondaryButtonText}>
                I don&apos;t have an account
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#fff",
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingBottom: 24,
  },

  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    paddingHorizontal: 20,
  },

  brand: {
    alignItems: "center",
    marginBottom: 30,
  },

  logo: {
    width: 100,
    height: 100,
    marginBottom: 8,
  },

  brandSmall: {
    fontSize: 20,
    fontWeight: "bold",
  },

  brandBig: {
    fontSize: 30,
    fontWeight: "bold",
  },

  form: {
    width: "100%",
    maxWidth: 420,
    alignItems: "center",
  },

  title: {
    marginBottom: 10,
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },

  error: {
    color: "red",
    marginBottom: 10,
    textAlign: "center",
  },

  googleButton: {
    width: "100%",
    maxWidth: 420,
    height: 48,
    borderRadius: 20,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d1d5db",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },
  googleButtonText: {
    color: "#111827",
    fontWeight: "600",
    fontSize: 14,
  },
  forgotPassword: { alignSelf: "flex-end", marginBottom: 16 },
  forgotPasswordText: { color: "#673AB7", fontSize: 13, fontWeight: "600" },

  secondaryButton: {
    marginTop: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    color: "#2563eb",
    fontWeight: "600",
    fontSize: 14,
  },
});
