import AppHeader from "@/components/common/AppHeader";
import { PrimaryButton } from "@/components/common/PrimaryButton";
import ScreenContainer from "@/components/common/ScreenContainer";
import { AuthTextInput } from "@/components/auth/AuthTextInput";
import { useToast } from "@/components/feedback/ToastProvider";
import { COLORS, FONTS, FONT_SIZE, SPACING } from "@/constants/theme";
import { sendPasswordReset } from "@/services/authService";
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

export default function ForgotPasswordScreen() {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleReset() {
    setLoading(true);
    const error = await sendPasswordReset(email);
    setLoading(false);
    if (error) {
      toast.show(error, "error");
      return;
    }
    toast.show("Check your email for a reset link.", "success");
    router.back();
  }

  return (
    // Bug corrigé : cet écran n'avait ni en-tête ni bouton retour
    <ScreenContainer header={<AppHeader title="Reset password" showBack />}>
      <Text style={styles.intro}>Enter your email. We will send you a link to choose a new password.</Text>
      <View style={styles.form}>
        <AuthTextInput
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          textContentType="emailAddress"
        />
        <PrimaryButton label="Send reset link" onPress={handleReset} isLoading={loading} disabled={!email.trim()} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  intro: { fontFamily: FONTS.regular, color: COLORS.textMuted, fontSize: FONT_SIZE.body, lineHeight: 21 },
  form: { gap: SPACING.small },
});
