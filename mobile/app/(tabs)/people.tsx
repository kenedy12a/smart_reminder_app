import React, { useCallback } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { PersonCard } from '../../src/components/PersonCard';
import { EmptyState } from '../../src/components/Avatar';
import { useAppStore } from '../../src/stores/appStore';
import * as db from '../../src/db/operations';
import { colors, spacing } from '../../src/theme/tokens';
import type { Debt } from '../../src/utils/types';

export default function PeopleScreen() {
  const { people, debts, refreshPeople, refreshDebts } = useAppStore();
  const { t } = useTranslation();

  useFocusEffect(
    useCallback(() => {
      refreshPeople();
      refreshDebts();
    }, [])
  );

  const getPersonStats = (personId: string) => {
    const personDebts = debts.filter((d: Debt) => d.personId === personId && d.status !== 'settled');
    return {
      count: personDebts.length,
      total: personDebts.reduce((sum, d) => sum + d.outstandingAmount, 0),
    };
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={people}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const stats = getPersonStats(item.id);
          return <PersonCard person={item} debtCount={stats.count} totalOutstanding={stats.total} />;
        }}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState title={t('noPeople')} description={t('noDebtsDesc')} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.md },
});
