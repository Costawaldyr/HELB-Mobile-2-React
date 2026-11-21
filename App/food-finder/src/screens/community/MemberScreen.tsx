import AppHeader from "@/components/common/AppHeader";
import Avatar from "@/components/common/Avatar";
import RecommendationFeed from "@/components/recommendation/RecommendationFeed";
import Stat from "@/components/common/Stat";
import EmptyState from "@/components/common/EmptyState";
import ErrorBanner from "@/components/common/ErrorBanner";
import LoadingState from "@/components/common/LoadingState";
import ScreenContainer from "@/components/common/ScreenContainer";
import SectionHeader from "@/components/common/SectionHeader";
import { COLORS, FONTS, FONT_SIZE, SPACING } from "@/constants/theme";
import { useMyRecommendations } from "@/hooks/useMyRecommendations";
import { averageRating } from "@/utils/recommendationStats";
import { useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

const MEMBER_AVATAR_SIZE = 64;
const DEFAULT_MEMBER_NAME = "FoodFinder member";

// Profil public d'un membre du réseau : ses chiffres et toutes ses recommandations
export default function MemberScreen() {
  const { id, name, photoUrl } = useLocalSearchParams<{
    id: string;
    name?: string;
    photoUrl?: string;
  }>();
  const { recommendations, loading, error } = useMyRecommendations(id ?? null);
  const memberName = name || DEFAULT_MEMBER_NAME;
  const memberPhotoUrl = photoUrl || null;
  const average = averageRating(recommendations);

  return (
    <ScreenContainer header={<AppHeader title={memberName} showBack />}>
      <View style={styles.identity}>
        <Avatar photoUrl={memberPhotoUrl} initial={memberName.slice(0, 1).toUpperCase()} size={MEMBER_AVATAR_SIZE} />
        <View style={styles.stats}>
          <Stat value={String(recommendations.length)} label="Recommendations" />
          <Stat value={average === null ? "–" : average.toFixed(1)} label="Average rating" />
        </View>
      </View>
      <Text style={styles.caption}>Member of your FoodFinder community</Text>

      <SectionHeader title="Recommendations" count={recommendations.length} />
      {loading ? <LoadingState /> : null}
      {error ? <ErrorBanner message={error} /> : null}
      {!loading && recommendations.length === 0 ? (
        <EmptyState
          icon="restaurant-outline"
          title="No recommendations yet"
          message="The restaurants this person shares will appear here."
        />
      ) : null}
      <RecommendationFeed recommendations={recommendations} showNetwork />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  identity: { alignItems: "center", flexDirection: "row", gap: SPACING.medium },
  stats: { flex: 1, flexDirection: "row" },
  caption: { fontFamily: FONTS.regular, color: COLORS.textMuted, fontSize: FONT_SIZE.small },
});
