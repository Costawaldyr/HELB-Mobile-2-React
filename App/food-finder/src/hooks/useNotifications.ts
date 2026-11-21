import { subscribeToNotifications } from "@/services/notificationService";
import type { AppNotification } from "@/types/models";
import { useEffect, useState } from "react";

type NotificationState = {
  userId: string | null;
  notifications: AppNotification[];
  error: string | null;
};

const EMPTY_STATE: NotificationState = {
  userId: null,
  notifications: [],
  error: null,
};

export function useNotifications(userId: string | null) {
  const [state, setState] = useState<NotificationState>(EMPTY_STATE);

  useEffect(() => {
    if (!userId) return;
    return subscribeToNotifications(
      userId,
      (notifications) => setState({ userId, notifications, error: null }),
      () => setState({
        userId,
        notifications: [],
        error: "Could not load notifications.",
      }),
    );
  }, [userId]);

  // loaded : la première réponse de Firestore est arrivée (sert à ne pas annoncer
  // comme "nouvelles" les notifications déjà là à l'ouverture de l'app)
  const loaded = Boolean(userId) && state.userId === userId;
  const currentState = loaded ? state : EMPTY_STATE;
  const unreadCount = currentState.notifications.filter((notification) => !notification.readAt).length;

  return { ...currentState, unreadCount, loaded };
}
