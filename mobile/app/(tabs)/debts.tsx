import React, { useCallback, useState } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, Text } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { DebtCard } from '../../src/components/DebtCard';
import { EmptyState } from '../../src/components/Avatar';
import { useAppStore } from '../../src/stores/appStore';
import { colors, spacing } from '../../src/theme/tokens';

const filters = ['all', 'oweMe', 'iOwe', 'overdue', 'settled'] as const;
const filterMap: Record<string, { direction?: string; status?: string }> = {
  all: {},
  oweMe: { direction: 'receivable' },
  iOwe: { direction: 'payable' },
  overdue: { status: 'overdue' },
  settled: { status: 'settled' },
};

export default function DebtsScreen() {
  const [activeFilter, setActiveFilter] = useState<typeof filters[number]>('all');
  const { debts, refreshDebts } = useAppStore();
  const router = useRouter();
  const { t } = useTranslation();

  useFocusEffect(
    useCallback(() => {
      refreshDebts(filterMap[activeFilter]);
    }, [activeFilter])
  );

  return (
    <View style={styles.container}>
      <View style={styles.chips}>
        {filters.map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.chip, activeFilter === f && styles.activeChip]}
            onPress={() => setActiveFilter(f)}
          >
            <Text style={[styles.chipText, activeFilter === f && styles.activeChipText]}>{t(f)}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={debts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <DebtCard debt={item} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState title={t('noDebts')} description={t('noDebtsDesc')} />}
      />

      <TouchableOpacity style={styles.fab} onPress={() => router.push('/debt/add')}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  chips: { flexDirection: 'row', padding: spacing.sm, gap: spacing.xs, flexWrap: 'wrap' },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: colors.neutral[200] },
  activeChip: { backgroundColor: colors.primary[500] },
  chipText: { fontSize: 13, color: colors.neutral[600] },
  activeChipText: { color: '#FFF', fontWeight: '600' },
  list: { padding: spacing.md, paddingBottom: 80 },
  fab: {
    position: 'absolute', bottom: 24, right: 16, width: 56, height: 56,
    borderRadius: 28, backgroundColor: colors.primary[500], alignItems: 'center', justifyContent: 'center', elevation: 4,
  },
  fabText: { color: '#FFF', fontSize: 28, fontWeight: '300' },
});
