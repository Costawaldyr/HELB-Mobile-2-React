import { COLORS, FONTS, FONT_SIZE, RADIUS, SPACING } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

const SEARCH_HEIGHT = 44;

type Props = {
  query: string;
  onQueryChange: (query: string) => void;
  placeholder?: string;
};

// Barre de recherche en haut de l'accueil
export default function SearchBar({ query, onQueryChange, placeholder = "Search a restaurant, a dish, a street…" }: Props) {
  return (
    <View style={styles.search}>
      <Ionicons name="search" size={18} color={COLORS.textMuted} />
      <TextInput
        value={query}
        onChangeText={onQueryChange}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textMuted}
        style={styles.input}
        returnKeyType="search"
        autoCorrect={false}
        clearButtonMode="never"
        accessibilityLabel={placeholder}
      />
      {query ? (
        <Pressable onPress={() => onQueryChange("")} hitSlop={10} accessibilityRole="button" accessibilityLabel="Clear search">
          <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  search: {
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.input,
    flexDirection: "row",
    gap: SPACING.small,
    height: SEARCH_HEIGHT,
    paddingHorizontal: SPACING.medium,
  },
  input: { color: COLORS.text, flex: 1, fontFamily: FONTS.regular, fontSize: FONT_SIZE.body, paddingVertical: 0 },
});
