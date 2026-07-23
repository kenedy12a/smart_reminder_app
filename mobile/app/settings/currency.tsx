import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { setSetting, getSetting } from '../../src/db/operations';
import { colors, spacing } from '../../src/theme/tokens';

const currencies = ['USD', 'EUR', 'RWF', 'KES', 'GBP'];

export default function CurrencySettingsScreen() {
  const [selected, setSelected] = useState('USD');

  React.useEffect(() => {
    getSetting('currency').then((c) => c && setSelected(c));
  }, []);

  const save = async (code: string) => {
    setSelected(code);
    await setSetting('currency', code);
  };

  return (
    <View style={styles.container}>
      {currencies.map((c) => (
        <Button key={c} title={c} onPress={() => save(c)} variant={selected === c ? 'primary' : 'secondary'} style={styles.btn} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  btn: { marginBottom: spacing.sm },
});
