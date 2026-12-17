import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { appConfig } from '../config/env';
import Logo from '../components/common/Logo';

const SplashScreen: React.FC = () => {
  const { colors } = useTheme();

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.surface }]}
    >
      <View style={styles.content}>
        <Logo size="3xl" />

        <Text style={[styles.title, { color: colors.primary }]}>
          {appConfig.displayName}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Welcome to {appConfig.displayName}
        </Text>

        <View style={styles.loaderContainer}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.primary }]}>
            Loading...
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 30,
    marginTop: 24,
    marginBottom: 8,
    fontFamily: 'Rubik-SemiBold',
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Rubik-Regular',
  },
  loaderContainer: {
    marginTop: 32,
    alignItems: 'center',
  },
  loadingText: {
    fontFamily: 'Rubik-Regular',
    marginTop: 8,
    fontSize: 14,
  },
});

export default SplashScreen;