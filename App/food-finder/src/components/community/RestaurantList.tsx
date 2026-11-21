import RestaurantRow from "@/components/community/RestaurantRow";
import EmptyState from "@/components/common/EmptyState";
import SectionHeader from "@/components/common/SectionHeader";
import SeeAllButton from "@/components/common/SeeAllButton";
import { COLORS, FONTS, FONT_SIZE, SPACING } from "@/constants/theme";
import { memberColor } from "@/utils/graphLayout";
import type { GraphRestaurant } from "@/utils/networkGraph";
import { StyleSheet, Text, View } from "react-native";

type Props = {
  restaurants: GraphRestaurant[];
  // Couleur de chaque membre (identifiant → couleur), la même que dans le graphe
  colors: Map<string, string>;
  onRestaurantPress: (restaurant: GraphRestaurant) => void;
  // Aperçu : n'affiche que les `limit` premiers + un lien vers la page complète
  limit?: number;
  onSeeAll?: () => void;
};

// Section "Restaurants" de la communauté : titre, explication, lignes
export default function RestaurantList({ restaurants, colors, onRestaurantPress, limit, onSeeAll }: Props) {
  const visible = limit === undefined ? restaurants : restaurants.slice(0, limit);
  const hasMore = visible.length < restaurants.length;
  return (
    <View style={styles.section}>
      <SectionHeader
        title="Restaurants"
        count={restaurants.length}
        actionLabel={hasMore && onSeeAll ? "See all" : undefined}
        onAction={onSeeAll}
      />
      <Text style={styles.hint}>
        &quot;In common&quot; = recommended by at least 2 people on this Wi-Fi.
      </Text>
      {restaurants.length === 0 ? (
        <EmptyState
          icon="restaurant-outline"
          title="No restaurants yet"
          message="Recommendations shared on this Wi-Fi will appear here."
        />
      ) : (
        visible.map((restaurant) => (
          <RestaurantRow
            key={restaurant.restaurantId}
            restaurant={restaurant}
            color={colors.get(restaurant.recommendedBy[0]?.id ?? "") ?? memberColor(0)}
            onPress={() => onRestaurantPress(restaurant)}
          />
        ))
      )}
      {hasMore && onSeeAll ? (
        <SeeAllButton label={`See all ${restaurants.length} restaurants`} onPress={onSeeAll} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: SPACING.xs },
  hint: { color: COLORS.textMuted, fontFamily: FONTS.regular, fontSize: FONT_SIZE.caption },
});
