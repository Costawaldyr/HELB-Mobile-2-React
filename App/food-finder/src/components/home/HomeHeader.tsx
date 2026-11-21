import AppHeader, { HeaderIconButton } from "@/components/common/AppHeader";
import { ImageLogo } from "@/constants/MyGlobals";
import { Image } from "expo-image";
import { StyleSheet } from "react-native";

const LOGO_SIZE = 28;

type Props = {
  unreadCount: number;
  onNotificationPress: () => void;
};

// En-tête de l'accueil : logo + nom de l'app à gauche, notifications à droite
export default function HomeHeader({ unreadCount, onNotificationPress }: Props) {
  return (
    <AppHeader
      title="FoodFinder"
      left={<Image source={ImageLogo} style={styles.logo} contentFit="contain" />}
      right={
        <HeaderIconButton
          icon="notifications-outline"
          label="Notifications"
          badge={unreadCount}
          onPress={onNotificationPress}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  logo: { height: LOGO_SIZE, width: LOGO_SIZE },
});
