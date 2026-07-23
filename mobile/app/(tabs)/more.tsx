import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../src/stores/authStore';
import { colors, spacing } from '../../src/theme/tokens';

const menuItems = [
  { icon: 'settings-outline' as const, label: 'settings', route: '/settings' },
  { icon: 'shield-outline' as const, label: 'security', route: '/settings/security' },
  { icon: 'notifications-outline' as const, label: 'notifications', route: '/settings/notifications' },
  { icon: 'language-outline' as const, label: 'language', route: '/settings/language' },
  { icon: 'cash-outline' as const, label: 'currency', route: '/settings/currency' },
  { icon: 'cloud-upload-outline' as const, label: 'backup', route: '/settings/backup' },
  { icon: 'sync-outline' as const, label: 'syncStatus', route: '/settings/sync' },
  { icon: 'person-outline' as const, label: 'account', route: '/settings/account' },
];

export default function MoreScreen() {
  const router = useRouter();
  const logout = useAuthStore((s) => s.logout);
  const { t } = useTranslation();

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  return (
    <ScrollView style={styles.container}>
      {menuItems.map((item) => (
        <TouchableOpacity key={item.route} style={styles.item} onPress={() => router.push(item.route as never)}>
          <Ionicons name={item.icon} size={22} color={colors.neutral[600]} />
          <Text style={styles.label}>{t(item.label)}</Text>
          <Ionicons name="chevron-forward" size={20} color={colors.neutral[400]} />
        </TouchableOpacity>
      ))}
      <TouchableOpacity style={[styles.item, styles.logout]} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={22} color={colors.error[500]} />
        <Text style={[styles.label, { color: colors.error[500] }]}>{t('logout')}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[200],
    gap: spacing.md,
  },
  label: { flex: 1, fontSize: 16, color: colors.neutral[900] },
  logout: { marginTop: spacing.lg },
});
