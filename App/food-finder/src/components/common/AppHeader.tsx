import { COLORS, FONTS, FONT_SIZE, LAYOUT, SPACING } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import type { ComponentProps, ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  title: string;
  // Affiche une flèche de retour à gauche (écrans de la pile : détail, communauté…)
  showBack?: boolean;
  // Élément à gauche à la place du titre seul (ex. logo de l'accueil)
  left?: ReactNode;
  // Boutons d'action à droite (notifications, réglages…)
  right?: ReactNode;
};

// En-tête commun à toutes les pages : fixe en haut, séparé du contenu par une ligne fine
export default function AppHeader({ title, showBack = false, left, right }: Props) {
  return (
    <View style={styles.bar}>
      {showBack ? (
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={8}
          style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
        >
          <Ionicons name="chevron-back" size={26} color={COLORS.text} />
        </Pressable>
      ) : null}

      <View style={styles.titleArea}>
        {left}
        <Text
          style={[styles.title, showBack && styles.titleWithBack]}
          numberOfLines={1}
          accessibilityRole="header"
        >
          {title}
        </Text>
      </View>

      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

// Bouton icône du header (même taille partout : 44 × 44)
export function HeaderIconButton({
  icon,
  label,
  onPress,
  badge,
}: {
  icon: ComponentProps<typeof Ionicons>["name"];
  label: string;
  onPress: () => void;
  badge?: number;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={badge ? `${label}, ${badge} unread` : label}
      style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
    >
      <Ionicons name={icon} size={24} color={COLORS.text} />
      {badge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge > 99 ? "99+" : badge}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    alignItems: "center",
    backgroundColor: COLORS.background,
    borderBottomColor: COLORS.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    height: LAYOUT.headerHeight,
    paddingHorizontal: SPACING.xs,
  },
  titleArea: {
    alignItems: "center",
    flex: 1,
    flexDirection: "row",
    gap: SPACING.small,
    paddingHorizontal: SPACING.small,
  },
  title: { fontFamily: FONTS.heading, color: COLORS.text, flexShrink: 1, fontSize: FONT_SIZE.subtitle + 2 },
  titleWithBack: { fontFamily: FONTS.heading, fontSize: FONT_SIZE.subtitle - 1 },
  right: { alignItems: "center", flexDirection: "row" },
  iconButton: {
    alignItems: "center",
    height: LAYOUT.touchTarget,
    justifyContent: "center",
    width: LAYOUT.touchTarget,
  },
  pressed: { opacity: 0.5 },
  badge: {
    alignItems: "center",
    backgroundColor: COLORS.danger,
    borderColor: COLORS.background,
    borderRadius: 9,
    borderWidth: 1.5,
    height: 18,
    justifyContent: "center",
    minWidth: 18,
    paddingHorizontal: 4,
    position: "absolute",
    right: 6,
    top: 6,
  },
  badgeText: { fontFamily: FONTS.bold, color: COLORS.white, fontSize: 10 },
});
