import { COLORS, FONT_SIZE, RADIUS, SPACING } from "@/constants/theme";
import type { NetworkGraph } from "@/utils/networkGraph";
import { StyleSheet, Text, View } from "react-native";

type Props = { networkName: string; graph: NetworkGraph };

// Nœud central du graphe : le réseau et ses chiffres clés
export default function NetworkGraphSummary({ networkName, graph }: Props) {
  const stats = [
    { label: "Members", value: graph.members.length },
    { label: "Active now", value: graph.activeCount },
    { label: "Restaurants", value: graph.restaurants.length },
    { label: "Shared", value: graph.sharedRestaurantCount },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.networkNode}>
        <Text style={styles.networkLabel}>WI-FI NETWORK</Text>
        <Text style={styles.networkName} numberOfLines={1}>{networkName}</Text>
      </View>
      <View style={styles.stats}>
        {stats.map((stat) => (
          <View key={stat.label} style={styles.stat}>
            <Text style={styles.value}>{stat.value}</Text>
            <Text style={styles.label}>{stat.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", gap: SPACING.medium },
  networkNode: {
    alignItems: "center",
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.card,
    paddingHorizontal: SPACING.large,
    paddingVertical: SPACING.medium,
  },
  networkLabel: { color: COLORS.primaryLight, fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  networkName: { color: COLORS.white, fontSize: FONT_SIZE.subtitle, fontWeight: "800", maxWidth: 260 },
  stats: { flexDirection: "row", gap: SPACING.small, width: "100%" },
  stat: {
    alignItems: "center",
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: RADIUS.input,
    borderWidth: 1,
    flex: 1,
    paddingVertical: SPACING.small,
  },
  value: { color: COLORS.text, fontSize: FONT_SIZE.subtitle, fontWeight: "800" },
  label: { color: COLORS.textMuted, fontSize: 11 },
});
