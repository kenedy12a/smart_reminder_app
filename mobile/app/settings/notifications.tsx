import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button } from '../../src/components/Button';
import { requestPermissions, scheduleWeeklySummary } from '../../src/services/notifications';
import { colors, spacing } from '../../src/theme/tokens';

export default function NotificationSettingsScreen() {
  const { t } = useTranslation();

  const enable = async () => {
    await requestPermissions();
    await scheduleWeeklySummary();
  };

  return (
    <View style={styles.container}>
      <Button title="Enable Notifications" onPress={enable} />
      <Button title="Due Today Reminders" onPress={enable} variant="secondary" style={styles.btn} />
      <Button title="Overdue Alerts" onPress={enable} variant="secondary" style={styles.btn} />
      <Button title="Weekly Summaries" onPress={scheduleWeeklySummary} variant="secondary" style={styles.btn} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  btn: { marginTop: spacing.sm },
});
