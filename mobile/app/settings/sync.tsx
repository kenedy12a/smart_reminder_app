import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button } from '../../src/components/Button';
import { useAppStore } from '../../src/stores/appStore';
import { syncData, getLastSyncTime } from '../../src/services/sync';
import { colors, spacing } from '../../src/theme/tokens';

export default function SyncStatusScreen() {
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const { pendingSync } = useAppStore();
  const { t } = useTranslation();

  React.useEffect(() => {
    getLastSyncTime().then(setLastSync);
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    const result = await syncData();
    setLastSync(new Date().toISOString());
    setSyncing(false);
    Alert.alert('', result.success ? t('syncComplete') : t('offline'));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{t('syncStatus')}</Text>
      <Text style={styles.value}>{lastSync ? new Date(lastSync).toLocaleString() : 'Never'}</Text>
      <Text style={styles.label}>{t('syncPending')}</Text>
      <Text style={styles.value}>{pendingSync}</Text>
      <Button title="Sync Now" onPress={handleSync} loading={syncing} style={styles.btn} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  label: { fontSize: 14, color: colors.neutral[600], marginTop: spacing.md },
  value: { fontSize: 18, fontWeight: '600', color: colors.neutral[900] },
  btn: { marginTop: spacing.xl },
});
