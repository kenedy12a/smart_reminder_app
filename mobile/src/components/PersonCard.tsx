import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Card } from './Card';
import { Avatar } from './Avatar';
import { ScoreBadge } from './ScoreBadge';
import { colors, spacing } from '../theme/tokens';
import type { Person } from '../utils/types';

interface PersonCardProps {
  person: Person;
  debtCount?: number;
  totalOutstanding?: number;
}

export function PersonCard({ person, debtCount = 0, totalOutstanding = 0 }: PersonCardProps) {
  const router = useRouter();

  return (
    <TouchableOpacity onPress={() => router.push(`/person/${person.id}`)}>
      <Card>
        <View style={styles.row}>
          <Avatar name={person.name} size={48} />
          <View style={styles.info}>
            <Text style={styles.name}>{person.name}</Text>
            {person.phone ? <Text style={styles.phone}>{person.phone}</Text> : null}
            <Text style={styles.debts}>
              {debtCount} debt(s) · {totalOutstanding.toFixed(0)} outstanding
            </Text>
          </View>
          {person.scoreTier ? (
            <ScoreBadge score={person.debtScore} tier={person.scoreTier} size={56} />
          ) : null}
        </View>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: colors.neutral[900] },
  phone: { fontSize: 13, color: colors.neutral[600], marginTop: 2 },
  debts: { fontSize: 12, color: colors.neutral[400], marginTop: 4 },
});
