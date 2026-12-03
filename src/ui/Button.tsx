import React from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  StyleProp,
} from 'react-native';
import { AppText } from './AppText';
import { useTheme } from '../ThemeContext';

type ButtonVariant = 'primary' | 'secondary';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  style,
}: ButtonProps) {
  const { colors, isDark } = useTheme();
  const isPrimary = variant === 'primary';

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[
        styles.button,
        isPrimary
          ? { backgroundColor: colors.primary }
          : {
              backgroundColor: isDark ? '#272c36' : '#e5e7eb',
            },
        style,
      ]}
    >
      <AppText
        variant="body"
        style={[
          styles.label,
          {
            color: isPrimary ? colors.primaryText : colors.text,
          },
        ]}
      >
        {title}
      </AppText>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontWeight: '600',
  },
});