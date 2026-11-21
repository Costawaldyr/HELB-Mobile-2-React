import { StyleProp, StyleSheet, TextInput, TextInputProps, TextStyle, View } from "react-native";

import { COLORS, FONTS, FONT_SIZE, RADIUS, SPACING } from "@/constants/theme";
import { useState } from "react";

type Props = TextInputProps & { style?: StyleProp<TextStyle> };

const INPUT_HEIGHT = 48;

// Champ de connexion / inscription : fond blanc, bordure fine, bordure colorée au focus
export function AuthTextInput(props: Props) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.field, focused && styles.focused]}>
      <TextInput
        {...props}
        style={[styles.input, props.style]}
        placeholderTextColor={COLORS.textMuted}
        selectionColor={COLORS.primary}
        cursorColor={COLORS.primary}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: RADIUS.input,
    borderWidth: 1,
    height: INPUT_HEIGHT,
    justifyContent: "center",
    marginBottom: SPACING.small,
    width: "100%",
  },
  input: { fontFamily: FONTS.regular,
    color: COLORS.text,
    flex: 1,
    fontSize: FONT_SIZE.input,
    paddingHorizontal: SPACING.medium,
    paddingVertical: 0,
  },
  focused: {
    borderColor: COLORS.primary,
  },
});
