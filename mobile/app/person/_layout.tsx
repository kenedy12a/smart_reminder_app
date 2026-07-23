import { Stack } from 'expo-router';

export default function PersonLayout() {
  return (
    <Stack screenOptions={{ headerTintColor: '#0D9488' }}>
      <Stack.Screen name="[id]" options={{ title: 'Person Profile' }} />
    </Stack>
  );
}
