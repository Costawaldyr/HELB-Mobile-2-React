import { AVATAR_SIZE, COLORS, FONTS } from "@/constants/theme";
import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

// La lettre prend environ 40 % de la taille du cercle
const INITIAL_FONT_RATIO = 0.4;

type Props = {
  photoUrl: string | null;
  initial: string;
  size?: number;
};

// Photo de l'utilisateur si elle existe, sinon son initiale dans un cercle coloré
export default function Avatar({
  photoUrl,
  initial,
  size = AVATAR_SIZE.header,
}: Props) {
  const circle = { width: size, height: size, borderRadius: size / 2 };

  if (photoUrl) {
    return (
      <Image
        source={{ uri: photoUrl }}
        style={circle}
        accessibilityLabel="Profile photo"
      />
    );
  }

  return (
    <View
      style={[styles.fallback, circle]}
      accessibilityLabel={`Profile initial ${initial}`}
    >
      <Text style={[styles.initial, { fontSize: size * INITIAL_FONT_RATIO }]}>
        {initial}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    alignItems: "center",
    backgroundColor: COLORS.primary,
    justifyContent: "center",
  },
  initial: {
    color: COLORS.white,
    fontFamily: FONTS.bold,
  },
});
