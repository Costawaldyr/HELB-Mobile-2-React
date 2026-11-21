import { COLORS, FONTS, SPACING } from "@/constants/theme";
import type { RecommendationComment } from "@/types/models";
import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import CommentCard from "./CommentCard";

interface Props {
  comments: RecommendationComment[];
  currentUserId: string | null;
  onLike: (commentId: string) => void;
  onReply: (comment: RecommendationComment) => void;
}

export default function CommentsSection({
  comments,
  currentUserId,
  onLike,
  onReply,
}: Props) {
  const { topLevelComments, repliesByParentId } = useMemo(() => {
    const topLevel: RecommendationComment[] = [];
    const replies = new Map<string, RecommendationComment[]>();

    comments.forEach((comment) => {
      if (!comment.parentCommentId) {
        topLevel.push(comment);
        return;
      }

      const existing = replies.get(comment.parentCommentId) ?? [];
      existing.push(comment);
      replies.set(comment.parentCommentId, existing);
    });

    return { topLevelComments: topLevel, repliesByParentId: replies };
  }, [comments]);

  return (
    <View style={styles.container}>
      <View style={styles.headingRow}>
        <Text style={styles.title}>Comments</Text>
        <Text style={styles.count}>{comments.length}</Text>
      </View>

      {topLevelComments.length === 0 ? (
        <Text style={styles.empty}>
          No comments yet. Be the first to give your opinion.
        </Text>
      ) : (
        topLevelComments.map((comment) => (
          <CommentCard
            key={comment.id}
            comment={comment}
            replies={repliesByParentId.get(comment.id) ?? []}
            currentUserId={currentUserId}
            onLike={onLike}
            onReply={onReply}
          />
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.large,
    paddingBottom: 20,
  },
  headingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.medium,
  },
  title: { fontFamily: FONTS.bold,
    color: COLORS.text,
    fontSize: 19,
    marginRight: 9,
  },
  count: { fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    fontSize: 14,
  },
  empty: { fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    fontSize: 14,
    lineHeight: 21,
    paddingVertical: SPACING.medium,
  },
});
