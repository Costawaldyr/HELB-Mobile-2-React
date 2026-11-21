import { PrimaryButton } from "@/components/common/PrimaryButton";
import { COLORS, FONTS, FONT_SIZE, RADIUS, SPACING } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { StyleSheet, Text, View } from "react-native";

const ICON_SIZE = 34;
const ICON_CIRCLE_SIZE = 72;

type Props = {
  icon: ComponentProps<typeof Ionicons>["name"];
  title: string;
  message: string;
  // Bouton d'action optionnel (ex. "Add a recommendation")
  actionLabel?: string;
  onAction?: () => void;
};

// Écran "rien à afficher" : explique pourquoi c'est vide et propose quoi faire
export default function EmptyState({
  icon,
  title,
  message,
  actionLabel,
  onAction,
}: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <Ionicons name={icon} size={ICON_SIZE} color={COLORS.primary} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction ? (
        <View style={styles.action}>
          <PrimaryButton label={actionLabel} onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingVertical: SPACING.xl,
    gap: SPACING.small,
  },
  iconCircle: {
    alignItems: "center",
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.card,
    height: ICON_CIRCLE_SIZE,
    justifyContent: "center",
    width: ICON_CIRCLE_SIZE,
  },
  title: { fontFamily: FONTS.bold,
    color: COLORS.text,
    fontSize: FONT_SIZE.subtitle,
    marginTop: SPACING.small,
    textAlign: "center",
  },
  message: { fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.body,
    lineHeight: 21,
    maxWidth: 300,
    textAlign: "center",
  },
  action: {
    alignSelf: "stretch",
    marginTop: SPACING.medium,
  },
});
