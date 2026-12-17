import React from 'react';
import {
  View,
  Text,
  StyleProp,
  ViewStyle,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { AppStackNavProp } from '../../navigation/types';
import { appConfig } from '../../config/env';
import Avatar from './Avatar';
import Logo from '../common/Logo';

interface HomeHeaderProps {
  avatarImageUrl?: string;
  avatarName?: string;
  avatarEmail?: string;
  avatarSize?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
  style?: StyleProp<ViewStyle>;
}

const HomeHeader: React.FC<HomeHeaderProps> = ({
  avatarImageUrl,
  avatarName,
  avatarEmail,
  avatarSize = 'md',
  style,
}) => {
  const { colors } = useTheme();
  const navigation = useNavigation<AppStackNavProp>();
  const insets = useSafeAreaInsets();

  const handleAvatarPress = () => {
    navigation.navigate('Tabs', {
      screen: 'Account',
    });
  };

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + 12,
          backgroundColor: colors.surface,
          borderBottomColor: colors.border,
        },
        style,
      ]}
    >
      <View style={styles.leftRow}>
        <Logo size="md" />
        <Text style={[styles.title, { color: colors.text }]}>
          {appConfig.displayName}
        </Text>
      </View>

      {avatarName || avatarEmail || avatarImageUrl ? (
        <TouchableOpacity
          onPress={handleAvatarPress}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Open account menu"
        >
          <Avatar
            name={avatarName}
            email={avatarEmail}
            imageUrl={avatarImageUrl || undefined}
            size={avatarSize}
          />
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    elevation: 1,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    marginLeft: 8,
    fontSize: 16,
    fontFamily: 'Rubik-Medium',
  },
});

export default HomeHeader;
