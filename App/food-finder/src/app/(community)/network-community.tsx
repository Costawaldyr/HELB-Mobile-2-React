import { BackButton } from "@/components/Buttons/BackButton";
import EmptyState from "@/components/EmptyState";
import ErrorBanner from "@/components/ErrorBanner";
import LoadingState from "@/components/LoadingState";
import NetworkGraphSummary from "@/components/NetworkGraph/NetworkGraphSummary";
import RestaurantNode from "@/components/NetworkGraph/RestaurantNode";
import NetworkMemberRow from "@/components/NetworkMemberRow";
import ScreenContainer from "@/components/ScreenContainer";
import ScreenHeader from "@/components/ScreenHeader";
import SectionTitle from "@/components/SectionTitle/SectionTitle";
import { SPACING } from "@/constants/theme";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useNetwork } from "@/hooks/useNetwork";
import { useNetworkCommunity } from "@/hooks/useNetworkCommunity";
import { useNetworkName } from "@/hooks/useNetworkName";
import { useRecommendations } from "@/hooks/useRecommendations";
import { buildNetworkGraph, type GraphMember } from "@/utils/networkGraph";
import { router } from "expo-router";
import { useMemo } from "react";
import { StyleSheet, View } from "react-native";

// Nom affiché quand aucun membre Android n'a encore partagé le nom du Wi-Fi
const DEFAULT_NETWORK_NAME = "This Wi-Fi";

// Navigation avec un objet { pathname, params }, comme dans la doc Expo Router :
// https://docs.expo.dev/router/navigating-pages/
function openMember(member: GraphMember) {
  router.push({
    pathname: "/member/[id]",
    params: { id: member.id, name: member.name, photoUrl: member.photoUrl ?? "" },
  });
}

function openRecommendation(recommendationId: string) {
  router.push({ pathname: "/recommendation/[id]", params: { id: recommendationId } });
}

// Graphe du réseau : réseau → membres → restaurants qu'ils ont recommandés
export default function NetworkCommunityScreen() {
  const user = useCurrentUser();
  const { network, loading: networkLoading } = useNetwork();
  const networkId = network?.id ?? null;
  // false : l'accueil publie déjà notre présence, on ne fait que lire ici
  const { members, error: communityError } = useNetworkCommunity(networkId, user, false);
  const { recommendations, loading, error } = useRecommendations(networkId);
  const { name: networkName } = useNetworkName(network, user?.id ?? null);

  // Recalculé seulement quand les recos ou les membres changent
  const graph = useMemo(
    () => buildNetworkGraph(recommendations, members),
    [recommendations, members],
  );

  if (networkLoading || (networkId && loading)) {
    return (
      <ScreenContainer>
        <LoadingState />
      </ScreenContainer>
    );
  }

  if (!networkId) {
    return (
      <ScreenContainer>
        <EmptyState
          icon="wifi-outline"
          title="You're not on Wi-Fi"
          message="Connect to a Wi-Fi network to see its community."
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <BackButton label="Home" />
      <ScreenHeader
        title="Community"
        subtitle="Who recommends what on this Wi-Fi network."
      />
      <NetworkGraphSummary networkName={networkName ?? DEFAULT_NETWORK_NAME} graph={graph} />

      {error ? <ErrorBanner message={error} /> : null}
      {communityError ? <ErrorBanner message={communityError} /> : null}

      <SectionTitle>Restaurants on this network</SectionTitle>
      {graph.restaurants.length === 0 ? (
        <EmptyState
          icon="restaurant-outline"
          title="No restaurants yet"
          message="Recommendations shared on this Wi-Fi will appear here."
        />
      ) : (
        <View style={styles.list}>
          {graph.restaurants.map((restaurant) => (
            <RestaurantNode
              key={restaurant.restaurantId}
              restaurant={restaurant}
              onPress={() => openRecommendation(restaurant.latestRecommendationId)}
            />
          ))}
        </View>
      )}

      <SectionTitle>Members</SectionTitle>
      {graph.members.length === 0 ? (
        <EmptyState
          icon="people-outline"
          title="Nobody here yet"
          message="Members appear when they open FoodFinder on this Wi-Fi."
        />
      ) : (
        <View style={styles.list}>
          {graph.members.map((member) => (
            <NetworkMemberRow key={member.id} member={member} onPress={() => openMember(member)} />
          ))}
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { gap: SPACING.small },
});
