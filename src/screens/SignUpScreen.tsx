import React, { useState } from 'react';
import {
  View,
  TextInput,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  StyleSheet,
  TextInputProps,
} from 'react-native';
import { Screen } from '../ui/Screen';
import { AppText } from '../ui/AppText';
import { Button } from '../ui/Button';
import { useTheme } from '../ThemeContext';
import { useAuth } from '../AuthContext';

const ERROR_COLOR = '#dc2626';

// Something before the @, then a domain with a dot in it (e.g. name@site.com).
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SignUpScreen() {
  const { colors } = useTheme();
  const { signUp } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignUp = async () => {
    if (isSubmitting) return;

    const trimmedEmail = email.trim();
    let nextNameError = '';
    let nextEmailError = '';
    let nextPasswordError = '';
    let nextConfirmError = '';

    const letterCount = (name.match(/[A-Za-z]/g) || []).length;
    if (!name.trim()) {
      nextNameError = 'Name is required.';
    } else if (letterCount < 2) {
      nextNameError = 'Name must contain at least 2 letters.';
    }

    if (!trimmedEmail) {
      nextEmailError = 'Email is required.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextEmailError = 'Enter a valid email, like name@example.com.';
    }

    if (password.length < 6) {
      nextPasswordError = 'Use at least 6 characters.';
    } else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      nextPasswordError = 'Use both letters and numbers.';
    }

    if (confirmPassword !== password) {
      nextConfirmError = 'Passwords do not match.';
    }

    setNameError(nextNameError);
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setConfirmError(nextConfirmError);
    setFormError('');

    if (nextNameError || nextEmailError || nextPasswordError || nextConfirmError) {
      return;
    }

    setIsSubmitting(true);
    try {
      // On success the user is signed in and the navigator switches to the app.
      const created = await signUp(trimmedEmail, password);
      if (!created) {
        setFormError('An account with this email already exists.');
      }
    } catch (error) {
      console.warn('Failed to create account:', error);
      setFormError('Could not create the account. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderField = (
    label: string,
    value: string,
    onChange: (text: string) => void,
    error: string,
    inputProps: TextInputProps,
  ) => (
    <View style={styles.fieldGroup}>
      <AppText variant="body" style={styles.label}>
        {label}
      </AppText>
      <TextInput
        value={value}
        onChangeText={(text) => {
          onChange(text);
          if (formError) setFormError('');
        }}
        placeholderTextColor={colors.mutedText}
        autoCapitalize="none"
        autoCorrect={false}
        style={[
          styles.input,
          {
            backgroundColor: colors.card,
            color: colors.text,
            borderColor: error ? ERROR_COLOR : colors.border,
          },
        ]}
        {...inputProps}
      />
      {error ? (
        <AppText variant="caption" style={styles.errorText}>
          {error}
        </AppText>
      ) : null}
    </View>
  );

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
          <AppText variant="title" style={styles.title}>
            Create your account
          </AppText>

          {renderField(
            'Name',
            name,
            (text) => {
              setName(text);
              if (nameError) setNameError('');
            },
            nameError,
            { placeholder: 'Enter your name', autoCapitalize: 'words' },
          )}

          {renderField(
            'Email',
            email,
            (text) => {
              setEmail(text);
              if (emailError) setEmailError('');
            },
            emailError,
            { placeholder: 'Enter your email', keyboardType: 'email-address' },
          )}

          {renderField(
            'Password',
            password,
            (text) => {
              setPassword(text);
              if (passwordError) setPasswordError('');
            },
            passwordError,
            { placeholder: '6+ characters, letters and numbers', secureTextEntry: true },
          )}

          {renderField(
            'Confirm password',
            confirmPassword,
            (text) => {
              setConfirmPassword(text);
              if (confirmError) setConfirmError('');
            },
            confirmError,
            { placeholder: 'Re-enter your password', secureTextEntry: true },
          )}

          {formError ? (
            <AppText variant="caption" style={styles.formError}>
              {formError}
            </AppText>
          ) : null}

          <Button
            title={isSubmitting ? 'Creating account…' : 'Create account'}
            variant="primary"
            onPress={handleSignUp}
            style={styles.submitButton}
          />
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
  errorText: {
    color: ERROR_COLOR,
    marginTop: 6,
  },
  formError: {
    color: ERROR_COLOR,
    marginBottom: 12,
    fontWeight: '600',
  },
  submitButton: {
    marginTop: 4,
  },
});
