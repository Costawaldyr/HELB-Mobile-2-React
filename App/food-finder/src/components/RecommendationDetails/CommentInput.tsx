import { COLORS, RADIUS, SPACING } from "@/constants/theme";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

interface Props {
  replyingTo: string | null;
  onCancelReply: () => void;
  onSubmit: (message: string) => Promise<void> | void;
}

export default function CommentInput({
  replyingTo,
  onCancelReply,
  onSubmit,
}: Props) {
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    const value = message.trim();
    if (!value || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onSubmit(value);
      setMessage("");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <View style={styles.wrapper}>
      {replyingTo && (
        <View style={styles.replyingRow}>
          <Text style={styles.replyingText}>Réponse à {replyingTo}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Annuler la réponse"
            onPress={onCancelReply}
          >
            <Text style={styles.cancel}>Annuler</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.inputRow}>
        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder={
            replyingTo ? "Écrire une réponse…" : "Ajouter un commentaire…"
          }
          placeholderTextColor={COLORS.textMuted}
          multiline
          maxLength={1000}
          editable={!isSubmitting}
          accessibilityLabel="Votre commentaire"
          style={styles.input}
        />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            replyingTo ? "Publier la réponse" : "Publier le commentaire"
          }
          disabled={!message.trim() || isSubmitting}
          onPress={handleSubmit}
          style={[
            styles.sendButton,
            (!message.trim() || isSubmitting) && styles.sendButtonDisabled,
          ]}
        >
          <Text style={styles.sendText}>{isSubmitting ? "…" : "Publier"}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: COLORS.card,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.border,
    paddingHorizontal: SPACING.medium,
    paddingTop: SPACING.small,
    paddingBottom: SPACING.medium,
  },
  replyingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  replyingText: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  cancel: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "600",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
  },
  input: {
    flex: 1,
    maxHeight: 100,
    minHeight: 44,
    color: COLORS.text,
    backgroundColor: "#F5F5F7",
    borderRadius: RADIUS.input,
    paddingHorizontal: 15,
    paddingVertical: 11,
    fontSize: 14,
  },
  sendButton: {
    minHeight: 42,
    justifyContent: "center",
    borderRadius: RADIUS.button,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
  },
  sendButtonDisabled: {
    opacity: 0.45,
  },
  sendText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "700",
  },
});
