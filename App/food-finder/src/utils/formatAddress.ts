// Code généré avec l'aide de ChatGPT (IA)

// Sous-ensemble de ce que renvoie Location.reverseGeocodeAsync
export type GeocodedPlace = {
  name?: string | null;
  street?: string | null;
  streetNumber?: string | null;
  postalCode?: string | null;
  city?: string | null;
};

// "Rue de la Loi 16, 1000 Brussels" : on ignore les morceaux manquants
export function formatAddress(place: GeocodedPlace | undefined): string {
  if (!place) {
    return "";
  }

  const street = [place.street, place.streetNumber].filter(Boolean).join(" ");
  const city = [place.postalCode, place.city].filter(Boolean).join(" ");
  const address = [street || place.name, city].filter(Boolean).join(", ");

  return address;
}
