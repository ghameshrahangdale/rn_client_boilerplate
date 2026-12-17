import React from 'react';
import { View, Text, ScrollView, Alert, Linking, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useAppSelector } from '../store/hooks';
import Header from '../components/ui/Header';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import legalConfig from '../config/legal.config';

const DocumentationScreen: React.FC = () => {
  const { colors } = useTheme();
  const { user } = useAppSelector(state => state.auth);

  const handleOpenDocs = async () => {
    if (!legalConfig.documentation.link) {
      return;
    }
    try {
      await Linking.openURL(legalConfig.documentation.link);
    } catch {
      Alert.alert('Error', 'Unable to open documentation link');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Documentation"
        avatarName={user?.displayName || undefined}
        avatarEmail={user?.email || undefined}
        avatarImageUrl={user?.photoURL || undefined}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card>
          <Text style={[styles.title, { color: colors.text }]}>
            {legalConfig.documentation.title}
          </Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            {legalConfig.documentation.description}
          </Text>

          {legalConfig.documentation.link ? (
            <Button
              title={legalConfig.documentation.buttonText || 'Open Docs'}
              onPress={handleOpenDocs}
              style={styles.button}
            />
          ) : null}
        </Card>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
  },
  title: {
    fontSize: 16,
    fontFamily: 'Rubik-Bold',
    marginBottom: 16,
  },
  description: {
    fontSize: 14,
    fontFamily: 'Rubik-Regular',
    lineHeight: 22,
    marginBottom: 24,
  },
  button: {
    marginTop: 4,
  },
});

export default DocumentationScreen;
