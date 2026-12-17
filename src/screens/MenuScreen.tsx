import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Share,
  Platform,
  StyleSheet,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import { getApplicationName, getBundleId } from 'react-native-device-info';
import { useAppSelector } from '../store/hooks';
import { useTheme } from '../context/ThemeContext';
import { AppStackNavProp } from '../navigation/types';
import Header from '../components/ui/Header';
import Avatar from '../components/ui/Avatar';
import Card from '../components/ui/Card';
import ConfirmationPopup from '../components/ui/ConfirmationPopup';
import { AuthService } from '../services/auth';
import { MENU_ITEMS, MenuItemConfig } from '../config/menu.config';

const MenuScreen: React.FC = () => {
  const { user } = useAppSelector(state => state.auth);
  const navigation = useNavigation<AppStackNavProp>();
  const { colors } = useTheme();

  const [showLogout, setShowLogout] = useState(false);

  const handleShareApp = async () => {
    try {
      const appName = getApplicationName();
      const bundleId = getBundleId();
      const message =
        Platform.OS === 'android'
          ? `Check out ${appName} on Google Play Store: https://play.google.com/store/apps/details?id=${bundleId}`
          : `Check out ${appName}`;

      await Share.share({ message });
    } catch {
      Alert.alert('Error', 'Unable to share the app.');
    }
  };

  const handleMenuPress = (item: MenuItemConfig) => {
    if (item.route) {
      if (
        item.route === 'Settings' ||
        item.route === 'Account' ||
        item.route === 'Home'
      ) {
        navigation.navigate('Tabs', { screen: item.route });
      } else {
        navigation.navigate(item.route);
      }
      return;
    }

    if (item.action === 'share') {
      handleShareApp();
    }
  };

  const handleLogout = async () => {
    try {
      await AuthService.logout();

      Toast.show({
        type: 'success',
        text1: 'Logged out',
        text2: 'You have been logged out successfully',
        position: 'bottom',
      });
    } catch {
      Toast.show({
        type: 'error',
        text1: 'Logout failed',
        text2: 'Please try again',
        position: 'bottom',
      });
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Account & Menu"
        showBack={false}
        avatarName={user?.displayName || undefined}
        avatarEmail={user?.email || undefined}
        avatarImageUrl={user?.photoURL || undefined}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.profileCard}>
          <Avatar
            name={user?.displayName || undefined}
            email={user?.email || undefined}
            imageUrl={user?.photoURL || undefined}
            size="xl"
          />

          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: colors.text }]}>
              {user?.displayName || 'User'}
            </Text>
            <Text
              style={[styles.profileEmail, { color: colors.textSecondary }]}
            >
              {user?.email}
            </Text>
          </View>
        </Card>

        <Card style={styles.menuCard}>
          {MENU_ITEMS.map((item, index) => (
            <MenuItem
              key={index}
              icon={item.icon}
              label={item.label}
              subtitle={item.subtitle}
              color={colors.primary}
              textColor={colors.text}
              subtitleColor={colors.textSecondary}
              borderColor={colors.border}
              isLast={index === MENU_ITEMS.length - 1}
              onPress={() => handleMenuPress(item)}
            />
          ))}
        </Card>

        <Card style={styles.logoutCard}>
          <TouchableOpacity
            onPress={() => setShowLogout(true)}
            style={styles.logoutButton}
            activeOpacity={0.75}
          >
            <Feather name="log-out" size={20} color={colors.error} />
            <Text style={[styles.logoutText, { color: colors.error }]}>
              Logout
            </Text>
          </TouchableOpacity>
        </Card>
      </ScrollView>

      <ConfirmationPopup
        visible={showLogout}
        title="Logout"
        message="Are you sure you want to logout?"
        confirmText="Logout"
        onCancel={() => setShowLogout(false)}
        onConfirm={() => {
          setShowLogout(false);
          handleLogout();
        }}
      />
    </View>
  );
};

interface MenuItemProps {
  icon: string;
  label: string;
  subtitle?: string;
  onPress?: () => void;
  color: string;
  textColor: string;
  subtitleColor: string;
  borderColor: string;
  isLast: boolean;
}

const MenuItem: React.FC<MenuItemProps> = ({
  icon,
  label,
  subtitle,
  onPress,
  color,
  textColor,
  subtitleColor,
  borderColor,
  isLast,
}) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.7}
    style={[
      styles.menuItem,
      !isLast && {
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: borderColor,
      },
    ]}
  >
    <Feather name={icon} size={20} color={color} />

    <View style={styles.menuItemText}>
      <Text style={[styles.menuLabel, { color: textColor }]}>{label}</Text>

      {subtitle ? (
        <Text style={[styles.menuSubtitle, { color: subtitleColor }]}>
          {subtitle}
        </Text>
      ) : null}
    </View>

    <Feather name="chevron-right" size={18} color={subtitleColor} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 28,
    gap: 16,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileInfo: {
    marginLeft: 16,
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontFamily: 'Rubik-Bold',
  },
  profileEmail: {
    fontSize: 13,
    fontFamily: 'Rubik-Regular',
    marginTop: 4,
  },
  menuCard: {
    padding: 0,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  menuItemText: {
    marginLeft: 16,
    flex: 1,
  },
  menuLabel: {
    fontFamily: 'Rubik-Medium',
    fontSize: 15,
  },
  menuSubtitle: {
    fontSize: 12,
    fontFamily: 'Rubik-Regular',
    marginTop: 2,
  },
  logoutCard: {
    padding: 0,
    overflow: 'hidden',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  logoutText: {
    marginLeft: 16,
    fontFamily: 'Rubik-Medium',
    fontSize: 15,
  },
});

export default MenuScreen;
