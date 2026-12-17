// services/auth.ts
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { store } from '../store/store';
import {
  setUser,
  setLoading,
  setError,
  logout,
  setSigningUp,
} from '../store/slices/authSlice';
import { resetSecurityState } from '../store/slices/securitySlice';
import { User } from '../types';
import { getGoogleCredential } from './googleSignIn';
import { SecureStorage } from './secureStorage';

export type { User };

const mapFirebaseUser = (firebaseUser: FirebaseAuthTypes.User): User => ({
  uid: firebaseUser.uid,
  email: firebaseUser.email,
  displayName: firebaseUser.displayName,
  photoURL: firebaseUser.photoURL,
  phoneNumber: firebaseUser.phoneNumber,
  emailVerified: firebaseUser.emailVerified,
});

export const AuthService = {
  async loginWithEmail(email: string, password: string): Promise<void> {
    try {
      store.dispatch(setSigningUp(false));
      const userCredential = await auth().signInWithEmailAndPassword(
        email.trim(),
        password,
      );
      const user = mapFirebaseUser(userCredential.user);
      store.dispatch(setUser(user));
    } catch (error: any) {
      const errorCode = error?.code || error?.message || 'unknown-error';
      const errorMessage = this.getErrorMessage(errorCode);
      store.dispatch(setError(errorMessage));
      throw new Error(errorMessage);
    }
  },

  async signupWithEmail(
    email: string,
    password: string,
    displayName: string,
  ): Promise<void> {
    store.dispatch(setSigningUp(true));
    try {
      const userCredential = await auth().createUserWithEmailAndPassword(
        email.trim(),
        password,
      );

      await userCredential.user.updateProfile({
        displayName: displayName.trim(),
      });
      await auth().signOut();
    } catch (error: any) {
      const errorCode = error?.code || error?.message || 'unknown-error';
      const errorMessage = this.getErrorMessage(errorCode);
      store.dispatch(setError(errorMessage));
      throw new Error(errorMessage);
    } finally {
      store.dispatch(setSigningUp(false));
    }
  },

  async resetPassword(email: string): Promise<void> {
    try {
      await auth().sendPasswordResetEmail(email.trim());
    } catch (error: any) {
      const errorCode = error?.code || error?.message || 'unknown-error';
      const errorMessage = this.getErrorMessage(errorCode);
      throw new Error(errorMessage);
    }
  },

  async signInWithGoogle(): Promise<void> {
    store.dispatch(setSigningUp(false));
    store.dispatch(setLoading(true));
    try {
      const googleCredential = await getGoogleCredential();
      const userCredential = await auth().signInWithCredential(googleCredential);
      const user = mapFirebaseUser(userCredential.user);
      store.dispatch(setUser(user));
    } catch (error: any) {
      const errorCode = error?.code || error?.message || 'unknown-error';
      const errorMessage = this.getErrorMessage(errorCode);
      store.dispatch(setError(errorMessage));
      store.dispatch(setLoading(false));
      throw new Error(errorMessage);
    }
  },

  async logout(): Promise<void> {
    try {
      await auth().signOut();

      try {
        await GoogleSignin.signOut();
      } catch {
        // Ignore Google sign out errors when user signed in via email/password
      }

      try {
        await SecureStorage.clearSecurityFlags();
      } catch {
        // Ignore secure storage cleanup errors on logout
      }

      store.dispatch(resetSecurityState());
      store.dispatch(logout());
    } catch (error: any) {
      const message = error?.message || 'Failed to sign out';
      store.dispatch(setError(message));
      throw new Error(message);
    }
  },

  clearError(): void {
    store.dispatch(setError(null));
  },

  getCurrentUser(): User | null {
    const state = store.getState();
    return state.auth.user;
  },

  getErrorMessage(errorCode: string): string {
    const errorMessages: Record<string, string> = {
      'auth/invalid-email': 'Invalid email address',
      'auth/user-disabled': 'This account has been disabled',
      'auth/user-not-found': 'No account found with this email',
      'auth/wrong-password': 'Incorrect password',
      'auth/invalid-credential': 'Incorrect email or password',
      'auth/email-already-in-use': 'Email already in use',
      'auth/weak-password': 'Password should be at least 6 characters',
      'auth/network-request-failed':
        'Network error. Please check your connection',
      'auth/too-many-requests': 'Too many attempts. Please try again later',
      'auth/account-exists-with-different-credential':
        'Account already exists with different credentials',
    };

    if (errorCode.includes('invalid-credential')) {
      return 'Incorrect email or password';
    }

    if (errorMessages[errorCode]) {
      return errorMessages[errorCode];
    }

    if (errorCode && !errorCode.startsWith('auth/') && errorCode !== 'unknown-error') {
      return errorCode;
    }

    return 'An error occurred. Please try again.';
  },
};