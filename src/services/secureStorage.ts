import * as Keychain from 'react-native-keychain';

const SERVICE_PREFIX = 'com.rnignite.security';

export const SECURITY_KEYS = {
  BIOMETRIC_ENABLED: 'biometric_enabled',
  BIOMETRIC_REQUIRED: 'biometric_required',
  LAST_ACTIVE_TIME: 'last_active_time',
} as const;

export type SecurityKey = (typeof SECURITY_KEYS)[keyof typeof SECURITY_KEYS];

const getServiceName = (key: SecurityKey) => `${SERVICE_PREFIX}.${key}`;

export const SecureStorage = {
  async setItem(key: SecurityKey, value: string): Promise<void> {
    await Keychain.setGenericPassword(key, value, {
      service: getServiceName(key),
      accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  },

  async getItem(key: SecurityKey): Promise<string | null> {
    try {
      const credentials = await Keychain.getGenericPassword({
        service: getServiceName(key),
      });
      return credentials ? credentials.password : null;
    } catch {
      return null;
    }
  },

  async removeItem(key: SecurityKey): Promise<void> {
    await Keychain.resetGenericPassword({
      service: getServiceName(key),
    });
  },

  async clearSecurityFlags(): Promise<void> {
    await Promise.all([
      this.removeItem(SECURITY_KEYS.BIOMETRIC_ENABLED),
      this.removeItem(SECURITY_KEYS.BIOMETRIC_REQUIRED),
      this.removeItem(SECURITY_KEYS.LAST_ACTIVE_TIME),
    ]);
  },
};
