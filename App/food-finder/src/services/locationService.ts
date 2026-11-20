import type { RecommendationLocation } from "@/types/models";
import { formatAddress } from "@/utils/formatAddress";
import * as Location from "expo-location";

// Position GPS actuelle + adresse lisible (géocodage inverse).
// Lance une Error avec un message affichable si la permission est refusée.
export async function getCurrentLocation(): Promise<RecommendationLocation> {
  const permission = await Location.requestForegroundPermissionsAsync();

  if (permission.status !== "granted") {
    throw new Error("Allow location access to use your current position.");
  }

  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });
  const { latitude, longitude } = position.coords;

  // Le géocodage peut échouer (pas d'internet) : on garde au moins les coordonnées
  const places = await Location.reverseGeocodeAsync({
    latitude,
    longitude,
  }).catch(() => []);

  return { latitude, longitude, address: formatAddress(places[0]) };
}
