import AppHeader, { HeaderIconButton } from "@/components/common/AppHeader";
import EmptyState from "@/components/common/EmptyState";
import ErrorBanner from "@/components/common/ErrorBanner";
import LoadingState from "@/components/common/LoadingState";
import ScreenContainer from "@/components/common/ScreenContainer";
import CommunityStats from "@/components/community/CommunityStats";
import MemberList from "@/components/community/MemberList";
import NetworkGraphView from "@/components/community/NetworkGraphView";
import RestaurantList from "@/components/community/RestaurantList";
import { LAYOUT } from "@/constants/theme";
import { useCommunity } from "@/hooks/useCommunity";
import { openCommunityMembers, openCommunityRestaurants, openMember, openRecommendation } from "@/navigation/routes";
import { feedback } from "@/utils/feedback";
import { shareCommunityInvite } from "@/utils/share";
import { memberColors } from "@/utils/graphLayout";
import type { GraphMember, GraphRestaurant } from "@/utils/networkGraph";
import { useMemo } from "react";

// Nombre de restaurants et de membres montrés sur la Communauté (le reste via "See all")
const COMMUNITY_PREVIEW_COUNT = 3;

function handleMemberPress(member: GraphMember) {
  feedback.tap();
  openMember(member);
}

function handleRestaurantPress(restaurant: GraphRestaurant) {
  feedback.tap();
  openRecommendation(restaurant.latestRecommendationId);
}

// Écran Communauté : uniquement de l'affichage.
// Les données et le graphe viennent de useCommunity, la navigation de navigation/routes.
export default function CommunityScreen() {
  const { status, networkName, graph, errors, refresh } = useCommunity();
  const colors = useMemo(() => memberColors(graph.members), [graph.members]);

  const header = (
    <AppHeader
      title="Community"
      showBack
      right={
        <HeaderIconButton
          icon="share-outline"
          label="Invite people"
          onPress={() => shareCommunityInvite(networkName).catch(() => undefined)}
        />
      }
    />
  );

  if (status === "loading") {
    return (
      <ScreenContainer header={header}>
        <LoadingState />
      </ScreenContainer>
    );
  }

  if (status === "offline") {
    return (
      <ScreenContainer header={header}>
        <EmptyState
          icon="wifi-outline"
          title="You're not on Wi-Fi"
          message="Connect to a Wi-Fi network to see its community."
          actionLabel="Try again"
          onAction={refresh}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer header={header} onRefresh={refresh} refreshing={false}>
      {errors.map((error) => (
        <ErrorBanner key={error} message={error} />
      ))}

      {graph.members.length > 0 ? (
        <NetworkGraphView
          graph={graph}
          networkName={networkName}
          horizontalPadding={LAYOUT.screenPadding}
          onMemberPress={handleMemberPress}
          onRestaurantPress={handleRestaurantPress}
        />
      ) : null}

      <CommunityStats graph={graph} />
      <RestaurantList
        restaurants={graph.restaurants}
        colors={colors}
        onRestaurantPress={handleRestaurantPress}
        limit={COMMUNITY_PREVIEW_COUNT}
        onSeeAll={openCommunityRestaurants}
      />
      <MemberList
        members={graph.members}
        colors={colors}
        onMemberPress={handleMemberPress}
        limit={COMMUNITY_PREVIEW_COUNT}
        onSeeAll={openCommunityMembers}
      />
    </ScreenContainer>
  );
}
