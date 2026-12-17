import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import { useTheme } from '../context/ThemeContext';
import { TAB_CONFIG } from '../config/tabs.config';
import { SCREEN_MAP } from '../config/screenMap';
import { logger } from '../utils/logger';
import { AppTabParamList } from './types';

export type { AppTabParamList };

const Tab = createBottomTabNavigator<AppTabParamList>();

const renderTabIcon =
  (iconName: string) =>
  ({ color, size }: { color: string; size: number }) =>
    <Feather name={iconName} size={size} color={color} />;

const AppNavigator: React.FC = () => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const getScreenComponent = (componentName: keyof typeof SCREEN_MAP) => {
    const Screen = SCREEN_MAP[componentName];

    if (!Screen) {
      logger.warn(`Screen "${componentName}" is not registered in SCREEN_MAP`);
      return SCREEN_MAP.FallbackScreen;
    }

    return Screen;
  };

  const bottomPadding = Math.max(insets.bottom, 8);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => {
        const tab = TAB_CONFIG.find(t => t.name === route.name);

        return {
          tabBarIcon: renderTabIcon(tab?.icon || 'circle'),
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          headerShown: false,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            height: 56 + bottomPadding,
            paddingBottom: bottomPadding,
            paddingTop: 6,
          },
          tabBarLabelStyle: {
            fontFamily: 'Rubik-Medium',
            fontSize: 12,
          },
        };
      }}
    >
      {TAB_CONFIG.map(tab => (
        <Tab.Screen
          key={tab.name}
          name={tab.name}
          component={getScreenComponent(tab.component)}
          options={{ tabBarLabel: tab.label }}
        />
      ))}
    </Tab.Navigator>
  );
};

export default AppNavigator;
