import type { Recommendation } from "@/types/models";
import { buildRecommendationMessage } from "@/utils/share";

const RECOMMENDATION: Recommendation = {
  id: "r1",
  restaurantId: "pizzeria-roma",
  restaurantName: "Pizzeria Roma",
  description: "Great pasta.",
  imageUrls: [],
  rating: 5,
  likeCount: 0,
  likedBy: [],
  network: { ssid: "HELB", id: "public-abc" },
  location: { latitude: null, longitude: null, address: "Rue Neuve 1, 1000 Bruxelles" },
  author: { id: "u1", name: "Costa", avatarUrl: null },
  createdAt: "2026-11-20T10:00:00.000Z",
};

describe("buildRecommendationMessage", () => {
  it("contains the restaurant, the rating, the review, the address, the author and the link", () => {
    const message = buildRecommendationMessage(RECOMMENDATION, "foodfinder://recommendation/r1");

    expect(message).toBe(
      [
        "Pizzeria Roma — 5/5 on FoodFinder",
        '"Great pasta."',
        "📍 Rue Neuve 1, 1000 Bruxelles",
        "Recommended by Costa",
        "foodfinder://recommendation/r1",
      ].join("\n"),
    );
  });

  it("skips the empty review and address lines", () => {
    const message = buildRecommendationMessage(
      { ...RECOMMENDATION, description: "", location: { latitude: null, longitude: null, address: "" } },
      "link",
    );
    expect(message.split("\n")).toHaveLength(3);
  });
});
