import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { MetricCard, InsightCard } from '../../src/components/MetricCard';
import * as db from '../../src/db/operations';
import { colors, spacing, typography } from '../../src/theme/tokens';
import { formatCurrency } from '../../src/utils/helpers';
import type { ReportData } from '../../src/utils/types';

const periods = ['daily', 'weekly', 'monthly', 'yearly'] as const;

export default function ReportsScreen() {
  const [period, setPeriod] = useState<typeof periods[number]>('monthly');
  const [report, setReport] = useState<ReportData | null>(null);
  const { t } = useTranslation();

  useFocusEffect(
    useCallback(() => {
      loadReport();
    }, [period])
  );

  const loadReport = async () => {
    const debts = await db.getDebts();
    const now = new Date();
    let startDate: Date;

    switch (period) {
      case 'daily':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'weekly':
        startDate = new Date(now.getTime() - 7 * 86400000);
        break;
      case 'monthly':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'yearly':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
    }

    let totalCollected = 0;
    let totalBorrowed = 0;
    const personStats: Record<string, { name: string; collected: number; paid: number }> = {};

    for (const debt of debts) {
      const payments = await db.getPayments(debt.id);
      for (const p of payments) {
        if (new Date(p.paymentDate) >= startDate) {
          if (debt.direction === 'receivable') {
            totalCollected += p.amount;
            const pid = debt.personId;
            if (!personStats[pid]) personStats[pid] = { name: debt.personName || '', collected: 0, paid: 0 };
            personStats[pid].collected += p.amount;
          } else {
            totalBorrowed += p.amount;
          }
        }
      }
    }

    const topDebtors = debts
      .filter((d) => d.direction === 'receivable' && d.status !== 'settled')
      .sort((a, b) => b.outstandingAmount - a.outstandingAmount)
      .slice(0, 5)
      .map((d) => ({ name: d.personName || '', amount: d.outstandingAmount, dueDate: d.dueDate }));

    const payers = Object.values(personStats);
    setReport({
      period,
      totalCollected,
      totalBorrowed,
      netPosition: totalCollected - totalBorrowed,
      bestPayer: payers.sort((a, b) => b.collected - a.collected)[0] || null,
      worstPayer: payers.sort((a, b) => a.collected - b.collected)[0] || null,
      topDebtors,
      averageRepaymentTime: 0,
      paymentCount: payers.length,
    });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.segment}>
        {periods.map((p) => (
          <TouchableOpacity
            key={p}
            style={[styles.segBtn, period === p && styles.segActive]}
            onPress={() => setPeriod(p)}
          >
            <Text style={[styles.segText, period === p && styles.segTextActive]}>{t(p)}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {report && (
        <>
          <View style={styles.metricsRow}>
            <MetricCard label={t('totalCollected')} value={report.totalCollected} />
            <MetricCard label={t('totalBorrowed')} value={report.totalBorrowed} />
          </View>
          <MetricCard label={t('netPosition')} value={report.netPosition} />

          {report.bestPayer && (
            <InsightCard
              title={t('bestPayer')}
              message={`${report.bestPayer.name}: ${formatCurrency(report.bestPayer.collected)}`}
            />
          )}

          {report.topDebtors.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('topDebtors')}</Text>
              {report.topDebtors.map((d, i) => (
                <View key={i} style={styles.debtorRow}>
                  <Text style={styles.debtorName}>{d.name}</Text>
                  <Text style={styles.debtorAmount}>{formatCurrency(d.amount)}</Text>
                </View>
              ))}
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  segment: { flexDirection: 'row', backgroundColor: colors.neutral[200], borderRadius: 8, padding: 4, marginBottom: spacing.md },
  segBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 6 },
  segActive: { backgroundColor: colors.surface },
  segText: { fontSize: 13, color: colors.neutral[600] },
  segTextActive: { color: colors.primary[600], fontWeight: '600' },
  metricsRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  section: { marginTop: spacing.md },
  sectionTitle: { ...typography.headingMd, marginBottom: spacing.sm },
  debtorRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: colors.surface, padding: spacing.md, borderRadius: 8, marginBottom: spacing.xs },
  debtorName: { fontSize: 16, color: colors.neutral[900] },
  debtorAmount: { fontSize: 16, fontWeight: '600', color: colors.neutral[900] },
});
