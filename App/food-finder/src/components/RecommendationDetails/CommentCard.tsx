import Avatar from "@/components/Avatar";
import { COLORS } from "@/constants/theme";
import type { RecommendationComment } from "@/types/models";
import { Pressable, StyleSheet, Text, View } from "react-native";
import ReplyCard from "./ReplyCard";

interface Props {
  comment: RecommendationComment;
  replies: RecommendationComment[];
  currentUserId: string | null;
  onLike: (commentId: string) => void;
  onReply: (comment: RecommendationComment) => void;
}

export default function CommentCard({
  comment,
  replies,
  currentUserId,
  onLike,
  onReply,
}: Props) {
  const isLiked =
    currentUserId !== null && comment.likedBy.includes(currentUserId);

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Avatar photoUrl={comment.author.avatarUrl} initial={comment.author.name.slice(0, 1).toUpperCase()} />

        <View style={styles.content}>
          <View style={styles.bubble}>
            <Text style={styles.author}>{comment.author.name}</Text>
            <Text style={styles.message}>{comment.message}</Text>
          </View>

          <View style={styles.actions}>
            <Text style={styles.date}>
              {new Date(comment.createdAt).toLocaleDateString()}
            </Text>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                isLiked ? "Retirer le j’aime" : "Aimer ce commentaire"
              }
              accessibilityState={{ selected: isLiked }}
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

      {replies.length > 0 && (
        <View style={styles.replies}>
          {replies.map((reply) => (
            <ReplyCard
              key={reply.id}
              comment={reply}
              currentUserId={currentUserId}
              onLike={onLike}
              onReply={onReply}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 18,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  content: {
    flex: 1,
    marginLeft: 10,
  },
  bubble: {
    alignSelf: "flex-start",
    maxWidth: "100%",
    backgroundColor: COLORS.card,
    borderRadius: 16,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  author: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 4,
  },
  message: {
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 20,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 12,
    paddingTop: 7,
  },
  date: {
    color: COLORS.textMuted,
    fontSize: 11,
  },
  action: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: "600",
  },
  liked: {
    color: COLORS.danger,
  },
  replies: {
    marginLeft: 43,
    marginTop: 5,
    paddingLeft: 12,
    borderLeftWidth: 1,
    borderLeftColor: COLORS.border,
  },
});
