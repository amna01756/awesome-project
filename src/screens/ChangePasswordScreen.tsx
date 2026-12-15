import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  StyleSheet,
} from 'react-native';
import { Screen } from '../ui/Screen';
import { AppText } from '../ui/AppText';
import { Button } from '../ui/Button';
import { useTheme } from '../ThemeContext';
import { useAuth } from '../AuthContext';

const ERROR_COLOR = '#dc2626';
const SUCCESS_COLOR = '#16a34a';

function hasNumber(value: string): boolean {
  return /\d/.test(value);
}

export function ChangePasswordScreen() {
  const { colors, isDark } = useTheme();
  const { changePassword } = useAuth();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [currentError, setCurrentError] = useState('');
  const [newError, setNewError] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (isSaving) return;

    setSuccessMessage('');

    let nextCurrentError = '';
    if (!currentPassword) {
      nextCurrentError = 'Current password is required.';
    }

    let nextNewError = '';
    if (!newPassword) {
      nextNewError = 'New password is required.';
    } else if (newPassword.length < 6) {
      nextNewError = 'Use at least 6 characters.';
    } else if (!hasNumber(newPassword)) {
      nextNewError = 'Include at least one number.';
    } else if (currentPassword && newPassword === currentPassword) {
      nextNewError = 'Choose a different password.';
    }

    let nextConfirmError = '';
    if (!confirmNewPassword) {
      nextConfirmError = 'Confirm your password.';
    } else if (confirmNewPassword !== newPassword) {
      nextConfirmError = 'Passwords do not match.';
    }

    setCurrentError(nextCurrentError);
    setNewError(nextNewError);
    setConfirmError(nextConfirmError);

    if (nextCurrentError || nextNewError || nextConfirmError) {
      return;
    }

    setIsSaving(true);
    try {
      const result = await changePassword(currentPassword, newPassword);
      if (!result.ok) {
        setCurrentError(result.error || 'Current password is wrong.');
        return;
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setSuccessMessage('Password updated');
    } finally {
      setIsSaving(false);
    }
  };

  const toggleColor = isDark ? '#60a5fa' : colors.primary;

  return (
    <Screen>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.formContainer}>
            <View style={styles.fieldGroup}>
              <AppText variant="body" style={styles.label}>
                Current password
              </AppText>
              <View
                style={[
                  styles.passwordWrapper,
                  {
                    backgroundColor: colors.card,
                    borderColor: currentError ? ERROR_COLOR : colors.border,
                  },
                ]}
              >
                <TextInput
                  value={currentPassword}
                  onChangeText={(text) => {
                    setCurrentPassword(text);
                    if (currentError) setCurrentError('');
                    if (successMessage) setSuccessMessage('');
                  }}
                  placeholder="Enter current password"
                  placeholderTextColor={colors.mutedText}
                  secureTextEntry={!showCurrent}
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={[styles.passwordInput, { color: colors.text }]}
                />
                <TouchableOpacity
                  onPress={() => setShowCurrent((prev) => !prev)}
                  style={styles.showButton}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <AppText
                    variant="caption"
                    style={[styles.showText, { color: toggleColor }]}
                  >
                    {showCurrent ? 'Hide' : 'Show'}
                  </AppText>
                </TouchableOpacity>
              </View>
              {currentError ? (
                <AppText variant="caption" style={styles.errorText}>
                  {currentError}
                </AppText>
              ) : null}
            </View>

            <View style={styles.fieldGroup}>
              <AppText variant="body" style={styles.label}>
                New password
              </AppText>
              <View
                style={[
                  styles.passwordWrapper,
                  {
                    backgroundColor: colors.card,
                    borderColor: newError ? ERROR_COLOR : colors.border,
                  },
                ]}
              >
                <TextInput
                  value={newPassword}
                  onChangeText={(text) => {
                    setNewPassword(text);
                    if (newError) setNewError('');
                    if (successMessage) setSuccessMessage('');
                  }}
                  placeholder="Enter new password"
                  placeholderTextColor={colors.mutedText}
                  secureTextEntry={!showNew}
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={[styles.passwordInput, { color: colors.text }]}
                />
                <TouchableOpacity
                  onPress={() => setShowNew((prev) => !prev)}
                  style={styles.showButton}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <AppText
                    variant="caption"
                    style={[styles.showText, { color: toggleColor }]}
                  >
                    {showNew ? 'Hide' : 'Show'}
                  </AppText>
                </TouchableOpacity>
              </View>
              {newError ? (
                <AppText variant="caption" style={styles.errorText}>
                  {newError}
                </AppText>
              ) : null}
            </View>

            <View style={styles.fieldGroup}>
              <AppText variant="body" style={styles.label}>
                Confirm new password
              </AppText>
              <View
                style={[
                  styles.passwordWrapper,
                  {
                    backgroundColor: colors.card,
                    borderColor: confirmError ? ERROR_COLOR : colors.border,
                  },
                ]}
              >
                <TextInput
                  value={confirmNewPassword}
                  onChangeText={(text) => {
                    setConfirmNewPassword(text);
                    if (confirmError) setConfirmError('');
                    if (successMessage) setSuccessMessage('');
                  }}
                  placeholder="Confirm new password"
                  placeholderTextColor={colors.mutedText}
                  secureTextEntry={!showConfirm}
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={[styles.passwordInput, { color: colors.text }]}
                />
                <TouchableOpacity
                  onPress={() => setShowConfirm((prev) => !prev)}
                  style={styles.showButton}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <AppText
                    variant="caption"
                    style={[styles.showText, { color: toggleColor }]}
                  >
                    {showConfirm ? 'Hide' : 'Show'}
                  </AppText>
                </TouchableOpacity>
              </View>
              {confirmError ? (
                <AppText variant="caption" style={styles.errorText}>
                  {confirmError}
                </AppText>
              ) : null}
            </View>

            {successMessage ? (
              <AppText variant="body" style={styles.successText}>
                {successMessage}
              </AppText>
            ) : null}

            <Button
              title="Save"
              variant="primary"
              onPress={handleSave}
              style={styles.saveButton}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingVertical: 16,
  },
  formContainer: {
    width: '100%',
  },
  fieldGroup: {
    marginBottom: 16,
  },
  label: {
    fontWeight: '600',
    marginBottom: 8,
  },
  passwordWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
  },
  showButton: {
    paddingLeft: 12,
  },
  showText: {
    fontWeight: '600',
  },
  errorText: {
    color: ERROR_COLOR,
    marginTop: 6,
  },
  successText: {
    color: SUCCESS_COLOR,
    fontWeight: '600',
    marginBottom: 12,
  },
  saveButton: {
    marginTop: 4,
  },
});