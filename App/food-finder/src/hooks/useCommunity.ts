import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useNetwork } from "@/hooks/useNetwork";
import { useNetworkCommunity } from "@/hooks/useNetworkCommunity";
import { useNetworkName } from "@/hooks/useNetworkName";
import { useRecommendations } from "@/hooks/useRecommendations";
import { buildNetworkGraph, type NetworkGraph } from "@/utils/networkGraph";
import { useMemo } from "react";

// Nom affiché quand aucun membre Android n'a encore partagé le nom du Wi-Fi
const DEFAULT_NETWORK_NAME = "This Wi-Fi";

export type CommunityStatus = "loading" | "offline" | "ready";

export type Community = {
  status: CommunityStatus;
  networkName: string;
  graph: NetworkGraph;
  // Erreurs non bloquantes (les données partielles restent affichées)
  errors: string[];
  refresh: () => Promise<void>;
};

// Rassemble toutes les données de l'écran Communauté (réseau, présence, recos, nom)
// et construit le graphe. L'écran n'a plus qu'à afficher le résultat :
//   données (hooks/services) → logique (buildNetworkGraph) → affichage (composants)
export function useCommunity(): Community {
  const user = useCurrentUser();
  const { network, loading: networkLoading, refresh } = useNetwork();
  const networkId = network?.id ?? null;
  // false : l'accueil publie déjà notre présence, ici on ne fait que lire
  const { members, error: membersError } = useNetworkCommunity(networkId, user, false);
  const { recommendations, loading: recommendationsLoading, error: recommendationsError } =
    useRecommendations(networkId);
  const { name } = useNetworkName(network, user?.id ?? null);

  // Recalculé seulement quand les recos ou les membres changent
  const graph = useMemo(
    () => buildNetworkGraph(recommendations, members),
    [recommendations, members],
  );

  let status: CommunityStatus = "ready";
  if (networkLoading || (networkId && recommendationsLoading)) status = "loading";
  else if (!networkId) status = "offline";

  return {
    status,
    networkName: name ?? DEFAULT_NETWORK_NAME,
    graph,
    errors: [recommendationsError, membersError].filter((error): error is string => Boolean(error)),
    refresh,
  };
}
