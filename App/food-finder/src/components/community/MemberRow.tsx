import Avatar from "@/components/common/Avatar";
import { COLORS, FONTS, SPACING } from "@/constants/theme";
import type { GraphMember } from "@/utils/networkGraph";
import { platformLabel } from "@/utils/platformLabel";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  member: GraphMember;
  // Couleur du membre dans le graphe (cercle autour de l'avatar)
  color: string;
  onPress: () => void;
};

// "Active now · iPhone · 2 recommendations" ou "3 recommendations" pour un membre absent
function memberCaption(member: GraphMember): string {
  const parts: string[] = [];
  if (member.isActive) {
    parts.push("Active now");
    if (member.platform) parts.push(platformLabel(member.platform));
  }
  if (member.recommendationCount > 0) {
    const noun = member.recommendationCount === 1 ? "recommendation" : "recommendations";
    parts.push(`${member.recommendationCount} ${noun}`);
  }
  return parts.join(" · ");
}

export default function MemberRow({ member, color, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`See ${member.name}'s recommendations`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={[styles.avatarRing, { borderColor: color }]}>
        <Avatar
          photoUrl={member.photoUrl}
          initial={member.name.slice(0, 1).toUpperCase()}
          size={46}
        />
        {member.isActive ? <View style={styles.activeDot} /> : null}
      </View>
      <View style={styles.identity}>
        <Text style={styles.name} numberOfLines={1}>{member.name}</Text>
        <Text style={styles.caption}>{memberCaption(member)}</Text>
      </View>
      <Text style={styles.arrow}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: "center",
    borderBottomColor: COLORS.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: SPACING.medium,
    paddingVertical: 12,
  },
  avatarRing: { borderRadius: 30, borderWidth: 2.5, padding: 2 },
  activeDot: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.card,
    borderRadius: 7,
    borderWidth: 2,
    bottom: 0,
    height: 14,
    position: "absolute",
    right: 0,
    width: 14,
  },
  identity: { flex: 1, gap: 3 },
  name: { fontFamily: FONTS.bold, color: COLORS.text, fontSize: 15 },
  caption: { fontFamily: FONTS.regular, color: COLORS.textMuted, fontSize: 12 },
  arrow: { fontFamily: FONTS.regular, color: COLORS.textMuted, fontSize: 24 },
  pressed: { opacity: 0.8 },
});
