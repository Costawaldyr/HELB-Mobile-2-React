import { COLORS, FONTS, FONT_SIZE } from "@/constants/theme";
import { StyleSheet, Text, View } from "react-native";

type Props = {
  value: string;
  label: string;
};

// Chiffre + légende, sans cadre (profil, communauté) : les chiffres parlent d'eux-mêmes
export default function Stat({ value, label }: Props) {
  return (
    <View style={styles.stat} accessibilityLabel={`${label}: ${value}`}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stat: { alignItems: "center", flex: 1, gap: 2 },
  value: { fontFamily: FONTS.bold, color: COLORS.text, fontSize: FONT_SIZE.title },
  label: { fontFamily: FONTS.regular, color: COLORS.textMuted, fontSize: FONT_SIZE.caption },
});
