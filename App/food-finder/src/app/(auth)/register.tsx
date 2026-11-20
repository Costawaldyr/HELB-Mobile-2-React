import { PrimaryButton } from "@/components/Buttons/PrimaryButton";
import { AuthTextInput } from "@/components/TextInput/AuthTextInput";
import { ImageLogo } from "@/constants/MyGlobals";
import { signUp } from "@/services/authService";
import { Image } from "expo-image";
import { useState } from "react";

import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignUp = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);

    const error = await signUp(name, email, password, confirmPassword);

    setIsSubmitting(false);

    // Firebase connecte déjà l'utilisateur : le layout affiche les onglets tout seul
    if (error) {
      setErrorMessage(error);
    }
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
            <Text style={styles.title}>Create your account</Text>

            <AuthTextInput
              placeholder="Name"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              autoCorrect={false}
            />

            <AuthTextInput
              style={styles.input}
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

            <AuthTextInput
              placeholder="Confirm password"
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              autoCorrect={false}
            />

            {errorMessage && <Text style={styles.error}>{errorMessage}</Text>}

            <PrimaryButton
              label="Sign Up"
              onPress={handleSignUp}
              isLoading={isSubmitting}
            />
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
  input: {
    width: "100%",
    maxWidth: 420,
    height: 48,
    borderWidth: 1,
    borderColor: "rgba(158, 126, 126, 0.65)",
    borderRadius: 20,
    backgroundColor: "rgba(192, 166, 166, 0.28)",
    paddingHorizontal: 14,
    marginVertical: 6,
    color: "#000",
  },
  error: {
    color: "red",
    marginBottom: 10,
    textAlign: "center",
  },
});
