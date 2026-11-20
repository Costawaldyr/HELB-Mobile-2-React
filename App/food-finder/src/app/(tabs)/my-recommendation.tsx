import RecommendationCard from "@/components/Cards/RecommendationCard";
import EmptyState from "@/components/EmptyState";
import ErrorBanner from "@/components/ErrorBanner";
import LoadingState from "@/components/LoadingState";
import ScreenContainer from "@/components/ScreenContainer";
import ScreenHeader from "@/components/ScreenHeader";
import { SPACING } from "@/constants/theme";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useMyRecommendations } from "@/hooks/useMyRecommendations";
import { deleteRecommendation } from "@/services/recommendationService";
import type { Recommendation } from "@/types/models";
import { router } from "expo-router";
import { Alert, StyleSheet, View } from "react-native";

export default function MyRecommendationScreen() {
  const user = useCurrentUser();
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
            deleteRecommendation(recommendation.id).catch(
              (deleteError: Error) =>
                Alert.alert("Could not delete", deleteError.message),
            ),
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
          onAction={() => router.navigate("/add-recommendation")}
        />
      );
    }

    return (
      <View style={styles.list}>
        {recommendations.map((recommendation) => (
          <RecommendationCard
            key={recommendation.id}
            recommendation={recommendation}
            showNetwork
            onPress={() => router.push(`/recommendation/${recommendation.id}`)}
            onDelete={() => confirmDelete(recommendation)}
          />
        ))}
      </View>
    );
  }

  const count = recommendations.length;

  return (
    <ScreenContainer>
      <ScreenHeader
        title="My recommendations"
        subtitle={
          count > 0
            ? `You shared ${count} ${count === 1 ? "restaurant" : "restaurants"}.`
            : "Everything you shared with others."
        }
      />
      {renderContent()}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: SPACING.medium,
  },
});
