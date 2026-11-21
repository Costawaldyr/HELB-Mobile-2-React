import AppHeader from "@/components/common/AppHeader";
import ListRow, { ListSection } from "@/components/common/ListRow";
import ScreenContainer from "@/components/common/ScreenContainer";
import { HelbLogo, ImageLogo } from "@/constants/MyGlobals";
import { COLORS, FONTS, FONT_SIZE, SPACING } from "@/constants/theme";
import Constants from "expo-constants";
import { Image } from "expo-image";
import { Linking, StyleSheet, Text, View } from "react-native";

const HELB_WEBSITE = "https://www.helb-prigogine.be";
const LOGO_SIZE = 64;

// Étapes du fonctionnement, affichées dans "How it works"
const HOW_IT_WORKS = [
  "Your phone identifies the Wi-Fi network you are on (hash of its public IP, the same on iPhone and Android).",
  "You see the restaurants recommended by people on the same Wi-Fi.",
  "You add your own recommendations: rating, review, photos and address.",
];

// Page "À propos" : l'app, le projet HELB et les technologies utilisées
export default function AboutScreen() {
  const version = Constants.expoConfig?.version ?? "1.0.0";

  return (
    <ScreenContainer header={<AppHeader title="About" showBack />}>
      <View style={styles.logos}>
        <Image source={ImageLogo} style={styles.logo} contentFit="contain" accessibilityLabel="FoodFinder" />
        <Image source={HelbLogo} style={styles.logo} contentFit="contain" accessibilityLabel="HELB Ilya Prigogine" />
      </View>

      <View style={styles.intro}>
        <Text style={styles.title}>FoodFinder</Text>
        <Text style={styles.text}>
          Discover restaurants recommended by the people around you: the people connected to the same Wi-Fi.
        </Text>
        <Text style={styles.version}>Version {version}</Text>
      </View>

      <View style={styles.steps}>
        {HOW_IT_WORKS.map((step, index) => (
          <View key={step} style={styles.step}>
            <Text style={styles.stepNumber}>{index + 1}</Text>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
      </View>

      <ListSection title="Project">
        <ListRow icon="school-outline" label="HELB Ilya Prigogine" value="Dev Mobile II" onPress={() => Linking.openURL(HELB_WEBSITE)} />
        <ListRow icon="logo-react" label="Built with" value="React Native · Expo" onPress={() => Linking.openURL("https://expo.dev")} />
        <ListRow icon="flame-outline" label="Data" value="Firebase" onPress={() => Linking.openURL("https://firebase.google.com")} />
      </ListSection>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  logos: { flexDirection: "row", gap: SPACING.large, justifyContent: "center" },
  logo: { height: LOGO_SIZE, width: LOGO_SIZE },
  intro: { alignItems: "center", gap: SPACING.xs },
  title: { color: COLORS.primary, fontFamily: FONTS.heading, fontSize: FONT_SIZE.title },
  text: { color: COLORS.text, fontFamily: FONTS.regular, fontSize: FONT_SIZE.body, lineHeight: 22, textAlign: "center" },
  version: { color: COLORS.textMuted, fontFamily: FONTS.regular, fontSize: FONT_SIZE.caption },
  steps: { gap: SPACING.small },
  step: { flexDirection: "row", gap: SPACING.small },
  stepNumber: {
    backgroundColor: COLORS.accent,
    borderRadius: 11,
    color: COLORS.white,
    fontFamily: FONTS.bold,
    fontSize: FONT_SIZE.caption,
    height: 22,
    lineHeight: 22,
    overflow: "hidden",
    textAlign: "center",
    width: 22,
  },
  stepText: { color: COLORS.text, flex: 1, fontFamily: FONTS.regular, fontSize: FONT_SIZE.small, lineHeight: 20 },
});
