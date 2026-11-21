import { useToast } from "@/components/feedback/ToastProvider";
import type { AppNotification } from "@/types/models";
import { feedback } from "@/utils/feedback";
import { useEffect, useRef } from "react";

// Notifications arrivées après l'ouverture de l'app et pas encore lues (fonction pure, testée)
export function findNewNotifications(
  notifications: AppNotification[],
  alreadySeenIds: Set<string>,
): AppNotification[] {
  return notifications.filter((notification) => !notification.readAt && !alreadySeenIds.has(notification.id));
}

// Affiche un toast + une vibration quand une notification arrive pendant que l'app est ouverte
// (ex. "Alice recommended "Pizza Roma" on your Wi-Fi"). Les notifications déjà présentes
// à l'ouverture ne sont pas annoncées : elles sont dans le tiroir avec le badge.
export function useNotificationToasts(notifications: AppNotification[], loaded: boolean) {
  const toast = useToast();
  const seenIds = useRef<Set<string> | null>(null);

  useEffect(() => {
    if (!loaded) return;
    if (seenIds.current === null) {
      seenIds.current = new Set(notifications.map((notification) => notification.id));
      return;
    }
    const fresh = findNewNotifications(notifications, seenIds.current);
    fresh.forEach((notification) => seenIds.current?.add(notification.id));
    if (fresh.length === 0) return;

    const [latest] = fresh;
    const others = fresh.length > 1 ? ` (+${fresh.length - 1} more)` : "";
    feedback.tap();
    toast.show(`${latest.actorName} ${latest.message}${others}`, "info");
  }, [notifications, loaded, toast]);
}
