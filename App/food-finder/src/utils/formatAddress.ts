// Code généré avec l'aide de ChatGPT (IA)

// Sous-ensemble de ce que renvoie Location.reverseGeocodeAsync
export type GeocodedPlace = {
  name?: string | null;
  street?: string | null;
  streetNumber?: string | null;
  postalCode?: string | null;
  city?: string | null;
  // Android uniquement : adresse complète déjà formatée par le système
  formattedAddress?: string | null;
};

const COORDINATE_DECIMALS = 5;

// "50.84123, 4.35678" : affiché quand aucune adresse n'a pu être trouvée
export function formatCoordinates(latitude: number, longitude: number): string {
  return `${latitude.toFixed(COORDINATE_DECIMALS)}, ${longitude.toFixed(COORDINATE_DECIMALS)}`;
}

// "Rue de la Loi 16, 1000 Brussels" : on ignore les morceaux manquants
export function formatAddress(place: GeocodedPlace | undefined): string {
  if (!place) {
    return "";
  }

  const street = [place.street, place.streetNumber].filter(Boolean).join(" ");
  const city = [place.postalCode, place.city].filter(Boolean).join(" ");
  const address = [street || place.name, city].filter(Boolean).join(", ");

  // Sur Android, les champs détaillés sont parfois vides alors que formattedAddress est rempli
  return address || place.formattedAddress || "";
}
