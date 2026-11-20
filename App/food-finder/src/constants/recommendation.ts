// Règles du formulaire d'ajout de recommandation (Code généré avec l'aide de Claude, IA)

export const RATING_MIN = 1;
export const RATING_MAX = 5;
export const MIN_NAME_LENGTH = 2;
export const MAX_NAME_LENGTH = 60;
export const MIN_DESCRIPTION_LENGTH = 10;
export const MAX_DESCRIPTION_LENGTH = 500;
export const MAX_ADDRESS_LENGTH = 120;

// Les photos sont stockées dans le document Firestore (limite 1 Mo) : on les réduit
export const MAX_PHOTOS = 3;
export const PHOTO_MAX_WIDTH = 800;
export const PHOTO_QUALITY = 0.5;

// Texte affiché sous les étoiles pour que la note soit compréhensible
export const RATING_LABELS: Record<number, string> = {
  1: "Not good",
  2: "Could be better",
  3: "Good",
  4: "Very good",
  5: "Excellent!",
};
