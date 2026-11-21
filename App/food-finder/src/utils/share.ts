import type { Recommendation } from "@/types/models";
import * as Linking from "expo-linking";
import { Share } from "react-native";

// Partage via la feuille de partage native (WhatsApp, Messages, Mail…).
// Doc : https://reactnative.dev/docs/share
// Le lien créé par expo-linking (schéma "foodfinder://") ouvre la bonne page
// si FoodFinder est installé sur le téléphone de la personne qui le reçoit.

// Texte partagé pour une recommandation (fonction pure : testée sans ouvrir de fenêtre)
export function buildRecommendationMessage(recommendation: Recommendation, link: string): string {
  const lines = [
    `${recommendation.restaurantName} — ${recommendation.rating}/5 on FoodFinder`,
    recommendation.description ? `"${recommendation.description}"` : null,
    recommendation.location.address ? `📍 ${recommendation.location.address}` : null,
    `Recommended by ${recommendation.author.name}`,
    link,
  ];
  return lines.filter((line): line is string => Boolean(line)).join("\n");
}

export async function shareRecommendation(recommendation: Recommendation): Promise<boolean> {
  const link = Linking.createURL(`/recommendation/${recommendation.id}`);
  const result = await Share.share(
    { message: buildRecommendationMessage(recommendation, link), title: recommendation.restaurantName },
    { dialogTitle: "Share this restaurant", subject: recommendation.restaurantName },
  );
  return result.action === Share.sharedAction;
}

// Invitation à rejoindre la communauté d'un réseau Wi-Fi
export async function shareCommunityInvite(networkName: string): Promise<boolean> {
  const result = await Share.share({
    message: `Join me on FoodFinder: see the restaurants recommended by people on "${networkName}". Install the app and connect to the same Wi-Fi.`,
  });
  return result.action === Share.sharedAction;
}
