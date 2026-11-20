import { RESTAURANTS_COLLECTION } from "@/constants/firestore";
import { db } from "@/firebase/firebase";
import type { RestaurantStats } from "@/types/models";
import { doc, onSnapshot, type DocumentData, type Unsubscribe } from "firebase/firestore";

// Transforme le document "restaurants/{id}" en statistiques prêtes à afficher.
// On stocke la somme des notes (ratingSum) plutôt que la moyenne : ajouter ou retirer
// un avis devient une simple addition, faisable avec increment() dans une transaction.
export function toRestaurantStats(id: string, data: DocumentData): RestaurantStats {
  const reviewCount = Number(data.reviewCount ?? 0);
  const ratingSum = Number(data.ratingSum ?? 0);
  return {
    id,
    name: String(data.name ?? ""),
    reviewCount,
    averageRating: reviewCount > 0 ? Math.round((ratingSum / reviewCount) * 10) / 10 : null,
  };
}

export function subscribeToRestaurant(
  restaurantId: string,
  onData: (stats: RestaurantStats | null) => void,
): Unsubscribe {
  return onSnapshot(
    doc(db, RESTAURANTS_COLLECTION, restaurantId),
    (snapshot) => {
      const data = snapshot.data();
      onData(data ? toRestaurantStats(snapshot.id, data) : null);
    },
    // Les statistiques sont un bonus : en cas d'erreur on n'affiche simplement rien
    () => onData(null),
  );
}
