import React, { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { useAuthStore } from '../src/stores/authStore';
import { useSecurityStore } from '../src/stores/securityStore';
import { getSetting } from '../src/db/operations';
import { colors } from '../src/theme/tokens';

export default function Index() {
  const { isAuthenticated, isLoading } = useAuthStore();
  const { lockType, isLocked } = useSecurityStore();
  const [onboardingDone, setOnboardingDone] = React.useState<boolean | null>(null);

  useEffect(() => {
    getSetting('onboardingDone').then((v) => setOnboardingDone(v === 'true'));
  }, []);

  if (isLoading || onboardingDone === null) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary[500] }}>
        <ActivityIndicator size="large" color="#FFF" />
      </View>
    );
  }

  if (!onboardingDone) return <Redirect href="/(auth)/language" />;
  if (!isAuthenticated) return <Redirect href="/(auth)/login" />;
  if (lockType !== 'none' && isLocked) return <Redirect href="/(lock)/pin" />;
  return <Redirect href="/(tabs)" />;
}