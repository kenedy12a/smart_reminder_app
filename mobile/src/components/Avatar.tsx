import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing } from '../theme/tokens';
import { getInitials } from '../utils/helpers';

interface AvatarProps {
  name: string;
  size?: number;
}

export function Avatar({ name, size = 40 }: AvatarProps) {
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.initials, { fontSize: size * 0.35 }]}>{getInitials(name)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    backgroundColor: colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { fontWeight: '600', color: colors.primary[600] },
});

export function OfflineBanner({ message }: { message: string }) {
  return (
    <View style={bannerStyles.banner}>
      <Text style={bannerStyles.text}>{message}</Text>
    </View>
  );
}

const bannerStyles = StyleSheet.create({
  banner: {
    backgroundColor: colors.warning[500],
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
  },
  text: { color: '#FFF', fontSize: 13, fontWeight: '500' },
});

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <View style={emptyStyles.container}>
      <Text style={emptyStyles.title}>{title}</Text>
      <Text style={emptyStyles.description}>{description}</Text>
    </View>
  );
}

const emptyStyles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  title: { fontSize: 18, fontWeight: '600', color: colors.neutral[900], marginBottom: spacing.sm },
  description: { fontSize: 14, color: colors.neutral[600], textAlign: 'center' },
});
