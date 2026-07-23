import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button } from '../../../src/components/Button';
import { Input } from '../../../src/components/Input';
import * as db from '../../../src/db/operations';
import { colors, spacing } from '../../../src/theme/tokens';

export default function RecordPaymentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { t } = useTranslation();

  const handleSave = async () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) return;

    setLoading(true);
    try {
      await db.recordPayment(id!, { amount: amt, note: note || undefined });
      router.back();
    } catch {
      Alert.alert('Error', 'Failed to record payment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Input label={t('paymentAmount')} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />
      <Input label={t('paymentNote')} value={note} onChangeText={setNote} multiline />
      <Button title={t('save')} onPress={handleSave} loading={loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
});
