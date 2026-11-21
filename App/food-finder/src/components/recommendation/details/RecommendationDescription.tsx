import { COLORS, FONTS, SPACING } from "@/constants/theme";
import { StyleSheet, Text, View } from "react-native";
import EmojiText from "@/components/common/EmojiText";

interface Props {
  description: string;
}

export default function RecommendationDescription({ description }: Props) {
  const hasDescription = description.trim().length > 0;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>About</Text>
      <EmojiText style={styles.body}>
        {hasDescription ? description.trim() : "No description was added to this recommendation."}
      </EmojiText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.large,
    marginBottom: SPACING.large,
  },
  title: { fontFamily: FONTS.bold,
    color: COLORS.text,
    fontSize: 19,
    marginBottom: SPACING.small,
  },
  body: { fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    fontSize: 15,
    lineHeight: 23,
  },
});
