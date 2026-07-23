import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useAuthStore } from '../src/stores/authStore';
import { useSecurityStore } from '../src/stores/securityStore';
import { getDatabase } from '../src/db/database';
import '../src/i18n';

export default function RootLayout() {
  const initializeAuth = useAuthStore((s) => s.initialize);
  const initializeSecurity = useSecurityStore((s) => s.initialize);

  useEffect(() => {
    getDatabase();
    initializeAuth();
    initializeSecurity();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(lock)" />
        <Stack.Screen name="debt" options={{ presentation: 'card' }} />
        <Stack.Screen name="person" options={{ presentation: 'card' }} />
        <Stack.Screen name="settings" options={{ presentation: 'card' }} />
        <Stack.Screen name="search" options={{ presentation: 'modal' }} />
      </Stack>
    </GestureHandlerRootView>
  );
}
