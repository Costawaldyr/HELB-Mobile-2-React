import { TabBar } from "@/components/navigation/TabBar";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { Tabs } from "expo-router";

const TabLayout = () => {
  // Monté seulement une fois connecté : enregistre le jeton push et gère le toucher d'une notification
  usePushNotifications();

  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <TabBar {...props} />}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarLabel: "Home",
        }}
      />

      <Tabs.Screen
        name="add-recommendation"
        options={{
          title: "Add Recommendation",
          tabBarLabel: "Add",
        }}
      />

      <Tabs.Screen
        name="my-recommendation"
        options={{
          title: "My recommendations",
          tabBarLabel: "My Recs",
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarLabel: "Profile",
        }}
      />
    </Tabs>
  );
};

export default TabLayout;
