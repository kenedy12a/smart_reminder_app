import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button } from '../../src/components/Button';
import { setLocale } from '../../src/i18n';
import { setSetting } from '../../src/db/operations';
import { colors, spacing } from '../../src/theme/tokens';

const languages = [
  { code: 'en', label: 'English' },
  { code: 'rw', label: 'Kinyarwanda' },
  { code: 'fr', label: 'Français' },
];

export default function LanguageSettingsScreen() {
  const { t } = useTranslation();

  const select = async (code: string) => {
    setLocale(code);
    await setSetting('locale', code);
  };

  return (
    <View style={styles.container}>
      {languages.map((lang) => (
        <Button key={lang.code} title={lang.label} onPress={() => select(lang.code)} variant="secondary" style={styles.btn} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  btn: { marginBottom: spacing.sm },
});
