import { COLORS, FONTS, FONT_SIZE, RADIUS, SPACING } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { useState, type ComponentProps } from "react";
import {
    StyleSheet,
    Text,
    TextInput,
    View,
    type TextInputProps,
} from "react-native";

type Props = TextInputProps & {
  label: string;
  icon?: ComponentProps<typeof Ionicons>["name"];
  // Message d'erreur (en rouge) ; remplace l'aide quand il est présent
  error?: string;
  // Texte d'aide discret sous le champ (ex. compteur de caractères)
  hint?: string;
};

// Champ de formulaire de base : libellé, cadre qui change au focus, message d'erreur.
// Les champs du formulaire (nom, description, adresse) s'appuient tous dessus.
export default function FormInput({
  label,
  icon,
  error,
  hint,
  ...inputProps
}: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>

      <View
        style={[
          styles.box,
          inputProps.multiline && styles.boxMultiline,
          focused && styles.boxFocused,
          Boolean(error) && styles.boxInvalid,
        ]}
      >
        {icon ? (
          <Ionicons name={icon} size={20} color={COLORS.primary} />
        ) : null}
        <TextInput
          {...inputProps}
          accessibilityLabel={label}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholderTextColor={COLORS.textMuted}
          selectionColor={COLORS.primary}
          style={[styles.input, inputProps.multiline && styles.inputMultiline]}
        />
      </View>

      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 6,
  },
  label: { fontFamily: FONTS.bold,
    color: COLORS.text,
    fontSize: FONT_SIZE.body,
  },
  box: {
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderColor: COLORS.border,
    borderRadius: RADIUS.input,
    borderWidth: 1.5,
    flexDirection: "row",
    gap: 12,
    minHeight: 54,
    paddingHorizontal: SPACING.medium,
  },
  boxMultiline: {
    alignItems: "flex-start",
    paddingVertical: 14,
  },
  boxFocused: {
    borderColor: COLORS.primary,
  },
  boxInvalid: {
    borderColor: COLORS.danger,
  },
  input: { fontFamily: FONTS.regular,
    color: COLORS.text,
    flex: 1,
    fontSize: FONT_SIZE.input,
  },
  inputMultiline: {
    minHeight: 110,
    textAlignVertical: "top",
  },
  error: { fontFamily: FONTS.regular,
    color: COLORS.dangerText,
    fontSize: FONT_SIZE.small,
  },
  hint: { fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.small,
    textAlign: "right",
  },
});
