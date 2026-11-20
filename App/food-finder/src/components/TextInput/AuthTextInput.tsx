import { BlurView } from "expo-blur";
import { StyleProp, StyleSheet, TextInput, TextInputProps, TextStyle } from "react-native";

import { COLORS, SPACING } from "@/constants/theme";
import { useState } from "react";

type Props = TextInputProps & { style?: StyleProp<TextStyle> };

export function AuthTextInput(props: Props) {
  const [focused, setFocused] = useState(false);
  return (
    <BlurView
      intensity={70}
      tint="light"
      style={[styles.blur, focused && styles.focused]}
    >
      <TextInput
        {...props}
        style={[styles.input, props.style]}
        placeholderTextColor={COLORS.textMuted}
        selectionColor={COLORS.primary}
        cursorColor={COLORS.primary}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
    </BlurView>
  );
}

const styles = StyleSheet.create({
  blur: {
    width: "100%",
    height: 56,
    justifyContent: "center",
    borderRadius: 999,
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.28)",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.45)",
    marginBottom: SPACING.medium,

    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 2,
    },

    elevation: 3,
  },

  input: {
    flex: 1,
    paddingHorizontal: 22,
    paddingVertical: 0,
    color: COLORS.text,
    fontSize: 16,
  },

  focused: {
    borderColor: COLORS.primary,
    borderWidth: 2,
  },
});
