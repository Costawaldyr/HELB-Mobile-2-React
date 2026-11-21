import FormInput from "@/components/recommendation/form/FormInput";
import { MAX_ADDRESS_LENGTH } from "@/constants/recommendation";
import { COLORS, FONTS, FONT_SIZE } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

type Props = {
  address: string;
  // true quand la position GPS a été enregistrée avec l'adresse
  hasCoordinates: boolean;
  isLocating: boolean;
  onChangeAddress: (address: string) => void;
  onUseCurrentLocation: () => void;
};

// Adresse écrite à la main OU remplie automatiquement avec la position actuelle
export default function LocationPicker({
  address,
  hasCoordinates,
  isLocating,
  onChangeAddress,
  onUseCurrentLocation,
}: Props) {
  return (
    <View style={styles.container}>
      <FormInput
        label="Address (optional)"
        icon="location-outline"
        placeholder="Street and number, city"
        value={address}
        onChangeText={onChangeAddress}
        maxLength={MAX_ADDRESS_LENGTH}
      />

      <Pressable
        onPress={onUseCurrentLocation}
        disabled={isLocating}
        style={styles.locateButton}
        accessibilityRole="button"
        accessibilityLabel="Use my current location"
      >
        {isLocating ? (
          <ActivityIndicator size="small" color={COLORS.primary} />
        ) : (
          <Ionicons name="locate" size={18} color={COLORS.primary} />
        )}
        <Text style={styles.locateText}>Use my current location</Text>
      </Pressable>

      {hasCoordinates ? (
        <Text style={styles.saved}>GPS position saved with this address</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  locateButton: {
    alignItems: "center",
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: 6,
  },
  locateText: { fontFamily: FONTS.bold,
    color: COLORS.primary,
    fontSize: FONT_SIZE.body,
  },
  saved: { fontFamily: FONTS.regular,
    color: COLORS.successText,
    fontSize: FONT_SIZE.small,
  },
});
