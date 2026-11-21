import { Stack } from "expo-router";

export default function CommunityLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="network-community" />
      <Stack.Screen name="member/[id]" />
      <Stack.Screen name="restaurants" />
      <Stack.Screen name="members" />
    </Stack>
  );
}
