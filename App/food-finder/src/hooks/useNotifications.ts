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
        error: "Impossible de charger les notifications.",
      }),
    );
  }, [userId]);

  const currentState = state.userId === userId ? state : EMPTY_STATE;
  const unreadCount = currentState.notifications.filter((notification) => !notification.readAt).length;

  return { ...currentState, unreadCount };
}
