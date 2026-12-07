import React from 'react';
import { Text, StyleSheet, TextStyle, StyleProp } from 'react-native';
import { useTheme } from '../ThemeContext';

type TextVariant = 'title' | 'body' | 'caption';

interface AppTextProps {
  children: React.ReactNode;
  variant?: TextVariant;
  style?: StyleProp<TextStyle>;
}

export function AppText({
  children,
  variant = 'body',
  style,
}: AppTextProps) {
  const { colors } = useTheme();

  return (
    <Text
      style={[
        styles.base,
        variant === 'title' && styles.title,
        variant === 'caption' && styles.caption,
        {
          color: variant === 'caption' ? colors.mutedText : colors.text,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    fontSize: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
  },
  caption: {
    fontSize: 13,
  },
});