import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { useAuthStore } from '../../src/stores/authStore';
import { colors, spacing, typography } from '../../src/theme/tokens';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((s) => s.login);
  const router = useRouter();
  const { t } = useTranslation();

  const handleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      await login(email.trim(), password);
      router.replace('/(tabs)');
    } catch {
      setError('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.logo}>SR</Text>
        <Text style={styles.title}>{t('appName')}</Text>
        <Text style={styles.subtitle}>{t('login')}</Text>

        <Input label={t('email')} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        <Input label={t('password')} value={password} onChangeText={setPassword} secureTextEntry />
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Button title={t('login')} onPress={handleLogin} loading={loading} style={styles.button} />
        <Button title={t('forgotPassword')} onPress={() => router.push('/(auth)/forgot-password')} variant="ghost" />
        <Button title={t('register')} onPress={() => router.push('/(auth)/register')} variant="secondary" style={styles.button} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, padding: spacing.lg, justifyContent: 'center' },
  logo: { fontSize: 48, fontWeight: '700', color: colors.primary[500], textAlign: 'center' },
  title: { ...typography.headingLg, color: colors.neutral[900], textAlign: 'center' },
  subtitle: { ...typography.bodyLg, color: colors.neutral[600], textAlign: 'center', marginBottom: spacing.xl },
  button: { marginTop: spacing.sm },
  error: { color: colors.error[500], marginBottom: spacing.sm, textAlign: 'center' },
});
