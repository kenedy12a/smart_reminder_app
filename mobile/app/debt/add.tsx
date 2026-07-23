import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import * as db from '../../src/db/operations';
import { defaultDueDate } from '../../src/utils/helpers';
import { colors, spacing } from '../../src/theme/tokens';
import type { DebtDirection, DebtType, DebtCategory } from '../../src/utils/types';

export default function AddDebtScreen() {
  const [personName, setPersonName] = useState('');
  const [phone, setPhone] = useState('');
  const [direction, setDirection] = useState<DebtDirection>('receivable');
  const [debtType, setDebtType] = useState<DebtType>('cash');
  const [category, setCategory] = useState<DebtCategory>('personal');
  const [amount, setAmount] = useState('');
  const [productName, setProductName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [serviceDescription, setServiceDescription] = useState('');
  const [dueDate, setDueDate] = useState(defaultDueDate());
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { t } = useTranslation();

  const computeAmount = (): number => {
    if (debtType === 'product') {
      return (parseFloat(quantity) || 0) * (parseFloat(unitPrice) || 0);
    }
    return parseFloat(amount) || 0;
  };

  const handleSave = async () => {
    if (!personName.trim()) return;
    const total = computeAmount();
    if (total <= 0) return;

    setLoading(true);
    try {
      const people = await db.getPeople();
      let person = people.find((p) => p.name.toLowerCase() === personName.toLowerCase().trim());
      if (!person) {
        person = await db.createPerson({ name: personName.trim(), phone: phone || undefined });
      }

      await db.createDebt({
        personId: person.id,
        direction,
        debtType,
        category,
        amount: total,
        currencyCode: 'USD',
        quantity: debtType === 'product' ? parseFloat(quantity) : undefined,
        unitPrice: debtType === 'product' ? parseFloat(unitPrice) : undefined,
        productName: debtType === 'product' ? productName : undefined,
        serviceDescription: debtType === 'service' ? serviceDescription : undefined,
        outstandingAmount: total,
        status: 'open',
        dueDate,
        notes: notes || undefined,
        tags: [],
      });

      router.back();
    } catch {
      Alert.alert('Error', 'Failed to save debt');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      <Input label={t('personName')} value={personName} onChangeText={setPersonName} />
      <Input label={t('phone')} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

      <View style={styles.row}>
        <Button title={t('receivable')} onPress={() => setDirection('receivable')} variant={direction === 'receivable' ? 'primary' : 'secondary'} style={styles.halfBtn} />
        <Button title={t('payable')} onPress={() => setDirection('payable')} variant={direction === 'payable' ? 'primary' : 'secondary'} style={styles.halfBtn} />
      </View>

      <View style={styles.row}>
        {(['cash', 'product', 'service'] as DebtType[]).map((type) => (
          <Button key={type} title={t(type)} onPress={() => setDebtType(type)} variant={debtType === type ? 'primary' : 'secondary'} style={styles.thirdBtn} />
        ))}
      </View>

      {debtType === 'cash' && <Input label={t('amount')} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />}
      {debtType === 'product' && (
        <>
          <Input label={t('productName')} value={productName} onChangeText={setProductName} />
          <Input label={t('quantity')} value={quantity} onChangeText={setQuantity} keyboardType="decimal-pad" />
          <Input label={t('unitPrice')} value={unitPrice} onChangeText={setUnitPrice} keyboardType="decimal-pad" />
        </>
      )}
      {debtType === 'service' && (
        <>
          <Input label={t('serviceDescription')} value={serviceDescription} onChangeText={setServiceDescription} />
          <Input label={t('amount')} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />
        </>
      )}

      <Input label={t('dueDate')} value={dueDate} onChangeText={setDueDate} placeholder="YYYY-MM-DD" />
      <Input label={t('notes')} value={notes} onChangeText={setNotes} multiline />

      <Button title={t('save')} onPress={handleSave} loading={loading} style={styles.saveBtn} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.md },
  row: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  halfBtn: { flex: 1 },
  thirdBtn: { flex: 1 },
  saveBtn: { marginTop: spacing.md, marginBottom: spacing.xl },
});
