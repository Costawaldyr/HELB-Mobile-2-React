import AppHeader from "@/components/common/AppHeader";
import EmptyState from "@/components/common/EmptyState";
import LoadingState from "@/components/common/LoadingState";
import ScreenContainer from "@/components/common/ScreenContainer";
import MemberList from "@/components/community/MemberList";
import SearchBar from "@/components/home/SearchBar";
import { useCommunity } from "@/hooks/useCommunity";
import { openMember } from "@/navigation/routes";
import { filterMembers } from "@/utils/communityFilters";
import { feedback } from "@/utils/feedback";
import { memberColors } from "@/utils/graphLayout";
import type { GraphMember } from "@/utils/networkGraph";
import { useMemo, useState } from "react";

function handleMemberPress(member: GraphMember) {
  feedback.tap();
  openMember(member);
}

// Tous les membres du réseau (ouvert depuis "See all" de la Communauté)
export default function CommunityMembersScreen() {
  const { status, graph, refresh } = useCommunity();
  const [query, setQuery] = useState("");
  // Couleurs calculées sur la liste complète : un membre garde sa couleur même filtré
  const colors = useMemo(() => memberColors(graph.members), [graph.members]);
  const members = useMemo(() => filterMembers(graph.members, query), [graph.members, query]);

  return (
    <ScreenContainer header={<AppHeader title="All members" showBack />} onRefresh={refresh} refreshing={false}>
      {status === "loading" ? <LoadingState /> : null}
      {status === "offline" ? (
        <EmptyState icon="wifi-outline" title="You're not on Wi-Fi" message="Connect to a Wi-Fi network to see its members." />
      ) : null}
      {status === "ready" ? (
        <>
          <SearchBar query={query} onQueryChange={setQuery} placeholder="Search a member…" />
          <MemberList members={members} colors={colors} onMemberPress={handleMemberPress} />
        </>
      ) : null}
    </ScreenContainer>
  );
}
