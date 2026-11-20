import Rating from "@/components/Rating/Rating";
import { COLORS, RADIUS, SPACING } from "@/constants/theme";
import type { Recommendation } from "@/types/models";
import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

type Props = {
  recommendation: Recommendation;
};

export default function RestaurantHeader({ recommendation }: Props) {
  return (
    <View style={styles.container}>
      <Image
        source={recommendation.imageUrls[0] ? { uri: recommendation.imageUrls[0] } : undefined}
        style={styles.image}
        contentFit="cover"
      />
      <Text style={styles.title}>{recommendation.restaurantName}</Text>
      <View style={styles.ratingRow}>
        <Rating value={recommendation.rating} size={18} />
        <Text style={styles.ratingText}>{recommendation.rating}/5</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.small,
  },
  image: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.card,
    height: 190,
    width: "100%",
  },
  title: {
    color: COLORS.text,
    fontSize: 30,
    fontWeight: "700",
    marginTop: SPACING.small,
  },
  ratingRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: SPACING.small,
  },
  ratingText: {
    color: COLORS.textMuted,
    fontSize: 14,
  },
});
