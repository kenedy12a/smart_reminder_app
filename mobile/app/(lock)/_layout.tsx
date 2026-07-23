import { Stack } from 'expo-router';

export default function LockLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="pin" />
    </Stack>
  );
}
