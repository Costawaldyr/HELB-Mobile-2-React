import { COLORS, FONT_SIZE, SPACING } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  likes: number;
  comments: number;
  isLiked?: boolean;
  onLike?: () => void;
};

export default function RecommendationSocialActions({
  likes,
  comments,
  isLiked = false,
  onLike,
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
      <View style={styles.action}>
        <Ionicons name="chatbubble-outline" size={17} color={COLORS.textMuted} />
        <Text style={styles.count}>{comments} comments</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: "center", flexDirection: "row", gap: SPACING.medium },
  action: { alignItems: "center", flexDirection: "row", gap: 5, minHeight: 36 },
  count: { color: COLORS.textMuted, fontSize: FONT_SIZE.small, fontWeight: "600" },
  liked: { color: COLORS.danger },
});
