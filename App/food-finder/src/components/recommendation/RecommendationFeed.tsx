import RecommendationFeedItem from "@/components/recommendation/RecommendationFeedItem";
import { SPACING } from "@/constants/theme";
import { useRecommendationActions } from "@/hooks/useRecommendationActions";
import { openRecommendation } from "@/navigation/routes";
import type { Recommendation } from "@/types/models";
import { StyleSheet, View } from "react-native";

type Props = {
  recommendations: Recommendation[];
  // Affiche le nom du Wi-Fi de chaque reco (profil d'un membre, mes recos)
  showNetwork?: boolean;
  // Si fourni, chaque reco a un bouton corbeille (écran "My recommendations")
  onDelete?: (recommendation: Recommendation) => void;
};

// Fil de recommandations réutilisé par l'accueil, le profil d'un membre et "My recommendations" :
// like, partage, commentaire sous le post et ouverture du détail, écrits une seule fois.
export default function RecommendationFeed({ recommendations, showNetwork = false, onDelete }: Props) {
  const actions = useRecommendationActions();

  return (
    <View style={styles.feed}>
      {recommendations.map((recommendation) => (
        <RecommendationFeedItem
          key={recommendation.id}
          recommendation={recommendation}
          showNetwork={showNetwork}
          onPress={() => openRecommendation(recommendation.id)}
          isLiked={actions.isLiked(recommendation)}
          onLike={() => actions.like(recommendation)}
          onShare={() => actions.share(recommendation)}
          onComment={(message) => actions.comment(recommendation, message)}
          onDelete={onDelete ? () => onDelete(recommendation) : undefined}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  feed: { gap: SPACING.large },
});
