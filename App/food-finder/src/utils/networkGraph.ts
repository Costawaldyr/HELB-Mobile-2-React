import type { MemberPlatform, NetworkMember } from "@/services/networkPresenceService";
import type { Recommendation } from "@/types/models";
import { averageRating } from "@/utils/recommendationStats";

// Un membre du réseau : actif en ce moment (présence) et/ou auteur d'au moins une reco ici
export type GraphMember = {
  id: string;
  name: string;
  photoUrl: string | null;
  // null quand la personne n'est pas connectée en ce moment (plateforme inconnue)
  platform: MemberPlatform | null;
  isActive: boolean;
  recommendationCount: number;
};

// Un restaurant recommandé sur ce réseau, avec les membres qui l'ont recommandé
export type GraphRestaurant = {
  restaurantId: string;
  name: string;
  recommendedBy: GraphMember[];
  averageRating: number | null;
  // Reco ouverte quand on appuie sur le restaurant (la plus récente)
  latestRecommendationId: string;
};

export type NetworkGraph = {
  members: GraphMember[];
  restaurants: GraphRestaurant[];
  activeCount: number;
  // Restaurants recommandés par au moins 2 personnes différentes
  sharedRestaurantCount: number;
};

const SHARED_MIN_MEMBERS = 2;

// Construit le graphe réseau → membres → restaurants à partir des données déjà chargées.
// `recommendations` doit être triée de la plus récente à la plus ancienne (sortByNewest).
export function buildNetworkGraph(
  recommendations: Recommendation[],
  activeMembers: NetworkMember[],
): NetworkGraph {
  const membersById = new Map<string, GraphMember>();

  for (const member of activeMembers) {
    membersById.set(member.id, {
      id: member.id,
      name: member.name,
      photoUrl: member.photoUrl,
      platform: member.platform,
      isActive: true,
      recommendationCount: 0,
    });
  }

  // Regroupement par restaurant avec une Map, inspiré de Stack Overflow :
  // https://stackoverflow.com/questions/14446511/most-efficient-method-to-groupby-on-an-array-of-objects
  const recommendationsByRestaurant = new Map<string, Recommendation[]>();
  for (const recommendation of recommendations) {
    const { author } = recommendation;
    const member = membersById.get(author.id) ?? {
      id: author.id,
      name: author.name,
      photoUrl: author.avatarUrl,
      platform: null,
      isActive: false,
      recommendationCount: 0,
    };
    member.recommendationCount += 1;
    membersById.set(author.id, member);

    const group = recommendationsByRestaurant.get(recommendation.restaurantId) ?? [];
    group.push(recommendation);
    recommendationsByRestaurant.set(recommendation.restaurantId, group);
  }

  const restaurants: GraphRestaurant[] = [];
  for (const [restaurantId, group] of recommendationsByRestaurant) {
    // Une personne qui recommande deux fois le même resto ne compte qu'une fois ([...new Set()]) :
    // https://stackoverflow.com/questions/1960473/get-all-unique-values-in-a-javascript-array-remove-duplicates
    const authorIds = [...new Set(group.map((item) => item.author.id))];
    restaurants.push({
      restaurantId,
      name: group[0].restaurantName,
      recommendedBy: authorIds.map((id) => membersById.get(id) as GraphMember),
      averageRating: averageRating(group),
      latestRecommendationId: group[0].id,
    });
  }

  // Les restaurants partagés par le plus de personnes d'abord : ce sont les « vrais » liens du réseau
  restaurants.sort(
    (a, b) => b.recommendedBy.length - a.recommendedBy.length || a.name.localeCompare(b.name),
  );

  const members = [...membersById.values()].sort(
    (a, b) =>
      Number(b.isActive) - Number(a.isActive) ||
      b.recommendationCount - a.recommendationCount ||
      a.name.localeCompare(b.name),
  );

  return {
    members,
    restaurants,
    activeCount: activeMembers.length,
    sharedRestaurantCount: restaurants.filter(
      (restaurant) => restaurant.recommendedBy.length >= SHARED_MIN_MEMBERS,
    ).length,
  };
}

export function isSharedRestaurant(restaurant: GraphRestaurant): boolean {
  return restaurant.recommendedBy.length >= SHARED_MIN_MEMBERS;
}
