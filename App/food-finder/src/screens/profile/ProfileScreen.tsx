import AppHeader from "@/components/common/AppHeader";
import Avatar from "@/components/common/Avatar";
import Stat from "@/components/common/Stat";
import ListRow, { ListSection } from "@/components/common/ListRow";
import ScreenContainer from "@/components/common/ScreenContainer";
import { AVATAR_SIZE, COLORS, FONTS, FONT_SIZE, SPACING } from "@/constants/theme";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useMyRecommendations } from "@/hooks/useMyRecommendations";
import { useNetwork } from "@/hooks/useNetwork";
import { useNetworkName } from "@/hooks/useNetworkName";
import { signOut } from "@/services/authService";
import { averageRating } from "@/utils/recommendationStats";
import { router } from "expo-router";
import { Alert, StyleSheet, Text, View } from "react-native";

export default function ProfileScreen() {
  const user = useCurrentUser();
  const { network } = useNetwork();
  const { name: networkName } = useNetworkName(network, user?.id ?? null);
  const { recommendations } = useMyRecommendations(user?.id ?? null);
  const average = averageRating(recommendations);
  const networkLabel = network?.isWifi ? (networkName ?? "Connected") : "Not on Wi-Fi";

  // Confirmation obligatoire : se déconnecter par erreur fait perdre le contexte réseau
  function confirmSignOut() {
    Alert.alert("Sign out", "Do you really want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign out", style: "destructive", onPress: () => signOut() },
    ]);
  }

  return (
    <ScreenContainer header={<AppHeader title="Profile" />}>
      <View style={styles.identity}>
        <Avatar photoUrl={user?.photoUrl ?? null} initial={user?.initial ?? "?"} size={AVATAR_SIZE.profile} />
        <View style={styles.identityText}>
          <Text style={styles.name} numberOfLines={1}>{user?.name ?? "Guest"}</Text>
          {user?.email ? <Text style={styles.email} numberOfLines={1}>{user.email}</Text> : null}
        </View>
      </View>

      <View style={styles.stats}>
        <Stat value={String(recommendations.length)} label="Shared" />
        <View style={styles.divider} />
        <Stat value={average === null ? "–" : average.toFixed(1)} label="Average rating" />
      </View>

      <ListSection title="Network">
        <ListRow icon="wifi-outline" label="Current Wi-Fi" value={networkLabel} onPress={() => router.push("/network-check")} />
        <ListRow icon="people-outline" label="Community" onPress={() => router.push("/network-community")} />
        <ListRow icon="pulse-outline" label="Check Wi-Fi detection" onPress={() => router.push("/network-check")} />
      </ListSection>

      <ListSection title="Account">
        <ListRow icon="sparkles-outline" label="My recommendations" onPress={() => router.navigate("/my-recommendation")} />
        <ListRow icon="information-circle-outline" label="About FoodFinder" onPress={() => router.push("/about")} />
        <ListRow icon="log-out-outline" label="Sign out" danger onPress={confirmSignOut} />
      </ListSection>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  identity: { alignItems: "center", flexDirection: "row", gap: SPACING.medium },
  identityText: { flex: 1, gap: 2 },
  name: { fontFamily: FONTS.bold, color: COLORS.text, fontSize: FONT_SIZE.title },
  email: { fontFamily: FONTS.regular, color: COLORS.textMuted, fontSize: FONT_SIZE.body },
  stats: {
    borderBottomColor: COLORS.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    paddingVertical: SPACING.medium,
  },
  divider: { backgroundColor: COLORS.border, width: StyleSheet.hairlineWidth },
});
