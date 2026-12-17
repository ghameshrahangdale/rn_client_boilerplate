module.exports = {
  preset: 'react-native',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '\\.(css|less|scss)$': '<rootDir>/__mocks__/styleMock.js',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-navigation|react-native-css-interop|react-native-gesture-handler|react-native-safe-area-context|react-native-vector-icons|react-native-toast-message|react-native-reanimated|react-native-worklets|react-native-keychain|react-native-device-info|@react-native-firebase|@react-native-google-signin|@react-native-async-storage|@sbaiahmed1|@reduxjs/toolkit|react-redux|immer|nativewind)/)',
  ],
};
