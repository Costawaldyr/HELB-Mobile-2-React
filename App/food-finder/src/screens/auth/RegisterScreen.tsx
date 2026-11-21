import AuthShell from "@/components/auth/AuthShell";
import { AuthTextInput } from "@/components/auth/AuthTextInput";
import { PrimaryButton } from "@/components/common/PrimaryButton";
import { COLORS, FONTS, FONT_SIZE, SPACING } from "@/constants/theme";
import { signUp } from "@/services/authService";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

export default function RegisterScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSignUp() {
    setIsSubmitting(true);
    setErrorMessage(null);
    const error = await signUp(name, email, password, confirmPassword);
    setIsSubmitting(false);
    // Firebase connecte déjà l'utilisateur : le layout affiche les onglets tout seul
    if (error) setErrorMessage(error);
  }

  return (
    <AuthShell title="Create your account" subtitle="Join the restaurant recommendations of your Wi-Fi community.">
      <View style={styles.form}>
        <AuthTextInput placeholder="Name" value={name} onChangeText={setName} autoCapitalize="words" autoCorrect={false} />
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
          textContentType="newPassword"
          autoCorrect={false}
        />
        <AuthTextInput
          placeholder="Confirm password"
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          textContentType="newPassword"
          autoCorrect={false}
        />

        {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}

        <PrimaryButton label="Create account" onPress={handleSignUp} isLoading={isSubmitting} />
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  form: { gap: SPACING.small, width: "100%" },
  error: { color: COLORS.danger, fontFamily: FONTS.medium, fontSize: FONT_SIZE.small, textAlign: "center" },
});
