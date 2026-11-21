import { useToast } from "@/components/feedback/ToastProvider";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import {
  createRecommendationComment,
  subscribeToRecommendationComments,
  toggleRecommendationCommentLike,
} from "@/services/recommendationService";
import type { RecommendationComment } from "@/types/models";
import { feedback } from "@/utils/feedback";
import { useEffect, useState } from "react";

type CommentsState = { recommendationId: string | null; comments: RecommendationComment[]; loaded: boolean };

// Commentaires d'une recommandation en temps réel + actions (publier, répondre, aimer).
// Utilisé par l'écran de détail ET par la feuille de commentaires de l'accueil.
// recommendationId null = rien à écouter (feuille fermée).
export function useComments(recommendationId: string | null) {
  const user = useCurrentUser();
  const toast = useToast();
  const [state, setState] = useState<CommentsState>({ recommendationId: null, comments: [], loaded: false });
  const [replyTarget, setReplyTarget] = useState<RecommendationComment | null>(null);

  useEffect(() => {
    if (!recommendationId) return;
    return subscribeToRecommendationComments(
      recommendationId,
      (comments) => setState({ recommendationId, comments, loaded: true }),
      () => {
        setState({ recommendationId, comments: [], loaded: true });
        toast.show("Could not load comments. Check your connection.", "error");
      },
    );
  }, [recommendationId, toast]);

  // Évite d'afficher les commentaires d'une autre reco pendant le chargement
  const current = state.recommendationId === recommendationId ? state : { comments: [], loaded: false };

  async function submit(message: string) {
    if (!user || !recommendationId) {
      toast.show("Sign in to comment.", "error");
      return;
    }
    try {
      await createRecommendationComment(recommendationId, user, message, replyTarget?.id ?? null);
      setReplyTarget(null);
      feedback.success();
    } catch {
      toast.show("Could not publish your comment. Try again.", "error");
    }
  }

  function likeComment(commentId: string) {
    if (!user || !recommendationId) return;
    feedback.tap();
    toggleRecommendationCommentLike(recommendationId, commentId, user.id).catch(() =>
      toast.show("Could not update this like.", "error"),
    );
  }

  return {
    comments: current.comments,
    loading: Boolean(recommendationId) && !current.loaded,
    currentUserId: user?.id ?? null,
    replyTarget,
    setReplyTarget,
    submit,
    likeComment,
  };
}
