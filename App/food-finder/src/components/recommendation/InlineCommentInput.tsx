import Avatar from "@/components/common/Avatar";
import { COLORS, FONTS, FONT_SIZE, RADIUS, SPACING } from "@/constants/theme";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

const MAX_COMMENT_LENGTH = 1000;
const AVATAR_SIZE = 28;

type Props = {
  // Renvoie true si le commentaire a été publié (le champ est alors vidé)
  onSubmit: (message: string) => Promise<boolean>;
  autoFocus?: boolean;
};

// Champ "Add a comment…" directement sous le post dans le fil (comme Instagram)
export default function InlineCommentInput({ onSubmit, autoFocus = false }: Props) {
  const user = useCurrentUser();
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const canSend = message.trim().length > 0 && !isSending;

  async function send() {
    if (!canSend) return;
    setIsSending(true);
    const sent = await onSubmit(message.trim());
    setIsSending(false);
    if (sent) setMessage("");
  }

  return (
    <View style={styles.row}>
      <Avatar photoUrl={user?.photoUrl ?? null} initial={user?.initial ?? "?"} size={AVATAR_SIZE} />
      <TextInput
        value={message}
        onChangeText={setMessage}
        placeholder="Add a comment…"
        placeholderTextColor={COLORS.textMuted}
        style={styles.input}
        autoFocus={autoFocus}
        multiline
        maxLength={MAX_COMMENT_LENGTH}
        accessibilityLabel="Write a comment"
      />
      <Pressable onPress={send} disabled={!canSend} accessibilityRole="button" accessibilityLabel="Post comment" hitSlop={8}>
        {isSending ? (
          <ActivityIndicator size="small" color={COLORS.primary} />
        ) : (
          <Text style={[styles.post, !canSend && styles.postDisabled]}>Post</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: "center", flexDirection: "row", gap: SPACING.small },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.input,
    color: COLORS.text,
    flex: 1,
    fontFamily: FONTS.regular,
    fontSize: FONT_SIZE.small,
    maxHeight: 90,
    paddingHorizontal: SPACING.small,
    paddingVertical: 8,
  },
  post: { color: COLORS.link, fontFamily: FONTS.semibold, fontSize: FONT_SIZE.small },
  postDisabled: { opacity: 0.4 },
});
