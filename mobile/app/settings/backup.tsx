import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Button } from '../../src/components/Button';
import { useAppStore } from '../../src/stores/appStore';
import { syncData } from '../../src/services/sync';
import { colors, spacing } from '../../src/theme/tokens';

export default function BackupScreen() {
  const triggerSync = useAppStore((s) => s.triggerSync);

  const backup = async () => {
    await syncData();
    await triggerSync();
  };

  return (
    <View style={styles.container}>
      <Button title="Backup to Cloud" onPress={backup} />
      <Button title="Restore from Cloud" onPress={backup} variant="secondary" style={styles.btn} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  btn: { marginTop: spacing.sm },
});
