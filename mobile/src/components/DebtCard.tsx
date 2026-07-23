import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Card, StatusPill } from './Card';
import { Avatar } from './Avatar';
import { colors, spacing } from '../theme/tokens';
import { formatCurrency, formatDate, daysOverdue } from '../utils/helpers';
import type { Debt } from '../utils/types';

interface DebtCardProps {
  debt: Debt;
  currency?: string;
  locale?: string;
}

export function DebtCard({ debt, currency = 'USD', locale = 'en' }: DebtCardProps) {
  const router = useRouter();
  const { t } = useTranslation();

  const typeIcon = { cash: '💵', product: '📦', service: '🔧' }[debt.debtType] || '💵';

  return (
    <TouchableOpacity onPress={() => router.push(`/debt/${debt.id}`)}>
      <Card accentColor={debt.status === 'overdue' ? colors.error[500] : undefined}>
        <View style={styles.row}>
          <Avatar name={debt.personName || '?'} />
          <View style={styles.info}>
            <Text style={styles.name}>{debt.personName}</Text>
            <Text style={styles.meta}>
              {typeIcon} {t(debt.debtType)} · {t(debt.direction)}
            </Text>
          </View>
          <View style={styles.right}>
            <Text style={styles.amount}>
              {formatCurrency(debt.outstandingAmount, currency, locale)}
            </Text>
            <StatusPill status={debt.status} />
          </View>
        </View>
        <View style={styles.footer}>
          <Text style={[styles.due, debt.status === 'overdue' && styles.overdue]}>
            {t('dueDate')}: {formatDate(debt.dueDate, locale)}
            {debt.status === 'overdue' ? ` (${daysOverdue(debt.dueDate)}d)` : ''}
          </Text>
        </View>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: colors.neutral[900] },
  meta: { fontSize: 13, color: colors.neutral[600], marginTop: 2 },
  right: { alignItems: 'flex-end' },
  amount: { fontSize: 16, fontWeight: '700', color: colors.neutral[900], marginBottom: 4 },
  footer: { marginTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.neutral[200], paddingTop: spacing.sm },
  due: { fontSize: 13, color: colors.neutral[600] },
  overdue: { color: colors.error[500], fontWeight: '500' },
});
