import { ThemeColors } from '../types';

export const lightTheme: ThemeColors = {
  primary: '#A25900',
  secondary: '#8B5CF6',
  background: '#F9FAFB',
  surface: '#FFFFFF',
  surfaceMuted: '#F3F4F6',
  border: '#E5E7EB',
  text: '#111827',
  textSecondary: '#4B5563',
  textMuted: '#9CA3AF',
  error: '#DC2626',
  success: '#059669',
  warning: '#B45309',
};

export const darkTheme: ThemeColors = {
  primary: '#D97706',
  secondary: '#A78BFA',
  background: '#0F172A',
  surface: '#1E293B',
  surfaceMuted: '#334155',
  border: '#334155',
  text: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  error: '#F87171',
  success: '#34D399',
  warning: '#FBBF24',
};

export const theme = lightTheme;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;
