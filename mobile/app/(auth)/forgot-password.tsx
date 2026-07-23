import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { api } from '../../src/services/api';
import { colors, spacing } from '../../src/theme/tokens';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { t } = useTranslation();

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await api.forgotPassword(email.trim());
      setSent(true);
    } catch {
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('forgotPassword')}</Text>
      {sent ? (
        <Text style={styles.message}>If an account exists, a reset link has been sent.</Text>
      ) : (
        <>
          <Input label={t('email')} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
          <Button title={t('resetPassword')} onPress={handleSubmit} loading={loading} />
        </>
      )}
      <Button title={t('login')} onPress={() => router.back()} variant="ghost" style={styles.back} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg, paddingTop: 60 },
  title: { fontSize: 24, fontWeight: '600', marginBottom: spacing.lg, color: colors.neutral[900] },
  message: { fontSize: 16, color: colors.neutral[600], marginBottom: spacing.lg },
  back: { marginTop: spacing.md },
});
