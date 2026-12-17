import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleProp,
  ViewStyle,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import { useTheme } from '../../context/ThemeContext';
import { AppStackNavProp } from '../../navigation/types';
import Avatar from './Avatar';

interface HeaderProps {
  title: string;
  showBack?: boolean;
  avatarName?: string;
  avatarEmail?: string;
  avatarImageUrl?: string;
  avatarSize?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
  style?: StyleProp<ViewStyle>;
}

const Header: React.FC<HeaderProps> = ({
  title,
  showBack = true,
  avatarName,
  avatarEmail,
  avatarImageUrl,
  avatarSize = 'md',
  style,
}) => {
  const navigation = useNavigation<AppStackNavProp>();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const handleBackPress = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const handleAvatarPress = () => {
    navigation.navigate('Tabs', {
      screen: 'Account',
    });
  };

  const canShowBack = showBack && navigation.canGoBack();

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
        {canShowBack ? (
          <TouchableOpacity
            onPress={handleBackPress}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Feather name="arrow-left" size={22} color={colors.text} />
          </TouchableOpacity>
        ) : null}
        <Text
          style={[
            styles.title,
            canShowBack && styles.titleWithBack,
            { color: colors.text },
          ]}
        >
          {title}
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
    paddingHorizontal: 16,
    paddingBottom: 12,
    justifyContent: 'space-between',
    elevation: 1,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontFamily: 'Rubik-Medium',
  },
  titleWithBack: {
    marginLeft: 12,
  },
});

export default Header;
