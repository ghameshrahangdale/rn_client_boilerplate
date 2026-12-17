import React from 'react';
import { StatusBar, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { Provider } from 'react-redux';
import Toast from 'react-native-toast-message';
import './global.css';
import { store } from './src/store/store';
import Navigation from './src/navigation/Navigation';
import { linking } from './src/navigation/linking';
import { navigationRef } from './src/navigation/types';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import ErrorBoundary from './src/components/common/ErrorBoundary';
import { toastConfig } from './src/components/ui/toast';

const AppShell: React.FC = () => {
  const { colors, isDark } = useTheme();

  return (
    <NavigationContainer ref={navigationRef} linking={linking}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.surface}
      />
      <Navigation />
      <Toast config={toastConfig} />
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <ErrorBoundary>
        <Provider store={store}>
          <SafeAreaProvider>
            <ThemeProvider>
              <AppShell />
            </ThemeProvider>
          </SafeAreaProvider>
        </Provider>
      </ErrorBoundary>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});