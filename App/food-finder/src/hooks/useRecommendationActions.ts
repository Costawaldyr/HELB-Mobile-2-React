import { useToast } from "@/components/feedback/ToastProvider";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { createRecommendationComment, toggleRecommendationLike } from "@/services/recommendationService";
import type { Recommendation } from "@/types/models";
import { feedback } from "@/utils/feedback";
import { shareRecommendation } from "@/utils/share";

// Actions possibles sur une recommandation, avec leur retour utilisateur (toast + vibration).
// Utilisé par l'accueil, le profil d'un membre, "My recommendations" et le détail :
// la logique n'est écrite qu'une fois.
export function useRecommendationActions() {
  const user = useCurrentUser();
  const toast = useToast();

  function isLiked(recommendation: Recommendation): boolean {
    return Boolean(user && recommendation.likedBy.includes(user.id));
  }

  function like(recommendation: Recommendation) {
    if (!user) {
      toast.show("Sign in to like a recommendation.", "error");
      return;
    }
    feedback.tap();
    toggleRecommendationLike(recommendation.id, user.id).catch(() =>
      toast.show("Could not update the like. Try again.", "error"),
    );
  }

  function share(recommendation: Recommendation) {
    shareRecommendation(recommendation)
      .then((shared) => {
        if (shared) feedback.success();
      })
      .catch(() => toast.show("Could not open the share menu.", "error"));
  }

  // Commentaire écrit directement sous le post, dans le fil. Renvoie true si publié.
  async function comment(recommendation: Recommendation, message: string): Promise<boolean> {
    if (!user) {
      toast.show("Sign in to comment.", "error");
      return false;
    }
    try {
      await createRecommendationComment(recommendation.id, user, message, null);
      feedback.success();
      return true;
    } catch {
      toast.show("Could not publish your comment. Try again.", "error");
      return false;
    }
  }

  return { isLiked, like, share, comment };
}
