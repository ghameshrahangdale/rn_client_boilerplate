import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useTheme } from '../context/ThemeContext';
import { withAlpha } from '../utils/color';

interface FallbackScreenProps {
  route?: {
    name?: string;
  };
}

const FallbackScreen: React.FC<FallbackScreenProps> = ({ route }) => {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: withAlpha(colors.error, 0.12) },
        ]}
      >
        <Feather name="alert-circle" size={36} color={colors.error} />
      </View>

      <Text style={[styles.title, { color: colors.text }]}>
        Screen not found
      </Text>

      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        No component linked for tab:{' '}
        <Text style={[styles.routeName, { color: colors.text }]}>
          {route?.name || 'Unknown'}
        </Text>
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: 16,
    fontSize: 18,
    fontFamily: 'Rubik-SemiBold',
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14,
    fontFamily: 'Rubik-Regular',
    textAlign: 'center',
  },
  routeName: {
    fontFamily: 'Rubik-SemiBold',
  },
});

export default FallbackScreen;
