import { RATING_LABELS, RATING_MAX } from "@/constants/recommendation";
import { COLORS, FONTS, FONT_SIZE, RADIUS, SPACING } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

const STAR_SIZE = 38;
const STARS = Array.from({ length: RATING_MAX }, (_, index) => index + 1);

type Props = {
  value: number;
  onChange: (rating: number) => void;
  error?: string;
};

// 5 étoiles à toucher + un texte ("Very good") qui rend la note compréhensible
export default function RatingPicker({ value, onChange, error }: Props) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>Your rating</Text>

      <View style={[styles.box, Boolean(error) && styles.boxInvalid]}>
        <View style={styles.stars}>
          {STARS.map((star) => (
            <Pressable
              key={star}
              onPress={() => onChange(star)}
              hitSlop={SPACING.xs}
              accessibilityRole="button"
              accessibilityLabel={`${star} ${star === 1 ? "star" : "stars"}`}
              accessibilityState={{ selected: star === value }}
            >
              <Ionicons
                name={star <= value ? "star" : "star-outline"}
                size={STAR_SIZE}
                color={COLORS.star}
              />
            </Pressable>
          ))}
        </View>
        <Text style={styles.caption}>
          {value > 0 ? RATING_LABELS[value] : "Tap a star to rate"}
        </Text>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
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
    gap: 6,
    paddingVertical: SPACING.medium,
  },
  boxInvalid: {
    borderColor: COLORS.danger,
  },
  stars: {
    flexDirection: "row",
    gap: SPACING.small,
  },
  caption: { fontFamily: FONTS.semibold,
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.body,
  },
  error: { fontFamily: FONTS.regular,
    color: COLORS.dangerText,
    fontSize: FONT_SIZE.small,
  },
});
