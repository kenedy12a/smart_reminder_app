import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams, useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button } from '../../src/components/Button';
import { Avatar } from '../../src/components/Avatar';
import { ScoreBadge } from '../../src/components/ScoreBadge';
import { DebtCard } from '../../src/components/DebtCard';
import * as db from '../../src/db/operations';
import { computePersonMetrics, calculateDebtScore, getScoreTier, generateRecommendations } from '../../src/services/ai';
import { callPerson, sendSMS, openWhatsApp } from '../../src/services/communication';
import { colors, spacing, typography } from '../../src/theme/tokens';
import { formatCurrency } from '../../src/utils/helpers';
import type { Person, Debt, Payment } from '../../src/utils/types';

export default function PersonProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [person, setPerson] = useState<Person | null>(null);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [score, setScore] = useState(50);
  const [tier, setTier] = useState('average');
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const { t } = useTranslation();

  useFocusEffect(
    useCallback(() => {
      if (!id) return;
      db.getPerson(id).then(setPerson);
      db.getDebts({ personId: id }).then(async (d) => {
        setDebts(d);
        const debtsWithPayments = await Promise.all(
          d.map(async (debt) => ({
            ...debt,
            payments: await db.getPayments(debt.id),
          }))
        );
        const metrics = computePersonMetrics(debtsWithPayments);
        const s = calculateDebtScore(metrics);
        const t2 = getScoreTier(s);
        setScore(s);
        setTier(t2);
        await db.updatePersonScore(id, s, t2);
        setRecommendations(generateRecommendations(s, metrics.latePaymentCount, metrics.totalOutstanding));
      });
    }, [id])
  );

  if (!person) return <View style={styles.container}><Text>Loading...</Text></View>;

  const totalOwed = debts.filter((d) => d.status !== 'settled').reduce((s, d) => s + d.outstandingAmount, 0);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Avatar name={person.name} size={64} />
        <Text style={styles.name}>{person.name}</Text>
        {person.phone && <Text style={styles.phone}>{person.phone}</Text>}
        <ScoreBadge score={score} tier={tier} size={80} />
      </View>

      <View style={styles.commRow}>
        {person.phone && (
          <>
            <Button title={t('call')} onPress={() => callPerson(person.phone!)} variant="secondary" style={styles.commBtn} />
            <Button title={t('sms')} onPress={() => sendSMS(person.phone!, t('sendReminder'))} variant="secondary" style={styles.commBtn} />
            <Button title={t('whatsapp')} onPress={() => openWhatsApp(person.phone!, t('sendReminder'))} variant="secondary" style={styles.commBtn} />
          </>
        )}
      </View>

      <Text style={styles.owedLabel}>
        {t('totalOwed')}: {formatCurrency(totalOwed)} ({debts.filter((d) => d.status !== 'settled').length} debts)
      </Text>

      {recommendations.length > 0 && (
        <View style={styles.recs}>
          <Text style={styles.recTitle}>{t('recommendations')}</Text>
          {recommendations.map((r, i) => (
            <Text key={i} style={styles.recItem}>• {r}</Text>
          ))}
        </View>
      )}

      {debts.map((d) => (
        <DebtCard key={d.id} debt={d} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  header: { alignItems: 'center', marginBottom: spacing.lg },
  name: { ...typography.headingLg, color: colors.neutral[900], marginTop: spacing.sm },
  phone: { fontSize: 14, color: colors.neutral[600], marginBottom: spacing.md },
  commRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  commBtn: { flex: 1 },
  owedLabel: { ...typography.headingMd, marginBottom: spacing.md, color: colors.neutral[900] },
  recs: { backgroundColor: colors.primary[50], padding: spacing.md, borderRadius: 8, marginBottom: spacing.md },
  recTitle: { fontWeight: '600', color: colors.secondary[500], marginBottom: spacing.sm },
  recItem: { fontSize: 14, color: colors.neutral[900], marginBottom: 4 },
});
