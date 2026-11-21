import { COLORS, FONTS, FONT_SIZE, RADIUS } from "@/constants/theme";
import { useRestaurantStats } from "@/hooks/useRestaurantStats";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

type Props = { restaurantId: string };

// "3 reviews · 4.2 avg" : avis de TOUS les utilisateurs pour ce restaurant,
// pas seulement la note de la personne qui a écrit cette recommandation.
export default function RestaurantStatsBadge({ restaurantId }: Props) {
  const stats = useRestaurantStats(restaurantId);

  if (!stats || stats.reviewCount === 0 || stats.averageRating === null) {
    return null;
  }

  const reviewLabel = stats.reviewCount === 1 ? "review" : "reviews";
  return (
    <View
      style={styles.badge}
      accessibilityLabel={`${stats.reviewCount} ${reviewLabel}, average rating ${stats.averageRating} out of 5`}
    >
      <Ionicons name="people-outline" size={13} color={COLORS.primary} />
      <Text style={styles.text}>
        {stats.reviewCount} {reviewLabel} · ★ {stats.averageRating.toFixed(1)} avg
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.chip,
    flexDirection: "row",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  text: { fontFamily: FONTS.bold, color: COLORS.primary, fontSize: FONT_SIZE.caption },
});
