import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { SecurityState } from '../../types';

const initialState: SecurityState = {
  biometricEnabled: false,
  biometricRequired: false,
  biometricAvailable: false,
  biometricType: 'Biometrics',
  isLoaded: false,
};

const securitySlice = createSlice({
  name: 'security',
  initialState,
  reducers: {
    setBiometricCapability(
      state,
      action: PayloadAction<{ available: boolean; biometryType: string }>,
    ) {
      state.biometricAvailable = action.payload.available;
      state.biometricType = action.payload.biometryType || 'Biometrics';
    },
    setBiometricEnabled(state, action: PayloadAction<boolean>) {
      state.biometricEnabled = action.payload;
      if (!action.payload) {
        state.biometricRequired = false;
      }
    },
    setBiometricRequired(state, action: PayloadAction<boolean>) {
      state.biometricRequired = action.payload;
    },
    hydrateSecurityState(
      state,
      action: PayloadAction<{
        biometricEnabled: boolean;
        biometricRequired: boolean;
        biometricAvailable: boolean;
        biometricType: string;
      }>,
    ) {
      state.biometricEnabled = action.payload.biometricEnabled;
      state.biometricRequired = action.payload.biometricRequired;
      state.biometricAvailable = action.payload.biometricAvailable;
      state.biometricType = action.payload.biometricType || 'Biometrics';
      state.isLoaded = true;
    },
    resetSecurityState(state) {
      state.biometricEnabled = false;
      state.biometricRequired = false;
      state.isLoaded = true;
    },
  },
});

export const {
  setBiometricCapability,
  setBiometricEnabled,
  setBiometricRequired,
  hydrateSecurityState,
  resetSecurityState,
} = securitySlice.actions;

export default securitySlice.reducer;
