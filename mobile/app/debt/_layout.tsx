import { Stack } from 'expo-router';

export default function DebtLayout() {
  return (
    <Stack screenOptions={{ headerShown: true, headerTintColor: '#0D9488' }}>
      <Stack.Screen name="add" options={{ title: 'Add Debt', presentation: 'modal' }} />
      <Stack.Screen name="[id]" options={{ title: 'Debt Detail' }} />
      <Stack.Screen name="edit/[id]" options={{ title: 'Edit Debt', presentation: 'modal' }} />
      <Stack.Screen name="payment/[id]" options={{ title: 'Record Payment', presentation: 'modal' }} />
    </Stack>
  );
}
