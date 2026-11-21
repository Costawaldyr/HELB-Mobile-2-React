import type { Recommendation } from "@/types/models";
import { toSlug } from "@/utils/restaurantId";

export type FeedSort = "newest" | "topRated" | "mostLiked";

export const FEED_SORT_LABELS: Record<FeedSort, string> = {
  newest: "Newest",
  topRated: "Top rated",
  mostLiked: "Most liked",
};

// Recherche insensible aux accents et à la casse ("creperie" trouve "Crêperie")
function matches(recommendation: Recommendation, query: string): boolean {
  const needle = toSlug(query);
  if (!needle) return true;
  const haystack = toSlug(
    [recommendation.restaurantName, recommendation.description, recommendation.location.address].join(" "),
  );
  return haystack.includes(needle);
}

const COMPARATORS: Record<FeedSort, (a: Recommendation, b: Recommendation) => number> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  topRated: (a, b) => b.rating - a.rating || b.createdAt.localeCompare(a.createdAt),
  mostLiked: (a, b) => b.likeCount - a.likeCount || b.createdAt.localeCompare(a.createdAt),
};

// Filtre puis trie le fil de l'accueil (ne modifie pas la liste reçue)
export function filterAndSortRecommendations(
  recommendations: Recommendation[],
  query: string,
  sort: FeedSort,
): Recommendation[] {
  return recommendations.filter((item) => matches(item, query)).sort(COMPARATORS[sort]);
}
