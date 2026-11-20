import NetworkCard from "@/components/Cards/NetworkCard";
import NetworkCommunityCard from "@/components/Cards/NetworkCommunityCard";
import NotificationDrawer from "@/components/Notifications/NotificationDrawer";
import RecommendationCard from "@/components/Cards/RecommendationCard";
import EmptyState from "@/components/EmptyState";
import ErrorBanner from "@/components/ErrorBanner";
import HomeHeader from "@/components/HomeHeader";
import LoadingState from "@/components/LoadingState";
import ScreenContainer from "@/components/ScreenContainer";
import SectionTitle from "@/components/SectionTitle/SectionTitle";
import { COLORS, FONT_SIZE, SPACING } from "@/constants/theme";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useNetwork } from "@/hooks/useNetwork";
import { useNetworkCommunity } from "@/hooks/useNetworkCommunity";
import { useNetworkName } from "@/hooks/useNetworkName";
import { useNotifications } from "@/hooks/useNotifications";
import { useRecommendations } from "@/hooks/useRecommendations";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { markNotificationAsRead, markNotificationsAsRead } from "@/services/notificationService";
import { toggleRecommendationLike } from "@/services/recommendationService";
import type { AppNotification } from "@/types/models";

export default function HomeScreen() {
  const user = useCurrentUser();
  const {
    network,
    loading: networkLoading,
    error: networkError,
    refresh,
  } = useNetwork();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isNotificationDrawerOpen, setNotificationDrawerOpen] = useState(false);
  const { notifications, unreadCount, error: notificationError } = useNotifications(user?.id ?? null);

  // Les recommandations sont rattachées à l'identifiant du réseau Wi-Fi actuel
  const networkId = network?.id ?? null;
  const { recommendations, loading, error } = useRecommendations(networkId);
  const { members, error: communityError } = useNetworkCommunity(networkId, user);
  const { name: networkName } = useNetworkName(network, user?.id ?? null);

  async function handleRefresh() {
    setIsRefreshing(true);
    await refresh();
    setIsRefreshing(false);
  }

  function handleLike(recommendationId: string) {
    if (!user) {
      Alert.alert("Connexion requise", "Connectez-vous pour aimer une recommandation.");
      return;
    }
    toggleRecommendationLike(recommendationId, user.id).catch(() =>
      Alert.alert("Likes", "Impossible de mettre à jour le like. Réessayez."),
    );
  }

  function openNotification(notification: AppNotification) {
    setNotificationDrawerOpen(false);
    markNotificationAsRead(notification.id).catch(() => undefined);
    router.push(`/recommendation/${notification.recommendationId}`);
  }

  function markAllNotificationsRead() {
    markNotificationsAsRead(notifications).catch(() =>
      Alert.alert("Notifications", "Impossible de marquer les notifications comme lues."),
    );
  }

  function renderRecommendations() {
    if (networkLoading || (networkId && loading)) {
      return <LoadingState />;
    }

    // Sans identifiant de réseau, impossible de savoir quelles recommandations afficher
    if (!networkId) {
      return (
        <EmptyState
          icon="wifi-outline"
          title={
            network?.isWifi
              ? "We can't identify this Wi-Fi"
              : "You're not on Wi-Fi"
          }
          message={
            network?.message ?? "Connect to Wi-Fi to see recommendations"
          }
          actionLabel={network?.isWifi ? "Try again" : undefined}
          onAction={network?.isWifi ? handleRefresh : undefined}
        />
      );
    }

    if (error) {
      return <ErrorBanner message={error} />;
    }

    if (recommendations.length === 0) {
      return (
        <EmptyState
          icon="restaurant-outline"
          title="No recommendations here yet"
          message="Be the first to recommend a restaurant to people on this Wi-Fi network."
          actionLabel="Add a recommendation"
          onAction={() => router.navigate("/add-recommendation")}
        />
      );
    }

    return (
      <View style={styles.list}>
        {recommendations.map((recommendation) => (
          <RecommendationCard
            key={recommendation.id}
            recommendation={recommendation}
            onPress={() => router.push(`/recommendation/${recommendation.id}`)}
            isLiked={Boolean(user && recommendation.likedBy.includes(user.id))}
            onLike={() => handleLike(recommendation.id)}
          />
        ))}
      </View>
    );
  }

  return (
    <ScreenContainer
      onRefresh={handleRefresh}
      refreshing={isRefreshing}
      gap={SPACING.small}
    >
      <HomeHeader
        unreadCount={unreadCount}
        onNotificationPress={() => setNotificationDrawerOpen(true)}
      />

      <NotificationDrawer
        visible={isNotificationDrawerOpen}
        user={user}
        notifications={notifications}
        error={notificationError}
        onClose={() => setNotificationDrawerOpen(false)}
        onOpenProfile={() => {
          setNotificationDrawerOpen(false);
          router.navigate("/profile");
        }}
        onOpenNotification={openNotification}
        onMarkAllRead={markAllNotificationsRead}
      />

      <Text style={styles.welcome}>Welcome, {user?.name ?? "Guest"}</Text>

      <NetworkCard
        connected={network?.isWifi ?? false}
        ssid={networkName}
        message={network?.message}
      />

      {networkError ? (
        <ErrorBanner message={networkError} onRetry={refresh} />
      ) : null}

      <NetworkCommunityCard
        members={members}
        error={communityError}
        onPress={() => router.push("/network-community")}
        onMemberPress={(member) => router.push({
          pathname: "/member/[id]",
          params: { id: member.id, name: member.name, photoUrl: member.photoUrl ?? "" },
        })}
      />

      <SectionTitle>Recommended around you</SectionTitle>
      {renderRecommendations()}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  welcome: {
    color: COLORS.text,
    fontSize: FONT_SIZE.title,
    fontWeight: "800",
    marginBottom: SPACING.small,
    marginTop: SPACING.small,
  },
  list: {
    gap: SPACING.medium,
  },
});
