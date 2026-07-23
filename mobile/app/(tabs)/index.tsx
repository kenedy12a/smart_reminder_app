import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { MetricCard, InsightCard } from '../../src/components/MetricCard';
import { DebtCard } from '../../src/components/DebtCard';
import { OfflineBanner } from '../../src/components/Avatar';
import { useAppStore } from '../../src/stores/appStore';
import { generateInsight } from '../../src/services/ai';
import { colors, spacing, typography } from '../../src/theme/tokens';
import { formatCurrency } from '../../src/utils/helpers';

export default function DashboardScreen() {
  const { dashboard, refreshDashboard, isOnline, pendingSync, triggerSync } = useAppStore();
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();
  const { t } = useTranslation();

  useFocusEffect(
    useCallback(() => {
      refreshDashboard();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshDashboard();
    if (isOnline) await triggerSync();
    setRefreshing(false);
  };

  const insight = dashboard
    ? generateInsight(dashboard, dashboard.overdue[0] ? {
        name: dashboard.overdue[0].personName || '',
        amount: dashboard.overdue[0].outstandingAmount,
      } : undefined)
    : '';

  return (
    <View style={styles.container}>
      {!isOnline && <OfflineBanner message={t('offline')} />}
      {pendingSync > 0 && <OfflineBanner message={`${pendingSync} ${t('syncPending')}`} />}

      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('appName')}</Text>
        <TouchableOpacity onPress={() => router.push('/search')}>
          <Ionicons name="search" size={24} color={colors.neutral[900]} />
        </TouchableOpacity>
      </View>

      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary[500]} />}
        contentContainerStyle={styles.scroll}
      >
        <View style={styles.netCard}>
          <Text style={styles.netLabel}>{t('netPosition')}</Text>
          <Text style={[styles.netValue, { color: (dashboard?.netPosition || 0) >= 0 ? colors.success[500] : colors.warning[500] }]}>
            {formatCurrency(dashboard?.netPosition || 0)}
          </Text>
          <View style={styles.metricsRow}>
            <MetricCard label={t('totalOwed')} value={dashboard?.totalReceivable || 0} color={colors.success[500]} />
            <MetricCard label={t('totalIOwe')} value={dashboard?.totalPayable || 0} color={colors.warning[500]} />
          </View>
        </View>

        {insight ? <InsightCard title={t('aiInsight')} message={insight} /> : null}

        {dashboard && dashboard.overdue.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⚠ {t('overdue')} ({dashboard.overdueCount})</Text>
            {dashboard.overdue.slice(0, 3).map((d) => (
              <DebtCard key={d.id} debt={d} />
            ))}
          </View>
        )}

        {dashboard && dashboard.dueToday.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📅 {t('dueToday')} ({dashboard.dueToday.length})</Text>
            {dashboard.dueToday.map((d) => (
              <DebtCard key={d.id} debt={d} />
            ))}
          </View>
        )}

        {dashboard && dashboard.recentDebts.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('debts')}</Text>
            {dashboard.recentDebts.map((d) => (
              <DebtCard key={d.id} debt={d} />
            ))}
          </View>
        )}
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => router.push('/debt/add')}>
        <Ionicons name="add" size={28} color="#FFF" />
        <Text style={styles.fabText}>{t('addDebt')}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.md, backgroundColor: colors.surface },
  headerTitle: { ...typography.headingMd, color: colors.neutral[900] },
  scroll: { padding: spacing.md, paddingBottom: 100 },
  netCard: { backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md, marginBottom: spacing.md },
  netLabel: { fontSize: 14, color: colors.neutral[600] },
  netValue: { ...typography.displayLg, marginVertical: spacing.sm },
  metricsRow: { flexDirection: 'row', gap: spacing.sm },
  section: { marginTop: spacing.md },
  sectionTitle: { ...typography.headingMd, color: colors.neutral[900], marginBottom: spacing.sm },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 16,
    backgroundColor: colors.primary[500],
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 28,
    gap: spacing.xs,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  fabText: { color: '#FFF', fontWeight: '600', fontSize: 14 },
});
