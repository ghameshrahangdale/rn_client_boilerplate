import { Platform } from 'react-native';
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { env } from '../config/env';
import { logger } from '../utils/logger';

let isConfigured = false;

export const configureGoogleSignIn = () => {
  if (!env.googleWebClientId) {
    logger.warn(
      'googleWebClientId is not configured. Update src/config/env.ts or environment config before using Google Sign-In.',
    );
    return;
  }

  GoogleSignin.configure({
    webClientId: env.googleWebClientId,
    ...(env.googleIosClientId ? { iosClientId: env.googleIosClientId } : {}),
    offlineAccess: false,
  });
  isConfigured = true;
};

export const getGoogleCredential =
  async (): Promise<FirebaseAuthTypes.AuthCredential> => {
    if (!isConfigured) {
      configureGoogleSignIn();
    }

    if (!env.googleWebClientId) {
      throw new Error(
        'Google Sign-In is not configured. Add your Google Web Client ID in src/config/env.ts first.',
      );
    }

    try {
      if (Platform.OS === 'android') {
        await GoogleSignin.hasPlayServices({
          showPlayServicesUpdateDialog: true,
        });
      }

      const response = await GoogleSignin.signIn();
      const idToken = response.data?.idToken;

      if (!idToken) {
        throw new Error('Failed to retrieve Google ID token');
      }

      return auth.GoogleAuthProvider.credential(idToken);
    } catch (error: any) {
      if (error?.code === statusCodes.SIGN_IN_CANCELLED) {
        throw new Error('Sign in cancelled');
      }
      if (error?.code === statusCodes.IN_PROGRESS) {
        throw new Error('Sign in already in progress');
      }
      if (error?.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        throw new Error('Google Play Services not available');
      }
      throw new Error(error?.message || 'Google sign in failed');
    }
  };

export const isSignedInWithGoogle = async () => {
  const currentUser = await GoogleSignin.getCurrentUser();
  return currentUser !== null;
};

export const getCurrentGoogleUser = async () => {
  return await GoogleSignin.getCurrentUser();
};