import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button } from '../../../src/components/Button';
import { Input } from '../../../src/components/Input';
import * as db from '../../../src/db/operations';
import { colors, spacing } from '../../../src/theme/tokens';
import type { Debt } from '../../../src/utils/types';

export default function EditDebtScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [notes, setNotes] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { t } = useTranslation();

  useEffect(() => {
    if (id) {
      db.getDebt(id).then((d: Debt | null) => {
        if (d) {
          setNotes(d.notes || '');
          setDueDate(d.dueDate);
        }
      });
    }
  }, [id]);

  const handleSave = async () => {
    setLoading(true);
    await db.updateDebt(id!, { notes, dueDate });
    setLoading(false);
    router.back();
  };

  return (
    <ScrollView style={styles.container}>
      <Input label={t('dueDate')} value={dueDate} onChangeText={setDueDate} />
      <Input label={t('notes')} value={notes} onChangeText={setNotes} multiline />
      <Button title={t('save')} onPress={handleSave} loading={loading} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
});
