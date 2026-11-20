import Rating from "@/components/Rating/Rating";
import RecommendationSocialActions from "@/components/RecommendationSocialActions";
import RestaurantStatsBadge from "@/components/RestaurantStatsBadge";
import { COLORS, FONT_SIZE, RADIUS, SHADOWS, SPACING } from "@/constants/theme";
import type { Recommendation } from "@/types/models";
import { formatRelativeDate } from "@/utils/formatDate";
import { buildMapsUrl } from "@/utils/maps";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  recommendation: Recommendation;
  onPress: () => void;
  // Indique que la recommandation vient d'une communauté Wi-Fi, sans exposer le SSID.
  showNetwork?: boolean;
  // Si fourni, affiche un bouton corbeille
  onDelete?: () => void;
  isLiked?: boolean;
  onLike?: () => void;
};

export default function RecommendationCard({
  recommendation,
  onPress,
  showNetwork = false,
  onDelete,
  isLiked = false,
  onLike,
}: Props) {
  const { restaurantName, rating, description, imageUrls, location, author } =
    recommendation;
  const mapsUrl = buildMapsUrl(location);
  const coverImage = imageUrls[0];

  const openInMaps = () => {
    if (mapsUrl) {
      Linking.openURL(mapsUrl).catch(() => undefined);
    }
  };

  return (
    <View style={styles.card}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${restaurantName}, rated ${rating} out of 5`}
        style={({ pressed }) => [styles.cardContent, pressed && styles.cardPressed]}
      >
      {coverImage ? (
        <View>
          <Image
            source={{ uri: coverImage }}
            style={styles.image}
            contentFit="cover"
          />
          {imageUrls.length > 1 ? (
            <View style={styles.photoCount}>
              <Ionicons name="images-outline" size={13} color={COLORS.white} />
              <Text style={styles.photoCountText}>{imageUrls.length}</Text>
            </View>
          ) : null}
        </View>
      ) : null}

      <View style={styles.header}>
        <Text style={styles.place} numberOfLines={2}>
          {restaurantName}
        </Text>
        <Rating value={rating} />
      </View>

      <RestaurantStatsBadge restaurantId={recommendation.restaurantId} />

      {mapsUrl && location.address ? (
        <Pressable
          onPress={(event) => {
            event.stopPropagation();
            openInMaps();
          }}
          style={styles.addressRow}
          accessibilityRole="link"
          accessibilityLabel={`Open ${location.address} in Maps`}
        >
          <Ionicons name="location-outline" size={16} color={COLORS.primary} />
          <Text style={styles.address} numberOfLines={1}>
            {location.address}
          </Text>
        </Pressable>
      ) : null}

      <Text style={styles.description} numberOfLines={3}>
        {description}
      </Text>
        <View style={styles.meta}>
          <Text style={styles.metaText} numberOfLines={1}>
            {author.name} · {formatRelativeDate(recommendation.createdAt)}
          </Text>
          {showNetwork ? (
            <View style={styles.networkChip}>
              <Ionicons name="wifi" size={12} color={COLORS.primary} />
              <Text style={styles.networkChipText} numberOfLines={1}>
                {recommendation.network.ssid}
              </Text>
            </View>
          ) : null}
        </View>
      </Pressable>

      <View style={styles.footer}>
        <RecommendationSocialActions
          likes={recommendation.likeCount ?? 0}
          comments={recommendation.commentCount ?? 0}
          isLiked={isLiked}
          onLike={onLike}
        />
        {onDelete ? (
          <Pressable
            onPress={onDelete}
            hitSlop={SPACING.small}
            accessibilityRole="button"
            accessibilityLabel={`Delete ${restaurantName}`}
          >
            <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    gap: SPACING.small,
    padding: SPACING.medium,
    ...SHADOWS.card,
  },
  cardContent: { gap: SPACING.small },
  cardPressed: {
    opacity: 0.8,
  },
  image: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.card - SPACING.small,
    height: 150,
    width: "100%",
  },
  photoCount: {
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.55)",
    borderRadius: RADIUS.round,
    bottom: SPACING.small,
    flexDirection: "row",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    position: "absolute",
    right: SPACING.small,
  },
  photoCountText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.caption,
    fontWeight: "700",
  },
  header: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: SPACING.small,
    justifyContent: "space-between",
  },
  place: {
    color: COLORS.text,
    flex: 1,
    fontSize: 18,
    fontWeight: "700",
  },
  addressRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 4,
  },
  address: {
    color: COLORS.primary,
    flex: 1,
    fontSize: 14,
  },
  description: {
    color: COLORS.text,
    fontSize: FONT_SIZE.body,
    lineHeight: 21,
  },
  footer: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  meta: {
    flex: 1,
    gap: 6,
  },
  metaText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.small,
  },
  networkChip: {
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.round,
    flexDirection: "row",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  networkChipText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.caption,
    fontWeight: "700",
  },
});
