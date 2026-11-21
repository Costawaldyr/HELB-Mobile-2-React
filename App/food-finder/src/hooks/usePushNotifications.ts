import { useCurrentUser } from "@/hooks/useCurrentUser";
import { openRecommendation } from "@/navigation/routes";
import { registerForPushNotifications } from "@/services/pushService";
import * as Notifications from "expo-notifications";
import { useEffect } from "react";

function recommendationIdOf(response: Notifications.NotificationResponse): string | null {
  const id = response.notification.request.content.data?.recommendationId;
  return typeof id === "string" ? id : null;
}

// À monter une fois l'utilisateur connecté (layout des onglets) :
//  1. enregistre le jeton push du téléphone pour cet utilisateur ;
//  2. quand on touche une notification, ouvre la recommandation concernée,
//     y compris si l'app était complètement fermée (useLastNotificationResponse).
export function usePushNotifications() {
  const user = useCurrentUser();
  const userId = user?.id ?? null;
  const lastResponse = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (!userId) return;
    registerForPushNotifications(userId).catch(() => undefined);
  }, [userId]);

  useEffect(() => {
    if (!lastResponse || lastResponse.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    const recommendationId = recommendationIdOf(lastResponse);
    if (recommendationId) openRecommendation(recommendationId);
    // Sinon la même notification rouvrirait l'écran au prochain rendu
    Notifications.clearLastNotificationResponseAsync().catch(() => undefined);
  }, [lastResponse]);
}
