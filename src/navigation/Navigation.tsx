import React, { useEffect } from 'react';
import { isSensorAvailable } from '@sbaiahmed1/react-native-biometrics';
import { useAuth, useAuthListener } from '../hooks/useAuth';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { hydrateSecurityState } from '../store/slices/securitySlice';
import { SecureStorage, SECURITY_KEYS } from '../services/secureStorage';
import AuthNavigator from './AuthNavigator';
import AppStackNavigator from './AppStackNavigator';
import SplashScreen from '../screens/SplashScreen';
import BiometricGate from '../screens/BiometricGateScreen';

const Navigation: React.FC = () => {
  const dispatch = useAppDispatch();
  useAuthListener();

  const { isAuthenticated, isLoading, isSigningUp } = useAuth();
  const isSecurityLoaded = useAppSelector(state => state.security.isLoaded);

  useEffect(() => {
    let isMounted = true;

    const loadSecurityConfig = async () => {
      try {
        const [enabled, required, sensorInfo] = await Promise.all([
          SecureStorage.getItem(SECURITY_KEYS.BIOMETRIC_ENABLED),
          SecureStorage.getItem(SECURITY_KEYS.BIOMETRIC_REQUIRED),
          isSensorAvailable().catch(() => ({
            available: false,
            biometryType: '',
          })),
        ]);

        if (!isMounted) {
          return;
        }

        dispatch(
          hydrateSecurityState({
            biometricEnabled: enabled === 'true',
            biometricRequired: required === 'true',
            biometricAvailable: Boolean(sensorInfo.available),
            biometricType: sensorInfo.biometryType || 'Biometrics',
          }),
        );
      } catch {
        if (!isMounted) {
          return;
        }
        dispatch(
          hydrateSecurityState({
            biometricEnabled: false,
            biometricRequired: false,
            biometricAvailable: false,
            biometricType: 'Biometrics',
          }),
        );
      }
    };

    loadSecurityConfig();

    return () => {
      isMounted = false;
    };
  }, [dispatch]);

  if (isLoading || !isSecurityLoaded) {
    return <SplashScreen />;
  }

  if (!isAuthenticated || isSigningUp) {
    return <AuthNavigator />;
  }

  return (
    <BiometricGate>
      <AppStackNavigator />
    </BiometricGate>
  );
};

export default Navigation;