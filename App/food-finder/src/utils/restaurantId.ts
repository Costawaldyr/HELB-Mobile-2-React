// Identifiant d'un restaurant, calculé à partir de son nom et du code postal de l'adresse.
// Deux personnes qui recommandent "Domino's Pizza" à la même adresse (même code postal)
// tombent sur le même restaurant, donc ses avis sont regroupés.
//   "Domino's Pizza" + "Rue des Deux Tours 61, 1210 Saint-Josse" -> "dominos-pizza-1210"

const FALLBACK_ID = "restaurant";
// Code postal belge (4 chiffres) ou français (5 chiffres)
const POSTAL_CODE_PATTERN = /\b\d{4,5}\b/g;

// "Crêpe & Café" -> "crepe-cafe" (sans accents, minuscules, que des lettres/chiffres)
// Suppression des accents avec normalize("NFD") inspirée de Stack Overflow :
// https://stackoverflow.com/questions/990904/remove-accents-diacritics-in-a-string-in-javascript
export function toSlug(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function findPostalCode(address: string): string | null {
  const matches = address.match(POSTAL_CODE_PATTERN);
  // Le code postal vient après le numéro de rue : on prend le dernier trouvé
  return matches ? matches[matches.length - 1] : null;
}

export function toRestaurantId(name: string, address: string): string {
  const slug = toSlug(name) || FALLBACK_ID;
  const postalCode = findPostalCode(address);
  return postalCode ? `${slug}-${postalCode}` : slug;
}
