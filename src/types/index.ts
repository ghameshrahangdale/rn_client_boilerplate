export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  phoneNumber: string | null;
  emailVerified: boolean;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isSigningUp: boolean;
  error: string | null;
}

export interface SecurityState {
  biometricEnabled: boolean;
  biometricRequired: boolean;
  biometricAvailable: boolean;
  biometricType: string;
  isLoaded: boolean;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export interface ThemeColors {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  error: string;
  success: string;
  warning: string;
}

export interface ProfileData {
  displayName: string;
  email: string;
  phoneNumber?: string;
  photoURL?: string;
}