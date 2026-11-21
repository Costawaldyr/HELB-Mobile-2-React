import { COLORS, LAYOUT } from "@/constants/theme";
import type { ReactNode } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Props = {
  children: ReactNode;
  // En-tête fixe (AppHeader) : reste visible pendant le défilement
  header?: ReactNode;
  scroll?: boolean;
  gap?: number;
  contentStyle?: StyleProp<ViewStyle>;
  // Tirer vers le bas pour rafraîchir (optionnel)
  onRefresh?: () => void;
  refreshing?: boolean;
};

export default function ScreenContainer({
  children,
  header,
  scroll = true,
  gap = 20,
  contentStyle,
  onRefresh,
  refreshing = false,
}: Props) {
  const insets = useSafeAreaInsets();
  const content = (
    <View style={[styles.content, { gap }, contentStyle]}>{children}</View>
  );

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {header}
      {scroll ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          // Le formulaire reste utilisable quand le clavier est ouvert
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
          refreshControl={
            onRefresh ? (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={COLORS.primary}
                colors={[COLORS.primary]}
              />
            ) : undefined
          }
        >
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    flexGrow: 1,
  },

  content: {
    paddingHorizontal: LAYOUT.screenPadding,
    paddingTop: LAYOUT.screenPadding,
    // Petite marge en bas pour que le dernier élément ne colle pas à la barre d'onglets
    paddingBottom: LAYOUT.tabBarClearance,
  },
});
