import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
import { useAppSelector } from '../store/hooks';
import { useTheme } from '../context/ThemeContext';
import { AppStackNavProp } from '../navigation/types';
import HomeHeader from '../components/ui/HomeHeader';
import Card from '../components/ui/Card';
import { withAlpha } from '../utils/color';
import { QUICK_ACTIONS } from '../config/home.quickActions';
import { FEATURES } from '../config/home.features';

const HomeScreen: React.FC = () => {
  const { user } = useAppSelector(state => state.auth);
  const { colors } = useTheme();
  const navigation = useNavigation<AppStackNavProp>();

  const firstName = useMemo(
    () => user?.displayName?.split(' ')[0],
    [user?.displayName],
  );

  const handleNavigate = (route?: string) => {
    if (!route) {
      return;
    }
    if (route === 'Settings' || route === 'Account' || route === 'Home') {
      navigation.navigate('Tabs', { screen: route });
      return;
    }
    navigation.navigate(route as Exclude<typeof route, 'Settings' | 'Account' | 'Home'> & any);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <HomeHeader
        avatarImageUrl={user?.photoURL || undefined}
        avatarName={user?.displayName || undefined}
        avatarEmail={user?.email || undefined}
      />

      <View style={styles.body}>
        <View style={styles.greetingSection}>
          <Text style={[styles.greetingTitle, { color: colors.text }]}>
            Hello{firstName ? `, ${firstName}` : ''}
          </Text>
          <Text
            style={[styles.greetingSubtitle, { color: colors.textSecondary }]}
          >
            Manage your account and explore features
          </Text>
        </View>

        <View
          style={[styles.heroCard, { backgroundColor: colors.primary }]}
        >
          <Text style={styles.heroTitle}>Your account is active</Text>
          <Text style={styles.heroSubtitle}>
            Access all features, manage your profile, and customize your
            experience from one place.
          </Text>

          <TouchableOpacity
            onPress={() => navigation.navigate('Documentation')}
            style={styles.heroButton}
            activeOpacity={0.85}
          >
            <Text style={[styles.heroButtonText, { color: colors.primary }]}>
              Get Started →
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Quick Actions
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickActionsContent}
            style={styles.quickActionsScroll}
          >
            {QUICK_ACTIONS.map((item, index) => (
              <Card
                key={index}
                onPress={item.route ? () => handleNavigate(item.route) : undefined}
                style={styles.quickActionCard}
              >
                <View
                  style={[
                    styles.iconCircle,
                    { backgroundColor: withAlpha(colors.primary, 0.12) },
                  ]}
                >
                  <Feather name={item.icon} size={20} color={colors.primary} />
                </View>

                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  {item.title}
                </Text>

                <Text
                  style={[styles.cardSubtitle, { color: colors.textSecondary }]}
                >
                  {item.subtitle}
                </Text>
              </Card>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Features
          </Text>

          <View style={styles.featuresGrid}>
            {FEATURES.map((item, index) => (
              <Card
                key={index}
                onPress={item.route ? () => handleNavigate(item.route) : undefined}
                style={styles.featureCard}
              >
                <View
                  style={[
                    styles.iconCircle,
                    { backgroundColor: withAlpha(colors.primary, 0.12) },
                  ]}
                >
                  <Feather name={item.icon} size={20} color={colors.primary} />
                </View>

                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  {item.title}
                </Text>

                <Text
                  style={[
                    styles.featureDescription,
                    { color: colors.textSecondary },
                  ]}
                >
                  {item.description}
                </Text>
              </Card>
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  body: {
    paddingHorizontal: 24,
    marginTop: 24,
  },
  greetingSection: {
    marginBottom: 24,
  },
  greetingTitle: {
    fontSize: 24,
    fontFamily: 'Rubik-Bold',
  },
  greetingSubtitle: {
    marginTop: 4,
    fontFamily: 'Rubik-Regular',
    fontSize: 14,
  },
  heroCard: {
    borderRadius: 24,
    padding: 24,
    marginBottom: 32,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontFamily: 'Rubik-Bold',
    marginBottom: 8,
  },
  heroSubtitle: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontFamily: 'Rubik-Regular',
    lineHeight: 20,
    marginBottom: 20,
  },
  heroButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
  heroButtonText: {
    fontFamily: 'Rubik-Bold',
    fontSize: 14,
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Rubik-Bold',
    marginBottom: 16,
  },
  quickActionsScroll: {
    overflow: 'visible',
  },
  quickActionsContent: {
    paddingHorizontal: 4,
    paddingBottom: 12,
  },
  quickActionCard: {
    marginRight: 16,
    width: 248,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  featureCard: {
    width: '48%',
    marginBottom: 16,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontFamily: 'Rubik-Bold',
    fontSize: 15,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    fontFamily: 'Rubik-Regular',
  },
  featureDescription: {
    fontSize: 13,
    marginTop: 4,
    fontFamily: 'Rubik-Regular',
    lineHeight: 18,
  },
});

export default HomeScreen;
