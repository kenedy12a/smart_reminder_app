import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors, radius, spacing } from '../theme/tokens';

interface CardProps {
  children: React.ReactNode;
  accentColor?: string;
  style?: ViewStyle;
}

export function Card({ children, accentColor, style }: CardProps) {
  return (
    <View style={[styles.card, accentColor && { borderLeftWidth: 4, borderLeftColor: accentColor }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
});

interface StatusPillProps {
  status: string;
}

const statusColors: Record<string, { bg: string; text: string }> = {
  open: { bg: colors.primary[50], text: colors.primary[600] },
  partial: { bg: colors.warning[50], text: colors.warning[700] },
  settled: { bg: colors.success[50], text: colors.success[700] },
  overdue: { bg: colors.error[50], text: colors.error[700] },
};

export function StatusPill({ status }: StatusPillProps) {
  const c = statusColors[status] || statusColors.open;
  return (
    <View style={[pillStyles.pill, { backgroundColor: c.bg }]}>
      <Text style={[pillStyles.text, { color: c.text }]}>{status.toUpperCase()}</Text>
    </View>
  );
}

const pillStyles = StyleSheet.create({
  pill: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.full, alignSelf: 'flex-start' },
  text: { fontSize: 10, fontWeight: '600' },
});
