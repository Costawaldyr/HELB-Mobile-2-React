import { useToast } from "@/components/feedback/ToastProvider";
import { subscribeToRecommendation } from "@/services/recommendationService";
import type { Recommendation } from "@/types/models";
import { useEffect, useState } from "react";

type State = { id: string | null; recommendation: Recommendation | null };

// Une recommandation en temps réel (likes, nombre de commentaires mis à jour en direct)
export function useRecommendation(id: string | null) {
  const toast = useToast();
  const [state, setState] = useState<State>({ id: null, recommendation: null });

  useEffect(() => {
    if (!id) return;
    return subscribeToRecommendation(
      id,
      (recommendation) => setState({ id, recommendation }),
      () => {
        setState({ id, recommendation: null });
        toast.show("Could not load this recommendation.", "error");
      },
    );
  }, [id, toast]);

  const loaded = state.id === id;
  return { recommendation: loaded ? state.recommendation : null, loading: Boolean(id) && !loaded };
}
