import { COLORS, FONTS, FONT_SIZE, RADIUS, SPACING } from "@/constants/theme";
import type { RecommendationLocation } from "@/types/models";
import { buildMapsUrl } from "@/utils/maps";
import { Ionicons } from "@expo/vector-icons";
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
      <View style={styles.rating}>
        <Text style={styles.star}>★</Text>
        <Text style={styles.ratingValue}>{rating.toFixed(1)}</Text>
      </View>

      <Text style={styles.title}>{restaurantName}</Text>

      {mapsUrl ? (
        <Pressable
          onPress={() => Linking.openURL(mapsUrl).catch(() => undefined)}
          accessibilityRole="link"
          accessibilityLabel={`Open ${address} in Maps`}
          style={styles.addressRow}
        >
          <Ionicons name="location-outline" size={18} color={COLORS.primary} />
          <Text style={styles.address}>{address.trim() || "See this place on the map"}</Text>
          <Text style={styles.mapLink}>Google Maps</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.medium,
    paddingTop: SPACING.medium,
    paddingBottom: SPACING.medium,
  },
  rating: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.chip,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginBottom: SPACING.small,
  },
  star: { fontFamily: FONTS.regular,
    color: COLORS.star,
    fontSize: 15,
    marginRight: 5,
  },
  ratingValue: { fontFamily: FONTS.bold,
    color: COLORS.text,
    fontSize: 14,
  },
  title: { fontFamily: FONTS.bold,
    color: COLORS.text,
    fontSize: FONT_SIZE.title,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 8,
  },
  address: { fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  mapLink: { fontFamily: FONTS.bold, color: COLORS.primary, fontSize: 12 },
});
