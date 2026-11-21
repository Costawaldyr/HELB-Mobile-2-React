import {
  NOTIFICATIONS_COLLECTION,
  RECOMMENDATIONS_COLLECTION,
  RESTAURANTS_COLLECTION,
  SAVE_TIMEOUT_MS,
} from "@/constants/firestore";
import { auth, db } from "@/firebase/firebase";
import type { NewRecommendation, NotificationType, Recommendation, RecommendationComment, UserProfile } from "@/types/models";
import { sendPushNotifications } from "@/services/pushService";
import { toRestaurantId } from "@/utils/restaurantId";
import { withTimeout } from "@/utils/withTimeout";
import {
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  increment,
  writeBatch,
  where,
  limit,
  type DocumentData,
  type DocumentSnapshot,
  type QueryDocumentSnapshot,
  type Query,
  type Unsubscribe,
} from "firebase/firestore";

type OnData = (recommendations: Recommendation[]) => void;
type OnError = (error: Error) => void;

const SAVE_ERROR_MESSAGE =
  "Could not reach the server. Check your connection and try again.";

function notificationData(
  recipientId: string,
  user: UserProfile,
  type: NotificationType,
  recommendationId: string,
  recommendationName: string,
  message: string,
  commentId: string | null = null,
  parentCommentId: string | null = null,
) {
  return {
    recipientId,
    actorId: user.id,
    actorName: user.name,
    actorPhotoUrl: user.photoUrl,
    type,
    recommendationId,
    recommendationName,
    commentId,
    parentCommentId,
    message,
    createdAt: serverTimestamp(),
    readAt: null,
  };
}

// Transforme un document Firestore en objet Recommendation
export function toRecommendation(
  snapshot: DocumentSnapshot<DocumentData>,
): Recommendation {
  // "estimate" : tant que le serveur n'a pas confirmé, on a quand même une date
  const data = snapshot.data({ serverTimestamps: "estimate" }) ?? {};
  const createdAt =
    typeof data.createdAt?.toDate === "function"
      ? data.createdAt.toDate().toISOString()
      : new Date().toISOString();

  return {
    id: snapshot.id,
    // Les recos créées avant l'ajout des restaurants n'ont pas de restaurantId : on le recalcule
    restaurantId:
      data.restaurantId ?? toRestaurantId(data.restaurantName ?? "", data.location?.address ?? ""),
    restaurantName: data.restaurantName,
    description: data.description,
    imageUrls: data.imageUrls ?? [],
    rating: data.rating,
    likeCount: Number(data.likeCount ?? 0),
    likedBy: Array.isArray(data.likedBy) ? data.likedBy : [],
    commentCount: data.commentCount ?? 0,
    comments: [],
    network: data.network,
    location: data.location,
    author: data.author,
    createdAt,
  };
}

// Les plus récentes d'abord. On trie ici plutôt que dans la requête :
// where + orderBy sur deux champs différents obligerait à créer un index Firestore.
export function sortByNewest(
  recommendations: Recommendation[],
): Recommendation[] {
  return [...recommendations].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
}

// Écoute une requête en temps réel et renvoie une fonction pour arrêter l'écoute
function subscribeToQuery(
  queryRef: Query<DocumentData>,
  onData: OnData,
  onError: OnError,
): Unsubscribe {
  return onSnapshot(
    queryRef,
    (snapshot) => onData(sortByNewest(snapshot.docs.map(toRecommendation))),
    onError,
  );
}

// Recommandations laissées sur un réseau Wi-Fi donné (home)
export function subscribeToNetworkRecommendations(
  networkId: string,
  onData: OnData,
  onError: OnError,
): Unsubscribe {
  const queryRef = query(
    collection(db, RECOMMENDATIONS_COLLECTION),
    where("network.id", "==", networkId),
  );
  return subscribeToQuery(queryRef, onData, onError);
}

// Recommandations écrites par un utilisateur (écran "My recommendations")
export function subscribeToUserRecommendations(
  userId: string,
  onData: OnData,
  onError: OnError,
): Unsubscribe {
  const queryRef = query(
    collection(db, RECOMMENDATIONS_COLLECTION),
    where("author.id", "==", userId),
  );
  return subscribeToQuery(queryRef, onData, onError);
}

// Crée la recommandation ET met à jour les statistiques du restaurant dans une transaction :
// soit les deux écritures réussissent, soit aucune (pas de compteur faux).
export async function createRecommendation(
  data: NewRecommendation,
): Promise<string> {
  const recommendationRef = doc(collection(db, RECOMMENDATIONS_COLLECTION));
  const restaurantRef = doc(db, RESTAURANTS_COLLECTION, data.restaurantId);

  await withTimeout(
    runTransaction(db, async (transaction) => {
      const restaurant = await transaction.get(restaurantRef);
      if (restaurant.exists()) {
        transaction.update(restaurantRef, {
          reviewCount: increment(1),
          ratingSum: increment(data.rating),
          updatedAt: serverTimestamp(),
        });
      } else {
        transaction.set(restaurantRef, {
          name: data.restaurantName,
          address: data.location.address,
          reviewCount: 1,
          ratingSum: data.rating,
          updatedAt: serverTimestamp(),
        });
      }
      transaction.set(recommendationRef, {
        ...data,
        likeCount: 0,
        likedBy: [],
        commentCount: 0,
        createdAt: serverTimestamp(),
      });
    }),
    SAVE_TIMEOUT_MS,
    SAVE_ERROR_MESSAGE,
  );
  return recommendationRef.id;
}

export function subscribeToRecommendation(
  recommendationId: string,
  onData: (recommendation: Recommendation | null) => void,
  onError: OnError,
): Unsubscribe {
  return onSnapshot(
    doc(db, RECOMMENDATIONS_COLLECTION, recommendationId),
    (snapshot) => onData(snapshot.exists() ? toRecommendation(snapshot) : null),
    onError,
  );
}

export async function toggleRecommendationLike(
  recommendationId: string,
  userId: string,
): Promise<void> {
  const recommendationRef = doc(db, RECOMMENDATIONS_COLLECTION, recommendationId);
  // Rempli dans la transaction si l'auteur doit être prévenu (push envoyé après)
  let likePush: { recipientId: string; body: string } | null = null;
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(recommendationRef);
    if (!snapshot.exists()) return;

    const data = snapshot.data();
    const likedBy: string[] = Array.isArray(data.likedBy) ? data.likedBy : [];
    const hasLiked = likedBy.includes(userId);
    transaction.update(recommendationRef, {
      likedBy: hasLiked ? arrayRemove(userId) : arrayUnion(userId),
      likeCount: increment(hasLiked ? -1 : 1),
    });
    const recipientId = String(data.author?.id ?? "");
    if (!hasLiked && recipientId && recipientId !== userId) {
      const notificationRef = doc(collection(db, NOTIFICATIONS_COLLECTION));
      transaction.set(notificationRef, {
        recipientId,
        actorId: userId,
        actorName: auth.currentUser?.displayName ?? "A member",
        actorPhotoUrl: auth.currentUser?.photoURL ?? null,
        type: "post_like",
        recommendationId,
        recommendationName: String(data.restaurantName ?? "a recommendation"),
        commentId: null,
        parentCommentId: null,
        message: `liked your recommendation "${String(data.restaurantName ?? "")}"`,
        createdAt: serverTimestamp(),
        readAt: null,
      });
      likePush = { recipientId, body: `liked your recommendation "${String(data.restaurantName ?? "")}"` };
    }
  });

  const push = likePush as { recipientId: string; body: string } | null;
  if (push) {
    sendPushNotifications([
      {
        recipientId: push.recipientId,
        title: auth.currentUser?.displayName ?? "A member",
        body: push.body,
        recommendationId,
      },
    ]).catch(() => undefined);
  }
}


// Transforme un document "comments/{id}" en commentaire prêt à afficher
function toComment(item: QueryDocumentSnapshot<DocumentData>): RecommendationComment {
  const data = item.data({ serverTimestamps: "estimate" });
  const createdAt = typeof data.createdAt?.toDate === "function"
    ? data.createdAt.toDate().toISOString()
    : new Date().toISOString();
  return {
    id: item.id,
    author: data.author,
    message: String(data.message ?? ""),
    createdAt,
    likes: Number(data.likes ?? 0),
    likedBy: Array.isArray(data.likedBy) ? data.likedBy : [],
    parentCommentId: typeof data.parentCommentId === "string" ? data.parentCommentId : null,
  };
}

function commentsCollection(recommendationId: string) {
  return collection(db, RECOMMENDATIONS_COLLECTION, recommendationId, "comments");
}

export function subscribeToRecommendationComments(
  recommendationId: string,
  onData: (comments: RecommendationComment[]) => void,
  onError: OnError,
): Unsubscribe {
  const commentsQuery = query(commentsCollection(recommendationId), orderBy("createdAt", "asc"));
  return onSnapshot(commentsQuery, (snapshot) => onData(snapshot.docs.map(toComment)), onError);
}

// Les derniers commentaires d'une reco (aperçu dans le fil, comme sur Instagram).
// On en lit quelques-uns de plus pour pouvoir écarter les réponses sans index composite.
export function subscribeToLatestComments(
  recommendationId: string,
  count: number,
  onData: (comments: RecommendationComment[]) => void,
): Unsubscribe {
  const latestQuery = query(
    commentsCollection(recommendationId),
    orderBy("createdAt", "desc"),
    limit(count * 3),
  );
  return onSnapshot(
    latestQuery,
    (snapshot) => {
      const topLevel = snapshot.docs.map(toComment).filter((comment) => !comment.parentCommentId);
      // Du plus ancien au plus récent, pour lire dans l'ordre de la conversation
      onData(topLevel.slice(0, count).reverse());
    },
    // L'aperçu est un bonus : en cas d'erreur, on n'affiche simplement rien
    () => onData([]),
  );
}

export async function createRecommendationComment(
  recommendationId: string,
  user: UserProfile,
  message: string,
  parentCommentId: string | null,
): Promise<void> {
  const recommendationRef = doc(db, RECOMMENDATIONS_COLLECTION, recommendationId);
  const commentRef = doc(collection(recommendationRef, "comments"));
  const recommendationSnapshot = await getDoc(recommendationRef);
  if (!recommendationSnapshot.exists()) throw new Error("Recommendation not found.");
  const recommendation = recommendationSnapshot.data();
  const parentSnapshot = parentCommentId
    ? await getDoc(doc(db, RECOMMENDATIONS_COLLECTION, recommendationId, "comments", parentCommentId))
    : null;
  const parentAuthor = parentSnapshot?.exists() ? parentSnapshot.data().author : null;
  const batch = writeBatch(db);
  batch.set(commentRef, {
    author: { id: user.id, name: user.name, avatarUrl: user.photoUrl },
    message: message.trim(),
    likes: 0,
    likedBy: [],
    parentCommentId,
    createdAt: serverTimestamp(),
  });
  batch.update(recommendationRef, { commentCount: increment(1) });

  const recipients = new Map<string, { type: NotificationType; message: string }>();
  const recommendationAuthorId = String(recommendation.author?.id ?? "");
  if (recommendationAuthorId && recommendationAuthorId !== user.id) {
    recipients.set(recommendationAuthorId, {
      type: parentCommentId ? "reply" : "comment",
      message: parentCommentId
        ? `replied to a comment on your recommendation "${recommendation.restaurantName}"`
        : `commented on your recommendation "${recommendation.restaurantName}"`,
    });
  }
  const parentAuthorId = String(parentAuthor?.id ?? "");
  if (parentCommentId && parentAuthorId && parentAuthorId !== user.id) {
    recipients.set(parentAuthorId, {
      type: "reply",
      message: `replied to your comment on "${recommendation.restaurantName}"`,
    });
  }
  recipients.forEach(({ type, message }, recipientId) => {
    const notificationRef = doc(collection(db, NOTIFICATIONS_COLLECTION));
    batch.set(notificationRef, notificationData(
      recipientId,
      user,
      type,
      recommendationId,
      String(recommendation.restaurantName ?? "a recommendation"),
      message,
      commentRef.id,
      parentCommentId,
    ));
  });
  await withTimeout(batch.commit(), SAVE_TIMEOUT_MS, SAVE_ERROR_MESSAGE);

  // Push pour l'auteur de la reco / du commentaire (sans bloquer si l'envoi échoue)
  sendPushNotifications(
    [...recipients].map(([recipientId, { message: body }]) => ({
      recipientId,
      title: user.name,
      body,
      recommendationId,
    })),
  ).catch(() => undefined);
}

export async function toggleRecommendationCommentLike(
  recommendationId: string,
  commentId: string,
  userId: string,
): Promise<void> {
  const commentRef = doc(db, RECOMMENDATIONS_COLLECTION, recommendationId, "comments", commentId);
  const recommendationRef = doc(db, RECOMMENDATIONS_COLLECTION, recommendationId);
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(commentRef);
    if (!snapshot.exists()) return;
    const recommendationSnapshot = await transaction.get(recommendationRef);
    const comment = snapshot.data();
    const likedBy: string[] = Array.isArray(comment.likedBy) ? comment.likedBy : [];
    const hasLiked = likedBy.includes(userId);
    transaction.update(commentRef, {
      likedBy: hasLiked ? arrayRemove(userId) : arrayUnion(userId),
      likes: increment(hasLiked ? -1 : 1),
    });
    const recipientId = String(comment.author?.id ?? "");
    if (!hasLiked && recipientId && recipientId !== userId) {
      const recommendationName = recommendationSnapshot.exists()
        ? String(recommendationSnapshot.data().restaurantName ?? "a recommendation")
        : "a recommendation";
      const notificationRef = doc(collection(db, NOTIFICATIONS_COLLECTION));
      transaction.set(notificationRef, notificationData(
        recipientId,
        {
          id: userId,
          name: auth.currentUser?.displayName ?? "A member",
          email: auth.currentUser?.email ?? "",
          initial: auth.currentUser?.displayName?.slice(0, 1) ?? "U",
          photoUrl: auth.currentUser?.photoURL ?? null,
        },
        "comment_like",
        recommendationId,
        recommendationName,
        `liked your comment on "${recommendationName}"`,
        commentId,
      ));
    }
  });
}

// Supprime la recommandation et retire son avis des statistiques du restaurant
export function deleteRecommendation(id: string): Promise<void> {
  const recommendationRef = doc(db, RECOMMENDATIONS_COLLECTION, id);

  return withTimeout(
    runTransaction(db, async (transaction) => {
      const recommendation = await transaction.get(recommendationRef);
      const data = recommendation.data();
      // Anciennes recos (sans restaurantId) : elles n'ont jamais été comptées
      const restaurantRef = data?.restaurantId
        ? doc(db, RESTAURANTS_COLLECTION, data.restaurantId)
        : null;
      const restaurant = restaurantRef ? await transaction.get(restaurantRef) : null;

      if (restaurantRef && restaurant?.exists() && Number(restaurant.data().reviewCount) > 0) {
        transaction.update(restaurantRef, {
          reviewCount: increment(-1),
          ratingSum: increment(-Number(data?.rating ?? 0)),
          updatedAt: serverTimestamp(),
        });
      }
      transaction.delete(recommendationRef);
    }),
    SAVE_TIMEOUT_MS,
    SAVE_ERROR_MESSAGE,
  );
}
