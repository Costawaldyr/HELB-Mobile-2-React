import { COLORS, FONT_SIZE } from "@/constants/theme";
import { StyleSheet, Text, View } from "react-native";

type Props = {
  title: string;
  subtitle?: string;
};

// Titre + phrase d'explication en haut des écrans (Add, My recommendations, Profile)
export default function ScreenHeader({ title, subtitle }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 4,
  },
  title: {
    color: COLORS.text,
    fontSize: FONT_SIZE.title,
    fontWeight: "800",
  },
  subtitle: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.body,
    lineHeight: 21,
  },
});
