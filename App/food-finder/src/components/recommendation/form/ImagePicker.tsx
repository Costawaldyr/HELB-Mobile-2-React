import ImageSlot from "@/components/recommendation/form/ImageSlot";
import { MAX_PHOTOS } from "@/constants/recommendation";
import { COLORS, FONTS, FONT_SIZE, LAYOUT, SPACING } from "@/constants/theme";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";

type Props = {
  photos: string[];
  isLoading: boolean;
  onAdd: () => void;
  onRemove: (index: number) => void;
};

// Rangée de photos : celles déjà choisies + une case pour en ajouter (jusqu'à MAX_PHOTOS)
export default function ImagePicker({
  photos,
  isLoading,
  onAdd,
  onRemove,
}: Props) {
  const { width } = useWindowDimensions();
  // Largeur de la zone de contenu, répartie entre MAX_PHOTOS cases
  const gapsWidth = SPACING.small * (MAX_PHOTOS - 1);
  const slotSize = (width - LAYOUT.screenPadding * 2 - gapsWidth) / MAX_PHOTOS;

  return (
    <View style={styles.field}>
      <Text style={styles.label}>
        Photos{" "}
        <Text style={styles.optional}>(optional, up to {MAX_PHOTOS})</Text>
      </Text>

      <View style={styles.row}>
        {photos.map((uri, index) => (
          <ImageSlot
            key={`${index}-${uri.length}`}
            size={slotSize}
            uri={uri}
            onRemove={() => onRemove(index)}
          />
        ))}
        {photos.length < MAX_PHOTOS ? (
          <ImageSlot size={slotSize} isLoading={isLoading} onPress={onAdd} />
        ) : null}
      </View>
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
  optional: {
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
  },
  row: {
    flexDirection: "row",
    gap: SPACING.small,
  },
});
