import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { useSecurityStore } from '../../src/stores/securityStore';
import { setPin, isBiometricAvailable, isSequentialPin } from '../../src/services/security';
import { colors, spacing } from '../../src/theme/tokens';

export default function SecuritySettingsScreen() {
  const [pin, setPinValue] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const setLockType = useSecurityStore((s) => s.setLockType);
  const { t } = useTranslation();

  React.useEffect(() => {
    isBiometricAvailable().then(setBiometricAvailable);
  }, []);

  const handleSetPin = async () => {
    if (pin.length < 4 || pin.length > 6) {
      Alert.alert('', 'PIN must be 4-6 digits');
      return;
    }
    if (isSequentialPin(pin)) {
      Alert.alert('', 'PIN cannot be sequential');
      return;
    }
    if (pin !== confirmPin) {
      Alert.alert('', 'PINs do not match');
      return;
    }
    await setPin(pin);
    await setLockType('pin');
    Alert.alert('', 'PIN lock enabled');
  };

  return (
    <View style={styles.container}>
      <Input label={t('enterPin')} value={pin} onChangeText={setPinValue} keyboardType="number-pad" secureTextEntry maxLength={6} />
      <Input label={t('confirmPin')} value={confirmPin} onChangeText={setConfirmPin} keyboardType="number-pad" secureTextEntry maxLength={6} />
      <Button title={t('enableLock')} onPress={handleSetPin} />
      {biometricAvailable && (
        <Button title={t('biometrics')} onPress={() => setLockType('biometric')} variant="secondary" style={styles.btn} />
      )}
      <Button title="Disable Lock" onPress={() => setLockType('none')} variant="ghost" style={styles.btn} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  btn: { marginTop: spacing.sm },
});
