import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import {
  getVersion,
  getApplicationName,
  getBundleId,
} from 'react-native-device-info';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { useAppSelector } from '../store/hooks';
import { AppStackNavProp } from '../navigation/types';
import Header from '../components/ui/Header';
import Card from '../components/ui/Card';
import { withAlpha } from '../utils/color';

const AppInfoScreen: React.FC = () => {
  const { colors } = useTheme();
  const { user } = useAppSelector(state => state.auth);
  const navigation = useNavigation<AppStackNavProp>();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="App Info"
        avatarName={user?.displayName || undefined}
        avatarEmail={user?.email || undefined}
        avatarImageUrl={user?.photoURL || undefined}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.sectionCard}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            App & Legal
          </Text>

          <LegalRow
            icon="shield"
            title="Privacy Policy"
            description="Learn how we protect your data"
            color={colors.primary}
            textColor={colors.text}
            subtitleColor={colors.textSecondary}
            borderColor={colors.border}
            onPress={() => navigation.navigate('PrivacyPolicy')}
          />

          <LegalRow
            icon="book"
            title="Terms & Conditions"
            description="Review our terms of service"
            color={colors.primary}
            textColor={colors.text}
            subtitleColor={colors.textSecondary}
            borderColor={colors.border}
            onPress={() => navigation.navigate('Terms')}
          />

          <LegalRow
            icon="file-text"
            title="Documentation"
            description="Explore guides and setup instructions"
            color={colors.primary}
            textColor={colors.text}
            subtitleColor={colors.textSecondary}
            borderColor={colors.border}
            isLast
            onPress={() => navigation.navigate('Documentation')}
          />
        </Card>

        <Card>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Application Information
          </Text>

          <InfoRow
            label="App Name"
            value={getApplicationName()}
            labelColor={colors.textSecondary}
            valueColor={colors.text}
            borderColor={colors.border}
          />
          <InfoRow
            label="Version"
            value={getVersion()}
            labelColor={colors.textSecondary}
            valueColor={colors.text}
            borderColor={colors.border}
          />
          <InfoRow
            label="Package Name"
            value={getBundleId()}
            labelColor={colors.textSecondary}
            valueColor={colors.text}
            borderColor={colors.border}
            isLast
          />
        </Card>
      </ScrollView>
    </View>
  );
};

const InfoRow = ({
  label,
  value,
  labelColor,
  valueColor,
  borderColor,
  isLast = false,
}: {
  label: string;
  value: string;
  labelColor: string;
  valueColor: string;
  borderColor: string;
  isLast?: boolean;
}) => (
  <View
    style={[
      styles.infoRow,
      !isLast && {
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: borderColor,
      },
    ]}
  >
    <Text style={[styles.infoLabel, { color: labelColor }]}>{label}</Text>
    <Text style={[styles.infoValue, { color: valueColor }]}>{value}</Text>
  </View>
);

const LegalRow = ({
  icon,
  title,
  description,
  color,
  textColor,
  subtitleColor,
  borderColor,
  onPress,
  isLast = false,
}: {
  icon: string;
  title: string;
  description: string;
  color: string;
  textColor: string;
  subtitleColor: string;
  borderColor: string;
  onPress?: () => void;
  isLast?: boolean;
}) => {
  const Wrapper = onPress ? TouchableOpacity : View;

  return (
    <Wrapper
      onPress={onPress}
      activeOpacity={0.7}
      style={[
        styles.legalRow,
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
        <Feather name={icon} size={20} color={color} />
      </View>

      <View style={styles.legalText}>
        <Text style={[styles.legalTitle, { color: textColor }]}>{title}</Text>
        <Text style={[styles.legalDescription, { color: subtitleColor }]}>
          {description}
        </Text>
      </View>
    </Wrapper>
  );
};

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
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Rubik-Bold',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    paddingVertical: 12,
  },
  infoLabel: {
    fontFamily: 'Rubik-Regular',
    flex: 1,
  },
  infoValue: {
    fontFamily: 'Rubik-Medium',
  },
  legalRow: {
    flexDirection: 'row',
    paddingVertical: 14,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  legalText: {
    flex: 1,
  },
  legalTitle: {
    fontFamily: 'Rubik-Medium',
    fontSize: 15,
  },
  legalDescription: {
    fontSize: 13,
    fontFamily: 'Rubik-Regular',
    marginTop: 2,
  },
});

export default AppInfoScreen;
