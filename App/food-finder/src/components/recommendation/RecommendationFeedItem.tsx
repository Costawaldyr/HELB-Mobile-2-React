import Avatar from "@/components/common/Avatar";
import CommentPreview from "@/components/recommendation/CommentPreview";
import InlineCommentInput from "@/components/recommendation/InlineCommentInput";
import Rating from "@/components/common/Rating";
import RecommendationActions from "@/components/recommendation/RecommendationActions";
import RestaurantStatsBadge from "@/components/recommendation/RestaurantStatsBadge";
import { COLORS, FONTS, FONT_SIZE, LAYOUT, RADIUS, SPACING } from "@/constants/theme";
import { useCommentPreview } from "@/hooks/useCommentPreview";
import type { Recommendation } from "@/types/models";
import { formatRelativeDate } from "@/utils/formatDate";
import { buildMapsUrl } from "@/utils/maps";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useState } from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import EmojiText from "@/components/common/EmojiText";

const AUTHOR_AVATAR_SIZE = 32;
const IMAGE_HEIGHT = 240;

type Props = {
  recommendation: Recommendation;
  onPress: () => void;
  // Affiche le nom du réseau Wi-Fi sur lequel la reco a été publiée
  showNetwork?: boolean;
  // Si fourni, affiche un bouton corbeille
  onDelete?: () => void;
  isLiked?: boolean;
  onLike?: () => void;
  onShare?: () => void;
  // Publie un commentaire écrit sous le post ; renvoie true si c'est réussi
  onComment?: (message: string) => Promise<boolean>;
};

// Élément du fil d'actualité : auteur, photo pleine largeur, restaurant, avis, actions.
// Pas de carte : les éléments sont séparés par une ligne fine, comme un fil social.
export default function RecommendationFeedItem({
  recommendation,
  onPress,
  showNetwork = false,
  onDelete,
  isLiked = false,
  onLike,
  onShare,
  onComment,
}: Props) {
  const { restaurantName, rating, description, imageUrls, location, author } =
    recommendation;
  const mapsUrl = buildMapsUrl(location);
  const commentCount = recommendation.commentCount ?? 0;
  // Comme Instagram : l'icône commentaire ouvre un champ juste sous le post
  const [isCommenting, setIsCommenting] = useState(false);
  const previewComments = useCommentPreview(recommendation.id, commentCount > 0);
  const coverImage = imageUrls[0];

  const openInMaps = () => {
    if (mapsUrl) {
      Linking.openURL(mapsUrl).catch(() => undefined);
    }
  };

  return (
    <View style={styles.item}>
      <View style={styles.authorRow}>
        <Avatar
          photoUrl={author.avatarUrl}
          initial={author.name.slice(0, 1).toUpperCase()}
          size={AUTHOR_AVATAR_SIZE}
        />
        <View style={styles.authorText}>
          <Text style={styles.authorName} numberOfLines={1}>{author.name}</Text>
          <Text style={styles.metaText} numberOfLines={1}>
            {formatRelativeDate(recommendation.createdAt)}
            {showNetwork ? ` · ${recommendation.network.ssid}` : ""}
          </Text>
        </View>
        {onDelete ? (
          <Pressable
            onPress={onDelete}
            hitSlop={SPACING.small}
            accessibilityRole="button"
            accessibilityLabel={`Delete ${restaurantName}`}
            style={styles.deleteButton}
          >
            <Ionicons name="trash-outline" size={20} color={COLORS.textMuted} />
          </Pressable>
        ) : null}
      </View>

      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${restaurantName}, rated ${rating} out of 5`}
        style={({ pressed }) => [styles.content, pressed && styles.pressed]}
      >
        {coverImage ? (
          <View style={styles.imageWrapper}>
            <Image source={{ uri: coverImage }} style={styles.image} contentFit="cover" transition={150} />
            {imageUrls.length > 1 ? (
              <View style={styles.photoCount}>
                <Ionicons name="images-outline" size={13} color={COLORS.white} />
                <Text style={styles.photoCountText}>{imageUrls.length}</Text>
              </View>
            ) : null}
          </View>
        ) : null}

        <View style={styles.titleRow}>
          <Text style={styles.place} numberOfLines={2}>{restaurantName}</Text>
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
            <Ionicons name="location-outline" size={15} color={COLORS.textMuted} />
            <Text style={styles.address} numberOfLines={1}>{location.address}</Text>
          </Pressable>
        ) : null}

        <EmojiText style={styles.description} numberOfLines={3}>{description}</EmojiText>
      </Pressable>

      <RecommendationActions
        likes={recommendation.likeCount ?? 0}
        comments={recommendation.commentCount ?? 0}
        isLiked={isLiked}
        onLike={onLike}
        onShare={onShare}
        onComment={onComment ? () => setIsCommenting((open) => !open) : undefined}
      />

      <CommentPreview comments={previewComments} />

      {/* Tous les commentaires (et les réponses) sont dans le détail */}
      {commentCount > previewComments.length ? (
        <Pressable onPress={onPress} accessibilityRole="button" hitSlop={6}>
          <Text style={styles.commentLink}>
            View all {commentCount} {commentCount === 1 ? "comment" : "comments"}
          </Text>
        </Pressable>
      ) : null}

      {onComment && isCommenting ? <InlineCommentInput onSubmit={onComment} autoFocus /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    borderBottomColor: COLORS.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: SPACING.small,
    paddingBottom: SPACING.small,
  },
  authorRow: { alignItems: "center", flexDirection: "row", gap: SPACING.small },
  authorText: { flex: 1 },
  authorName: { fontFamily: FONTS.semibold, color: COLORS.text, fontSize: FONT_SIZE.small },
  metaText: { fontFamily: FONTS.regular, color: COLORS.textMuted, fontSize: FONT_SIZE.caption },
  deleteButton: {
    alignItems: "center",
    height: LAYOUT.touchTarget,
    justifyContent: "center",
    width: LAYOUT.touchTarget,
  },
  content: { gap: SPACING.small },
  pressed: { opacity: 0.85 },
  // Photo sur toute la largeur de l'écran : on annule la marge latérale de la page
  imageWrapper: { marginHorizontal: -LAYOUT.screenPadding },
  image: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.image,
    height: IMAGE_HEIGHT,
    width: "100%",
  },
  photoCount: {
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: RADIUS.chip,
    bottom: SPACING.small,
    flexDirection: "row",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    position: "absolute",
    right: SPACING.medium,
  },
  photoCountText: { fontFamily: FONTS.semibold, color: COLORS.white, fontSize: FONT_SIZE.caption },
  titleRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: SPACING.small,
    justifyContent: "space-between",
  },
  place: { fontFamily: FONTS.heading, color: COLORS.text, flex: 1, fontSize: FONT_SIZE.subtitle + 1 },
  addressRow: { alignItems: "center", flexDirection: "row", gap: 4 },
  address: { fontFamily: FONTS.regular, color: COLORS.textMuted, flex: 1, fontSize: FONT_SIZE.small },
  commentLink: { color: COLORS.textMuted, fontFamily: FONTS.regular, fontSize: FONT_SIZE.small },
  description: { fontFamily: FONTS.regular, color: COLORS.text, fontSize: FONT_SIZE.body, lineHeight: 21 },
});
