import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useTheme } from '../context/ThemeContext';
import { useAppSelector } from '../store/hooks';
import Header from '../components/ui/Header';
import Card from '../components/ui/Card';
import aboutConfig from '../config/about.config';
import { withAlpha } from '../utils/color';

const AboutUsScreen: React.FC = () => {
  const { colors } = useTheme();
  const { user } = useAppSelector(state => state.auth);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="About Us"
        avatarName={user?.displayName || undefined}
        avatarEmail={user?.email || undefined}
        avatarImageUrl={user?.photoURL || undefined}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.sectionCard}>
          <Text style={[styles.title, { color: colors.text }]}>
            About {aboutConfig.brandName}
          </Text>

          <Text style={[styles.description, { color: colors.textSecondary }]}>
            {aboutConfig.description}
          </Text>
        </Card>

        <Card>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Features Overview
          </Text>

          {aboutConfig.features.map((feature, index) => (
            <FeatureRow
              key={index}
              title={feature}
              color={colors.primary}
              textColor={colors.textSecondary}
              borderColor={colors.border}
              isLast={index === aboutConfig.features.length - 1}
            />
          ))}
        </Card>
      </ScrollView>
    </View>
  );
};

interface FeatureRowProps {
  title: string;
  color: string;
  textColor: string;
  borderColor: string;
  isLast: boolean;
}

const FeatureRow: React.FC<FeatureRowProps> = ({
  title,
  color,
  textColor,
  borderColor,
  isLast,
}) => (
  <View
    style={[
      styles.featureRow,
      !isLast && {
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: borderColor,
      },
    ]}
  >
    <View
      style={[
        styles.iconCircle,
        { backgroundColor: withAlpha(color, 0.12) },
      ]}
    >
      <Feather name="check" size={14} color={color} />
    </View>

    <Text style={[styles.featureText, { color: textColor }]}>{title}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
  },
  sectionCard: {
    marginBottom: 24,
  },
  title: {
    fontSize: 18,
    fontFamily: 'Rubik-Bold',
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    fontFamily: 'Rubik-Regular',
    lineHeight: 22,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Rubik-Bold',
    marginBottom: 16,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
  },
  iconCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  featureText: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Rubik-Regular',
  },
});

export default AboutUsScreen;
