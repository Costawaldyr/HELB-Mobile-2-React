import { subscribeToUserRecommendations } from "@/services/recommendationService";
import { useLiveRecommendations } from "./useLiveRecommendations";

// Recommandations écrites par l'utilisateur (null = pas connecté)
export function useMyRecommendations(userId: string | null) {
  return useLiveRecommendations(userId, subscribeToUserRecommendations);
}
