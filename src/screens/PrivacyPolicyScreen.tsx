import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useAppSelector } from '../store/hooks';
import Header from '../components/ui/Header';
import Card from '../components/ui/Card';
import legalConfig from '../config/legal.config';

const PrivacyPolicyScreen: React.FC = () => {
  const { colors } = useTheme();
  const { user } = useAppSelector(state => state.auth);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Privacy Policy"
        avatarName={user?.displayName || undefined}
        avatarEmail={user?.email || undefined}
        avatarImageUrl={user?.photoURL || undefined}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card>
          <Text style={[styles.title, { color: colors.text }]}>
            {legalConfig.privacyPolicy.title}
          </Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            {legalConfig.privacyPolicy.description}
          </Text>
        </Card>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
  },
  title: {
    fontSize: 16,
    fontFamily: 'Rubik-Bold',
    marginBottom: 16,
  },
  description: {
    fontSize: 14,
    fontFamily: 'Rubik-Regular',
    lineHeight: 22,
  },
});

export default PrivacyPolicyScreen;
