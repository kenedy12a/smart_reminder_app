import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button } from '../../src/components/Button';
import { Card, StatusPill } from '../../src/components/Card';
import { Avatar } from '../../src/components/Avatar';
import * as db from '../../src/db/operations';
import { callPerson, sendSMS, openWhatsApp, buildReminderMessage } from '../../src/services/communication';
import { colors, spacing, typography } from '../../src/theme/tokens';
import { formatCurrency, formatDate } from '../../src/utils/helpers';
import type { Debt, Payment, Activity } from '../../src/utils/types';

export default function DebtDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [debt, setDebt] = useState<Debt | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [tab, setTab] = useState<'timeline' | 'payments'>('timeline');
  const router = useRouter();
  const { t } = useTranslation();

  useFocusEffect(
    useCallback(() => {
      if (id) {
        db.getDebt(id).then(setDebt);
        db.getPayments(id).then(setPayments);
        db.getActivities('debt', id).then(setActivities);
      }
    }, [id])
  );

  const handleDelete = () => {
    Alert.alert(t('confirmDelete'), '', [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          await db.deleteDebt(id!);
          router.back();
        },
      },
    ]);
  };

  const handleRemind = async (channel: 'call' | 'sms' | 'whatsapp') => {
    if (!debt?.personPhone) {
      Alert.alert('', 'No phone number available');
      return;
    }
    const message = buildReminderMessage(
      debt.personName || '',
      formatCurrency(debt.outstandingAmount),
      formatDate(debt.dueDate),
      t('reminderMessage')
    );
    if (channel === 'call') await callPerson(debt.personPhone);
    else if (channel === 'sms') await sendSMS(debt.personPhone, message);
    else await openWhatsApp(debt.personPhone, message);
  };

  if (!debt) return <View style={styles.container}><Text>Loading...</Text></View>;

  const paidPercent = debt.amount
    ? Math.round(((debt.amount - debt.outstandingAmount) / debt.amount) * 100)
    : 0;

  return (
    <ScrollView style={styles.container}>
      <Card>
        <View style={styles.header}>
          <Avatar name={debt.personName || '?'} size={48} />
          <View style={styles.headerInfo}>
            <Text style={styles.personName}>{debt.personName}</Text>
            <Text style={styles.meta}>{t(debt.debtType)} · {t(debt.category)}</Text>
          </View>
          <StatusPill status={debt.status} />
        </View>

        <View style={styles.progress}>
          <View style={[styles.progressBar, { width: `${paidPercent}%` }]} />
        </View>
        <Text style={styles.progressText}>{paidPercent}% paid</Text>

        <Text style={styles.outstanding}>{formatCurrency(debt.outstandingAmount)}</Text>
        <Text style={[styles.due, debt.status === 'overdue' && styles.overdue]}>
          {t('dueDate')}: {formatDate(debt.dueDate)}
        </Text>
      </Card>

      <View style={styles.actions}>
        <Button title={t('recordPayment')} onPress={() => router.push(`/debt/payment/${id}`)} style={styles.actionBtn} />
        <Button title={t('editDebt')} onPress={() => router.push(`/debt/edit/${id}`)} variant="secondary" style={styles.actionBtn} />
      </View>

      <View style={styles.commRow}>
        <Button title={t('call')} onPress={() => handleRemind('call')} variant="ghost" style={styles.commBtn} />
        <Button title={t('sms')} onPress={() => handleRemind('sms')} variant="ghost" style={styles.commBtn} />
        <Button title={t('whatsapp')} onPress={() => handleRemind('whatsapp')} variant="ghost" style={styles.commBtn} />
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity onPress={() => setTab('timeline')} style={[styles.tab, tab === 'timeline' && styles.activeTab]}>
          <Text style={styles.tabText}>{t('timeline')}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setTab('payments')} style={[styles.tab, tab === 'payments' && styles.activeTab]}>
          <Text style={styles.tabText}>{t('paymentHistory')}</Text>
        </TouchableOpacity>
      </View>

      {tab === 'timeline' && activities.map((a) => (
        <View key={a.id} style={styles.activityItem}>
          <Text style={styles.activityType}>{a.activityType}</Text>
          <Text style={styles.activityDate}>{formatDate(a.createdAt)}</Text>
        </View>
      ))}

      {tab === 'payments' && payments.map((p) => (
        <View key={p.id} style={styles.activityItem}>
          <Text style={styles.activityType}>{formatCurrency(p.amount)}</Text>
          <Text style={styles.activityDate}>{formatDate(p.paymentDate)}</Text>
        </View>
      ))}

      <Button title={t('delete')} onPress={handleDelete} variant="destructive" style={styles.deleteBtn} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  headerInfo: { flex: 1 },
  personName: { ...typography.headingMd, color: colors.neutral[900] },
  meta: { fontSize: 14, color: colors.neutral[600] },
  progress: { height: 8, backgroundColor: colors.neutral[200], borderRadius: 4, marginTop: spacing.md },
  progressBar: { height: 8, backgroundColor: colors.primary[500], borderRadius: 4 },
  progressText: { fontSize: 12, color: colors.neutral[600], marginTop: 4 },
  outstanding: { ...typography.displayLg, color: colors.neutral[900], marginTop: spacing.md },
  due: { fontSize: 14, color: colors.neutral[600], marginTop: spacing.xs },
  overdue: { color: colors.error[500], fontWeight: '600' },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  actionBtn: { flex: 1 },
  commRow: { flexDirection: 'row', marginTop: spacing.sm },
  commBtn: { flex: 1 },
  tabs: { flexDirection: 'row', marginTop: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.neutral[200] },
  tab: { flex: 1, paddingVertical: spacing.sm, alignItems: 'center' },
  activeTab: { borderBottomWidth: 2, borderBottomColor: colors.primary[500] },
  tabText: { fontSize: 14, fontWeight: '500', color: colors.neutral[600] },
  activityItem: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.neutral[200] },
  activityType: { fontSize: 14, color: colors.neutral[900] },
  activityDate: { fontSize: 13, color: colors.neutral[600] },
  deleteBtn: { marginTop: spacing.xl, marginBottom: spacing.xl },
});
