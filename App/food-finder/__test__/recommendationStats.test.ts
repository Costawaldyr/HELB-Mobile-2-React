import { averageRating } from "@/utils/recommendationStats";

describe("averageRating", () => {
  it("returns null for an empty list", () => {
    expect(averageRating([])).toBeNull();
  });

  it("rounds to one decimal", () => {
    expect(averageRating([{ rating: 5 }, { rating: 4 }, { rating: 4 }])).toBe(
      4.3,
    );
  });
});
