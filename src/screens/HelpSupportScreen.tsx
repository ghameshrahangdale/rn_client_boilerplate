import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
  StyleSheet,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useTheme } from '../context/ThemeContext';
import { useAppSelector } from '../store/hooks';
import Header from '../components/ui/Header';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import contactConfig from '../config/contact.config';
import { validateEmail, validateRequired } from '../utils/validation';
import { withAlpha } from '../utils/color';

const HelpSupportScreen: React.FC = () => {
  const { colors } = useTheme();
  const { user } = useAppSelector(state => state.auth);

  const [name, setName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleEmailPress = async () => {
    if (!contactConfig.email) {
      return;
    }
    try {
      await Linking.openURL(`mailto:${contactConfig.email}`);
    } catch {
      Alert.alert('Error', 'Unable to open email app');
    }
  };

  const handleWebsitePress = async () => {
    if (!contactConfig.website) {
      return;
    }
    try {
      await Linking.openURL(contactConfig.website);
    } catch {
      Alert.alert('Error', 'Unable to open website');
    }
  };

  const handleSubmitQuery = () => {
    const nextErrors: Record<string, string> = {};
    const nameErr = validateRequired(name, 'Your name');
    const emailErr = validateEmail(email);
    const msgErr = validateRequired(message, 'Message');

    if (nameErr) {
      nextErrors.name = nameErr;
    }
    if (emailErr) {
      nextErrors.email = emailErr;
    }
    if (msgErr) {
      nextErrors.message = msgErr;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    Alert.alert('Submitted', 'Your query has been submitted successfully');
    setMessage('');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Help & Support"
        avatarName={user?.displayName || undefined}
        avatarEmail={user?.email || undefined}
        avatarImageUrl={user?.photoURL || undefined}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {contactConfig.email ||
        contactConfig.website ||
        contactConfig.phone ||
        contactConfig.address ? (
          <Card style={styles.contactCard}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Contact {contactConfig.brandName}
            </Text>

            {contactConfig.email ? (
              <ContactRow
                icon="mail"
                label="Email"
                value={contactConfig.email}
                color={colors.primary}
                textColor={colors.text}
                labelColor={colors.textSecondary}
                borderColor={colors.border}
                onPress={handleEmailPress}
              />
            ) : null}

            {contactConfig.website ? (
              <ContactRow
                icon="globe"
                label="Website"
                value={contactConfig.website}
                color={colors.primary}
                textColor={colors.text}
                labelColor={colors.textSecondary}
                borderColor={colors.border}
                onPress={handleWebsitePress}
              />
            ) : null}

            {contactConfig.phone ? (
              <ContactRow
                icon="phone"
                label="Mobile"
                value={contactConfig.phone}
                color={colors.primary}
                textColor={colors.text}
                labelColor={colors.textSecondary}
                borderColor={colors.border}
              />
            ) : null}

            {contactConfig.address ? (
              <ContactRow
                icon="map-pin"
                label="Address"
                value={contactConfig.address}
                color={colors.primary}
                textColor={colors.text}
                labelColor={colors.textSecondary}
                borderColor={colors.border}
                isLast
              />
            ) : null}
          </Card>
        ) : null}

        <Card>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Submit a Query
          </Text>

          <Input
            label="Your Name"
            value={name}
            onChangeText={value => {
              setName(value);
              if (errors.name) {
                setErrors(prev => ({ ...prev, name: '' }));
              }
            }}
            placeholder="Enter your full name"
            autoCapitalize="words"
            error={errors.name}
          />

          <Input
            label="Your Email"
            value={email}
            onChangeText={value => {
              setEmail(value);
              if (errors.email) {
                setErrors(prev => ({ ...prev, email: '' }));
              }
            }}
            placeholder="Enter your email"
            keyboardType="email-address"
            error={errors.email}
          />

          <Input
            label="Message"
            value={message}
            onChangeText={value => {
              setMessage(value);
              if (errors.message) {
                setErrors(prev => ({ ...prev, message: '' }));
              }
            }}
            placeholder="Describe your issue"
            multiline
            numberOfLines={4}
            error={errors.message}
          />

          <Button title="Submit Query" onPress={handleSubmitQuery} fullWidth />
        </Card>
      </ScrollView>
    </View>
  );
};

interface ContactRowProps {
  icon: string;
  label: string;
  value: string;
  color: string;
  textColor: string;
  labelColor: string;
  borderColor: string;
  onPress?: () => void;
  isLast?: boolean;
}

const ContactRow: React.FC<ContactRowProps> = ({
  icon,
  label,
  value,
  color,
  textColor,
  labelColor,
  borderColor,
  onPress,
  isLast = false,
}) => {
  const Wrapper = onPress ? TouchableOpacity : View;

  return (
    <Wrapper
      onPress={onPress}
      activeOpacity={0.7}
      style={[
        styles.contactRow,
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

      <View style={styles.rowText}>
        <Text style={[styles.rowLabel, { color: labelColor }]}>{label}</Text>
        <Text
          style={[
            styles.rowValue,
            { color: onPress ? color : textColor },
          ]}
        >
          {value}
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
  contactCard: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Rubik-Bold',
    marginBottom: 16,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
  rowText: {
    flex: 1,
  },
  rowLabel: {
    fontSize: 13,
    fontFamily: 'Rubik-Regular',
  },
  rowValue: {
    fontFamily: 'Rubik-Medium',
    marginTop: 2,
    fontSize: 14,
  },
});

export default HelpSupportScreen;
