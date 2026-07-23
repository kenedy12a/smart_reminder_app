import React from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button } from '../../src/components/Button';
import { useAuthStore } from '../../src/stores/authStore';
import { colors, spacing } from '../../src/theme/tokens';

export default function AccountSettingsScreen() {
  const logout = useAuthStore((s) => s.logout);
  const router = useRouter();
  const { t } = useTranslation();

  const handleDelete = () => {
    Alert.alert(t('deleteAccount'), t('confirmDelete'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <Button title={t('logout')} onPress={async () => { await logout(); router.replace('/(auth)/login'); }} variant="secondary" />
      <Button title={t('deleteAccount')} onPress={handleDelete} variant="destructive" style={styles.btn} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  btn: { marginTop: spacing.lg },
});
