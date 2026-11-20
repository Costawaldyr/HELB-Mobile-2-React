import { NOTIFICATIONS_COLLECTION } from "@/constants/firestore";
import { db } from "@/firebase/firebase";
import type { AppNotification } from "@/types/models";
import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type QueryDocumentSnapshot,
  type Unsubscribe,
} from "firebase/firestore";

function toAppNotification(snapshot: QueryDocumentSnapshot<DocumentData>): AppNotification {
  const data = snapshot.data({ serverTimestamps: "estimate" });
  const createdAt = typeof data.createdAt?.toDate === "function"
    ? data.createdAt.toDate().toISOString()
    : new Date().toISOString();
  const readAt = typeof data.readAt?.toDate === "function"
    ? data.readAt.toDate().toISOString()
    : null;

  return {
    id: snapshot.id,
    recipientId: String(data.recipientId ?? ""),
    actorId: String(data.actorId ?? ""),
    actorName: String(data.actorName ?? "Un membre"),
    actorPhotoUrl: typeof data.actorPhotoUrl === "string" ? data.actorPhotoUrl : null,
    type: data.type,
    recommendationId: String(data.recommendationId ?? ""),
    recommendationName: String(data.recommendationName ?? "une recommandation"),
    commentId: typeof data.commentId === "string" ? data.commentId : null,
    parentCommentId: typeof data.parentCommentId === "string" ? data.parentCommentId : null,
    message: String(data.message ?? ""),
    createdAt,
    readAt,
  };
}

export function subscribeToNotifications(
  userId: string,
  onData: (notifications: AppNotification[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const notificationsQuery = query(
    collection(db, NOTIFICATIONS_COLLECTION),
    where("recipientId", "==", userId),
  );

  return onSnapshot(notificationsQuery, (snapshot) => {
    const notifications = snapshot.docs.map(toAppNotification);
    notifications.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    onData(notifications);
  }, onError);
}

export function markNotificationAsRead(notificationId: string): Promise<void> {
  return updateDoc(doc(db, NOTIFICATIONS_COLLECTION, notificationId), {
    readAt: serverTimestamp(),
  });
}

export function markNotificationsAsRead(notifications: AppNotification[]): Promise<void> {
  const unread = notifications.filter((notification) => !notification.readAt);
  if (unread.length === 0) return Promise.resolve();

  const chunks: AppNotification[][] = [];
  for (let index = 0; index < unread.length; index += 450) {
    chunks.push(unread.slice(index, index + 450));
  }

  return chunks.reduce(async (previousCommit, chunk) => {
    await previousCommit;
    const batch = writeBatch(db);
    chunk.forEach((notification) => {
      batch.update(doc(db, NOTIFICATIONS_COLLECTION, notification.id), {
        readAt: serverTimestamp(),
      });
    });
    await batch.commit();
  }, Promise.resolve());
}
