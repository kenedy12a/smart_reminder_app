import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useSecurityStore } from '../../src/stores/securityStore';
import { verifyPin, authenticateBiometric } from '../../src/services/security';
import { colors, spacing, typography } from '../../src/theme/tokens';

export default function PinLockScreen() {
  const [pin, setPin] = useState('');
  const { unlock, incrementFailed, lockoutUntil, lockType } = useSecurityStore();

  const handleDigit = async (digit: string) => {
    if (lockoutUntil && Date.now() < lockoutUntil) return;

    if (digit === 'del') {
      setPin((p) => p.slice(0, -1));
      return;
    }

    const newPin = pin + digit;
    if (newPin.length > 6) return;
    setPin(newPin);

    if (newPin.length >= 4) {
      if (lockType === 'biometric') {
        const ok = await authenticateBiometric();
        if (ok) { unlock(); return; }
      }
      const valid = await verifyPin(newPin);
      if (valid) {
        unlock();
      } else if (newPin.length === 6) {
        incrementFailed();
        setPin('');
      }
    }
  };

  const tryBiometric = async () => {
    const ok = await authenticateBiometric();
    if (ok) unlock();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>SR</Text>
      <Text style={styles.title}>Smart Remind</Text>
      <View style={styles.dots}>
        {Array.from({ length: 6 }).map((_, i) => (
          <View key={i} style={[styles.dot, i < pin.length && styles.filledDot]} />
        ))}
      </View>

      {lockoutUntil && Date.now() < lockoutUntil && (
        <Text style={styles.lockout}>Too many attempts. Try again in 30s.</Text>
      )}

      <View style={styles.pad}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 'bio', 0, 'del'].map((d) => (
          <TouchableOpacity
            key={String(d)}
            style={styles.key}
            onPress={() => {
              if (d === 'bio') tryBiometric();
              else handleDigit(String(d));
            }}
          >
            <Text style={styles.keyText}>
              {d === 'del' ? '⌫' : d === 'bio' ? '👆' : d}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.primary[500], alignItems: 'center', justifyContent: 'center' },
  logo: { fontSize: 48, fontWeight: '700', color: '#FFF' },
  title: { ...typography.headingMd, color: '#FFF', marginBottom: spacing.xl },
  dots: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.xl },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: '#FFF' },
  filledDot: { backgroundColor: '#FFF' },
  lockout: { color: '#FFF', marginBottom: spacing.md },
  pad: { flexDirection: 'row', flexWrap: 'wrap', width: 280, justifyContent: 'center' },
  key: { width: 72, height: 72, alignItems: 'center', justifyContent: 'center', margin: 8 },
  keyText: { fontSize: 28, color: '#FFF', fontWeight: '300' },
});
