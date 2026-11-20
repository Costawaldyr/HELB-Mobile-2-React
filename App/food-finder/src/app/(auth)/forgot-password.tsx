import { PrimaryButton } from "@/components/Buttons/PrimaryButton";
import { AuthTextInput } from "@/components/TextInput/AuthTextInput";
import ScreenContainer from "@/components/ScreenContainer";
import ScreenHeader from "@/components/ScreenHeader";
import { sendPasswordReset } from "@/services/authService";
import { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  async function handleReset() {
    setLoading(true);
    const error = await sendPasswordReset(email);
    setLoading(false);
    if (error) Alert.alert("Password reset", error);
    else Alert.alert("Password reset", "Check your email for a reset link.");
  }
  return (
    <ScreenContainer>
      <ScreenHeader title="Forgot password" subtitle="We will send you a reset link." />
      <View style={styles.form}>
        <AuthTextInput placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <PrimaryButton label="Send reset link" onPress={handleReset} isLoading={loading} />
      </View>
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({ form: { gap: 12 } });
