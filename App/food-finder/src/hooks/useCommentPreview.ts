import { subscribeToLatestComments } from "@/services/recommendationService";
import type { RecommendationComment } from "@/types/models";
import { useEffect, useState } from "react";

// Nombre de commentaires montrés sous un post dans le fil (comme Instagram)
export const PREVIEW_COMMENT_COUNT = 2;

type State = { recommendationId: string | null; comments: RecommendationComment[] };

// Les 2 derniers commentaires d'une reco, en temps réel.
// enabled = false quand la reco n'a aucun commentaire : pas d'abonnement inutile.
export function useCommentPreview(recommendationId: string, enabled: boolean): RecommendationComment[] {
  const [state, setState] = useState<State>({ recommendationId: null, comments: [] });

  useEffect(() => {
    if (!enabled) return;
    return subscribeToLatestComments(recommendationId, PREVIEW_COMMENT_COUNT, (comments) =>
      setState({ recommendationId, comments }),
    );
  }, [recommendationId, enabled]);

  return enabled && state.recommendationId === recommendationId ? state.comments : [];
}
