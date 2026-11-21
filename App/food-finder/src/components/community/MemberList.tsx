import MemberRow from "@/components/community/MemberRow";
import EmptyState from "@/components/common/EmptyState";
import SectionHeader from "@/components/common/SectionHeader";
import SeeAllButton from "@/components/common/SeeAllButton";
import { SPACING } from "@/constants/theme";
import { memberColor } from "@/utils/graphLayout";
import type { GraphMember } from "@/utils/networkGraph";
import { StyleSheet, View } from "react-native";

type Props = {
  members: GraphMember[];
  colors: Map<string, string>;
  onMemberPress: (member: GraphMember) => void;
  // Aperçu : n'affiche que les `limit` premiers + un lien vers la page complète
  limit?: number;
  onSeeAll?: () => void;
};

// Section "Members" de la communauté
export default function MemberList({ members, colors, onMemberPress, limit, onSeeAll }: Props) {
  const visible = limit === undefined ? members : members.slice(0, limit);
  const hasMore = visible.length < members.length;
  return (
    <View style={styles.section}>
      <SectionHeader
        title="Members"
        count={members.length}
        actionLabel={hasMore && onSeeAll ? "See all" : undefined}
        onAction={onSeeAll}
      />
      {members.length === 0 ? (
        <EmptyState
          icon="people-outline"
          title="Nobody here yet"
          message="Members appear when they open FoodFinder on this Wi-Fi."
        />
      ) : (
        visible.map((member) => (
          <MemberRow
            key={member.id}
            member={member}
            color={colors.get(member.id) ?? memberColor(0)}
            onPress={() => onMemberPress(member)}
          />
        ))
      )}
      {hasMore && onSeeAll ? (
        <SeeAllButton label={`See all ${members.length} members`} onPress={onSeeAll} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: SPACING.xs },
});
