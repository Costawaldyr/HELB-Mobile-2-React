import Avatar from "@/components/Avatar";
import { BackButton } from "@/components/Buttons/BackButton";
import EmptyState from "@/components/EmptyState";
import ErrorBanner from "@/components/ErrorBanner";
import LoadingState from "@/components/LoadingState";
import NetworkRecommendationGraph from "@/components/NetworkRecommendationGraph";
import RecommendationCard from "@/components/Cards/RecommendationCard";
import ScreenContainer from "@/components/ScreenContainer";
import SectionTitle from "@/components/SectionTitle/SectionTitle";
import { COLORS, FONT_SIZE, SPACING } from "@/constants/theme";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useMyRecommendations } from "@/hooks/useMyRecommendations";
import { toggleRecommendationLike } from "@/services/recommendationService";
import { useLocalSearchParams, router } from "expo-router";
import { Alert, StyleSheet, Text, View } from "react-native";

export default function NetworkMemberScreen() {
  const { id, name, photoUrl } = useLocalSearchParams<{
    id: string;
    name?: string;
    photoUrl?: string;
  }>();
  const user = useCurrentUser();
  const { recommendations, loading, error } = useMyRecommendations(id ?? null);
  const memberName = name ?? "Membre FoodFinder";
  const memberPhotoUrl = photoUrl ?? null;

  function likeRecommendation(recommendationId: string) {
    if (!user) return;
    toggleRecommendationLike(recommendationId, user.id).catch(() =>
      Alert.alert("Likes", "Impossible de mettre à jour le like. Réessayez."),
    );
  }

  return (
    <ScreenContainer>
      <BackButton />
      <View style={styles.identity}>
        <Avatar photoUrl={memberPhotoUrl} initial={memberName.slice(0, 1).toUpperCase()} size={76} />
        <Text style={styles.name}>{memberName}</Text>
        <Text style={styles.caption}>Membre de votre communauté FoodFinder</Text>
      </View>

      <NetworkRecommendationGraph
        memberName={memberName}
        photoUrl={memberPhotoUrl}
        recommendations={recommendations}
        onRecommendationPress={(recommendation) => router.push(`/recommendation/${recommendation.id}`)}
      />

      <SectionTitle>{`Recommandations (${recommendations.length})`}</SectionTitle>
      {loading ? <LoadingState /> : null}
      {error ? <ErrorBanner message={error} /> : null}
      {!loading && recommendations.length === 0 ? (
        <EmptyState
          icon="restaurant-outline"
          title="Pas encore de recommandations"
          message="Les recommandations partagées par cette personne apparaîtront ici."
        />
      ) : null}
      <View style={styles.list}>
        {recommendations.map((recommendation) => (
          <RecommendationCard
            key={recommendation.id}
            recommendation={recommendation}
            showNetwork
            isLiked={Boolean(user && recommendation.likedBy.includes(user.id))}
            onLike={() => likeRecommendation(recommendation.id)}
            onPress={() => router.push(`/recommendation/${recommendation.id}`)}
          />
        ))}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  identity: { alignItems: "center", gap: 4, paddingVertical: SPACING.medium },
  name: { color: COLORS.text, fontSize: FONT_SIZE.title, fontWeight: "800" },
  caption: { color: COLORS.textMuted, fontSize: FONT_SIZE.small },
  list: { gap: SPACING.medium },
});
