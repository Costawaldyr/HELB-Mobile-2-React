import { COLORS, SPACING } from "@/constants/theme";
import { ActivityIndicator, StyleSheet, View } from "react-native";

export default function LoadingState() {
  return (
    <View style={styles.container} accessibilityLabel="Loading">
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingVertical: SPACING.xl,
  },
});
