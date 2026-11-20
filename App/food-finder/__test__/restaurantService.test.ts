import { toRestaurantStats } from "@/services/restaurantService";

jest.mock("firebase/firestore", () => ({ doc: jest.fn(), onSnapshot: jest.fn() }));

describe("toRestaurantStats", () => {
  it("computes the average from the sum of ratings", () => {
    expect(toRestaurantStats("roma", { name: "Roma", reviewCount: 3, ratingSum: 13 })).toEqual({
      id: "roma",
      name: "Roma",
      reviewCount: 3,
      averageRating: 4.3,
    });
  });

  it("has no average when every review was deleted", () => {
    expect(toRestaurantStats("roma", { name: "Roma", reviewCount: 0, ratingSum: 0 }).averageRating).toBeNull();
  });
});
