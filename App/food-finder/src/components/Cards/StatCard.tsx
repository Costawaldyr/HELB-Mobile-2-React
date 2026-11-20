import { COLORS, FONT_SIZE, RADIUS, SHADOWS, SPACING } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { StyleSheet, Text, View } from "react-native";

type Props = {
  icon: ComponentProps<typeof Ionicons>["name"];
  value: string;
  label: string;
};

// Petite tuile chiffre + légende (profil : nombre de recommandations, note moyenne)
export default function StatCard({ icon, value, label }: Props) {
  return (
    <View style={styles.card} accessibilityLabel={`${label}: ${value}`}>
      <Ionicons name={icon} size={22} color={COLORS.primary} />
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: "center",
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    flex: 1,
    gap: 2,
    paddingVertical: SPACING.medium,
    ...SHADOWS.card,
  },
  value: {
    color: COLORS.text,
    fontSize: FONT_SIZE.title,
    fontWeight: "800",
  },
  label: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.small,
  },
});
