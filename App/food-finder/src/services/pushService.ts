import { PUSH_TOKENS_COLLECTION } from "@/constants/firestore";
import { db } from "@/firebase/firebase";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import { doc, getDoc, runTransaction, serverTimestamp } from "firebase/firestore";
import { Platform } from "react-native";

// Notifications push : elles arrivent même quand l'app est fermée, avec le son du téléphone.
// Doc : https://docs.expo.dev/versions/v58.0.0/sdk/notifications/
// Envoi via le service gratuit d'Expo : https://docs.expo.dev/push-notifications/sending-notifications/

export const ANDROID_CHANNEL_ID = "default";
const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";
// L'API Expo accepte au maximum 100 messages par requête
const MAX_MESSAGES_PER_REQUEST = 100;

export type PushMessage = {
  recipientId: string;
  title: string;
  body: string;
  // Ouvert quand on touche la notification
  recommendationId: string;
};

// Afficher aussi la notification (bannière + son) quand l'app est ouverte
export function configureForegroundNotifications() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
}

// Identifiant du projet EAS (ajouté dans app.json par `npx eas-cli init`) : obligatoire
// pour obtenir un jeton push Expo. Sans lui, les notifications restent dans l'app.
function getProjectId(): string | null {
  const fromEas = Constants.easConfig?.projectId;
  const fromConfig = Constants.expoConfig?.extra?.eas?.projectId;
  return fromEas || fromConfig || process.env.EXPO_PUBLIC_EAS_PROJECT_ID || null;
}

export type PushRegistration =
  | { status: "registered"; token: string }
  | { status: "denied" | "no-project" | "simulator" | "error" };

// Demande la permission, crée le canal Android (avec son) et enregistre le jeton dans Firestore
export async function registerForPushNotifications(userId: string): Promise<PushRegistration> {
  if (Platform.OS !== "ios" && Platform.OS !== "android") return { status: "error" };

  const projectId = getProjectId();
  if (!projectId) return { status: "no-project" };
  const platform = Platform.OS;

  if (Platform.OS === "android") {
    // Android 13+ : le canal doit exister AVANT de demander la permission
    await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
      name: "FoodFinder",
      importance: AndroidImportance.HIGH,
      sound: "default",
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#12406B",
    });
  }

  const current = await Notifications.getPermissionsAsync();
  const permission = current.granted ? current : await Notifications.requestPermissionsAsync();
  if (!permission.granted) return { status: "denied" };

  // Les jetons push n'existent que sur un vrai téléphone
  if (!Device.isDevice) return { status: "simulator" };

  try {
    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
    const tokenRef = doc(db, PUSH_TOKENS_COLLECTION, userId);
    await runTransaction(db, async (transaction) => {
      const previous = (await transaction.get(tokenRef)).data();
      const tokensByPlatform: Partial<Record<"ios" | "android", string>> = {
        ...previous?.tokensByPlatform,
      };
      if (
        (previous?.platform === "ios" || previous?.platform === "android")
        && typeof previous.token === "string"
      ) {
        const previousPlatform: "ios" | "android" = previous.platform;
        tokensByPlatform[previousPlatform] = previous.token;
      }
      tokensByPlatform[platform] = token;
      transaction.set(tokenRef, { token, platform, tokensByPlatform, updatedAt: serverTimestamp() });
    });
    return { status: "registered", token };
  } catch {
    return { status: "error" };
  }
}

// Construit les messages de l'API Expo (fonction pure, testée)
export function buildExpoMessages(messages: PushMessage[], tokens: ReadonlyMap<string, readonly string[]>) {
  return messages
    .flatMap((message) => (tokens.get(message.recipientId) ?? []).map((token) => ({
      to: token,
      title: message.title,
      body: message.body,
      sound: "default",
      priority: "high",
      channelId: ANDROID_CHANNEL_ID,
      data: { recommendationId: message.recommendationId },
    })));
}

async function getTokens(recipientIds: string[]): Promise<Map<string, string[]>> {
  const unique = [...new Set(recipientIds)];
  const snapshots = await Promise.all(unique.map((id) => getDoc(doc(db, PUSH_TOKENS_COLLECTION, id))));
  const tokens = new Map<string, string[]>();
  snapshots.forEach((snapshot, index) => {
    const data = snapshot.data();
    if (!data) return;

    const deviceTokens = [data.tokensByPlatform?.ios, data.tokensByPlatform?.android];
    if (data.platform === "ios") deviceTokens[0] = data.token;
    if (data.platform === "android") deviceTokens[1] = data.token;
    if (!data.platform) deviceTokens.push(data.token);

    tokens.set(unique[index], [...new Set(deviceTokens.filter(
      (token): token is string => typeof token === "string" && token.length > 0,
    ))]);
  });
  return tokens;
}

// Envoie les push aux destinataires qui ont activé les notifications.
// Toujours appelé "en plus" de la notification Firestore : si le push échoue, rien n'est perdu.
export async function sendPushNotifications(messages: PushMessage[]): Promise<void> {
  if (messages.length === 0) return;
  const tokens = await getTokens(messages.map((message) => message.recipientId));
  const expoMessages = buildExpoMessages(messages, tokens);

  for (let start = 0; start < expoMessages.length; start += MAX_MESSAGES_PER_REQUEST) {
    const response = await fetch(EXPO_PUSH_URL, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(expoMessages.slice(start, start + MAX_MESSAGES_PER_REQUEST)),
    });
    if (!response.ok) {
      console.warn("Expo push request failed", response.status);
      continue;
    }
    const result: { data?: { status: string; details?: { error?: string } }[] } = await response.json();
    for (const ticket of result.data ?? []) {
      if (ticket.status === "error") {
        console.warn("Expo push notification rejected", ticket.details?.error ?? "unknown");
      }
    }
  }
}
