import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import ScreenContainer from '../components/ui/ScreenContainer';
import Logo from '../components/common/Logo';
import { useTheme } from '../context/ThemeContext';
import { AuthStackNavProp } from '../navigation/types';
import { configureGoogleSignIn } from '../services/googleSignIn';
import { AuthService } from '../services/auth';
import { validateEmail, validatePassword } from '../utils/validation';
import { withAlpha } from '../utils/color';

const LoginScreen: React.FC = () => {
  const { colors } = useTheme();
  const navigation = useNavigation<AuthStackNavProp>();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [error, setError] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    configureGoogleSignIn();
  }, []);

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (emailError) {
      setEmailError('');
    }
    if (error) {
      setError('');
    }
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (passwordError) {
      setPasswordError('');
    }
    if (error) {
      setError('');
    }
  };

  const validateForm = () => {
    const nextEmailError = validateEmail(email);
    const nextPasswordError = validatePassword(password);

    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);

    return !nextEmailError && !nextPasswordError;
  };

  const handleLogin = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setEmailLoading(true);
      setError('');

      await AuthService.loginWithEmail(email, password);
      Toast.show({
        type: 'success',
        text1: 'Login Successful',
        text2: 'Welcome back',
      });
    } catch (err: any) {
      const message = err?.message || 'Login failed';
      setError(message);

      Toast.show({
        type: 'error',
        text1: 'Login Failed',
        text2: message,
      });
    } finally {
      setEmailLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setGoogleLoading(true);
      setError('');

      await AuthService.signInWithGoogle();

      Toast.show({
        type: 'success',
        text1: 'Login Successful',
        text2: 'Welcome back',
      });
    } catch (err: any) {
      const message = err?.message || 'Failed to sign in with Google';
      setError(message);

      Toast.show({
        type: 'error',
        text1: 'Google Login Failed',
        text2: message,
      });
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <ScreenContainer scrollable keyboardAware centered>
      <Card style={styles.card}>
        <View style={styles.logoWrapper}>
          <Logo size="xl" />
        </View>

        <Text style={[styles.title, { color: colors.text }]}>
          Sign in to your account
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Welcome back, let's continue
        </Text>

        <Input
          label="Email"
          value={email}
          onChangeText={handleEmailChange}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          returnKeyType="next"
          error={emailError}
        />

        <Input
          label="Password"
          value={password}
          onChangeText={handlePasswordChange}
          placeholder="••••••••"
          secureTextEntry
          returnKeyType="done"
          onSubmitEditing={handleLogin}
          error={passwordError}
        />

        <TouchableOpacity
          style={styles.forgotLink}
          onPress={() => navigation.navigate('ForgotPassword')}
        >
          <Text style={[styles.linkText, { color: colors.primary }]}>
            Forgot password?
          </Text>
        </TouchableOpacity>

        <Button
          title="Sign In"
          onPress={handleLogin}
          loading={emailLoading}
          disabled={googleLoading}
          fullWidth
        />

        <View style={styles.dividerRow}>
          <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
          <Text style={[styles.dividerText, { color: colors.textMuted }]}>
            OR
          </Text>
          <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
        </View>

        <Button
          title="Continue with Google"
          onPress={handleGoogleLogin}
          loading={googleLoading}
          disabled={emailLoading}
          variant="outline"
          fullWidth
        />

        <View style={styles.footerRow}>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            Don't have an account?
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
            <Text style={[styles.footerLink, { color: colors.primary }]}>
              Sign up
            </Text>
          </TouchableOpacity>
        </View>

        {error ? (
          <View
            style={[
              styles.errorBox,
              { backgroundColor: withAlpha(colors.error, 0.1) },
            ]}
          >
            <Text style={[styles.errorText, { color: colors.error }]}>
              {error}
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
  forgotLink: {
    alignSelf: 'flex-end',
    marginBottom: 24,
  },
  linkText: {
    fontSize: 14,
    fontFamily: 'Rubik-Medium',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    marginHorizontal: 12,
    fontFamily: 'Rubik-Regular',
    fontSize: 13,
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

export default LoginScreen;