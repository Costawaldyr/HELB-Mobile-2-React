import { COLORS, FONTS, FONT_SIZE, HELB_ARC_COLORS, SPACING } from "@/constants/theme";
import { layoutRadialGraph } from "@/utils/graphLayout";
import type { GraphMember, GraphRestaurant, NetworkGraph } from "@/utils/networkGraph";
import { useMemo } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Svg, { Circle, G, Line, Rect, Text as SvgText } from "react-native-svg";

const MAX_SIZE = 360;
const CENTER_RADIUS = 24;
const MEMBER_RADIUS = 16;
const RESTAURANT_SIZE = 12;
const LABEL_MAX_CHARS = 11;
const MEMBER_LABEL_OFFSET = MEMBER_RADIUS + 12;
const RESTAURANT_LABEL_OFFSET = RESTAURANT_SIZE + 6;
// Zones du fond, comme les quartiers d'une carte : légèrement teintées du bleu HELB
const OUTER_ZONE_OPACITY = 0.05;
const INNER_ZONE_OPACITY = 0.08;

type Props = {
  graph: NetworkGraph;
  networkName: string;
  horizontalPadding: number;
  onMemberPress: (member: GraphMember) => void;
  onRestaurantPress: (restaurant: GraphRestaurant) => void;
};

function shortLabel(text: string): string {
  return text.length > LABEL_MAX_CHARS ? `${text.slice(0, LABEL_MAX_CHARS - 1)}…` : text;
}

// Graphe radial en SVG, aux couleurs du logo HELB :
//  - chaque membre a sa couleur (bleu, vert, rouge, violet des arcs du logo) ;
//  - ses liens reprennent sa couleur, comme une ligne de métro sur un plan ;
//  - un restaurant recommandé par plusieurs personnes ("In common") est un carré orange HELB
//    où arrivent des lignes de plusieurs couleurs (plus épaisses).
// Doc : https://docs.expo.dev/versions/v58.0.0/sdk/svg/
export default function NetworkGraphView({
  graph,
  networkName,
  horizontalPadding,
  onMemberPress,
  onRestaurantPress,
}: Props) {
  const { width } = useWindowDimensions();
  const size = Math.min(width - horizontalPadding * 2, MAX_SIZE);
  const layout = useMemo(() => layoutRadialGraph(graph, size), [graph, size]);
  const { center } = layout;
  const outerZone = (layout.restaurantRadius + layout.memberRadius) / 2 + RESTAURANT_SIZE * 3;

  return (
    <View style={styles.container}>
      <Svg
        width={size}
        height={size}
        accessibilityLabel={`Graph of ${graph.members.length} members and ${graph.restaurants.length} restaurants`}
      >
        {/* Fond en zones : restaurants (extérieur) et membres (intérieur) */}
        <Circle cx={center.x} cy={center.y} r={outerZone} fill={COLORS.link} fillOpacity={OUTER_ZONE_OPACITY} />
        <Circle cx={center.x} cy={center.y} r={layout.memberRadius + MEMBER_RADIUS + 6} fill={COLORS.link} fillOpacity={INNER_ZONE_OPACITY} />
        <Circle cx={center.x} cy={center.y} r={layout.restaurantRadius} stroke={COLORS.border} strokeDasharray="2 6" fill="none" />

        {/* Liens d'abord, pour qu'ils passent sous les nœuds */}
        {layout.links.map((edge, index) => (
          <Line
            key={`link-${index}`}
            x1={edge.from.x}
            y1={edge.from.y}
            x2={edge.to.x}
            y2={edge.to.y}
            stroke={edge.color}
            strokeOpacity={edge.inCommon ? 0.9 : 0.6}
            strokeWidth={edge.inCommon ? 2.5 : 1.75}
            strokeLinecap="round"
          />
        ))}

        {/* Centre : le réseau Wi-Fi, bleu marine HELB */}
        <Circle cx={center.x} cy={center.y} r={CENTER_RADIUS} fill={COLORS.primary} />
        <SvgText x={center.x} y={center.y + 4} fill={COLORS.white} fontSize={11} fontWeight="700" textAnchor="middle">
          Wi-Fi
        </SvgText>

        {layout.restaurants.map((placed) => {
          const color = placed.inCommon ? COLORS.accent : placed.color;
          return (
            <G key={placed.restaurant.restaurantId} onPress={() => onRestaurantPress(placed.restaurant)}>
              <Rect
                x={placed.x - RESTAURANT_SIZE / 2}
                y={placed.y - RESTAURANT_SIZE / 2}
                width={RESTAURANT_SIZE}
                height={RESTAURANT_SIZE}
                rx={3}
                fill={color}
                stroke={COLORS.white}
                strokeWidth={1.5}
              />
              <SvgText x={placed.x} y={placed.y + RESTAURANT_LABEL_OFFSET} fill={COLORS.text} fontSize={10} textAnchor="middle">
                {shortLabel(placed.restaurant.name)}
              </SvgText>
            </G>
          );
        })}

        {layout.members.map((placed) => (
          <G key={placed.member.id} onPress={() => onMemberPress(placed.member)}>
            <Circle
              cx={placed.x}
              cy={placed.y}
              r={MEMBER_RADIUS}
              fill={placed.member.isActive ? placed.color : COLORS.white}
              stroke={placed.color}
              strokeWidth={2.5}
            />
            <SvgText
              x={placed.x}
              y={placed.y + 4}
              fill={placed.member.isActive ? COLORS.white : placed.color}
              fontSize={12}
              fontWeight="700"
              textAnchor="middle"
            >
              {placed.member.name.slice(0, 1).toUpperCase()}
            </SvgText>
            <SvgText x={placed.x} y={placed.y + MEMBER_LABEL_OFFSET} fill={placed.color} fontSize={10} fontWeight="700" textAnchor="middle">
              {shortLabel(placed.member.name)}
            </SvgText>
          </G>
        ))}
      </Svg>

      <Text style={styles.networkName} numberOfLines={1}>{networkName}</Text>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={styles.palette}>
            {HELB_ARC_COLORS.map((color) => (
              <View key={color} style={[styles.paletteDot, { backgroundColor: color }]} />
            ))}
          </View>
          <Text style={styles.legendText}>One colour per member</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendShape, styles.online]} />
          <Text style={styles.legendText}>Online</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendShape, styles.offline]} />
          <Text style={styles.legendText}>Offline</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendShape, styles.inCommon]} />
          <Text style={styles.legendText}>In common</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", gap: SPACING.small },
  networkName: { color: COLORS.textMuted, fontFamily: FONTS.medium, fontSize: FONT_SIZE.small },
  legend: { flexDirection: "row", flexWrap: "wrap", gap: SPACING.medium, justifyContent: "center" },
  legendItem: { alignItems: "center", flexDirection: "row", gap: 6 },
  legendShape: { height: 10, width: 10 },
  legendText: { color: COLORS.textMuted, fontFamily: FONTS.regular, fontSize: FONT_SIZE.caption },
  palette: { flexDirection: "row", gap: 2 },
  paletteDot: { borderRadius: 4, height: 8, width: 8 },
  online: { backgroundColor: HELB_ARC_COLORS[0], borderRadius: 5 },
  offline: { borderColor: HELB_ARC_COLORS[0], borderRadius: 5, borderWidth: 2 },
  inCommon: { backgroundColor: COLORS.accent, borderRadius: 3 },
});
