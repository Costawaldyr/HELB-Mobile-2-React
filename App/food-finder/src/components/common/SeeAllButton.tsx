import { COLORS, FONTS, FONT_SIZE, RADIUS, SPACING } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text } from "react-native";

type Props = { label: string; onPress: () => void };

// Bouton en bas d'un aperçu de liste : "See all 53 members ›"
export default function SeeAllButton({ label, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Text style={styles.label}>{label}</Text>
      <Ionicons name="chevron-forward" size={16} color={COLORS.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.button,
    flexDirection: "row",
    gap: 4,
    justifyContent: "center",
    marginTop: SPACING.xs,
    paddingVertical: 12,
  },
  pressed: { opacity: 0.6 },
  label: { color: COLORS.primary, fontFamily: FONTS.semibold, fontSize: FONT_SIZE.small },
});
