import type { Recommendation } from "@/types/models";
import { filterAndSortRecommendations } from "@/utils/recommendationFilters";

function reco(id: string, name: string, extra: Partial<Recommendation> = {}): Recommendation {
  return {
    id,
    restaurantId: id,
    restaurantName: name,
    description: "",
    imageUrls: [],
    rating: 3,
    likeCount: 0,
    likedBy: [],
    network: { ssid: "HELB", id: "public-abc" },
    location: { latitude: null, longitude: null, address: "" },
    author: { id: "u1", name: "Costa", avatarUrl: null },
    createdAt: "2026-11-01T10:00:00.000Z",
    ...extra,
  };
}

const LIST = [
  reco("a", "Crêperie Bretonne", { rating: 4, likeCount: 1, createdAt: "2026-11-02T10:00:00.000Z" }),
  reco("b", "Pizzeria Roma", { rating: 5, likeCount: 0, createdAt: "2026-11-03T10:00:00.000Z" }),
  reco("c", "Sushi Bar", { rating: 2, likeCount: 7, description: "great pizza too", createdAt: "2026-11-01T10:00:00.000Z" }),
];

describe("filterAndSortRecommendations", () => {
  it("finds a restaurant without caring about accents or case", () => {
    expect(filterAndSortRecommendations(LIST, "CREPERIE", "newest").map((item) => item.id)).toEqual(["a"]);
  });

  it("also searches the review text", () => {
    expect(filterAndSortRecommendations(LIST, "pizz", "newest").map((item) => item.id)).toEqual(["b", "c"]);
  });

  it("sorts by newest, top rated or most liked", () => {
    expect(filterAndSortRecommendations(LIST, "", "newest").map((item) => item.id)).toEqual(["b", "a", "c"]);
    expect(filterAndSortRecommendations(LIST, "", "topRated").map((item) => item.id)).toEqual(["b", "a", "c"]);
    expect(filterAndSortRecommendations(LIST, "", "mostLiked").map((item) => item.id)).toEqual(["c", "a", "b"]);
  });

  it("does not modify the original list", () => {
    const copy = [...LIST];
    filterAndSortRecommendations(LIST, "", "mostLiked");
    expect(LIST).toEqual(copy);
  });
});
