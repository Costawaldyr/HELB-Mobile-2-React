import { COLORS, FONTS, FONT_SIZE, LAYOUT, SPACING } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps, ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  icon: ComponentProps<typeof Ionicons>["name"];
  label: string;
  // Valeur affichée à droite (ex. nom du Wi-Fi)
  value?: string;
  onPress: () => void;
  // Action destructive (déconnexion) : texte rouge, pas de flèche
  danger?: boolean;
};

// Ligne de réglage façon iOS / Android : icône, libellé, valeur, flèche, ligne fine dessous
export default function ListRow({ icon, label, value, onPress, danger = false }: Props) {
  const color = danger ? COLORS.danger : COLORS.text;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}, ${value}` : label}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Ionicons name={icon} size={20} color={danger ? COLORS.danger : COLORS.textMuted} />
      <Text style={[styles.label, { color }]}>{label}</Text>
      {value ? <Text style={styles.value} numberOfLines={1}>{value}</Text> : null}
      {danger ? null : <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />}
    </Pressable>
  );
}

// Groupe de lignes avec un petit titre au-dessus
export function ListSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View>
      <Text style={styles.sectionTitle}>{title.toUpperCase()}</Text>
      <View style={styles.section}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: "center",
    borderBottomColor: COLORS.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: SPACING.small,
    minHeight: LAYOUT.touchTarget + 8,
  },
  pressed: { opacity: 0.5 },
  label: { fontFamily: FONTS.regular, flex: 1, fontSize: FONT_SIZE.body },
  value: { fontFamily: FONTS.regular, color: COLORS.textMuted, fontSize: FONT_SIZE.small, maxWidth: "45%" },
  sectionTitle: { fontFamily: FONTS.semibold,
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.caption,
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  section: { borderTopColor: COLORS.border, borderTopWidth: StyleSheet.hairlineWidth },
});
