import { subscribeToNetworkRecommendations } from "@/services/recommendationService";
import { useLiveRecommendations } from "./useLiveRecommendations";

// Recommandations du réseau Wi-Fi actuel (null = pas de réseau détecté)
export function useRecommendations(networkId: string | null) {
  return useLiveRecommendations(networkId, subscribeToNetworkRecommendations);
}
