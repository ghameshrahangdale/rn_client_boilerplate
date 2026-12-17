import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import ScreenContainer from '../components/ui/ScreenContainer';
import Logo from '../components/common/Logo';
import { useTheme } from '../context/ThemeContext';
import { AuthStackNavProp } from '../navigation/types';
import { AuthService } from '../services/auth';
import { validateEmail } from '../utils/validation';

const ForgotPasswordScreen: React.FC = () => {
  const { colors } = useTheme();
  const navigation = useNavigation<AuthStackNavProp>();

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleResetPassword = async () => {
    const nextEmailError = validateEmail(email);
    setEmailError(nextEmailError);
    if (nextEmailError) {
      return;
    }

    try {
      setIsLoading(true);
      await AuthService.resetPassword(email.trim());

      Toast.show({
        type: 'success',
        text1: 'Email Sent',
        text2: 'Password reset link sent to your email',
      });

      navigation.goBack();
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Reset Failed',
        text2: error?.message || 'Something went wrong',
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
          Forgot Password?
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Enter your email to reset your password
        </Text>

        <Input
          label="Email"
          value={email}
          onChangeText={value => {
            setEmail(value);
            if (emailError) {
              setEmailError('');
            }
          }}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          returnKeyType="done"
          onSubmitEditing={handleResetPassword}
          error={emailError}
        />

        <Button
          title="Send Reset Link"
          onPress={handleResetPassword}
          loading={isLoading}
          fullWidth
        />

        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Text style={[styles.backText, { color: colors.primary }]}>
            Back to Sign In
          </Text>
        </TouchableOpacity>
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
  backButton: {
    marginTop: 24,
    alignSelf: 'center',
  },
  backText: {
    fontFamily: 'Rubik-Medium',
    fontSize: 14,
  },
});

export default ForgotPasswordScreen;
