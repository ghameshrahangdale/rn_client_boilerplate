import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import auth from '@react-native-firebase/auth';
import Toast from 'react-native-toast-message';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { useTheme } from '../context/ThemeContext';
import { setUser } from '../store/slices/authSlice';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Loader from '../components/ui/Loader';
import Avatar from '../components/ui/Avatar';
import Header from '../components/ui/Header';
import Card from '../components/ui/Card';
import { validateRequired } from '../utils/validation';

const ProfileScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(state => state.auth);
  const { colors } = useTheme();

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [photoURL, setPhotoURL] = useState(user?.photoURL || '');
  const [nameError, setNameError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || '');
      setPhotoURL(user.photoURL || '');
    }
  }, [user]);

  const handleSaveProfile = async () => {
    const nextNameError = validateRequired(displayName, 'Display name');
    setNameError(nextNameError);
    if (nextNameError) {
      return;
    }

    const currentUser = auth().currentUser;
    if (!currentUser) {
      return;
    }

    try {
      setIsLoading(true);

      await currentUser.updateProfile({
        displayName: displayName.trim(),
        photoURL: photoURL.trim() || null,
      });

      await currentUser.reload();

      const refreshedUser = auth().currentUser;

      if (refreshedUser) {
        dispatch(
          setUser({
            uid: refreshedUser.uid,
            email: refreshedUser.email,
            displayName: refreshedUser.displayName,
            photoURL: refreshedUser.photoURL,
            phoneNumber: refreshedUser.phoneNumber,
            emailVerified: refreshedUser.emailVerified,
          }),
        );
      }

      Toast.show({
        type: 'success',
        text1: 'Profile Updated',
        text2: 'Your profile was updated successfully',
      });

      setIsEditing(false);
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Update Failed',
        text2: error?.message || 'Failed to update profile',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setNameError('');
    setDisplayName(user?.displayName || '');
    setPhotoURL(user?.photoURL || '');
  };

  if (!user) {
    return <Loader fullScreen />;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Profile"
        avatarName={user.displayName || undefined}
        avatarEmail={user.email || undefined}
        avatarImageUrl={photoURL || user.photoURL || undefined}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.avatarSection}>
          <Avatar
            name={user.displayName || undefined}
            email={user.email || undefined}
            imageUrl={photoURL || user.photoURL || undefined}
            size="3xl"
          />

          {!isEditing ? (
            <TouchableOpacity onPress={() => setIsEditing(true)}>
              <Text style={[styles.editLink, { color: colors.primary }]}>
                Edit Profile
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <Card style={styles.card}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Personal Information
          </Text>

          {isEditing ? (
            <>
              <Input
                label="Display Name"
                value={displayName}
                onChangeText={value => {
                  setDisplayName(value);
                  if (nameError) {
                    setNameError('');
                  }
                }}
                placeholder="Enter your name"
                autoCapitalize="words"
                error={nameError}
              />
              <Input
                label="Profile Photo URL"
                value={photoURL}
                onChangeText={setPhotoURL}
                placeholder="Enter photo URL"
              />
              <Text style={[styles.note, { color: colors.textMuted }]}>
                Note: Phone numbers cannot be updated here. Use the phone
                authentication flow to change your phone number.
              </Text>
            </>
          ) : (
            <>
              <InfoRow
                label="Name"
                value={user.displayName || 'Not set'}
                labelColor={colors.textSecondary}
                valueColor={colors.text}
                borderColor={colors.border}
              />
              <InfoRow
                label="Email"
                value={user.email || 'Not set'}
                labelColor={colors.textSecondary}
                valueColor={colors.text}
                borderColor={colors.border}
              />
              {user.phoneNumber ? (
                <InfoRow
                  label="Phone"
                  value={user.phoneNumber}
                  labelColor={colors.textSecondary}
                  valueColor={colors.text}
                  borderColor={colors.border}
                />
              ) : null}
              <InfoRow
                label="Email Verified"
                value={user.emailVerified ? 'Verified' : 'Not Verified'}
                labelColor={colors.textSecondary}
                valueColor={user.emailVerified ? colors.success : colors.error}
                borderColor={colors.border}
                isLast
              />
            </>
          )}
        </Card>

        {isEditing ? (
          <View style={styles.actionsRow}>
            <Button
              title="Cancel"
              variant="outline"
              style={styles.flexButton}
              onPress={handleCancelEdit}
            />
            <Button
              title="Save Changes"
              style={styles.flexButton}
              loading={isLoading}
              onPress={handleSaveProfile}
            />
          </View>
        ) : (
          <Button
            title="Edit Profile"
            variant="outline"
            onPress={() => setIsEditing(true)}
          />
        )}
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 28,
  },
  editLink: {
    fontFamily: 'Rubik-Medium',
    marginTop: 12,
    fontSize: 15,
  },
  card: {
    marginBottom: 24,
  },
  cardTitle: {
    fontSize: 16,
    fontFamily: 'Rubik-Bold',
    marginBottom: 16,
  },
  note: {
    fontSize: 12,
    fontFamily: 'Rubik-Regular',
    marginTop: 4,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  infoLabel: {
    fontFamily: 'Rubik-Regular',
    marginRight: 12,
  },
  infoValue: {
    fontFamily: 'Rubik-Medium',
    flexShrink: 1,
    textAlign: 'right',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 16,
  },
  flexButton: {
    flex: 1,
  },
});

export default ProfileScreen;