import { COLORS, FONTS, RADIUS, SPACING } from "@/constants/theme";
import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

interface Props {
  imageUrls: string[];
}

export default function RecommendationGallery({ imageUrls }: Props) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const images = imageUrls.filter(Boolean);

  if (images.length === 0) {
    return (
      <View style={styles.emptyImage}>
        <Text style={styles.emptyIcon}>🍽</Text>
        <Text style={styles.emptyText}>No photos</Text>
      </View>
    );
  }

  const selectedImage = images[selectedIndex] ?? images[0];

  return (
    <View style={styles.container}>
      <Image
        source={{ uri: selectedImage }}
        contentFit="cover"
        transition={180}
        accessibilityLabel="Photo du restaurant"
        style={styles.hero}
      />

      {images.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.thumbnailList}
        >
          {images.map((uri, index) => {
            const isSelected = index === selectedIndex;

            return (
              <Pressable
                key={`${index}-${uri.slice(0, 24)}`}
                accessibilityRole="button"
                accessibilityLabel={`Afficher la photo ${index + 1}`}
                accessibilityState={{ selected: isSelected }}
                onPress={() => setSelectedIndex(index)}
                style={[
                  styles.thumbnailButton,
                  isSelected && styles.thumbnailSelected,
                ]}
              >
                <Image
                  source={{ uri }}
                  contentFit="cover"
                  style={styles.thumbnail}
                />
              </Pressable>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.large,
  },
  hero: {
    width: "100%",
    height: 270,
    backgroundColor: COLORS.border,
  },
  thumbnailList: {
    gap: 10,
    paddingHorizontal: SPACING.large,
    paddingTop: SPACING.small,
  },
  thumbnailButton: {
    width: 76,
    height: 68,
    overflow: "hidden",
    borderRadius: RADIUS.image,
    borderWidth: 2,
    borderColor: "transparent",
  },
  thumbnailSelected: {
    borderColor: COLORS.primary,
  },
  thumbnail: {
    width: "100%",
    height: "100%",
    backgroundColor: COLORS.border,
  },
  emptyImage: {
    height: 210,
    marginBottom: SPACING.large,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.primaryLight,
  },
  emptyIcon: { fontFamily: FONTS.regular,
    fontSize: 32,
    marginBottom: 8,
  },
  emptyText: { fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    fontSize: 14,
  },
});
