import { COLORS, RADIUS } from "@/constants/theme";
import { Pressable, StyleSheet, Text } from "react-native";

type Props = {
  label: string;
  onPress: () => void;
  // "danger" : action destructive (déconnexion, suppression)
  danger?: boolean;
};

// Bouton à contour, pour les actions moins importantes que PrimaryButton
export function SecondaryButton({ label, onPress, danger = false }: Props) {
  const color = danger ? COLORS.danger : COLORS.primary;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        { borderColor: color },
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.label, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.button,
    borderWidth: 1.5,
    height: 52,
    justifyContent: "center",
    width: "100%",
  },
  label: {
    fontSize: 16,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.7,
  },
});
