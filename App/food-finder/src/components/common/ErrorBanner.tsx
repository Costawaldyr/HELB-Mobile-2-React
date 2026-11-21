import { COLORS, FONTS, FONT_SIZE, RADIUS, SPACING } from "@/constants/theme";
import { Pressable, StyleSheet, Text } from "react-native";

type Props = {
  message: string;
  // Si fourni, le bandeau devient cliquable ("Tap to retry")
  onRetry?: () => void;
};

export default function ErrorBanner({ message, onRetry }: Props) {
  return (
    <Pressable
      style={styles.box}
      onPress={onRetry}
      disabled={!onRetry}
      accessibilityRole={onRetry ? "button" : "alert"}
    >
      <Text style={styles.text}>{message}</Text>
      {onRetry ? <Text style={styles.retry}>Tap to retry</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: COLORS.warningBackground,
    borderRadius: RADIUS.card,
    padding: SPACING.medium,
  },
  text: { fontFamily: FONTS.regular,
    color: COLORS.warningText,
    fontSize: FONT_SIZE.body,
  },
  retry: { fontFamily: FONTS.bold,
    color: COLORS.primary,
    fontSize: FONT_SIZE.small,
    marginTop: SPACING.small,
  },
});
