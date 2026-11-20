import { COLORS, SPACING } from "@/constants/theme";
import { StyleSheet, Text, View } from "react-native";

interface Props {
  description: string;
}

export default function RecommendationDescription({ description }: Props) {
  const hasDescription = description.trim().length > 0;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>À propos</Text>
      <Text style={styles.body}>
        {hasDescription
          ? description.trim()
          : "Aucune description n’a été ajoutée pour cette recommandation."}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.large,
    marginBottom: SPACING.large,
  },
  title: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: "700",
    marginBottom: SPACING.small,
  },
  body: {
    color: COLORS.textMuted,
    fontSize: 15,
    lineHeight: 23,
  },
});
