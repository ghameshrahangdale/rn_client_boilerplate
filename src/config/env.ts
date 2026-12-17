import appJson from '../../app.json';

export type AppEnvironment = 'development' | 'staging' | 'production';

/**
 * Centralized runtime environment configuration.
 * Replace placeholder values or connect react-native-config for per-flavor builds.
 */
export const env = {
  appEnv: (__DEV__ ? 'development' : 'production') as AppEnvironment,
  apiBaseUrl: '',
  apiTimeoutMs: 15000,
  enableNetworkLogs: __DEV__,
  googleWebClientId: '',
  googleIosClientId: '',
} as const;

const resolvedDisplayName =
  appJson.displayName && appJson.displayName.toLowerCase() !== 'rnignite'
    ? appJson.displayName
    : 'RNIgnite';

export const appConfig = {
  name: appJson.name,
  displayName: resolvedDisplayName,
  package: appJson.package || 'com.rnignite',
  urlScheme: appJson.name || 'rnignite',
  webLinkHost: 'https://rnignite.dev',
} as const;
