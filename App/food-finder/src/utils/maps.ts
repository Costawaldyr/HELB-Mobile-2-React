// Code généré avec l'aide de ChatGPT   (IA)
import type { RecommendationLocation } from "@/types/models";

const MAPS_SEARCH_URL = "https://www.google.com/maps/search/?api=1&query=";

// Lien Maps : on préfère les coordonnées GPS (précises), sinon l'adresse écrite
export function buildMapsUrl(location: RecommendationLocation): string | null {
  const { latitude, longitude, address } = location;

  if (latitude !== null && longitude !== null) {
    return `${MAPS_SEARCH_URL}${latitude},${longitude}`;
  }

  if (address.trim()) {
    return `${MAPS_SEARCH_URL}${encodeURIComponent(address.trim())}`;
  }

  return null;
}
