import Avatar from "@/components/common/Avatar";
import SectionHeader from "@/components/common/SectionHeader";
import { COLORS, FONTS, FONT_SIZE, RADIUS, SPACING } from "@/constants/theme";
import type { NetworkMember } from "@/services/networkPresenceService";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

const AVATAR_SIZE = 52;
const ACTIVE_DOT_SIZE = 14;

type Props = {
  members: NetworkMember[];
  error: string | null;
  onPress?: () => void;
  onMemberPress?: (member: NetworkMember) => void;
  // Ouvre la feuille de partage pour inviter des personnes du même Wi-Fi
  onInvite?: () => void;
};

// Section "People on this network" : avatars en ligne (comme les stories), sans carte
export default function CommunityPreview({ members, error, onPress, onMemberPress, onInvite }: Props) {
  return (
    <View style={styles.section}>
      <SectionHeader
        title="People on this network"
        count={members.length}
        actionLabel={onPress ? "See all" : undefined}
        onAction={onPress}
      />

      {error ? <Text style={styles.caption}>{error}</Text> : null}
      {members.length === 0 ? (
        <View style={styles.alone}>
          <Text style={styles.caption}>
            You are the first person here. Invite others to join the community.
          </Text>
          {onInvite ? (
            <Pressable onPress={onInvite} accessibilityRole="button" style={styles.inviteButton}>
              <Text style={styles.inviteText}>Invite people</Text>
            </Pressable>
          ) : null}
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.row}
          accessibilityLabel={`${members.length} members connected to this network`}
        >
          {members.map((member) => (
            <Pressable
              key={member.id}
              onPress={() => onMemberPress?.(member)}
              accessibilityRole={onMemberPress ? "button" : undefined}
              accessibilityLabel={`See ${member.name}'s recommendations`}
              style={({ pressed }) => [styles.member, pressed && styles.pressed]}
            >
              <View>
                <Avatar
                  photoUrl={member.photoUrl}
                  initial={member.name.slice(0, 1).toUpperCase()}
                  size={AVATAR_SIZE}
                />
                <View style={styles.activeDot} />
              </View>
              <Text numberOfLines={1} style={styles.name}>{member.name}</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: SPACING.small },
  caption: { fontFamily: FONTS.regular, color: COLORS.textMuted, fontSize: FONT_SIZE.small, lineHeight: 18 },
  row: { gap: SPACING.medium, paddingVertical: 4 },
  member: { alignItems: "center", gap: 6, width: AVATAR_SIZE + 12 },
  activeDot: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.background,
    borderRadius: ACTIVE_DOT_SIZE / 2,
    borderWidth: 2,
    bottom: 0,
    height: ACTIVE_DOT_SIZE,
    position: "absolute",
    right: 0,
    width: ACTIVE_DOT_SIZE,
  },
  name: { fontFamily: FONTS.regular, color: COLORS.text, fontSize: FONT_SIZE.caption, maxWidth: AVATAR_SIZE + 12 },
  pressed: { opacity: 0.6 },
  alone: { alignItems: "flex-start", gap: SPACING.small },
  inviteButton: { borderColor: COLORS.primary, borderRadius: RADIUS.button, borderWidth: 1, paddingHorizontal: SPACING.medium, paddingVertical: 8 },
  inviteText: { color: COLORS.primary, fontFamily: FONTS.semibold, fontSize: FONT_SIZE.small },
});
