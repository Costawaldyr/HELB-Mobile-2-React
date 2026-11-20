import Avatar from "@/components/Avatar";
import { COLORS, SPACING } from "@/constants/theme";
import type { Recommendation } from "@/types/models";
import { ScrollView, StyleSheet, Text, View, Pressable } from "react-native";

type Props = {
  memberName: string;
  photoUrl: string | null;
  recommendations: Recommendation[];
  onRecommendationPress: (recommendation: Recommendation) => void;
};

export default function NetworkRecommendationGraph({
  memberName,
  photoUrl,
  recommendations,
  onRecommendationPress,
}: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.memberNode}>
        <Avatar photoUrl={photoUrl} initial={memberName.slice(0, 1).toUpperCase()} size={42} />
        <Text numberOfLines={1} style={styles.memberName}>{memberName}</Text>
      </View>
      <View style={styles.stem} />
      {recommendations.length === 0 ? (
        <Text style={styles.empty}>Aucune recommandation à afficher dans le graphe.</Text>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.nodes}>
          <View style={styles.branch} />
          {recommendations.map((recommendation) => (
            <Pressable
              key={recommendation.id}
              onPress={() => onRecommendationPress(recommendation)}
              accessibilityRole="button"
              accessibilityLabel={`Ouvrir ${recommendation.restaurantName}`}
              style={({ pressed }) => [styles.node, pressed && styles.pressed]}
            >
              <View style={styles.connector} />
              <View style={styles.dot} />
              <Text numberOfLines={2} style={styles.restaurantName}>{recommendation.restaurantName}</Text>
              <Text style={styles.rating}>★ {recommendation.rating.toFixed(1)}</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", paddingVertical: SPACING.small },
  memberNode: {
    alignItems: "center",
    backgroundColor: COLORS.primaryLight,
    borderRadius: 18,
    gap: 5,
    paddingHorizontal: SPACING.medium,
    paddingVertical: SPACING.small,
  },
  memberName: { color: COLORS.primary, fontSize: 12, fontWeight: "700", maxWidth: 150 },
  stem: { backgroundColor: COLORS.border, height: 20, width: 1 },
  nodes: { alignItems: "flex-start", justifyContent: "center", minWidth: "100%", paddingHorizontal: 8 },
  branch: { backgroundColor: COLORS.border, height: 1, left: 24, position: "absolute", right: 24, top: 12 },
  node: { alignItems: "center", paddingHorizontal: 6, width: 94 },
  connector: { backgroundColor: COLORS.border, height: 12, width: 1 },
  dot: { backgroundColor: COLORS.primary, borderColor: COLORS.white, borderRadius: 8, borderWidth: 2, height: 16, width: 16 },
  restaurantName: { color: COLORS.text, fontSize: 11, fontWeight: "600", marginTop: 6, textAlign: "center" },
  rating: { color: COLORS.textMuted, fontSize: 10, marginTop: 3 },
  empty: { color: COLORS.textMuted, fontSize: 12, paddingBottom: SPACING.small },
  pressed: { opacity: 0.7 },
});
