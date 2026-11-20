import NetInfo, { NetInfoStateType } from "@react-native-community/netinfo";
import * as Crypto from "expo-crypto";
import * as Location from "expo-location";
import * as Network from "expo-network";
import { Platform } from "react-native";
import type { DetectedNetwork } from "@/types/models";
import { normalizeSsid } from "@/utils/ssid";

// Le réseau est identifié par son IP publique (hashée) et pas par son nom (SSID) :
// iOS ne donne pas le SSID sans autorisation spéciale d'Apple, alors que tous
// les téléphones derrière la même box / le même routeur ont la même IP publique.
// Comme ça un iPhone et un Android sur le même Wi-Fi obtiennent le même identifiant.
const PUBLIC_IP_URL = "https://api.ipify.org?format=json";
const CACHE_DURATION_MS = 60_000;
let cachedNetworkId: string | null = null;
let cachedLocalIp: string | null = null;
let cacheExpiresAt = 0;

async function getSharedNetworkId(): Promise<string | null> {
  let localIp: string | null = null;
  try {
    localIp = await Network.getIpAddressAsync();
  } catch {
    // The public address can still identify the network if local IP lookup fails.
  }

  if (
    cachedNetworkId &&
    cachedLocalIp === localIp &&
    Date.now() < cacheExpiresAt
  ) {
    return cachedNetworkId;
  }

  const response = await fetch(PUBLIC_IP_URL);
  if (!response.ok) {
    throw new Error("Could not identify this network.");
  }

  const result = (await response.json()) as { ip?: string };
  const publicIp = result.ip?.trim();
  if (!publicIp || !/^[0-9a-f:.]+$/i.test(publicIp)) return null;

  // On ne stocke jamais l'IP en clair dans Firestore, seulement son hash
  const digest = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    publicIp.toLowerCase(),
  );

  cachedNetworkId = `public-${digest}`;
  cachedLocalIp = localIp;
  cacheExpiresAt = Date.now() + CACHE_DURATION_MS;
  return cachedNetworkId;
}

// Seul Android peut lire le nom du Wi-Fi, et seulement si la localisation est autorisée.
// Sur iOS il faudrait l'entitlement "Access WiFi Information" (compte Apple payant) : on ne tente pas.
export function canReadWifiName(): boolean {
  return Platform.OS === "android";
}

async function hasLocationPermission(): Promise<boolean> {
  const permission = await Location.getForegroundPermissionsAsync();
  return permission.granted;
}

// Demandée seulement quand l'utilisateur appuie sur le bouton (pas à chaque détection)
export async function askWifiNamePermission(): Promise<boolean> {
  const permission = await Location.requestForegroundPermissionsAsync();
  return permission.granted;
}

async function readWifiName(): Promise<string | null> {
  if (!canReadWifiName() || !(await hasLocationPermission())) {
    return null;
  }

  const state = await NetInfo.fetch("wifi");
  if (state.type !== NetInfoStateType.wifi) {
    return null;
  }
  return normalizeSsid(state.details.ssid);
}

export async function getCurrentNetwork(): Promise<DetectedNetwork> {
  const state = await Network.getNetworkStateAsync();
  const isWifi =
    state.isConnected === true && state.type === Network.NetworkStateType.WIFI;
  let id: string | null = null;
  let ssid: string | null = null;
  let message = isWifi
    ? "Connected to Wi-Fi"
    : "Connect to Wi-Fi to join its community";

  if (isWifi) {
    try {
      id = await getSharedNetworkId();
      if (!id) message = "This Wi-Fi network could not be identified";
    } catch {
      message =
        "Could not identify this Wi-Fi network. Check your internet connection.";
    }

    // Le nom est un bonus : s'il manque, l'identifiant suffit pour trouver les recos
    ssid = await readWifiName().catch(() => null);
  }

  return {
    id,
    type: state.type?.toString() ?? "UNKNOWN",
    isConnected: state.isConnected ?? false,
    isWifi,
    ssid,
    ssidAvailable: ssid !== null,
    permissionGranted: canReadWifiName() ? await hasLocationPermission() : false,
    message,
  };
}
