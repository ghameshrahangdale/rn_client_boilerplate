# RNIgnite

A modular React Native boilerplate built with TypeScript, NativeWind, React Navigation, Redux Toolkit, Firebase Authentication, Google Sign-In, Keychain-backed Biometric App Lock, and a centralized API client.

## Features

- **Authentication**: Email/password sign-in, registration, password reset, and Google Sign-In via `@react-native-firebase/auth` and `@react-native-google-signin/google-signin`.
- **Biometric App Lock**: Fail-closed biometric and device-passcode gate backed by `react-native-keychain` and Redux state, with automatic background re-lock.
- **Networking Layer**: Centralized `apiClient` (`src/services/api/`) with timeouts, `AbortSignal` cancellation, automatic Firebase ID token injection + `401` refresh retry, exponential backoff retries, normalized `ApiError`, and dev-only redacted logging.
- **Navigation & Deep Linking**: Typed Stack + Bottom Tab navigation (`src/navigation/types.ts`) with `rnignite://` deep-link support (`src/navigation/linking.ts`) and Android `MainActivity` lifecycle safety.
- **Theming & UI Primitives**: Light, Dark, and System theme modes persisted via `AsyncStorage`, plus reusable `Card`, `ScreenContainer`, `Input`, `Button`, `Avatar`, `Header`, `EmptyState`, `SkeletonLoader`, `ConfirmationPopup`, and global `ErrorBoundary`.
- **Testing & CI**: Preconfigured Jest native mocks (`jest.setup.ts`), unit/render tests (`__tests__/`), ESLint, TypeScript strict checking, and GitHub Actions workflows.

## Getting Started

### 1. Install Dependencies

```sh
npm install
```

For iOS:

```sh
cd ios && bundle install && bundle exec pod install && cd ..
```

### 2. Configure Firebase & OAuth

Never commit real Firebase configs, keystores, or OAuth secrets:

1. **Android**: Copy `android/app/google-services.json.example` to `android/app/google-services.json` and replace with your Firebase Android config.
2. **iOS**: Download `GoogleService-Info.plist` from Firebase Console, add it to `ios/rnignite/`, and add your `REVERSED_CLIENT_ID` `CFBundleURLTypes` entry to `ios/rnignite/Info.plist`.
3. **Google Sign-In**: Copy `.env.example` values into your environment setup and set `googleWebClientId` (and `googleIosClientId` on iOS) in `src/config/env.ts` or your native config layer.

### 3. Rebrand for a New Client Project

Run the interactive setup script to update `app.json`, `package.json`, Android package folders/manifests/strings, iOS bundle identifier/display name, and branding configs:

```sh
npm run setup
```

### 4. Run the App

```sh
npm start
npm run android
# or
npm run ios
```

## Scripts

- `npm run typecheck` — Run strict TypeScript checking (`tsc --noEmit`)
- `npm run lint` — Run ESLint across the repository
- `npm test` — Run Jest unit and component tests
- `npm run setup` — Rebrand package ID, bundle ID, and display name for Android and iOS
