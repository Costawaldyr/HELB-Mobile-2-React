import NetworkStatusBanner from "@/components/network/NetworkStatusBanner";
import CommunityPreview from "@/components/community/CommunityPreview";
import RecommendationFeed from "@/components/recommendation/RecommendationFeed";
import EmptyState from "@/components/common/EmptyState";
import ErrorBanner from "@/components/common/ErrorBanner";
import HomeHeader from "@/components/home/HomeHeader";
import LoadingState from "@/components/common/LoadingState";
import NotificationDrawer from "@/components/notifications/NotificationDrawer";
import ScreenContainer from "@/components/common/ScreenContainer";
import SectionHeader from "@/components/common/SectionHeader";
import { useToast } from "@/components/feedback/ToastProvider";
import { COLORS, FONTS, FONT_SIZE, SPACING } from "@/constants/theme";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useNetwork } from "@/hooks/useNetwork";
import { useNetworkCommunity } from "@/hooks/useNetworkCommunity";
import { useNetworkName } from "@/hooks/useNetworkName";
import { useNotifications } from "@/hooks/useNotifications";
import { useNotificationToasts } from "@/hooks/useNotificationToasts";
import SearchBar from "@/components/home/SearchBar";
import SortTabs from "@/components/home/SortTabs";
import { useRecommendations } from "@/hooks/useRecommendations";
import { markNotificationAsRead, markNotificationsAsRead } from "@/services/notificationService";
import type { AppNotification } from "@/types/models";
import { filterAndSortRecommendations, type FeedSort } from "@/utils/recommendationFilters";
import { shareCommunityInvite } from "@/utils/share";
import { openAddRecommendation, openCommunity, openMember, openRecommendation } from "@/navigation/routes";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

export default function HomeScreen() {
  const user = useCurrentUser();
  const toast = useToast();
  const {
    network,
    loading: networkLoading,
    error: networkError,
    refresh,
  } = useNetwork();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isNotificationDrawerOpen, setNotificationDrawerOpen] = useState(false);
  const { notifications, unreadCount, loaded: notificationsLoaded, error: notificationError } = useNotifications(user?.id ?? null);
  // L'accueil reste monté derrière les onglets : il annonce les nouvelles notifications partout
  useNotificationToasts(notifications, notificationsLoaded);

  // Les recommandations sont rattachées à l'identifiant du réseau Wi-Fi actuel
  const networkId = network?.id ?? null;
  const { recommendations, loading, error } = useRecommendations(networkId);
  const { members, error: communityError } = useNetworkCommunity(networkId, user);
  const { name: networkName } = useNetworkName(network, user?.id ?? null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<FeedSort>("newest");
  const visibleRecommendations = useMemo(
    () => filterAndSortRecommendations(recommendations, query, sort),
    [recommendations, query, sort],
  );

  async function handleRefresh() {
    setIsRefreshing(true);
    await refresh();
    setIsRefreshing(false);
  }

  function openNotification(notification: AppNotification) {
    setNotificationDrawerOpen(false);
    markNotificationAsRead(notification.id).catch(() => undefined);
    openRecommendation(notification.recommendationId);
  }

  function markAllNotificationsRead() {
    markNotificationsAsRead(notifications)
      .then(() => toast.show("All notifications marked as read.", "success"))
      .catch(() => toast.show("Could not mark notifications as read.", "error"));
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
          title={network?.isWifi ? "We can't identify this Wi-Fi" : "You're not on Wi-Fi"}
          message={network?.message ?? "Connect to Wi-Fi to see recommendations"}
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
          onAction={openAddRecommendation}
        />
      );
    }

    return (
      <View style={styles.feed}>
        <SortTabs sort={sort} onSortChange={setSort} />
        {visibleRecommendations.length === 0 ? (
          <EmptyState
            icon="search-outline"
            title="No match"
            message={`Nothing on this Wi-Fi matches "${query}".`}
            actionLabel="Clear search"
            onAction={() => setQuery("")}
          />
        ) : (
          <RecommendationFeed recommendations={visibleRecommendations} />
        )}
      </View>
    );
  }

  return (
    <ScreenContainer
      header={
        <HomeHeader
          unreadCount={unreadCount}
          onNotificationPress={() => setNotificationDrawerOpen(true)}
        />
      }
      onRefresh={handleRefresh}
      refreshing={isRefreshing}
    >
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

      {/* La recherche en premier : c'est l'action la plus fréquente sur l'accueil */}
      <SearchBar query={query} onQueryChange={setQuery} />

      <Text style={styles.greeting}>Hi {user?.name ?? "there"}, here is what people around you recommend.</Text>

      <NetworkStatusBanner
        connected={network?.isWifi ?? false}
        ssid={networkName}
        message={network?.message}
      />

      {networkError ? <ErrorBanner message={networkError} onRetry={refresh} /> : null}

      <CommunityPreview
        members={members}
        error={communityError}
        onPress={openCommunity}
        onMemberPress={openMember}
        onInvite={() => shareCommunityInvite(networkName ?? "this Wi-Fi").catch(() => undefined)}
      />

      <SectionHeader title="Recommended around you" count={networkId ? recommendations.length : undefined} />
      {renderRecommendations()}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  greeting: { fontFamily: FONTS.regular, color: COLORS.textMuted, fontSize: FONT_SIZE.body, lineHeight: 21 },
  feed: { gap: SPACING.large },
});
