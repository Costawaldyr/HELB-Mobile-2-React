import { COLORS, FONTS, FONT_SIZE } from "@/constants/theme";
import type { RecommendationComment } from "@/types/models";
import { StyleSheet, Text, View } from "react-native";
import EmojiText from "@/components/common/EmojiText";

type Props = { comments: RecommendationComment[] };

// Aperçu des derniers commentaires sous un post : "nom  message" sur une ligne
export default function CommentPreview({ comments }: Props) {
  if (comments.length === 0) return null;

  return (
    <View style={styles.list}>
      {comments.map((comment) => (
        <Text key={comment.id} style={styles.line} numberOfLines={2}>
          <Text style={styles.author}>{comment.author.name}</Text>
          {"  "}
          <EmojiText>{comment.message}</EmojiText>
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 4 },
  line: { color: COLORS.text, fontFamily: FONTS.regular, fontSize: FONT_SIZE.small, lineHeight: 19 },
  author: { fontFamily: FONTS.semibold },
});
