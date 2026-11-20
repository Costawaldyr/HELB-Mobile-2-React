import { findPostalCode, toRestaurantId, toSlug } from "@/utils/restaurantId";

// L'identifiant décide quels avis sont regroupés : deux écritures du même
// restaurant doivent donner le même id, deux restaurants différents non.
describe("toSlug", () => {
  it("removes accents, apostrophes and special characters", () => {
    expect(toSlug("Crêpe & Café")).toBe("crepe-cafe");
    expect(toSlug("Domino's Pizza")).toBe("dominos-pizza");
  });
});

describe("findPostalCode", () => {
  it("finds the postal code after the street number", () => {
    expect(findPostalCode("Rue des Deux Tours 61, 1210 Saint-Josse-ten-Noode")).toBe("1210");
  });

  it("returns null when the address has no postal code", () => {
    expect(findPostalCode("")).toBeNull();
  });
});

describe("toRestaurantId", () => {
  it("groups two spellings of the same restaurant", () => {
    expect(toRestaurantId("Domino's Pizza", "Rue des Deux Tours 61, 1210 Saint-Josse")).toBe(
      toRestaurantId("dominos pizza ", "Rue des Deux Tours 61, 1210 Bruxelles"),
    );
  });

  it("separates the same chain in two different towns", () => {
    expect(toRestaurantId("Domino's Pizza", "1210 Saint-Josse")).not.toBe(
      toRestaurantId("Domino's Pizza", "1050 Ixelles"),
    );
  });

  it("never returns an empty id", () => {
    expect(toRestaurantId("!!!", "")).toBe("restaurant");
  });
});
