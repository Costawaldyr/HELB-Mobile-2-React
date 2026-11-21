import type { RecommendationLocation } from "@/types/models";
import { formatAddress, formatCoordinates } from "@/utils/formatAddress";
import { withTimeout } from "@/utils/withTimeout";
import * as Location from "expo-location";
import { Platform } from "react-native";

// Doc : https://docs.expo.dev/versions/v58.0.0/sdk/location/

// Une position GPS en intérieur peut ne jamais arriver : on n'attend pas plus de 10 s
const POSITION_TIMEOUT_MS = 10_000;
// Position mémorisée par le téléphone acceptée si elle a moins de 5 minutes
const LAST_KNOWN_MAX_AGE_MS = 5 * 60 * 1000;

// Pourquoi la localisation a échoué : l'écran peut proposer d'ouvrir les Réglages
export type LocationFailureReason =
  | "permission-denied" // refusée, on pourra redemander
  | "permission-blocked" // refusée définitivement : seuls les Réglages peuvent la rendre
  | "services-disabled" // GPS / localisation coupés sur le téléphone
  | "unavailable"; // aucune position obtenue à temps

export class LocationError extends Error {
  constructor(
    message: string,
    public readonly reason: LocationFailureReason,
  ) {
    super(message);
  }
}

async function ensurePermission() {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (permission.granted) return;
  if (!permission.canAskAgain) {
    throw new LocationError(
      "Location access is blocked. Allow it in the Settings app.",
      "permission-blocked",
    );
  }
  throw new LocationError("Allow location access to use your current position.", "permission-denied");
}

async function ensureServicesEnabled() {
  if (await Location.hasServicesEnabledAsync()) return;
  // Android : la fenêtre système "Activer la localisation précise" peut tout débloquer
  if (Platform.OS === "android") {
    try {
      await Location.enableNetworkProviderAsync();
      return;
    } catch {
      // L'utilisateur a refusé : on affiche le message ci-dessous
    }
  }
  throw new LocationError("Location services are turned off on this phone.", "services-disabled");
}

// Position fraîche si possible, sinon la dernière position connue du téléphone
async function readPosition(): Promise<Location.LocationObject> {
  try {
    return await withTimeout(
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
      POSITION_TIMEOUT_MS,
      "Position timeout",
    );
  } catch {
    const lastKnown = await Location.getLastKnownPositionAsync({ maxAge: LAST_KNOWN_MAX_AGE_MS });
    if (lastKnown) return lastKnown;
    throw new LocationError(
      "Could not get your position. Move near a window or type the address.",
      "unavailable",
    );
  }
}

// Position GPS actuelle + adresse lisible (géocodage inverse), sur iOS et Android.
// Lance une LocationError avec un message affichable et la raison de l'échec.
export async function getCurrentLocation(): Promise<RecommendationLocation> {
  await ensurePermission();
  await ensureServicesEnabled();

  const { latitude, longitude } = (await readPosition()).coords;

  // Le géocodage peut échouer (pas d'internet, service Android absent) :
  // on garde au moins les coordonnées, affichées à la place de l'adresse
  const places = await Location.reverseGeocodeAsync({ latitude, longitude }).catch(() => []);
  const address = formatAddress(places[0]) || formatCoordinates(latitude, longitude);

  return { latitude, longitude, address };
}
