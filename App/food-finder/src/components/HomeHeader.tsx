import { COLORS, SPACING } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  unreadCount: number;
  onNotificationPress: () => void;
};

// En-tête de l'accueil : logo + nom de l'app à gauche, notifications à droite
export default function HomeHeader({ unreadCount, onNotificationPress }: Props) {
  return (
    <View style={styles.header}>
      <View style={styles.brandContainer}>
        <Image
          source={require("../../assets/images/logo.png")}
          style={styles.logo}
          contentFit="contain"
        />
        <Text style={styles.brand}>FoodFinder</Text>
      </View>

      <Pressable
        onPress={onNotificationPress}
        accessibilityRole="button"
        accessibilityLabel={unreadCount > 0 ? `${unreadCount} notifications non lues` : "Ouvrir les notifications"}
        style={styles.notificationButton}
      >
        <Ionicons name="notifications-outline" size={27} color={COLORS.text} />
        {unreadCount > 0 ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{unreadCount > 99 ? "99+" : unreadCount}</Text>
          </View>
        ) : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: SPACING.small,
  },

  brandContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.small,
  },

  logo: {
    width: 42,
    height: 42,
  },

  brand: {
    fontSize: 22,
    fontWeight: "700",
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  notificationButton: {
    alignItems: "center",
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: 22,
    borderWidth: 1,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  badge: {
    alignItems: "center",
    backgroundColor: COLORS.danger,
    borderColor: COLORS.background,
    borderRadius: 10,
    borderWidth: 1,
    height: 18,
    justifyContent: "center",
    minWidth: 18,
    paddingHorizontal: 4,
    position: "absolute",
    right: -3,
    top: -4,
  },
  badgeText: { color: COLORS.white, fontSize: 9, fontWeight: "800" },
});
