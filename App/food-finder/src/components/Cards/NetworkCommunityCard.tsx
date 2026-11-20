import Avatar from "@/components/Avatar";
import { COLORS, SPACING } from "@/constants/theme";
import type { NetworkMember } from "@/services/networkPresenceService";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  members: NetworkMember[];
  error: string | null;
  onPress?: () => void;
  onMemberPress?: (member: NetworkMember) => void;
};

export default function NetworkCommunityCard({ members, error, onPress, onMemberPress }: Props) {
  const visibleMembers = members.slice(0, 6);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel="Ouvrir la communauté de ce réseau"
      style={({ pressed }) => [styles.card, pressed && onPress && styles.pressed]}
    >
      <View style={styles.heading}>
        <View>
          <Text style={styles.title}>People on this network</Text>
          <Text style={styles.caption}>Members active in the last 90 seconds</Text>
        </View>
        <Text style={styles.count}>{members.length}</Text>
      </View>

      {error ? <Text style={styles.caption}>{error}</Text> : null}
      {members.length === 0 ? (
        <Text style={styles.caption}>
          You are the first person here. Invite others to join the community.
        </Text>
      ) : (
        <View
          style={styles.graph}
          accessibilityLabel={`${members.length} members connected to this network`}
        >
          <View style={styles.centerNode}>
            <Text style={styles.centerText}>FoodFinder</Text>
          </View>
          <View style={styles.stem} />
          <View style={styles.branch} />
          <View style={styles.nodes}>
            {visibleMembers.map((member) => (
                <Pressable
                  key={member.id}
                  onPress={(event) => {
                    event.stopPropagation();
                    onMemberPress?.(member);
                  }}
                  accessibilityRole={onMemberPress ? "button" : undefined}
                  accessibilityLabel={`Voir les recommandations de ${member.name}`}
                  style={styles.member}
                >
                <View style={styles.nodeLine} />
                <Avatar
                  photoUrl={member.photoUrl}
                  initial={member.name.slice(0, 1).toUpperCase()}
                  size={38}
                />
                <Text numberOfLines={1} style={styles.name}>
                  {member.name}
                </Text>
                </Pressable>
            ))}
          </View>
          {members.length > visibleMembers.length ? (
            <Text style={styles.caption}>
              +{members.length - visibleMembers.length} more members
            </Text>
          ) : null}
        </View>
      )}
      {onPress ? <Text style={styles.openCommunity}>Voir la communauté et ses recommandations  ›</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: 18,
    borderWidth: 1,
    gap: SPACING.medium,
    padding: SPACING.medium,
  },
  heading: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  title: { color: COLORS.text, fontSize: 16, fontWeight: "700" },
  caption: { color: COLORS.textMuted, fontSize: 12, lineHeight: 18 },
  count: { color: COLORS.primary, fontSize: 22, fontWeight: "800" },
  graph: { alignItems: "center", paddingTop: 4 },
  centerNode: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  centerText: { color: COLORS.primary, fontSize: 12, fontWeight: "700" },
  stem: { backgroundColor: COLORS.border, height: 14, width: 1 },
  branch: { backgroundColor: COLORS.border, height: 1, width: "72%" },
  nodes: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "center",
    width: "100%",
  },
  member: { alignItems: "center", flex: 1, minWidth: 48 },
  nodeLine: { backgroundColor: COLORS.border, height: 10, width: 1 },
  name: { color: COLORS.textMuted, fontSize: 10, marginTop: 5, maxWidth: 62 },
  openCommunity: { color: COLORS.primary, fontSize: 12, fontWeight: "700", marginTop: 2 },
  pressed: { opacity: 0.92 },
});
