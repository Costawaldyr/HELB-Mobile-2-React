import { COLORS, FONTS, FONT_SIZE } from "@/constants/theme";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  title: string;
  // Nombre affiché à côté du titre, ex. "Restaurants 4"
  count?: number;
  actionLabel?: string;
  onAction?: () => void;
};

// Titre de section : remplace les cartes pour structurer la page (titre + lien "See all")
export default function SectionHeader({ title, count, actionLabel, onAction }: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.title} accessibilityRole="header">
        {title}
        {count !== undefined ? <Text style={styles.count}>  {count}</Text> : null}
      </Text>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} hitSlop={10} accessibilityRole="button">
          <Text style={styles.action}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" },
  title: { fontFamily: FONTS.heading, color: COLORS.text, fontSize: FONT_SIZE.subtitle },
  count: { color: COLORS.textMuted, fontFamily: FONTS.medium },
  action: { fontFamily: FONTS.semibold, color: COLORS.primary, fontSize: FONT_SIZE.small },
});
