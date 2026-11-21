import AppHeader, { HeaderIconButton } from "@/components/common/AppHeader";
import EmptyState from "@/components/common/EmptyState";
import LoadingState from "@/components/common/LoadingState";
import ScreenContainer from "@/components/common/ScreenContainer";
import CommentInput from "@/components/recommendation/details/CommentInput";
import CommentsSection from "@/components/recommendation/details/CommentsSection";
import RecommendationDescription from "@/components/recommendation/details/RecommendationDescription";
import RecommendationGallery from "@/components/recommendation/details/RecommendationGallery";
import RecommendationHeader from "@/components/recommendation/details/RecommendationHeader";
import RecommendationActions from "@/components/recommendation/RecommendationActions";
import RestaurantStatsBadge from "@/components/recommendation/RestaurantStatsBadge";
import { COLORS, SPACING } from "@/constants/theme";
import { useComments } from "@/hooks/useComments";
import { useRecommendation } from "@/hooks/useRecommendation";
import { useRecommendationActions } from "@/hooks/useRecommendationActions";
import { router, useLocalSearchParams } from "expo-router";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const DETAIL_TITLE = "Recommendation";

// Détail d'une recommandation : uniquement de l'affichage.
// Données : useRecommendation + useComments ; actions : useRecommendationActions.
export default function RecommendationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const actions = useRecommendationActions();
  const { recommendation, loading } = useRecommendation(id ?? null);
  const comments = useComments(id ?? null);

  if (loading) {
    return (
      <ScreenContainer header={<AppHeader title={DETAIL_TITLE} showBack />}>
        <LoadingState />
      </ScreenContainer>
    );
  }

  if (!recommendation) {
    return (
      <ScreenContainer header={<AppHeader title={DETAIL_TITLE} showBack />}>
        <EmptyState
          icon="restaurant-outline"
          title="Recommendation not found"
          message="It may have been deleted by its author."
          actionLabel="Go back"
          onAction={() => router.back()}
        />
      </ScreenContainer>
    );
  }

  return (
    // L'en-tête respecte la zone de l'encoche ; le champ commentaire remonte avec le clavier
    <KeyboardAvoidingView
      style={[styles.screen, { paddingTop: insets.top }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <AppHeader
        title={DETAIL_TITLE}
        showBack
        right={
          <HeaderIconButton
            icon="share-outline"
            label="Share this recommendation"
            onPress={() => actions.share(recommendation)}
          />
        }
      />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <RecommendationHeader
          restaurantName={recommendation.restaurantName}
          address={recommendation.location.address}
          rating={recommendation.rating}
          location={recommendation.location}
        />

        <View style={styles.socialActions}>
          <RestaurantStatsBadge restaurantId={recommendation.restaurantId} />
          <RecommendationActions
            likes={recommendation.likeCount}
            comments={recommendation.commentCount ?? comments.comments.length}
            isLiked={actions.isLiked(recommendation)}
            onLike={() => actions.like(recommendation)}
          />
        </View>

        <RecommendationGallery imageUrls={recommendation.imageUrls} />
        <RecommendationDescription description={recommendation.description} />

        <CommentsSection
          comments={comments.comments}
          currentUserId={comments.currentUserId}
          onLike={comments.likeComment}
          onReply={comments.setReplyTarget}
        />
      </ScrollView>

      <View style={[styles.inputContainer, { paddingBottom: insets.bottom }]}>
        <CommentInput
          replyingTo={comments.replyTarget?.author.name ?? null}
          onCancelReply={() => comments.setReplyTarget(null)}
          onSubmit={comments.submit}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: COLORS.background, flex: 1 },
  scrollContent: { paddingBottom: SPACING.medium },
  inputContainer: { borderTopColor: COLORS.border, borderTopWidth: StyleSheet.hairlineWidth },
  socialActions: { gap: SPACING.small, marginBottom: SPACING.medium, paddingHorizontal: SPACING.medium },
});
