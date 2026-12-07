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

interface LoginScreenProps {
  onLoginSuccess: () => void;
}

const VALID_EMAIL = 'amna@example.com';
const VALID_PASSWORD = 'secret1';
const ERROR_COLOR = '#dc2626';

export function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const { colors, isDark } = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [authError, setAuthError] = useState('');

  const handleSignIn = () => {
    const trimmedEmail = email.trim();
    let nextEmailError = '';
    let nextPasswordError = '';

    if (!trimmedEmail) {
      nextEmailError = 'Email is required.';
    } else if (!trimmedEmail.includes('@')) {
      nextEmailError = 'Enter a valid email.';
    }

    if (password.length < 6) {
      nextPasswordError = 'Use at least 6 characters.';
    }

    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setAuthError('');

    if (nextEmailError || nextPasswordError) {
      return;
    }

    if (
      trimmedEmail.toLowerCase() === VALID_EMAIL &&
      password === VALID_PASSWORD
    ) {
      onLoginSuccess();
    } else {
      setAuthError('Wrong email or password');
    }
  };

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
              Welcome back
            </AppText>

            <View style={styles.fieldGroup}>
              <AppText variant="body" style={styles.label}>
                Email
              </AppText>
              <TextInput
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (emailError) setEmailError('');
                  if (authError) setAuthError('');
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
                    if (authError) setAuthError('');
                  }}
                  placeholder="Enter your password"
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
                    style={[
                      styles.showText,
                      { color: isDark ? '#60a5fa' : colors.primary },
                    ]}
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

            {authError ? (
              <AppText variant="caption" style={styles.authError}>
                {authError}
              </AppText>
            ) : null}

            <Button
              title="Sign in"
              variant="primary"
              onPress={handleSignIn}
              style={styles.signInButton}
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
  authError: {
    color: ERROR_COLOR,
    marginBottom: 12,
    fontWeight: '600',
  },
  signInButton: {
    marginTop: 4,
  },
});