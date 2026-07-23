import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button } from '../../src/components/Button';
import { colors, spacing } from '../../src/theme/tokens';

export default function SettingsScreen() {
  const router = useRouter();
  const { t } = useTranslation();

  const items = [
    { label: t('security'), route: '/settings/security' },
    { label: t('notifications'), route: '/settings/notifications' },
    { label: t('language'), route: '/settings/language' },
    { label: t('currency'), route: '/settings/currency' },
  ];

  return (
    <View style={styles.container}>
      {items.map((item) => (
        <Button key={item.route} title={item.label} onPress={() => router.push(item.route as never)} variant="secondary" style={styles.btn} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  btn: { marginBottom: spacing.sm },
});
