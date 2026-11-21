import RecommendationFeed from "@/components/recommendation/RecommendationFeed";
import EmptyState from "@/components/common/EmptyState";
import ErrorBanner from "@/components/common/ErrorBanner";
import LoadingState from "@/components/common/LoadingState";
import ScreenContainer from "@/components/common/ScreenContainer";
import AppHeader from "@/components/common/AppHeader";
import SectionHeader from "@/components/common/SectionHeader";
import { useToast } from "@/components/feedback/ToastProvider";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useMyRecommendations } from "@/hooks/useMyRecommendations";
import { deleteRecommendation } from "@/services/recommendationService";
import type { Recommendation } from "@/types/models";
import { openAddRecommendation } from "@/navigation/routes";
import { Alert } from "react-native";

export default function MyRecommendationsScreen() {
  const user = useCurrentUser();
  const toast = useToast();
  const { recommendations, loading, error } = useMyRecommendations(
    user?.id ?? null,
  );

  // Suppression avec confirmation : l'action est définitive pour tout le monde
  function confirmDelete(recommendation: Recommendation) {
    Alert.alert(
      "Delete this recommendation?",
      `"${recommendation.restaurantName}" will disappear from the shared network community.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () =>
            deleteRecommendation(recommendation.id)
              .then(() => toast.show(`"${recommendation.restaurantName}" deleted.`, "success"))
              .catch((deleteError: Error) => toast.show(deleteError.message, "error")),
        },
      ],
    );
  }

  function renderContent() {
    if (loading) {
      return <LoadingState />;
    }

    if (error) {
      return <ErrorBanner message={error} />;
    }

    if (recommendations.length === 0) {
      return (
        <EmptyState
          icon="sparkles-outline"
          title="Nothing here yet"
          message="The restaurants you recommend will show up here."
          actionLabel="Add your first recommendation"
          onAction={openAddRecommendation}
        />
      );
    }

    return (
      <RecommendationFeed recommendations={recommendations} showNetwork onDelete={confirmDelete} />
    );
  }

  const count = recommendations.length;

  return (
    <ScreenContainer header={<AppHeader title="My recommendations" />}>
      <SectionHeader title="Shared by you" count={count} />
      {renderContent()}
    </ScreenContainer>
  );
}
