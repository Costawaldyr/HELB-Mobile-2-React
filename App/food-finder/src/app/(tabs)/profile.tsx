import Avatar from "@/components/Avatar";
import { SecondaryButton } from "@/components/Buttons/SecondaryButton";
import NetworkCard from "@/components/Cards/NetworkCard";
import StatCard from "@/components/Cards/StatCard";
import ScreenContainer from "@/components/ScreenContainer";
import ScreenHeader from "@/components/ScreenHeader";
import { AVATAR_SIZE, COLORS, FONT_SIZE, SPACING } from "@/constants/theme";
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

  function confirmSignOut() {
    Alert.alert("Sign out", "Do you really want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign out", style: "destructive", onPress: () => signOut() },
    ]);
  }

  return (
    <ScreenContainer>
      <ScreenHeader title="Profile" />

      <View style={styles.identity}>
        <Avatar
          photoUrl={user?.photoUrl ?? null}
          initial={user?.initial ?? "?"}
          size={AVATAR_SIZE.profile}
        />
        <Text style={styles.name}>{user?.name ?? "Guest"}</Text>
        {user?.email ? <Text style={styles.email}>{user.email}</Text> : null}
      </View>

      <View style={styles.stats}>
        <StatCard
          icon="restaurant-outline"
          value={String(recommendations.length)}
          label="Shared"
        />
        <StatCard
          icon="star-outline"
          value={average === null ? "–" : average.toFixed(1)}
          label="Average rating"
        />
      </View>

      <NetworkCard
        connected={network?.isWifi ?? false}
        ssid={networkName}
        message={network?.message}
      />

      <SecondaryButton
        label="Check Wi-Fi detection"
        onPress={() => router.push("/network-check")}
      />

      <SecondaryButton label="Sign out" danger onPress={confirmSignOut} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  identity: {
    alignItems: "center",
    gap: 4,
  },
  name: {
    color: COLORS.text,
    fontSize: FONT_SIZE.title,
    fontWeight: "800",
    marginTop: SPACING.small,
  },
  email: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.body,
  },
  stats: {
    flexDirection: "row",
    gap: SPACING.medium,
  },
});
