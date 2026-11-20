import { subscribeToRestaurant } from "@/services/restaurantService";
import type { RestaurantStats } from "@/types/models";
import { useEffect, useState } from "react";

type State = { restaurantId: string | null; stats: RestaurantStats | null };

// Nombre d'avis et note moyenne d'un restaurant, mis à jour en temps réel
export function useRestaurantStats(restaurantId: string | null): RestaurantStats | null {
  const [state, setState] = useState<State>({ restaurantId: null, stats: null });

  useEffect(() => {
    if (!restaurantId) return;
    return subscribeToRestaurant(restaurantId, (stats) => setState({ restaurantId, stats }));
  }, [restaurantId]);

  // Évite d'afficher les chiffres de l'ancien restaurant pendant le chargement du nouveau
  return state.restaurantId === restaurantId ? state.stats : null;
}
