import {
  NETWORK_MEMBERS_COLLECTION,
  NOTIFICATIONS_COLLECTION,
  RECOMMENDATIONS_COLLECTION,
} from "@/constants/firestore";
import { db } from "@/firebase/firebase";
import { sendPushNotifications } from "@/services/pushService";
import type { UserProfile } from "@/types/models";
import { collection, doc, getDocs, query, serverTimestamp, where, writeBatch } from "firebase/firestore";

// Pas plus de 100 notifications par publication (évite d'inonder le réseau)
export const MAX_POST_RECIPIENTS = 100;
// Les règles Firestore lisent 2 documents par notification : on écrit par petits lots
// pour rester sous la limite de lectures d'une écriture groupée.
const NOTIFICATIONS_PER_BATCH = 9;

export type PostNotificationType = "network_post" | "restaurant_post";
export type PostRecipient = { recipientId: string; type: PostNotificationType };

type PublishedRecommendation = {
  id: string;
  restaurantId: string;
  restaurantName: string;
  networkId: string;
};

// Qui prévenir d'une nouvelle recommandation (fonction pure, testée) :
// - les personnes qui ont aimé ce restaurant dans une autre reco ("restaurant_post", plus précis)
// - les autres membres du réseau Wi-Fi ("network_post")
// L'auteur n'est jamais prévenu, et chaque personne ne reçoit qu'une notification.
export function pickPostRecipients(
  authorId: string,
  networkMemberIds: string[],
  restaurantLikerIds: string[],
  max: number = MAX_POST_RECIPIENTS,
): PostRecipient[] {
  const recipients = new Map<string, PostNotificationType>();
  for (const id of restaurantLikerIds) {
    if (id !== authorId) recipients.set(id, "restaurant_post");
  }
  for (const id of networkMemberIds) {
    if (id !== authorId && !recipients.has(id)) recipients.set(id, "network_post");
  }
  return [...recipients].slice(0, max).map(([recipientId, type]) => ({ recipientId, type }));
}

export function postNotificationMessage(type: PostNotificationType, restaurantName: string): string {
  return type === "restaurant_post"
    ? `also recommended "${restaurantName}", a restaurant you liked`
    : `recommended "${restaurantName}" on your Wi-Fi`;
}

async function getNetworkMemberIds(networkId: string): Promise<string[]> {
  const snapshot = await getDocs(
    query(collection(db, NETWORK_MEMBERS_COLLECTION), where("networkId", "==", networkId)),
  );
  return snapshot.docs.map((item) => String(item.data().userId ?? "")).filter(Boolean);
}

// Toutes les personnes qui ont aimé une AUTRE recommandation du même restaurant
async function getRestaurantLikerIds(restaurantId: string, excludeRecommendationId: string): Promise<string[]> {
  const snapshot = await getDocs(
    query(collection(db, RECOMMENDATIONS_COLLECTION), where("restaurantId", "==", restaurantId)),
  );
  return snapshot.docs
    .filter((item) => item.id !== excludeRecommendationId)
    .flatMap((item) => (Array.isArray(item.data().likedBy) ? (item.data().likedBy as string[]) : []));
}

// Envoie les notifications d'une nouvelle recommandation. Appelée après la publication,
// sans bloquer l'utilisateur : si elle échoue, la recommandation reste publiée.
export async function notifyNewRecommendation(
  recommendation: PublishedRecommendation,
  author: UserProfile,
): Promise<number> {
  const [memberIds, likerIds] = await Promise.all([
    getNetworkMemberIds(recommendation.networkId),
    getRestaurantLikerIds(recommendation.restaurantId, recommendation.id),
  ]);
  const recipients = pickPostRecipients(author.id, memberIds, likerIds);

  for (let start = 0; start < recipients.length; start += NOTIFICATIONS_PER_BATCH) {
    const batch = writeBatch(db);
    for (const { recipientId, type } of recipients.slice(start, start + NOTIFICATIONS_PER_BATCH)) {
      batch.set(doc(collection(db, NOTIFICATIONS_COLLECTION)), {
        recipientId,
        actorId: author.id,
        actorName: author.name,
        actorPhotoUrl: author.photoUrl,
        type,
        recommendationId: recommendation.id,
        recommendationName: recommendation.restaurantName,
        commentId: null,
        parentCommentId: null,
        message: postNotificationMessage(type, recommendation.restaurantName),
        createdAt: serverTimestamp(),
        readAt: null,
      });
    }
    await batch.commit();
  }

  // Push (téléphone verrouillé / app fermée), en plus des notifications dans l'app
  await sendPushNotifications(
    recipients.map(({ recipientId, type }) => ({
      recipientId,
      title: author.name,
      body: postNotificationMessage(type, recommendation.restaurantName),
      recommendationId: recommendation.id,
    })),
  ).catch(() => undefined);
  return recipients.length;
}
