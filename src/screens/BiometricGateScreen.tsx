import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
  BackHandler,
  AppState,
  AppStateStatus,
  StyleSheet,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { authenticateWithOptions } from '@sbaiahmed1/react-native-biometrics';
import { useAppSelector } from '../store/hooks';
import { useTheme } from '../context/ThemeContext';
import { withAlpha } from '../utils/color';
import { SecureStorage, SECURITY_KEYS } from '../services/secureStorage';
import { AuthService } from '../services/auth';

const MAX_RETRIES = 3;
const RELOCK_GRACE_PERIOD_MS = 30_000;

interface BiometricGateProps {
  children: React.ReactNode;
  onAuthSuccess?: () => void;
}

const BiometricGate: React.FC<BiometricGateProps> = ({
  children,
  onAuthSuccess,
}) => {
  const { colors } = useTheme();
  const {
    biometricEnabled,
    biometricAvailable,
    biometricRequired,
    biometricType,
    isLoaded,
  } = useAppSelector(state => state.security);

  const shouldLock = biometricEnabled && biometricAvailable;

  const [authSuccess, setAuthSuccess] = useState(!shouldLock);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const appStateRef = useRef<AppStateStatus>(AppState.currentState);
  const authInFlightRef = useRef(false);
  const retryCountRef = useRef(0);
  const hasPromptedInitialRef = useRef(false);

  const triggerBiometricAuth = useCallback(async () => {
    if (authInFlightRef.current || retryCountRef.current >= MAX_RETRIES) {
      return;
    }

    authInFlightRef.current = true;
    setIsAuthenticating(true);
    setStatusMessage(null);

    try {
      const authResult = await authenticateWithOptions({
        title: 'App Lock',
        subtitle: 'Authenticate to unlock the app',
        description: 'Verify your identity to access your account',
        cancelLabel: 'Cancel',
        fallbackLabel: 'Use Passcode',
        allowDeviceCredentials: true,
      });

      if (authResult.success) {
        retryCountRef.current = 0;
        setRetryCount(0);
        setStatusMessage(null);
        setAuthSuccess(true);
        await SecureStorage.setItem(
          SECURITY_KEYS.LAST_ACTIVE_TIME,
          Date.now().toString(),
        );
        onAuthSuccess?.();
      } else {
        const nextRetry = retryCountRef.current + 1;
        retryCountRef.current = nextRetry;
        setRetryCount(nextRetry);

        const errText = authResult.error?.toLowerCase() || '';
        if (errText.includes('cancel')) {
          setStatusMessage('Authentication cancelled. Please try again.');
        } else if (errText.includes('lockout')) {
          setStatusMessage(
            'Biometrics temporarily locked. Please sign out and sign in again.',
          );
        } else {
          setStatusMessage('Authentication failed. Please try again.');
        }
      }
    } catch {
      const nextRetry = retryCountRef.current + 1;
      retryCountRef.current = nextRetry;
      setRetryCount(nextRetry);
      setStatusMessage('Authentication failed. Please try again.');
    } finally {
      authInFlightRef.current = false;
      setIsAuthenticating(false);
    }
  }, [onAuthSuccess]);

  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    if (!shouldLock) {
      retryCountRef.current = 0;
      setRetryCount(0);
      setStatusMessage(null);
      setAuthSuccess(true);
      hasPromptedInitialRef.current = false;
      return;
    }

    if (!hasPromptedInitialRef.current && !authSuccess) {
      hasPromptedInitialRef.current = true;
      triggerBiometricAuth();
    }
  }, [isLoaded, shouldLock, authSuccess, triggerBiometricAuth]);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      async nextAppState => {
        const prevAppState = appStateRef.current;
        appStateRef.current = nextAppState;

        if (nextAppState === 'background' || nextAppState === 'inactive') {
          if (shouldLock && authSuccess) {
            await SecureStorage.setItem(
              SECURITY_KEYS.LAST_ACTIVE_TIME,
              Date.now().toString(),
            );
          }
          return;
        }

        if (
          prevAppState.match(/inactive|background/) &&
          nextAppState === 'active' &&
          shouldLock &&
          authSuccess
        ) {
          const lastActiveRaw = await SecureStorage.getItem(
            SECURITY_KEYS.LAST_ACTIVE_TIME,
          );
          const lastActive = lastActiveRaw ? parseInt(lastActiveRaw, 10) : 0;
          const elapsed = Number.isNaN(lastActive)
            ? RELOCK_GRACE_PERIOD_MS + 1
            : Date.now() - lastActive;

          if (biometricRequired || elapsed > RELOCK_GRACE_PERIOD_MS) {
            retryCountRef.current = 0;
            setRetryCount(0);
            setStatusMessage(null);
            setAuthSuccess(false);
            triggerBiometricAuth();
          }
        }
      },
    );

    return () => subscription.remove();
  }, [shouldLock, biometricRequired, authSuccess, triggerBiometricAuth]);

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (shouldLock && !authSuccess) {
          return true;
        }
        return false;
      },
    );

    return () => backHandler.remove();
  }, [shouldLock, authSuccess]);

  const handleSignOutFallback = async () => {
    try {
      setIsSigningOut(true);
      await AuthService.logout();
    } finally {
      setIsSigningOut(false);
    }
  };

  const getBiometricIcon = (): string => {
    if (biometricType === 'FaceID') {
      return 'face';
    }
    return 'fingerprint';
  };

  if (!isLoaded) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: colors.background },
        ]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (shouldLock && !authSuccess) {
    const isLockedOut = retryCount >= MAX_RETRIES;

    return (
      <Modal
        visible={true}
        transparent={false}
        animationType="fade"
        statusBarTranslucent
        hardwareAccelerated
      >
        <View
          style={[
            styles.modalContainer,
            { backgroundColor: colors.background },
          ]}
        >
          <View style={styles.contentWrapper}>
            <View
              style={[
                styles.iconCircle,
                { backgroundColor: withAlpha(colors.primary, 0.14) },
              ]}
            >
              <MaterialIcons
                name={getBiometricIcon()}
                size={48}
                color={colors.primary}
              />
            </View>

            <Text style={[styles.title, { color: colors.text }]}>
              App Lock
            </Text>

            <Text style={[styles.subtitle, { color: colors.text }]}>
              Authentication Required
            </Text>

            <Text style={[styles.description, { color: colors.textSecondary }]}>
              {biometricRequired
                ? 'Verify your identity every time you return to the app.'
                : 'Authenticate with your device biometrics or passcode to continue.'}
            </Text>

            {isAuthenticating ? (
              <View style={styles.authProgress}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={[styles.authProgressText, { color: colors.text }]}>
                  Waiting for authentication...
                </Text>
              </View>
            ) : null}

            {statusMessage && !isAuthenticating ? (
              <Text style={[styles.statusText, { color: colors.error }]}>
                {statusMessage}
              </Text>
            ) : null}

            {retryCount > 0 && !isAuthenticating && !isLockedOut ? (
              <Text style={[styles.retryText, { color: colors.warning }]}>
                Attempt {retryCount} of {MAX_RETRIES}
              </Text>
            ) : null}

            {!isAuthenticating && !isLockedOut ? (
              <View style={styles.unlockRow}>
                <TouchableOpacity
                  onPress={triggerBiometricAuth}
                  style={[
                    styles.unlockButton,
                    { backgroundColor: colors.primary },
                  ]}
                >
                  <Text style={styles.unlockButtonText}>
                    {retryCount > 0 ? 'Try Again' : 'Unlock'}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : null}

            {isLockedOut ? (
              <View style={styles.lockoutContainer}>
                <View
                  style={[
                    styles.lockoutBanner,
                    { backgroundColor: withAlpha(colors.error, 0.12) },
                  ]}
                >
                  <Text style={[styles.lockoutText, { color: colors.error }]}>
                    Maximum unlock attempts reached. Sign out and sign back in
                    with your account credentials to continue.
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={handleSignOutFallback}
                  disabled={isSigningOut}
                  style={[
                    styles.signOutButton,
                    { backgroundColor: colors.error },
                  ]}
                >
                  {isSigningOut ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.unlockButtonText}>
                      Sign Out & Re-authenticate
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            ) : null}

            {!isLockedOut ? (
              <TouchableOpacity
                onPress={handleSignOutFallback}
                disabled={isSigningOut || isAuthenticating}
                style={styles.signOutLink}
              >
                <Text
                  style={[
                    styles.signOutLinkText,
                    { color: colors.textSecondary },
                  ]}
                >
                  Sign out instead
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      </Modal>
    );
  }

  return <>{children}</>;
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  contentWrapper: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 400,
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Rubik-Bold',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Rubik-Regular',
    textAlign: 'center',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    fontFamily: 'Rubik-Regular',
    textAlign: 'center',
    marginBottom: 32,
  },
  authProgress: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  authProgressText: {
    fontFamily: 'Rubik-Regular',
    marginTop: 12,
  },
  statusText: {
    fontSize: 14,
    fontFamily: 'Rubik-Regular',
    textAlign: 'center',
    marginBottom: 12,
  },
  retryText: {
    fontSize: 14,
    fontFamily: 'Rubik-Regular',
    marginBottom: 16,
  },
  unlockRow: {
    flexDirection: 'row',
    width: '100%',
  },
  unlockButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
  },
  unlockButtonText: {
    color: '#FFFFFF',
    fontFamily: 'Rubik-Medium',
    textAlign: 'center',
    fontSize: 16,
  },
  lockoutContainer: {
    width: '100%',
    gap: 16,
  },
  lockoutBanner: {
    width: '100%',
    padding: 16,
    borderRadius: 12,
  },
  lockoutText: {
    fontFamily: 'Rubik-Medium',
    textAlign: 'center',
    fontSize: 14,
  },
  signOutButton: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 12,
  },
  signOutLink: {
    marginTop: 24,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  signOutLinkText: {
    fontSize: 14,
    fontFamily: 'Rubik-Medium',
  },
});

export default BiometricGate;