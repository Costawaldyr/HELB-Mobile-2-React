import { COLORS, FONTS, FONT_SIZE, RADIUS, SPACING } from "@/constants/theme";
import { FEED_SORT_LABELS, type FeedSort } from "@/utils/recommendationFilters";
import { Pressable, StyleSheet, Text, View } from "react-native";

const SORTS = Object.keys(FEED_SORT_LABELS) as FeedSort[];

type Props = {
  sort: FeedSort;
  onSortChange: (sort: FeedSort) => void;
};

// Choix du tri du fil : Newest / Top rated / Most liked
export default function SortTabs({ sort, onSortChange }: Props) {
  return (
    <View style={styles.sorts} accessibilityRole="tablist">
      {SORTS.map((option) => {
        const selected = option === sort;
        return (
          <Pressable
            key={option}
            onPress={() => onSortChange(option)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            style={[styles.sort, selected && styles.sortSelected]}
          >
            <Text style={[styles.sortText, selected && styles.sortTextSelected]}>{FEED_SORT_LABELS[option]}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  sorts: { flexDirection: "row", gap: SPACING.xs },
  sort: {
    borderColor: COLORS.border,
    borderRadius: RADIUS.chip,
    borderWidth: 1,
    paddingHorizontal: SPACING.medium,
    paddingVertical: 7,
  },
  sortSelected: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  sortText: { color: COLORS.text, fontFamily: FONTS.medium, fontSize: FONT_SIZE.small },
  sortTextSelected: { color: COLORS.white },
});
