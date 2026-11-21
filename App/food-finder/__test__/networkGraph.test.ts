import type { NetworkMember } from "@/services/networkPresenceService";
import type { Recommendation } from "@/types/models";
import { buildNetworkGraph, isCommonRestaurant } from "@/utils/networkGraph";

// Le graphe relie les membres d'un réseau aux restaurants qu'ils ont recommandés
function recommendation(
  id: string,
  restaurantId: string,
  authorId: string,
  rating = 4,
): Recommendation {
  return {
    id,
    restaurantId,
    restaurantName: restaurantId.toUpperCase(),
    description: "",
    imageUrls: [],
    rating,
    likeCount: 0,
    likedBy: [],
    network: { ssid: "HELB", id: "public-abc" },
    location: { latitude: null, longitude: null, address: "" },
    author: { id: authorId, name: authorId, avatarUrl: null },
    createdAt: "2026-11-20T10:00:00.000Z",
  };
}

const ALICE_ACTIVE: NetworkMember = {
  id: "alice",
  name: "Alice",
  photoUrl: null,
  platform: "ios",
  lastSeenAt: 0,
};

describe("buildNetworkGraph", () => {
  it("links each restaurant to the members who recommended it", () => {
    const graph = buildNetworkGraph(
      [recommendation("r1", "roma", "alice", 5), recommendation("r2", "roma", "bob", 3)],
      [ALICE_ACTIVE],
    );

    expect(graph.restaurants).toHaveLength(1);
    expect(graph.restaurants[0].recommendedBy.map((member) => member.id)).toEqual(["alice", "bob"]);
    expect(graph.restaurants[0].averageRating).toBe(4);
    expect(graph.commonRestaurantCount).toBe(1);
    expect(isCommonRestaurant(graph.restaurants[0])).toBe(true);
  });

  it("counts a member only once per restaurant", () => {
    const graph = buildNetworkGraph(
      [recommendation("r1", "roma", "bob"), recommendation("r2", "roma", "bob")],
      [],
    );

    expect(graph.restaurants[0].recommendedBy).toHaveLength(1);
    expect(graph.commonRestaurantCount).toBe(0);
  });

  it("merges active members and authors, active members first", () => {
    const graph = buildNetworkGraph([recommendation("r1", "roma", "bob")], [ALICE_ACTIVE]);

    expect(graph.members.map((member) => [member.id, member.isActive])).toEqual([
      ["alice", true],
      ["bob", false],
    ]);
    expect(graph.activeCount).toBe(1);
  });

  it("puts restaurants shared by more people first", () => {
    const graph = buildNetworkGraph(
      [
        recommendation("r1", "alone", "bob"),
        recommendation("r2", "popular", "bob"),
        recommendation("r3", "popular", "alice"),
      ],
      [],
    );

    expect(graph.restaurants.map((restaurant) => restaurant.restaurantId)).toEqual([
      "popular",
      "alone",
    ]);
  });

  it("opens the most recent recommendation of a restaurant", () => {
    // Les recos arrivent déjà triées de la plus récente à la plus ancienne
    const graph = buildNetworkGraph(
      [recommendation("newest", "roma", "bob"), recommendation("oldest", "roma", "alice")],
      [],
    );

    expect(graph.restaurants[0].latestRecommendationId).toBe("newest");
  });
});
