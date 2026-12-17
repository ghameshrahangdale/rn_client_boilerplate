import React from 'react';
import {
  View,
  Text,
  Image,
  StyleProp,
  ViewStyle,
  StyleSheet,
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';

type AvatarSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';

interface AvatarProps {
  name?: string;
  email?: string;
  imageUrl?: string;
  size?: AvatarSize;
  customSize?: number;
  style?: StyleProp<ViewStyle>;
}

const SIZE_MAP: Record<AvatarSize, number> = {
  sm: 32,
  md: 40,
  lg: 56,
  xl: 72,
  '2xl': 96,
  '3xl': 120,
};

const Avatar: React.FC<AvatarProps> = ({
  name,
  email,
  imageUrl,
  size = 'md',
  customSize,
  style,
}) => {
  const { colors } = useTheme();

  const avatarSize = customSize || SIZE_MAP[size];

  const initial =
    name?.charAt(0)?.toUpperCase() ||
    email?.charAt(0)?.toUpperCase() ||
    'U';

  return (
    <View
      style={[
        styles.container,
        {
          width: avatarSize,
          height: avatarSize,
          borderRadius: avatarSize / 2,
          backgroundColor: colors.primary,
        },
        style,
      ]}
    >
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={{
            width: avatarSize,
            height: avatarSize,
            borderRadius: avatarSize / 2,
          }}
          resizeMode="cover"
        />
      ) : (
        <Text style={[styles.initial, { fontSize: avatarSize / 2.5 }]}>
          {initial}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    color: '#FFFFFF',
    fontFamily: 'Rubik-Bold',
  },
});

export default Avatar;
