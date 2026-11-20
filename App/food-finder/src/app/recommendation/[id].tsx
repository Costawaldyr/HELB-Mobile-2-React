import CommentInput from "@/components/RecommendationDetails/CommentInput";
import CommentsSection from "@/components/RecommendationDetails/CommentsSection";
import EmptyState from "@/components/EmptyState";
import RecommendationDescription from "@/components/RecommendationDetails/RecommendationDescription";
import RecommendationGallery from "@/components/RecommendationDetails/RecommendationGallery";
import RecommendationHeader from "@/components/RecommendationDetails/RecommendationHeader";
import RecommendationSocialActions from "@/components/RecommendationSocialActions";
import RestaurantStatsBadge from "@/components/RestaurantStatsBadge";
import ScreenContainer from "@/components/ScreenContainer";
import { COLORS, LAYOUT, SPACING } from "@/constants/theme";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { createRecommendationComment, subscribeToRecommendation, subscribeToRecommendationComments, toggleRecommendationCommentLike, toggleRecommendationLike } from "@/services/recommendationService";
import type { Recommendation, RecommendationComment } from "@/types/models";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

export default function RecommendationDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useCurrentUser();
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [loadedId, setLoadedId] = useState<string | null>(null);
  const loading = Boolean(id && loadedId !== id);
  const [replyTarget, setReplyTarget] = useState<RecommendationComment | null>(
    null,
  );

  const currentUserId = user?.id ?? null;

  const [comments, setComments] = useState<RecommendationComment[]>([]);

  useEffect(() => {
    if (!id) return;
    return subscribeToRecommendation(
      id,
      (item) => {
        setRecommendation(item);
        setLoadedId(id);
      },
      () => {
        setLoadedId(id);
        Alert.alert("Recommendation", "Could not load this recommendation.");
      },
    );
  }, [id]);

  useEffect(() => {
    if (!id) return;
    return subscribeToRecommendationComments(
      id,
      setComments,
      () => Alert.alert("Comments", "Could not load comments. Check your connection."),
    );
  }, [id]);

  if (loading) {
    return (
      <ScreenContainer>
        <View style={styles.center}>
          <ActivityIndicator color={COLORS.primary} />
        </View>
      </ScreenContainer>
    );
  }

  if (!recommendation) {
    return (
      <ScreenContainer>
        <EmptyState
          icon="restaurant-outline"
          title="Recommandation introuvable"
          message="Cette recommandation n’est peut-être plus disponible."
          actionLabel="Retour"
          onAction={() => router.back()}
        />
      </ScreenContainer>
    );
  }

  function handleLike(commentId: string) {
    if (!currentUserId || !recommendation) return;
    toggleRecommendationCommentLike(recommendation.id, commentId, currentUserId)
      .catch(() => Alert.alert("Comments", "Could not update this like."));
  }

  function handleRecommendationLike() {
    if (!currentUserId || !recommendation) {
      Alert.alert("Connexion requise", "Connectez-vous pour aimer cette recommandation.");
      return;
    }
    toggleRecommendationLike(recommendation.id, currentUserId).catch(() =>
      Alert.alert("Recommendation", "Could not update this like."),
    );
  }

  async function handleSubmit(message: string) {
    if (!currentUserId || !user) {
      Alert.alert("Connexion requise", "Connectez-vous pour commenter.");
      return;
    }

    try {
      await createRecommendationComment(
        recommendation?.id ?? id,
        user,
        message,
        replyTarget?.id ?? null,
      );
      setReplyTarget(null);
    } catch {
      Alert.alert("Comments", "Could not publish your comment. Try again.");
    }
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <RecommendationHeader
          restaurantName={recommendation.restaurantName}
          address={recommendation.location.address}
          rating={recommendation.rating}
          location={recommendation.location}
        />

        <View style={styles.socialActions}>
          <RestaurantStatsBadge restaurantId={recommendation.restaurantId} />
          <RecommendationSocialActions
            likes={recommendation.likeCount}
            comments={recommendation.commentCount ?? comments.length}
            isLiked={Boolean(currentUserId && recommendation.likedBy.includes(currentUserId))}
            onLike={handleRecommendationLike}
          />
        </View>

        <RecommendationGallery imageUrls={recommendation.imageUrls} />

        <RecommendationDescription description={recommendation.description} />

        <CommentsSection
          comments={comments}
          currentUserId={currentUserId}
          onLike={handleLike}
          onReply={setReplyTarget}
        />
      </ScrollView>

      <View style={styles.inputContainer}>
        <CommentInput
          replyingTo={replyTarget?.author.name ?? null}
          onCancelReply={() => setReplyTarget(null)}
          onSubmit={handleSubmit}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: SPACING.medium,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  inputContainer: {
    paddingBottom: LAYOUT.tabBarClearance > 0 ? 8 : 0,
  },
  socialActions: { gap: SPACING.small, paddingHorizontal: SPACING.large, marginBottom: SPACING.medium },
});
