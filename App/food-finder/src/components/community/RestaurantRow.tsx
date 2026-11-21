import Avatar from "@/components/common/Avatar";
import { COLORS, FONTS, FONT_SIZE, RADIUS, SPACING } from "@/constants/theme";
import { isCommonRestaurant, type GraphRestaurant } from "@/utils/networkGraph";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

// Avatars superposés (comme sur Instagram) : au-delà, on affiche "+N"
const MAX_AVATARS = 4;
const AVATAR_SIZE = 28;
const AVATAR_OVERLAP = -8;

type Props = {
  restaurant: GraphRestaurant;
  // Couleur du membre qui l'a recommandé (même couleur que dans le graphe)
  color: string;
  onPress: () => void;
};

// Un restaurant du réseau et les membres qui l'ont recommandé
export default function RestaurantRow({ restaurant, color, onPress }: Props) {
  const inCommon = isCommonRestaurant(restaurant);
  const visible = restaurant.recommendedBy.slice(0, MAX_AVATARS);
  const hidden = restaurant.recommendedBy.length - visible.length;
  const peopleCount = restaurant.recommendedBy.length;
  const peopleLabel = `${peopleCount} ${peopleCount === 1 ? "person" : "people"}`;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${restaurant.name}, recommended by ${peopleLabel}`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={[styles.connector, { backgroundColor: inCommon ? COLORS.accent : color }]} />
      <View style={styles.texts}>
        <View style={styles.titleRow}>
          <Text style={styles.name} numberOfLines={1}>{restaurant.name}</Text>
          {inCommon ? (
            <View style={styles.inCommonChip}>
              <Ionicons name="people" size={11} color={COLORS.white} />
              <Text style={styles.inCommonText}>In common</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.caption}>
          {peopleLabel}
          {restaurant.averageRating !== null ? ` · ★ ${restaurant.averageRating.toFixed(1)} here` : ""}
        </Text>
      </View>
      <View style={styles.avatars}>
        {visible.map((member, index) => (
          <View key={member.id} style={[styles.avatarRing, index > 0 && styles.overlap]}>
            <Avatar photoUrl={member.photoUrl} initial={member.name.slice(0, 1).toUpperCase()} size={AVATAR_SIZE} />
          </View>
        ))}
        {hidden > 0 ? <Text style={styles.more}>+{hidden}</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: "center",
    borderBottomColor: COLORS.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: SPACING.small,
    paddingVertical: 12,
  },
  pressed: { opacity: 0.8 },
  // Même symbole que dans le graphe : carré de la couleur du membre, orange si "In common"
  connector: { borderRadius: 3, height: 12, width: 12 },
  texts: { flex: 1, gap: 2 },
  titleRow: { alignItems: "center", flexDirection: "row", gap: 6 },
  name: { fontFamily: FONTS.bold, color: COLORS.text, flexShrink: 1, fontSize: FONT_SIZE.body },
  caption: { fontFamily: FONTS.regular, color: COLORS.textMuted, fontSize: FONT_SIZE.caption },
  // Étiquette orange HELB : restaurant recommandé par au moins 2 personnes du réseau
  inCommonChip: {
    alignItems: "center",
    backgroundColor: COLORS.accent,
    borderRadius: RADIUS.chip,
    flexDirection: "row",
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  inCommonText: { fontFamily: FONTS.bold, color: COLORS.white, fontSize: 10 },
  avatars: { alignItems: "center", flexDirection: "row" },
  avatarRing: { borderColor: COLORS.background, borderRadius: AVATAR_SIZE, borderWidth: 2 },
  overlap: { marginLeft: AVATAR_OVERLAP },
  more: { fontFamily: FONTS.bold, color: COLORS.textMuted, fontSize: FONT_SIZE.caption,  marginLeft: 4 },
});
