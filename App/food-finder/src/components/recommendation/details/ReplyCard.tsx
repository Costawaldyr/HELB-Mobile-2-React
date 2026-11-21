import Avatar from "@/components/common/Avatar";
import { COLORS, FONTS, RADIUS } from "@/constants/theme";
import type { RecommendationComment } from "@/types/models";
import { Pressable, StyleSheet, Text, View } from "react-native";
import EmojiText from "@/components/common/EmojiText";

interface Props {
  comment: RecommendationComment;
  currentUserId: string | null;
  onLike: (commentId: string) => void;
  onReply: (comment: RecommendationComment) => void;
}

export default function ReplyCard({
  comment,
  currentUserId,
  onLike,
  onReply,
}: Props) {
  const isLiked =
    currentUserId !== null && comment.likedBy.includes(currentUserId);

  return (
    <View style={styles.row}>
      <Avatar photoUrl={comment.author.avatarUrl} initial={comment.author.name.slice(0, 1).toUpperCase()} />

      <View style={styles.content}>
        <View style={styles.bubble}>
          <Text style={styles.author}>{comment.author.name}</Text>
          <EmojiText style={styles.message}>{comment.message}</EmojiText>
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              isLiked ? "Unlike this reply" : "Like this reply"
            }
            onPress={() => onLike(comment.id)}
            hitSlop={8}
          >
            <Text style={[styles.action, isLiked && styles.liked]}>
              {isLiked ? "♥" : "♡"} {comment.likes}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Reply to ${comment.author.name}`}
            onPress={() => onReply(comment)}
            hitSlop={8}
          >
            <Text style={styles.action}>Reply</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: 12,
  },
  content: {
    flex: 1,
    marginLeft: 9,
  },
  bubble: {
    alignSelf: "flex-start",
    backgroundColor: "#F5F5F7",
    borderRadius: RADIUS.card,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  author: { fontFamily: FONTS.bold,
    color: COLORS.text,
    fontSize: 12,
    marginBottom: 3,
  },
  message: { fontFamily: FONTS.regular,
    color: COLORS.text,
    fontSize: 13,
    lineHeight: 19,
  },
  actions: {
    flexDirection: "row",
    gap: 16,
    paddingHorizontal: 10,
    paddingTop: 6,
  },
  action: { fontFamily: FONTS.semibold,
    color: COLORS.textMuted,
    fontSize: 11,
  },
  liked: {
    color: COLORS.danger,
  },
});
