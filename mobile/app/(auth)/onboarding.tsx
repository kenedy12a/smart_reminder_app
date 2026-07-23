import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button } from '../../src/components/Button';
import { setSetting } from '../../src/db/operations';
import { colors, spacing, typography } from '../../src/theme/tokens';

const slides = [
  { titleKey: 'onboarding1Title', descKey: 'onboarding1Desc', icon: '💰' },
  { titleKey: 'onboarding2Title', descKey: 'onboarding2Desc', icon: '🔔' },
  { titleKey: 'onboarding3Title', descKey: 'onboarding3Desc', icon: '📊' },
];

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const router = useRouter();
  const { t } = useTranslation();
  const slide = slides[step];

  const next = async () => {
    if (step < slides.length - 1) {
      setStep(step + 1);
    } else {
      await setSetting('onboardingDone', 'true');
      router.replace('/(auth)/login');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>{slide.icon}</Text>
      <Text style={styles.title}>{t(slide.titleKey)}</Text>
      <Text style={styles.desc}>{t(slide.descKey)}</Text>
      <View style={styles.dots}>
        {slides.map((_, i) => (
          <View key={i} style={[styles.dot, i === step && styles.activeDot]} />
        ))}
      </View>
      <Button
        title={step < slides.length - 1 ? t('next') : t('getStarted')}
        onPress={next}
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.xl, justifyContent: 'center', alignItems: 'center' },
  icon: { fontSize: 64, marginBottom: spacing.lg },
  title: { ...typography.headingLg, color: colors.neutral[900], textAlign: 'center', marginBottom: spacing.md },
  desc: { ...typography.bodyLg, color: colors.neutral[600], textAlign: 'center', marginBottom: spacing.xl },
  dots: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.xl },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.neutral[200] },
  activeDot: { backgroundColor: colors.primary[500], width: 24 },
  button: { width: '100%' },
});
