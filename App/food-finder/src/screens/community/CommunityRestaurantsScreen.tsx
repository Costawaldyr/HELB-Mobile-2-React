import AppHeader from "@/components/common/AppHeader";
import EmptyState from "@/components/common/EmptyState";
import LoadingState from "@/components/common/LoadingState";
import ScreenContainer from "@/components/common/ScreenContainer";
import RestaurantList from "@/components/community/RestaurantList";
import SearchBar from "@/components/home/SearchBar";
import { useCommunity } from "@/hooks/useCommunity";
import { openRecommendation } from "@/navigation/routes";
import { filterRestaurants } from "@/utils/communityFilters";
import { feedback } from "@/utils/feedback";
import { memberColors } from "@/utils/graphLayout";
import type { GraphRestaurant } from "@/utils/networkGraph";
import { useMemo, useState } from "react";

function handleRestaurantPress(restaurant: GraphRestaurant) {
  feedback.tap();
  openRecommendation(restaurant.latestRecommendationId);
}

// Tous les restaurants recommandés sur le réseau (ouvert depuis "See all" de la Communauté)
export default function CommunityRestaurantsScreen() {
  const { status, graph, refresh } = useCommunity();
  const [query, setQuery] = useState("");
  const colors = useMemo(() => memberColors(graph.members), [graph.members]);
  const restaurants = useMemo(() => filterRestaurants(graph.restaurants, query), [graph.restaurants, query]);

  return (
    <ScreenContainer header={<AppHeader title="All restaurants" showBack />} onRefresh={refresh} refreshing={false}>
      {status === "loading" ? <LoadingState /> : null}
      {status === "offline" ? (
        <EmptyState icon="wifi-outline" title="You're not on Wi-Fi" message="Connect to a Wi-Fi network to see its restaurants." />
      ) : null}
      {status === "ready" ? (
        <>
          <SearchBar query={query} onQueryChange={setQuery} placeholder="Search a restaurant…" />
          <RestaurantList restaurants={restaurants} colors={colors} onRestaurantPress={handleRestaurantPress} />
        </>
      ) : null}
    </ScreenContainer>
  );
}
