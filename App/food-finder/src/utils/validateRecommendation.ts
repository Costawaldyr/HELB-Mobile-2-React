// Code généré avec l'aide de ChatGPT (IA)
import {
    MAX_DESCRIPTION_LENGTH,
    MAX_NAME_LENGTH,
    MIN_DESCRIPTION_LENGTH,
    MIN_NAME_LENGTH,
    RATING_MAX,
    RATING_MIN,
} from "@/constants/recommendation";

export type RecommendationField = "restaurantName" | "description" | "rating";
export type RecommendationErrors = Partial<Record<RecommendationField, string>>;

type Fields = {
  restaurantName: string;
  description: string;
  rating: number;
};

// Retourne un objet vide quand tout est valide, sinon un message par champ
export function validateRecommendation(fields: Fields): RecommendationErrors {
  const errors: RecommendationErrors = {};
  const name = fields.restaurantName.trim();
  const description = fields.description.trim();

  if (name.length < MIN_NAME_LENGTH) {
    errors.restaurantName = "Enter the name of the restaurant.";
  } else if (name.length > MAX_NAME_LENGTH) {
    errors.restaurantName = `Name must be at most ${MAX_NAME_LENGTH} characters.`;
  }

  if (description.length < MIN_DESCRIPTION_LENGTH) {
    errors.description = `Tell us a bit more (at least ${MIN_DESCRIPTION_LENGTH} characters).`;
  } else if (description.length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Description must be at most ${MAX_DESCRIPTION_LENGTH} characters.`;
  }

  if (
    !Number.isInteger(fields.rating) ||
    fields.rating < RATING_MIN ||
    fields.rating > RATING_MAX
  ) {
    errors.rating = "Choose a rating from 1 to 5 stars.";
  }

  return errors;
}

export function hasErrors(errors: RecommendationErrors): boolean {
  return Object.keys(errors).length > 0;
}
