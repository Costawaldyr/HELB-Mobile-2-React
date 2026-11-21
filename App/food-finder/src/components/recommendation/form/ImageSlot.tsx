import { COLORS, FONTS, FONT_SIZE, RADIUS } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

type Props = {
  size: number;
  // Photo déjà choisie ; sans `uri`, la case sert à en ajouter une
  uri?: string;
  isLoading?: boolean;
  onPress?: () => void;
  onRemove?: () => void;
};

// Une case de photo : soit l'image avec une croix pour la retirer, soit un "+ Add"
export default function ImageSlot({
  size,
  uri,
  isLoading = false,
  onPress,
  onRemove,
}: Props) {
  if (uri) {
    return (
      <View style={{ width: size, height: size }}>
        <Image source={{ uri }} style={styles.image} contentFit="cover" />
        <Pressable
          onPress={onRemove}
          style={styles.remove}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Remove photo"
        >
          <Ionicons name="close" size={14} color={COLORS.white} />
        </Pressable>
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={isLoading}
      accessibilityRole="button"
      accessibilityLabel="Add photo"
      style={[styles.empty, { width: size, height: size }]}
    >
      {isLoading ? (
        <ActivityIndicator color={COLORS.primary} />
      ) : (
        <>
          <Ionicons name="camera-outline" size={26} color={COLORS.primary} />
          <Text style={styles.emptyText}>Add</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Photo : angles droits (règle du thème : pas d'arrondi sur les images)
  image: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.image,
    height: "100%",
    width: "100%",
  },
  remove: {
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: RADIUS.round,
    height: 24,
    justifyContent: "center",
    position: "absolute",
    right: 6,
    top: 6,
    width: 24,
  },
  empty: {
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderColor: COLORS.primaryLight,
    borderRadius: RADIUS.input,
    borderStyle: "dashed",
    borderWidth: 2,
    gap: 2,
    justifyContent: "center",
  },
  emptyText: { fontFamily: FONTS.semibold,
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.small,
  },
});
