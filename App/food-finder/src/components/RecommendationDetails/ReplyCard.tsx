import Avatar from "@/components/Avatar";
import { COLORS } from "@/constants/theme";
import type { RecommendationComment } from "@/types/models";
import { Pressable, StyleSheet, Text, View } from "react-native";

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
          <Text style={styles.message}>{comment.message}</Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              isLiked ? "Retirer le j’aime" : "Aimer cette réponse"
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
            accessibilityLabel={`Répondre à ${comment.author.name}`}
            onPress={() => onReply(comment)}
            hitSlop={8}
          >
            <Text style={styles.action}>Répondre</Text>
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
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  author: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 3,
  },
  message: {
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
  action: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: "600",
  },
  liked: {
    color: COLORS.danger,
  },
});
