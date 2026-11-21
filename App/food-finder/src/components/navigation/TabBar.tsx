import TabBarButton from "@/components/navigation/TabBarButton";
import { COLORS } from "@/constants/theme";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import type { BottomTabBarProps } from "expo-router/build/react-navigation/bottom-tabs/types";
import { StyleSheet, View } from "react-native";

// Barre d'onglets compacte inspirée d'Instagram : fine, collée en bas, icônes seules.
// Elle n'est plus "flottante" : le contenu des écrans s'arrête au-dessus d'elle.
export function TabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const user = useCurrentUser();

  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom }]}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;
        const label = typeof options.tabBarLabel === "string" ? options.tabBarLabel : (options.title ?? route.name);

        return (
          <TabBarButton
            key={route.key}
            routeName={route.name}
            isFocused={isFocused}
            accessibilityLabel={label}
            user={user}
            onPress={() => {
              const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
              if (!isFocused && !event.defaultPrevented) {
                navigateToTab(route.key);
              }
            }}
            onLongPress={() => emitter.emit({ type: "tabLongPress", target: route.key })}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: COLORS.card,
    borderTopColor: COLORS.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
  },
});
