import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card } from './Card';
import { colors, spacing, typography } from '../theme/tokens';
import { formatCurrency } from '../utils/helpers';

interface MetricCardProps {
  label: string;
  value: number;
  currency?: string;
  locale?: string;
  color?: string;
  subtitle?: string;
}

export function MetricCard({ label, value, currency, locale, color, subtitle }: MetricCardProps) {
  return (
    <Card style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, color ? { color } : undefined]}>
        {currency ? formatCurrency(value, currency, locale) : value}
      </Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </Card>
  );
}

export function InsightCard({ title, message }: { title: string; message: string }) {
  return (
    <Card style={insightStyles.card}>
      <View style={insightStyles.header}>
        <Text style={insightStyles.icon}>🤖</Text>
        <Text style={insightStyles.title}>{title}</Text>
      </View>
      <Text style={insightStyles.message}>{message}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, minWidth: 100 },
  label: { fontSize: 12, color: colors.neutral[600], marginBottom: spacing.xs },
  value: { ...typography.headingMd, color: colors.neutral[900] },
  subtitle: { fontSize: 12, color: colors.neutral[400], marginTop: spacing.xs },
});

const insightStyles = StyleSheet.create({
  card: { backgroundColor: colors.primary[50], borderLeftWidth: 4, borderLeftColor: colors.secondary[500] },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  icon: { fontSize: 20 },
  title: { fontSize: 14, fontWeight: '600', color: colors.secondary[500] },
  message: { fontSize: 14, color: colors.neutral[900], lineHeight: 20 },
});
