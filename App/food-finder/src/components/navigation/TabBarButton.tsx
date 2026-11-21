import Avatar from "@/components/common/Avatar";
import { COLORS } from "@/constants/theme";
import type { UserProfile } from "@/types/models";
import { TAB_ICONS } from "@/utils/icons";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, View } from "react-native";

export const TAB_ICON_SIZE = 26;
const PROFILE_ROUTE = "profile";

type Props = {
  routeName: string;
  isFocused: boolean;
  accessibilityLabel: string;
  user: UserProfile | null;
  onPress: () => void;
  onLongPress: () => void;
};

// Un onglet : seulement une icône, sans texte (le nom reste lu par VoiceOver/TalkBack)
export default function TabBarButton({
  routeName,
  isFocused,
  accessibilityLabel,
  user,
  onPress,
  onLongPress,
}: Props) {
  const color = isFocused ? COLORS.text : COLORS.textMuted;
  const icons = TAB_ICONS[routeName];

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="tab"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: isFocused }}
      hitSlop={6}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      {routeName === PROFILE_ROUTE ? (
        // Onglet profil : la photo de l'utilisateur, entourée quand l'onglet est actif
        <View style={[styles.avatarRing, isFocused && styles.avatarRingActive]}>
          <Avatar
            photoUrl={user?.photoUrl ?? null}
            initial={user?.initial ?? "?"}
            size={TAB_ICON_SIZE - 4}
          />
        </View>
      ) : icons ? (
        <Ionicons name={isFocused ? icons.active : icons.inactive} size={TAB_ICON_SIZE} color={color} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { alignItems: "center", flex: 1, justifyContent: "center", paddingVertical: 10 },
  pressed: { opacity: 0.5 },
  avatarRing: {
    alignItems: "center",
    borderColor: "transparent",
    borderRadius: TAB_ICON_SIZE,
    borderWidth: 2,
    height: TAB_ICON_SIZE + 2,
    justifyContent: "center",
    width: TAB_ICON_SIZE + 2,
  },
  avatarRingActive: { borderColor: COLORS.text },
});
