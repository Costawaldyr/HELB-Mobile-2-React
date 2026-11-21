import { router } from "expo-router";

// Toutes les navigations "métier" de l'app au même endroit : un écran appelle
// openMember(member) au lieu de connaître le chemin et les paramètres de la route.
// Forme { pathname, params } recommandée par Expo Router :
// https://docs.expo.dev/router/navigating-pages/

type MemberLink = { id: string; name: string; photoUrl: string | null };

export function openRecommendation(recommendationId: string) {
  router.push({ pathname: "/recommendation/[id]", params: { id: recommendationId } });
}

export function openMember(member: MemberLink) {
  router.push({
    pathname: "/member/[id]",
    params: { id: member.id, name: member.name, photoUrl: member.photoUrl ?? "" },
  });
}

export function openCommunity() {
  router.push("/network-community");
}

export function openCommunityRestaurants() {
  router.push("/restaurants");
}

export function openCommunityMembers() {
  router.push("/members");
}

export function openAddRecommendation() {
  router.navigate("/add-recommendation");
}
