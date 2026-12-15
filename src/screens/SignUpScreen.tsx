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
import { useNavigation } from '@react-navigation/native';
import { Screen } from '../ui/Screen';
import { AppText } from '../ui/AppText';
import { Button } from '../ui/Button';
import { useTheme } from '../ThemeContext';
import { useAuth } from '../AuthContext';

const ERROR_COLOR = '#dc2626';

function isValidEmailFormat(email: string): boolean {
  const atIndex = email.indexOf('@');
  if (atIndex <= 0) {
    return false;
  }
  const afterAt = email.slice(atIndex + 1);
  return (
    afterAt.includes('.') &&
    !afterAt.startsWith('.') &&
    !afterAt.endsWith('.')
  );
}

function hasNumber(value: string): boolean {
  return /\d/.test(value);
}

export function SignUpScreen() {
  const navigation = useNavigation<any>();
  const { colors, isDark } = useTheme();
  const { createAccount } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreateAccount = async () => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const normalizedEmail = trimmedEmail.toLowerCase();

    let nextNameError = '';
    if (!trimmedName) {
      nextNameError = 'Name is required.';
    } else if (trimmedName.length < 2) {
      nextNameError = 'Use at least 2 letters.';
    }

    let nextEmailError = '';
    if (!trimmedEmail) {
      nextEmailError = 'Email is required.';
    } else if (!isValidEmailFormat(trimmedEmail)) {
      nextEmailError = 'Enter a valid email.';
    }

    let nextPasswordError = '';
    if (!password) {
      nextPasswordError = 'Password is required.';
    } else if (password.length < 6) {
      nextPasswordError = 'Use at least 6 characters.';
    } else if (!hasNumber(password)) {
      nextPasswordError = 'Include at least one number.';
    }

    let nextConfirmError = '';
    if (!confirmPassword) {
      nextConfirmError = 'Confirm your password.';
    } else if (confirmPassword !== password) {
      nextConfirmError = 'Passwords do not match.';
    }

    setNameError(nextNameError);
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setConfirmError(nextConfirmError);

    if (
      nextNameError ||
      nextEmailError ||
      nextPasswordError ||
      nextConfirmError
    ) {
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await createAccount(
        trimmedName,
        normalizedEmail,
        password,
        true
      );
      if (!result.ok && result.error) {
        setEmailError(result.error);
      }
    } finally {
      setIsSubmitting(false);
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
            <AppText variant="title" style={styles.title}>
              Create account
            </AppText>

            <View style={styles.fieldGroup}>
              <AppText variant="body" style={styles.label}>
                Name
              </AppText>
              <TextInput
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  if (nameError) setNameError('');
                }}
                placeholder="Enter your name"
                placeholderTextColor={colors.mutedText}
                autoCapitalize="words"
                autoCorrect={false}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.card,
                    color: colors.text,
                    borderColor: nameError ? ERROR_COLOR : colors.border,
                  },
                ]}
              />
              {nameError ? (
                <AppText variant="caption" style={styles.errorText}>
                  {nameError}
                </AppText>
              ) : null}
            </View>

            <View style={styles.fieldGroup}>
              <AppText variant="body" style={styles.label}>
                Email
              </AppText>
              <TextInput
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (emailError) setEmailError('');
                }}
                placeholder="Enter your email"
                placeholderTextColor={colors.mutedText}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.card,
                    color: colors.text,
                    borderColor: emailError ? ERROR_COLOR : colors.border,
                  },
                ]}
              />
              {emailError ? (
                <AppText variant="caption" style={styles.errorText}>
                  {emailError}
                </AppText>
              ) : null}
            </View>

            <View style={styles.fieldGroup}>
              <AppText variant="body" style={styles.label}>
                Password
              </AppText>
              <View
                style={[
                  styles.passwordWrapper,
                  {
                    backgroundColor: colors.card,
                    borderColor: passwordError ? ERROR_COLOR : colors.border,
                  },
                ]}
              >
                <TextInput
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    if (passwordError) setPasswordError('');
                  }}
                  placeholder="Create a password"
                  placeholderTextColor={colors.mutedText}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={[styles.passwordInput, { color: colors.text }]}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword((prev) => !prev)}
                  style={styles.showButton}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <AppText
                    variant="caption"
                    style={[styles.showText, { color: toggleColor }]}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </AppText>
                </TouchableOpacity>
              </View>
              {passwordError ? (
                <AppText variant="caption" style={styles.errorText}>
                  {passwordError}
                </AppText>
              ) : null}
            </View>

            <View style={styles.fieldGroup}>
              <AppText variant="body" style={styles.label}>
                Confirm password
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
                  value={confirmPassword}
                  onChangeText={(text) => {
                    setConfirmPassword(text);
                    if (confirmError) setConfirmError('');
                  }}
                  placeholder="Confirm your password"
                  placeholderTextColor={colors.mutedText}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={[styles.passwordInput, { color: colors.text }]}
                />
                <TouchableOpacity
                  onPress={() => setShowConfirmPassword((prev) => !prev)}
                  style={styles.showButton}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <AppText
                    variant="caption"
                    style={[styles.showText, { color: toggleColor }]}
                  >
                    {showConfirmPassword ? 'Hide' : 'Show'}
                  </AppText>
                </TouchableOpacity>
              </View>
              {confirmError ? (
                <AppText variant="caption" style={styles.errorText}>
                  {confirmError}
                </AppText>
              ) : null}
            </View>

            <Button
              title="Create account"
              variant="primary"
              onPress={() => {
                if (!isSubmitting) {
                  void handleCreateAccount();
                }
              }}
              style={styles.submitButton}
            />

            <Button
              title="Back to sign in"
              variant="secondary"
              onPress={() => navigation.goBack()}
              style={styles.backButton}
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
    justifyContent: 'center',
    paddingVertical: 24,
  },
  formContainer: {
    width: '100%',
  },
  title: {
    marginBottom: 24,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  label: {
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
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
  submitButton: {
    marginTop: 8,
  },
  backButton: {
    marginTop: 12,
  },
});