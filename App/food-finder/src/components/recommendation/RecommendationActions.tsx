import { COLORS, FONTS, FONT_SIZE, SPACING } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  likes: number;
  comments: number;
  isLiked?: boolean;
  onLike?: () => void;
  // Si fourni, le bouton commentaires ouvre les commentaires (feuille sur l'accueil)
  onComment?: () => void;
  // Si fourni, affiche un bouton "Share" à droite (feuille de partage native)
  onShare?: () => void;
};

export default function RecommendationActions({
  likes,
  comments,
  isLiked = false,
  onLike,
  onComment,
  onShare,
}: Props) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole={onLike ? "button" : undefined}
        accessibilityLabel={`${isLiked ? "Unlike" : "Like"} recommendation, ${likes} likes`}
        accessibilityState={onLike ? { selected: isLiked } : undefined}
        disabled={!onLike}
        onPress={onLike}
        hitSlop={8}
        style={styles.action}
      >
        <Ionicons
          name={isLiked ? "heart" : "heart-outline"}
          size={19}
          color={isLiked ? COLORS.danger : COLORS.textMuted}
        />
        <Text style={[styles.count, isLiked && styles.liked]}>{likes}</Text>
      </Pressable>
      <Pressable
        onPress={onComment}
        disabled={!onComment}
        accessibilityRole={onComment ? "button" : undefined}
        accessibilityLabel={`Comments, ${comments}`}
        hitSlop={8}
        style={styles.action}
      >
        <Ionicons name="chatbubble-outline" size={17} color={COLORS.textMuted} />
        <Text style={styles.count}>{comments} {comments === 1 ? "comment" : "comments"}</Text>
      </Pressable>
      {onShare ? (
        <Pressable
          onPress={onShare}
          accessibilityRole="button"
          accessibilityLabel="Share this recommendation"
          hitSlop={8}
          style={[styles.action, styles.share]}
        >
          <Ionicons name="share-outline" size={19} color={COLORS.textMuted} />
          <Text style={styles.count}>Share</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: "center", flexDirection: "row", gap: SPACING.medium },
  action: { alignItems: "center", flexDirection: "row", gap: 5, minHeight: 36 },
  count: { fontFamily: FONTS.semibold, color: COLORS.textMuted, fontSize: FONT_SIZE.small },
  liked: { color: COLORS.danger },
  share: { marginLeft: "auto" },
});
