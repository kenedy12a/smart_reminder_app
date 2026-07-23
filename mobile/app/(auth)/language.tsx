import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { setLocale } from '../../src/i18n';
import { setSetting } from '../../src/db/operations';
import { colors, spacing, typography } from '../../src/theme/tokens';

const languages = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'rw', label: 'Kinyarwanda', flag: '🇷🇼' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
];

export default function LanguageScreen() {
  const router = useRouter();
  const { t } = useTranslation();

  const select = async (code: string) => {
    setLocale(code);
    await setSetting('locale', code);
    router.push('/(auth)/onboarding');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('selectLanguage')}</Text>
      {languages.map((lang) => (
        <TouchableOpacity key={lang.code} style={styles.option} onPress={() => select(lang.code)}>
          <Text style={styles.flag}>{lang.flag}</Text>
          <Text style={styles.label}>{lang.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg, justifyContent: 'center' },
  title: { ...typography.headingLg, color: colors.neutral[900], textAlign: 'center', marginBottom: spacing.xl },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.sm,
    gap: spacing.md,
  },
  flag: { fontSize: 28 },
  label: { fontSize: 18, fontWeight: '500', color: colors.neutral[900] },
});
