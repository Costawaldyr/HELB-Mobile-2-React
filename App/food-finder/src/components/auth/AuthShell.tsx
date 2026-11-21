import type { ReactNode } from 'react';
import { Image } from 'expo-image';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HelbLogo, ImageLogo } from "@/constants/MyGlobals";
import { COLORS, FONTS, SPACING } from "@/constants/theme";

type Props = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

// Mise en page des écrans de connexion : logo FoodFinder, titre, formulaire, logo HELB en bas.
// Pas de marge pour l'encoche : l'en-tête natif de la pile (auth)/_layout s'en charge déjà.
export default function AuthShell({ title, subtitle, children }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={insets.top + SPACING.medium}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <Image
            source={ImageLogo}
            style={styles.logo}
            contentFit="contain"
          />
          <Text style={styles.brand}>Food<Text style={styles.brandAccent}>Finder</Text></Text>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
          {children}
        </View>
        <View style={[styles.footer, { paddingBottom: insets.bottom }]}>
          <Image source={HelbLogo} style={styles.helbLogo} contentFit="contain" accessibilityLabel="HELB Ilya Prigogine" />
          <Text style={styles.footerText}>Student project · Dev Mobile II</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: COLORS.background,
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: SPACING.large,
  },
  content: {
    alignItems: 'center',
    width: '100%',
  },
  logo: {
    height: 76,
    marginBottom: SPACING.small,
    width: 76,
  },
  // "Food" en bleu marine et "Finder" en orange : les deux couleurs du logo HELB
  brand: { fontFamily: FONTS.heading,
    color: COLORS.primary,
    fontSize: 30,
  },
  brandAccent: {
    color: COLORS.accent,
  },
  title: { fontFamily: FONTS.heading,
    color: COLORS.text,
    fontSize: 24,
    marginTop: SPACING.large,
    textAlign: 'center',
  },
  subtitle: { fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    fontSize: 15,
    lineHeight: 21,
    marginBottom: SPACING.large,
    marginTop: SPACING.small,
    maxWidth: 330,
    textAlign: 'center',
  },
  footer: { alignItems: "center", gap: 4, marginTop: SPACING.xl },
  helbLogo: { height: 56, width: 56 },
  footerText: { color: COLORS.textMuted, fontFamily: FONTS.regular, fontSize: 11 },
});
