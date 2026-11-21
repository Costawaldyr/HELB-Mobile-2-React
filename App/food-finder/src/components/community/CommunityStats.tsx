import Stat from "@/components/common/Stat";
import { COLORS, SPACING } from "@/constants/theme";
import type { NetworkGraph } from "@/utils/networkGraph";
import { StyleSheet, View } from "react-native";

type Props = { graph: NetworkGraph };

// Chiffres clés du réseau sur une ligne, séparés par des traits fins (pas de cartes)
export default function CommunityStats({ graph }: Props) {
  const stats = [
    { label: "Members", value: graph.members.length },
    { label: "Active now", value: graph.activeCount },
    { label: "Restaurants", value: graph.restaurants.length },
    { label: "In common", value: graph.commonRestaurantCount },
  ];

  return (
    <View style={styles.row}>
      {stats.map((stat, index) => (
        <View key={stat.label} style={[styles.cell, index > 0 && styles.divider]}>
          <Stat value={String(stat.value)} label={stat.label} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    borderBottomColor: COLORS.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    paddingVertical: SPACING.medium,
  },
  cell: { flex: 1 },
  divider: { borderLeftColor: COLORS.border, borderLeftWidth: StyleSheet.hairlineWidth },
});
