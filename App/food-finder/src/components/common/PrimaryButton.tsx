import { COLORS, FONTS, RADIUS } from "@/constants/theme";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";

type Props = {
  label: string;
  onPress: () => void;
  isLoading?: boolean;
  disabled?: boolean;
};

export function PrimaryButton({
  label,
  onPress,
  isLoading = false,
  disabled = false,
}: Props) {
  return (
    <Pressable
      disabled={isLoading || disabled}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ disabled: isLoading || disabled, busy: isLoading }}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {isLoading ? (
        <ActivityIndicator color={COLORS.white} />
      ) : (
        <Text style={styles.label}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: "100%",
    height: 48,
    borderRadius: RADIUS.button,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },

  label: { fontFamily: FONTS.semibold,
    color: COLORS.white,
    fontSize: 16,
  },

  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },

  disabled: {
    opacity: 0.45,
  },
});
