import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

interface LoaderProps {
  size?: 'small' | 'large';
  color?: string;
  fullScreen?: boolean;
}

const Loader: React.FC<LoaderProps> = ({
  size = 'large',
  color,
  fullScreen = false,
}) => {
  const { colors } = useTheme();

  return (
    <View
      style={
        fullScreen
          ? [styles.fullScreen, { backgroundColor: colors.background }]
          : styles.inline
      }
    >
      <ActivityIndicator size={size} color={color || colors.primary} />
    </View>
  );
};

const styles = StyleSheet.create({
  fullScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inline: {
    paddingVertical: 32,
  },
});

export default Loader;