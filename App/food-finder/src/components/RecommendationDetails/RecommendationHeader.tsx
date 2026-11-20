import { COLORS, SPACING } from "@/constants/theme";
import type { RecommendationLocation } from "@/types/models";
import { buildMapsUrl } from "@/utils/maps";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";

interface Props {
  restaurantName: string;
  address: string;
  rating: number;
  location: RecommendationLocation;
}

export default function RecommendationHeader({
  restaurantName,
  address,
  rating,
  location,
}: Props) {
  const mapsUrl = buildMapsUrl(location);

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Retour"
        onPress={() => router.back()}
        hitSlop={12}
        style={styles.backButton}
      >
        <Text style={styles.backArrow}>‹</Text>
        <Text style={styles.backLabel}>Retour</Text>
      </Pressable>

      <View style={styles.rating}>
        <Text style={styles.star}>★</Text>
        <Text style={styles.ratingValue}>{rating.toFixed(1)}</Text>
      </View>

      <Text style={styles.title}>{restaurantName}</Text>

      {mapsUrl ? (
        <Pressable
          onPress={() => Linking.openURL(mapsUrl).catch(() => undefined)}
          accessibilityRole="link"
          accessibilityLabel={`Voir ${address} dans Google Maps`}
          style={styles.addressRow}
        >
          <Ionicons name="location-outline" size={18} color={COLORS.primary} />
          <Text style={styles.address}>{address.trim() || "Voir ce lieu sur la carte"}</Text>
          <Text style={styles.mapLink}>Google Maps</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.large,
    paddingTop: SPACING.small,
    paddingBottom: SPACING.medium,
  },
  backButton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.large,
  },
  backArrow: {
    color: COLORS.primary,
    fontSize: 30,
    lineHeight: 32,
    marginRight: 6,
  },
  backLabel: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: "600",
  },
  rating: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF7E6",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginBottom: SPACING.small,
  },
  star: {
    color: COLORS.star,
    fontSize: 15,
    marginRight: 5,
  },
  ratingValue: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "700",
  },
  title: {
    color: COLORS.text,
    fontSize: 27,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 8,
  },
  address: {
    color: COLORS.textMuted,
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  mapLink: { color: COLORS.primary, fontSize: 12, fontWeight: "700" },
});
