import Avatar from "@/components/Avatar";
import EmptyState from "@/components/EmptyState";
import { COLORS, FONT_SIZE, SPACING } from "@/constants/theme";
import type { AppNotification, UserProfile } from "@/types/models";
import { formatRelativeDate } from "@/utils/formatDate";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

type Props = {
  visible: boolean;
  user: UserProfile | null;
  notifications: AppNotification[];
  error: string | null;
  onClose: () => void;
  onOpenProfile: () => void;
  onOpenNotification: (notification: AppNotification) => void;
  onMarkAllRead: () => void;
};

function notificationIcon(type: AppNotification["type"]): keyof typeof Ionicons.glyphMap {
  if (type === "post_like" || type === "comment_like") return "heart";
  if (type === "reply") return "chatbubble-ellipses";
  return "chatbubble";
}

export default function NotificationDrawer({
  visible,
  user,
  notifications,
  error,
  onClose,
  onOpenProfile,
  onOpenNotification,
  onMarkAllRead,
}: Props) {
  const insets = useSafeAreaInsets();
  const unreadCount = notifications.filter((notification) => !notification.readAt).length;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fermer le menu" />
        <View style={[styles.drawer, { paddingTop: insets.top + SPACING.medium, paddingBottom: Math.max(insets.bottom, SPACING.medium) }]}>
          <View style={styles.topRow}>
            <Text style={styles.title}>Notifications</Text>
            <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel="Fermer">
              <Ionicons name="close" size={25} color={COLORS.textMuted} />
            </Pressable>
          </View>

          <Pressable onPress={onOpenProfile} style={styles.profileRow} accessibilityRole="button" accessibilityLabel="Ouvrir mon profil">
            <Avatar photoUrl={user?.photoUrl ?? null} initial={user?.initial ?? "?"} size={48} />
            <View style={styles.profileCopy}>
              <Text style={styles.profileName} numberOfLines={1}>{user?.name ?? "Mon profil"}</Text>
              <Text style={styles.profileEmail} numberOfLines={1}>{user?.email ?? "Voir mon profil"}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
          </Pressable>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Activité récente</Text>
            {unreadCount > 0 ? (
              <Pressable onPress={onMarkAllRead} accessibilityRole="button">
                <Text style={styles.markRead}>Tout marquer comme lu</Text>
              </Pressable>
            ) : null}
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
            {notifications.length === 0 ? (
              <EmptyState
                icon="notifications-outline"
                title="Aucune notification"
                message="Les likes, commentaires et réponses apparaîtront ici."
              />
            ) : notifications.map((notification) => (
              <Pressable
                key={notification.id}
                onPress={() => onOpenNotification(notification)}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.notification,
                  !notification.readAt && styles.unread,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.avatarWrap}>
                  <Avatar
                    photoUrl={notification.actorPhotoUrl}
                    initial={notification.actorName.slice(0, 1).toUpperCase()}
                    size={42}
                  />
                  <View style={styles.iconBadge}>
                    <Ionicons name={notificationIcon(notification.type)} size={11} color={COLORS.white} />
                  </View>
                </View>
                <View style={styles.notificationCopy}>
                  <Text style={styles.message}>
                    <Text style={styles.actor}>{notification.actorName} </Text>
                    {notification.message}
                  </Text>
                  <Text style={styles.time}>{formatRelativeDate(notification.createdAt)}</Text>
                  <Text style={styles.recommendationName} numberOfLines={1}>{notification.recommendationName}</Text>
                </View>
                {!notification.readAt ? <View style={styles.unreadDot} /> : null}
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { backgroundColor: "rgba(20, 16, 30, 0.42)", flex: 1, justifyContent: "flex-end" },
  drawer: {
    alignSelf: "flex-end",
    backgroundColor: COLORS.background,
    borderBottomLeftRadius: 24,
    borderTopLeftRadius: 24,
    height: "100%",
    maxWidth: 460,
    paddingHorizontal: SPACING.medium,
    width: "88%",
  },
  topRow: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginBottom: SPACING.medium },
  title: { color: COLORS.text, fontSize: FONT_SIZE.title, fontWeight: "800" },
  profileRow: {
    alignItems: "center",
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: "row",
    gap: SPACING.small,
    marginBottom: SPACING.large,
    padding: SPACING.small,
  },
  profileCopy: { flex: 1, gap: 3 },
  profileName: { color: COLORS.text, fontSize: 15, fontWeight: "700" },
  profileEmail: { color: COLORS.textMuted, fontSize: 12 },
  sectionHeader: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginBottom: SPACING.small },
  sectionTitle: { color: COLORS.text, fontSize: 16, fontWeight: "700" },
  markRead: { color: COLORS.primary, fontSize: 11, fontWeight: "700" },
  error: { color: COLORS.danger, fontSize: 12, marginBottom: SPACING.small },
  list: { gap: SPACING.small, paddingBottom: SPACING.large },
  notification: {
    alignItems: "center",
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    gap: SPACING.small,
    padding: SPACING.small,
  },
  unread: { backgroundColor: COLORS.primaryLight, borderColor: "#D8CCF0" },
  pressed: { opacity: 0.75 },
  avatarWrap: { height: 46, width: 46 },
  iconBadge: {
    alignItems: "center",
    backgroundColor: COLORS.primary,
    borderColor: COLORS.card,
    borderRadius: 10,
    borderWidth: 2,
    bottom: -1,
    height: 20,
    justifyContent: "center",
    position: "absolute",
    right: -2,
    width: 20,
  },
  notificationCopy: { flex: 1, gap: 3 },
  message: { color: COLORS.text, fontSize: 13, lineHeight: 18 },
  actor: { fontWeight: "800" },
  time: { color: COLORS.textMuted, fontSize: 11 },
  recommendationName: { color: COLORS.primary, fontSize: 11, fontWeight: "600" },
  unreadDot: { backgroundColor: COLORS.primary, borderRadius: 5, height: 9, width: 9 },
});
