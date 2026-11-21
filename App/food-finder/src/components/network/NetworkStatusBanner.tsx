import { COLORS, FONTS, FONT_SIZE, RADIUS, SPACING } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

type Props = {
  connected: boolean;
  ssid?: string | null;
  // Explication affichée quand il manque quelque chose (pas de Wi-Fi, permission...)
  message?: string;
};

// Bandeau compact "réseau actuel" : une ligne, pas une carte
export default function NetworkStatusBanner({ connected, ssid, message }: Props) {
  const name = connected ? (ssid ?? "Wi-Fi network") : "Not on Wi-Fi";
  const showMessage = !connected && Boolean(message);

  return (
    <View
      style={[styles.banner, !connected && styles.offline]}
      accessibilityLabel={connected ? `Connected to ${name}` : `Offline. ${message ?? ""}`}
    >
      <View style={styles.row}>
        <Ionicons
          name={connected ? "wifi" : "wifi-outline"}
          size={18}
          color={connected ? COLORS.successText : COLORS.dangerText}
        />
        <Text style={styles.name} numberOfLines={1}>{name}</Text>
        <View style={[styles.dot, { backgroundColor: connected ? COLORS.success : COLORS.danger }]} />
        <Text style={[styles.status, { color: connected ? COLORS.successText : COLORS.dangerText }]}>
          {connected ? "Connected" : "Offline"}
        </Text>
      </View>
      {showMessage ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    gap: 4,
    paddingHorizontal: SPACING.medium,
    paddingVertical: 12,
  },
  offline: { backgroundColor: COLORS.dangerBackground },
  row: { alignItems: "center", flexDirection: "row", gap: SPACING.small },
  name: { fontFamily: FONTS.semibold, color: COLORS.text, flex: 1, fontSize: FONT_SIZE.body },
  dot: { borderRadius: 4, height: 8, width: 8 },
  status: { fontFamily: FONTS.semibold, fontSize: FONT_SIZE.caption },
  message: { fontFamily: FONTS.regular, color: COLORS.textMuted, fontSize: FONT_SIZE.small, lineHeight: 18 },
});
