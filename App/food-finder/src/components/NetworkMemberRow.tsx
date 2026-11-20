import Avatar from "@/components/Avatar";
import { COLORS, SPACING } from "@/constants/theme";
import type { GraphMember } from "@/utils/networkGraph";
import { platformLabel } from "@/utils/platformLabel";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  member: GraphMember;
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

export default function NetworkMemberRow({ member, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`See ${member.name}'s recommendations`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View>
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
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    gap: SPACING.medium,
    padding: SPACING.medium,
  },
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
  name: { color: COLORS.text, fontSize: 15, fontWeight: "700" },
  caption: { color: COLORS.textMuted, fontSize: 12 },
  arrow: { color: COLORS.primary, fontSize: 27, fontWeight: "500" },
  pressed: { opacity: 0.8 },
});
