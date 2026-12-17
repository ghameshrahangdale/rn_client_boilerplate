import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import { lightTheme } from '../../config/theme';
import { logger } from '../../utils/logger';
import { withAlpha } from '../../utils/color';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    logger.error('Uncaught UI error caught by ErrorBoundary', {
      message: error?.message,
      componentStack: errorInfo?.componentStack,
    });
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      errorMessage: '',
    });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
          <View
            style={[
              styles.iconWrapper,
              { backgroundColor: withAlpha(lightTheme.error, 0.12) },
            ]}
          >
            <Feather name="alert-triangle" size={36} color={lightTheme.error} />
          </View>

          <Text style={styles.title}>Something went wrong</Text>
          <Text style={styles.subtitle}>
            The screen encountered an unexpected error. Try reloading below.
          </Text>

          {__DEV__ && this.state.errorMessage ? (
            <View style={styles.debugBox}>
              <Text style={styles.debugText}>{this.state.errorMessage}</Text>
            </View>
          ) : null}

          <TouchableOpacity
            onPress={this.handleReset}
            activeOpacity={0.85}
            style={[styles.button, { backgroundColor: lightTheme.primary }]}
          >
            <Text style={styles.buttonText}>Try Again</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: lightTheme.background,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  iconWrapper: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontFamily: 'Rubik-Bold',
    color: lightTheme.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Rubik-Regular',
    color: lightTheme.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  debugBox: {
    width: '100%',
    padding: 12,
    borderRadius: 12,
    backgroundColor: lightTheme.surfaceMuted,
    marginBottom: 24,
  },
  debugText: {
    fontSize: 12,
    fontFamily: 'Rubik-Regular',
    color: lightTheme.error,
  },
  button: {
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontFamily: 'Rubik-Medium',
  },
});

export default ErrorBoundary;
