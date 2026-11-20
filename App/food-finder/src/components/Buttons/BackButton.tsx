import { COLORS, FONT_SIZE } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text } from "react-native";

type Props = { label?: string };

// Retour à l'écran précédent, pour les écrans de la pile qui cachent l'en-tête natif
export function BackButton({ label = "Back" }: Props) {
  return (
    <Pressable
      onPress={() => router.back()}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={10}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Ionicons name="chevron-back" size={22} color={COLORS.primary} />
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { alignItems: "center", alignSelf: "flex-start", flexDirection: "row", gap: 2 },
  label: { color: COLORS.primary, fontSize: FONT_SIZE.body, fontWeight: "600" },
  pressed: { opacity: 0.6 },
});
