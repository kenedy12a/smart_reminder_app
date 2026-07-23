export const colors = {
  primary: { 50: '#F0FDFA', 400: '#2DD4BF', 500: '#0D9488', 600: '#0F766E', 700: '#0F766E' },
  secondary: { 500: '#6366F1' },
  success: { 50: '#F0FDF4', 500: '#22C55E', 700: '#15803D' },
  warning: { 50: '#FFFBEB', 500: '#F59E0B', 700: '#B45309' },
  error: { 50: '#FEF2F2', 500: '#EF4444', 700: '#B91C1C' },
  neutral: { 50: '#F9FAFB', 200: '#E5E7EB', 400: '#9CA3AF', 600: '#4B5563', 900: '#111827' },
  surface: '#FFFFFF',
  background: '#F9FAFB',
  dark: {
    background: '#0F172A',
    surface: '#1E293B',
    text: '#F1F5F9',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 9999,
};

export const typography = {
  displayLg: { fontSize: 32, fontWeight: '700' as const, lineHeight: 40 },
  headingLg: { fontSize: 24, fontWeight: '600' as const, lineHeight: 32 },
  headingMd: { fontSize: 20, fontWeight: '600' as const, lineHeight: 28 },
  bodyLg: { fontSize: 16, fontWeight: '400' as const, lineHeight: 24 },
  bodyMd: { fontSize: 14, fontWeight: '400' as const, lineHeight: 20 },
  labelSm: { fontSize: 12, fontWeight: '500' as const, lineHeight: 16 },
};

export const scoreTierColors: Record<string, string> = {
  excellent: colors.success[500],
  good: colors.primary[500],
  average: colors.warning[500],
  risky: colors.error[500],
};
