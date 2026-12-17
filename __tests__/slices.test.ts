import authReducer, {
  logout,
  setError,
  setLoading,
  setSigningUp,
  setUser,
} from '../src/store/slices/authSlice';
import securityReducer, {
  hydrateSecurityState,
  resetSecurityState,
  setBiometricEnabled,
  setBiometricRequired,
} from '../src/store/slices/securitySlice';

describe('Redux slices', () => {
  describe('authSlice', () => {
    it('tracks login, signing up, error, and logout state', () => {
      const user = {
        uid: 'u1',
        email: 'ada@example.com',
        displayName: 'Ada',
        photoURL: null,
        phoneNumber: null,
        emailVerified: true,
      };

      let state = authReducer(undefined, setLoading(true));
      expect(state.isLoading).toBe(true);

      state = authReducer(state, setSigningUp(true));
      expect(state.isSigningUp).toBe(true);

      state = authReducer(state, setUser(user));
      expect(state.isAuthenticated).toBe(true);
      expect(state.user?.uid).toBe('u1');
      expect(state.isLoading).toBe(false);

      state = authReducer(state, setError('Failed'));
      expect(state.error).toBe('Failed');

      state = authReducer(state, logout());
      expect(state.isAuthenticated).toBe(false);
      expect(state.user).toBeNull();
      expect(state.error).toBeNull();
    });
  });

  describe('securitySlice', () => {
    it('hydrates, toggles biometric enabled, and resets securely', () => {
      let state = securityReducer(
        undefined,
        hydrateSecurityState({
          biometricEnabled: true,
          biometricRequired: true,
          biometricAvailable: true,
          biometricType: 'FaceID',
        }),
      );

      expect(state.isLoaded).toBe(true);
      expect(state.biometricEnabled).toBe(true);
      expect(state.biometricRequired).toBe(true);
      expect(state.biometricType).toBe('FaceID');

      state = securityReducer(state, setBiometricEnabled(false));
      expect(state.biometricEnabled).toBe(false);
      expect(state.biometricRequired).toBe(false);

      state = securityReducer(state, setBiometricEnabled(true));
      state = securityReducer(state, setBiometricRequired(true));
      state = securityReducer(state, resetSecurityState());
      expect(state.biometricEnabled).toBe(false);
      expect(state.biometricRequired).toBe(false);
    });
  });
});
