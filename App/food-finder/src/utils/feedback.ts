import * as Haptics from "expo-haptics";

// Retour haptique (vibration légère). Ne doit jamais faire planter l'app :
// sur certains appareils (mode économie d'énergie, simulateur) il ne se passe rien.
// Doc : https://docs.expo.dev/versions/v58.0.0/sdk/haptics/
export const feedback = {
  // Appui sur un bouton qui change un état (like, onglet)
  tap: () => Haptics.selectionAsync().catch(() => undefined),
  // Action réussie (publication, commentaire envoyé)
  success: () =>
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined),
  // Action refusée ou en erreur
  error: () =>
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined),
};
