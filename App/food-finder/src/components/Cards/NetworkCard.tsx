import { COLORS, FONT_SIZE, RADIUS, SHADOWS, SPACING } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

const ICON_CIRCLE_SIZE = 44;

type Props = {
  connected: boolean;
  ssid?: string | null;
  // Explication affichée quand il manque quelque chose (pas de Wi-Fi, permission...)
  message?: string;
};

// Carte "réseau actuel" : le Wi-Fi est ce qui relie l'utilisateur aux recommandations
export default function NetworkCard({ connected, ssid, message }: Props) {
  const hasName = connected && Boolean(ssid);
  const title = hasName ? ssid : connected ? "Wi-Fi network" : "No Wi-Fi";
  const showMessage = Boolean(message) && !hasName;

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View
          style={[
            styles.iconCircle,
            {
              backgroundColor: connected
                ? COLORS.successBackground
                : COLORS.dangerBackground,
            },
          ]}
        >
          <Ionicons
            name={connected ? "wifi" : "wifi-outline"}
            size={22}
            color={connected ? COLORS.successText : COLORS.dangerText}
          />
        </View>

        <View style={styles.texts}>
          <Text style={styles.label}>CURRENT NETWORK</Text>
          <Text style={styles.networkName} numberOfLines={1}>
            {title}
          </Text>
        </View>

        <View
          style={[
            styles.status,
            connected ? styles.connected : styles.disconnected,
          ]}
        >
          <Text
            style={[
              styles.statusText,
              { color: connected ? COLORS.successText : COLORS.dangerText },
            ]}
          >
            {connected ? "Connected" : "Offline"}
          </Text>
        </View>
      </View>

      {showMessage ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    gap: SPACING.small,
    padding: SPACING.medium,
    ...SHADOWS.card,
  },

  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: SPACING.small,
  },

  iconCircle: {
    alignItems: "center",
    borderRadius: ICON_CIRCLE_SIZE / 2,
    height: ICON_CIRCLE_SIZE,
    justifyContent: "center",
    width: ICON_CIRCLE_SIZE,
  },

  texts: {
    flex: 1,
  },

  label: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
  },

  networkName: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "700",
  },

  status: {
    borderRadius: RADIUS.round,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },

  connected: {
    backgroundColor: COLORS.successBackground,
  },

  disconnected: {
    backgroundColor: COLORS.dangerBackground,
  },

  statusText: {
    fontSize: FONT_SIZE.caption,
    fontWeight: "700",
  },

  message: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.small,
    lineHeight: 18,
  },
});
