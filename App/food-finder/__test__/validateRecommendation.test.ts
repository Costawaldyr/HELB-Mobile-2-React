import {
    MAX_DESCRIPTION_LENGTH,
    MAX_NAME_LENGTH,
} from "@/constants/recommendation";
import {
    hasErrors,
    validateRecommendation,
} from "@/utils/validateRecommendation";

const VALID = {
  restaurantName: "Pizzeria Roma",
  description: "Great pasta and friendly staff.",
  rating: 4,
};

describe("validateRecommendation", () => {
  it("accepts a complete recommendation", () => {
    expect(validateRecommendation(VALID)).toEqual({});
  });

  it("rejects an empty or whitespace-only name", () => {
    expect(
      validateRecommendation({ ...VALID, restaurantName: "   " })
        .restaurantName,
    ).toBeDefined();
  });

  it("rejects a name that is too long", () => {
    const longName = "a".repeat(MAX_NAME_LENGTH + 1);
    expect(
      validateRecommendation({ ...VALID, restaurantName: longName })
        .restaurantName,
    ).toBeDefined();
  });

  it("rejects a description that is too short or too long", () => {
    expect(
      validateRecommendation({ ...VALID, description: "ok" }).description,
    ).toBeDefined();
    const tooLong = "a".repeat(MAX_DESCRIPTION_LENGTH + 1);
    expect(
      validateRecommendation({ ...VALID, description: tooLong }).description,
    ).toBeDefined();
  });

  it.each([0, 6, 2.5, -1])("rejects the rating %p", (rating) => {
    expect(validateRecommendation({ ...VALID, rating }).rating).toBeDefined();
  });

  it("reports every invalid field at once", () => {
    const errors = validateRecommendation({
      restaurantName: "",
      description: "",
      rating: 0,
    });
    expect(Object.keys(errors).sort()).toEqual([
      "description",
      "rating",
      "restaurantName",
    ]);
    expect(hasErrors(errors)).toBe(true);
  });
});
