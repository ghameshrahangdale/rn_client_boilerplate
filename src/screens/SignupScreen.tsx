import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import { AuthService } from '../services/auth';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import ScreenContainer from '../components/ui/ScreenContainer';
import Logo from '../components/common/Logo';
import { useTheme } from '../context/ThemeContext';
import { AuthStackNavProp } from '../navigation/types';
import {
  validateConfirmPassword,
  validateEmail,
  validatePassword,
  validateRequired,
} from '../utils/validation';
import { withAlpha } from '../utils/color';

const SignupScreen: React.FC = () => {
  const { colors } = useTheme();
  const navigation = useNavigation<AuthStackNavProp>();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [signupError, setSignupError] = useState<string | null>(null);

  useEffect(() => {
    setErrors(prev => ({
      ...prev,
      email: email.length === 0 ? '' : validateEmail(email),
    }));
  }, [email]);

  useEffect(() => {
    setErrors(prev => ({
      ...prev,
      password:
        password.length === 0
          ? ''
          : validatePassword(password, { strict: true }),
    }));
  }, [password]);

  useEffect(() => {
    setErrors(prev => ({
      ...prev,
      confirmPassword:
        confirmPassword.length === 0
          ? ''
          : validateConfirmPassword(password, confirmPassword),
    }));
  }, [password, confirmPassword]);

  const validateForm = () => {
    const nextErrors: Record<string, string> = {};

    const nameError = validateRequired(displayName, 'Full name');
    if (nameError) {
      nextErrors.displayName = nameError;
    }

    const emailErr = validateEmail(email);
    if (emailErr) {
      nextErrors.email = emailErr;
    }

    const passwordErr = validatePassword(password, { strict: true });
    if (passwordErr) {
      nextErrors.password = passwordErr;
    }

    const confirmErr = validateConfirmPassword(password, confirmPassword);
    if (confirmErr) {
      nextErrors.confirmPassword = confirmErr;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSignup = async () => {
    setSignupError(null);

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      await AuthService.signupWithEmail(email, password, displayName);
      Toast.show({
        type: 'success',
        text1: 'Account created',
        text2: 'Please login to continue',
      });

      navigation.navigate('Login');
    } catch (err: any) {
      const message = err?.message || 'Signup failed';
      setSignupError(message);

      Toast.show({
        type: 'error',
        text1: 'Signup Failed',
        text2: message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScreenContainer scrollable keyboardAware centered>
      <Card style={styles.card}>
        <View style={styles.logoWrapper}>
          <Logo size="xl" />
        </View>

        <Text style={[styles.title, { color: colors.text }]}>
          Create your account
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          It takes less than a minute
        </Text>

        <Input
          label="Full Name"
          value={displayName}
          onChangeText={value => {
            setDisplayName(value);
            if (errors.displayName) {
              setErrors(prev => ({ ...prev, displayName: '' }));
            }
          }}
          error={errors.displayName}
          placeholder="John Doe"
          autoCapitalize="words"
        />

        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          error={errors.email}
          placeholder="eg. example@gmail.com"
        />

        <Input
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          error={errors.password}
          placeholder="••••••••"
        />

        <Input
          label="Confirm Password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          error={errors.confirmPassword}
          placeholder="••••••••"
        />

        <Button
          title="Create Account"
          onPress={handleSignup}
          loading={isLoading}
          fullWidth
          style={styles.submitButton}
        />

        <View style={styles.footerRow}>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            Already have an account?
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={[styles.footerLink, { color: colors.primary }]}>
              Sign in
            </Text>
          </TouchableOpacity>
        </View>

        {signupError ? (
          <View
            style={[
              styles.errorBox,
              { backgroundColor: withAlpha(colors.error, 0.1) },
            ]}
          >
            <Text style={[styles.errorText, { color: colors.error }]}>
              {signupError}
            </Text>
          </View>
        ) : null}
      </Card>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  logoWrapper: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Rubik-Bold',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Rubik-Regular',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 28,
  },
  submitButton: {
    marginTop: 12,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  footerText: {
    fontFamily: 'Rubik-Regular',
  },
  footerLink: {
    fontFamily: 'Rubik-Medium',
    marginLeft: 6,
  },
  errorBox: {
    marginTop: 16,
    padding: 12,
    borderRadius: 12,
  },
  errorText: {
    textAlign: 'center',
    fontFamily: 'Rubik-Regular',
    fontSize: 13,
  },
});

export default SignupScreen;