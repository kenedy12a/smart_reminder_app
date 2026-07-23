import React, { useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { DebtCard } from '../src/components/DebtCard';
import { EmptyState } from '../src/components/Avatar';
import * as db from '../src/db/operations';
import { colors, spacing } from '../src/theme/tokens';
import type { Debt } from '../src/utils/types';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Debt[]>([]);
  const router = useRouter();
  const { t } = useTranslation();

  const search = useCallback(async (q: string) => {
    setQuery(q);
    if (q.length < 1) {
      setResults([]);
      return;
    }
    const data = await db.searchDebts(q);
    setResults(data);
  }, []);

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder={t('search')}
        value={query}
        onChangeText={search}
        autoFocus
        placeholderTextColor={colors.neutral[400]}
      />
      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <DebtCard debt={item} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          query.length > 0 ? <EmptyState title={t('noResults')} description="" /> : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  input: {
    margin: spacing.md,
    height: 48,
    backgroundColor: colors.surface,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.neutral[200],
  },
  list: { padding: spacing.md },
});
