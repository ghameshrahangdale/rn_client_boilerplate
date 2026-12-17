import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Switch,
  Alert,
  ActivityIndicator,
  Modal,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Feather from 'react-native-vector-icons/Feather';
import {
  simplePrompt,
  authenticateWithOptions,
  createKeys,
  deleteKeys,
} from '@sbaiahmed1/react-native-biometrics';
import { useTheme } from '../context/ThemeContext';
import Header from '../components/ui/Header';
import Card from '../components/ui/Card';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setBiometricEnabled } from '../store/slices/securitySlice';
import { SecureStorage, SECURITY_KEYS } from '../services/secureStorage';
import { withAlpha } from '../utils/color';
import { ThemeMode } from '../types';

const NOTIFICATIONS_PREF_KEY = 'pref_notifications_enabled';

const THEME_OPTIONS: { mode: ThemeMode; label: string }[] = [
  { mode: 'light', label: 'Light' },
  { mode: 'dark', label: 'Dark' },
  { mode: 'system', label: 'System' },
];

const SettingsScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(state => state.auth);
  const {
    biometricEnabled,
    biometricAvailable,
    biometricType,
    isLoaded,
  } = useAppSelector(state => state.security);
  const { colors, themeMode, setThemeMode } = useTheme();

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authInProgress, setAuthInProgress] = useState(false);

  useEffect(() => {
    let isMounted = true;
    AsyncStorage.getItem(NOTIFICATIONS_PREF_KEY)
      .then(value => {
        if (isMounted && value !== null) {
          setNotificationsEnabled(value === 'true');
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  const handleNotificationsToggle = async (value: boolean) => {
    setNotificationsEnabled(value);
    try {
      await AsyncStorage.setItem(NOTIFICATIONS_PREF_KEY, String(value));
    } catch {
      // Ignore persistence errors
    }
  };

  const getBiometricIcon = (): string => {
    switch (biometricType) {
      case 'FaceID':
        return 'smile';
      case 'TouchID':
      case 'Fingerprint':
        return 'shield';
      default:
        return 'lock';
    }
  };

  const getBiometricName = (): string => {
    switch (biometricType) {
      case 'FaceID':
        return 'Face ID';
      case 'TouchID':
        return 'Touch ID';
      case 'Fingerprint':
        return 'Fingerprint';
      default:
        return 'Biometric';
    }
  };

  const handleBiometricToggle = async (value: boolean) => {
    if (value) {
      setShowAuthModal(true);
    } else {
      try {
        const authResult = await simplePrompt(
          'Confirm your identity to disable app lock',
        );

        if (!authResult) {
          Alert.alert(
            'Authentication Required',
            'You must authenticate to disable biometric lock.',
            [{ text: 'OK' }],
          );
          return;
        }

        try {
          await deleteKeys();
        } catch {
          // Ignore key deletion errors if key pair was not initialized
        }

        await SecureStorage.setItem(SECURITY_KEYS.BIOMETRIC_ENABLED, 'false');
        await SecureStorage.setItem(SECURITY_KEYS.BIOMETRIC_REQUIRED, 'false');
        dispatch(setBiometricEnabled(false));

        Alert.alert(
          'Biometric Lock Disabled',
          'App lock has been disabled.',
          [{ text: 'OK' }],
        );
      } catch {
        Alert.alert(
          'Error',
          'Failed to disable biometric lock. Please try again.',
          [{ text: 'OK' }],
        );
      }
    }
  };

  const handleEnableBiometric = async () => {
    try {
      setAuthInProgress(true);

      const authResult = await authenticateWithOptions({
        title: 'Enable Biometric Lock',
        subtitle: `Authenticate to enable ${getBiometricName()}`,
        description: 'This will secure your app with biometric authentication',
        cancelLabel: 'Cancel',
        fallbackLabel: 'Use Passcode',
        allowDeviceCredentials: true,
      });

      if (!authResult.success) {
        Alert.alert(
          'Authentication Failed',
          `Unable to enable ${getBiometricName()} lock. Please try again.`,
          [{ text: 'OK' }],
        );
        return;
      }

      try {
        await createKeys();
      } catch {
        // Proceed if device uses passcode fallback without biometric keypair support
      }

      await SecureStorage.setItem(SECURITY_KEYS.BIOMETRIC_ENABLED, 'true');
      await SecureStorage.setItem(
        SECURITY_KEYS.LAST_ACTIVE_TIME,
        Date.now().toString(),
      );
      dispatch(setBiometricEnabled(true));
      setShowAuthModal(false);

      Alert.alert(
        'Biometric Lock Enabled',
        `App lock has been enabled with ${getBiometricName()}.`,
        [{ text: 'OK' }],
      );
    } catch {
      Alert.alert(
        'Error',
        'Failed to enable biometric lock. Please try again.',
        [{ text: 'OK' }],
      );
    } finally {
      setAuthInProgress(false);
    }
  };

  const biometricDescription = !biometricAvailable
    ? 'Biometric authentication is not available on this device'
    : biometricEnabled
      ? `${getBiometricName()} is enabled for app security`
      : `Tap to enable ${getBiometricName().toLowerCase()} authentication`;

  if (!isLoaded) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: colors.background },
        ]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          Loading settings...
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Settings"
        showBack={false}
        avatarName={user?.displayName || undefined}
        avatarEmail={user?.email || undefined}
        avatarImageUrl={user?.photoURL || undefined}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.sectionCard}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Appearance
          </Text>

          <View style={styles.themePillsRow}>
            {THEME_OPTIONS.map(option => {
              const isSelected = themeMode === option.mode;
              return (
                <TouchableOpacity
                  key={option.mode}
                  onPress={() => setThemeMode(option.mode)}
                  activeOpacity={0.8}
                  style={[
                    styles.themeOption,
                    {
                      backgroundColor: isSelected
                        ? colors.primary
                        : colors.surfaceMuted,
                      borderColor: isSelected ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.themeOptionText,
                      { color: colors.text },
                      isSelected && styles.themeOptionSelectedText,
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Card>

        <Card style={styles.sectionCard}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Preferences
          </Text>

          <SettingRow
            icon="bell"
            title="Notifications"
            description="Enable or disable app notifications"
            color={colors.primary}
            textColor={colors.text}
            subtitleColor={colors.textSecondary}
            borderColor={colors.border}
            mutedTrack={colors.surfaceMuted}
            mutedThumb={colors.textMuted}
            showSwitch
            switchValue={notificationsEnabled}
            onSwitchChange={handleNotificationsToggle}
            isLast
          />
        </Card>

        <Card>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Security
          </Text>

          <SettingRow
            icon={getBiometricIcon()}
            title={`${getBiometricName()} Lock`}
            description={biometricDescription}
            color={colors.primary}
            textColor={colors.text}
            subtitleColor={colors.textSecondary}
            borderColor={colors.border}
            mutedTrack={colors.surfaceMuted}
            mutedThumb={colors.textMuted}
            showSwitch={biometricAvailable}
            switchValue={biometricEnabled}
            onSwitchChange={handleBiometricToggle}
            isLast
          />
        </Card>
      </ScrollView>

      <Modal
        animationType="fade"
        transparent={true}
        visible={showAuthModal}
        onRequestClose={() => setShowAuthModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.modalHeader}>
              <View
                style={[
                  styles.modalIconCircle,
                  { backgroundColor: withAlpha(colors.primary, 0.12) },
                ]}
              >
                <Feather
                  name={getBiometricIcon()}
                  size={32}
                  color={colors.primary}
                />
              </View>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Enable {getBiometricName()} Lock
              </Text>
              <Text
                style={[
                  styles.modalSubtitle,
                  { color: colors.textSecondary },
                ]}
              >
                Authenticate to enable biometric security for your app
              </Text>
            </View>

            {authInProgress ? (
              <View style={styles.modalProgress}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text
                  style={[
                    styles.modalProgressText,
                    { color: colors.textSecondary },
                  ]}
                >
                  Waiting for authentication...
                </Text>
              </View>
            ) : (
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[
                    styles.modalPrimaryBtn,
                    { backgroundColor: colors.primary },
                  ]}
                  onPress={handleEnableBiometric}
                  disabled={authInProgress}
                >
                  <Text style={styles.modalPrimaryBtnText}>Authenticate</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.modalSecondaryBtn,
                    { borderColor: colors.border },
                  ]}
                  onPress={() => setShowAuthModal(false)}
                  disabled={authInProgress}
                >
                  <Text
                    style={[
                      styles.modalSecondaryBtnText,
                      { color: colors.text },
                    ]}
                  >
                    Cancel
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

interface SettingRowProps {
  icon: string;
  title: string;
  description: string;
  color: string;
  textColor: string;
  subtitleColor: string;
  borderColor: string;
  mutedTrack: string;
  mutedThumb: string;
  showSwitch?: boolean;
  switchValue?: boolean;
  onSwitchChange?: (value: boolean) => void;
  isLast?: boolean;
}

const SettingRow: React.FC<SettingRowProps> = ({
  icon,
  title,
  description,
  color,
  textColor,
  subtitleColor,
  borderColor,
  mutedTrack,
  mutedThumb,
  showSwitch = false,
  switchValue = false,
  onSwitchChange = () => {},
  isLast = false,
}) => (
  <View
    style={[
      styles.settingRow,
      !isLast && {
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: borderColor,
      },
    ]}
  >
    <View
      style={[
        styles.rowIconCircle,
        { backgroundColor: withAlpha(color, 0.12) },
      ]}
    >
      <Feather name={icon} size={20} color={color} />
    </View>

    <View style={styles.rowTextContainer}>
      <Text style={[styles.rowTitle, { color: textColor }]}>{title}</Text>
      <Text style={[styles.rowDescription, { color: subtitleColor }]}>
        {description}
      </Text>
    </View>

    {showSwitch ? (
      <Switch
        value={switchValue}
        onValueChange={onSwitchChange}
        trackColor={{ false: mutedTrack, true: withAlpha(color, 0.3) }}
        thumbColor={switchValue ? color : mutedThumb}
      />
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontFamily: 'Rubik-Regular',
    marginTop: 12,
  },
  scrollContent: {
    padding: 24,
    gap: 20,
  },
  sectionCard: {
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Rubik-Bold',
    marginBottom: 16,
  },
  themePillsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  themeOption: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  themeOptionText: {
    fontSize: 14,
    fontFamily: 'Rubik-Medium',
  },
  themeOptionSelectedText: {
    color: '#FFFFFF',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  rowIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  rowTextContainer: {
    flex: 1,
    marginRight: 8,
  },
  rowTitle: {
    fontFamily: 'Rubik-Medium',
    fontSize: 15,
  },
  rowDescription: {
    fontSize: 13,
    fontFamily: 'Rubik-Regular',
    marginTop: 2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    borderWidth: StyleSheet.hairlineWidth,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  modalIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: 'Rubik-Bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    fontFamily: 'Rubik-Regular',
    textAlign: 'center',
  },
  modalProgress: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  modalProgressText: {
    fontFamily: 'Rubik-Regular',
    marginTop: 12,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  modalPrimaryBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
  },
  modalPrimaryBtnText: {
    color: '#FFFFFF',
    fontFamily: 'Rubik-Medium',
    textAlign: 'center',
  },
  modalSecondaryBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  modalSecondaryBtnText: {
    fontFamily: 'Rubik-Medium',
    textAlign: 'center',
  },
});

export default SettingsScreen;