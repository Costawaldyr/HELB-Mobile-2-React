// Code généré avec l'aide de ChatGPT (IA)
import type { Recommendation } from "@/types/models";

// Moyenne des notes données, arrondie à 1 décimale ; null s'il n'y a rien à calculer
export function averageRating(
  recommendations: Pick<Recommendation, "rating">[],
): number | null {
  if (recommendations.length === 0) {
    return null;
  }

  const total = recommendations.reduce((sum, item) => sum + item.rating, 0);
  return Math.round((total / recommendations.length) * 10) / 10;
}
