import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const SETTINGS_STORAGE_KEY = '@app_settings_v1';

export interface ThemeColors {
  background: string;
  card: string;
  text: string;
  mutedText: string;
  border: string;
  primary: string;
  primaryText: string;
  tabBarBackground: string;
  tabBarInactive: string;
}

export const LIGHT_COLORS: ThemeColors = {
  background: '#ffffff',
  card: '#ffffff',
  text: '#111827',
  mutedText: '#6b7280',
  border: '#e5e7eb',
  primary: '#1976d2',
  primaryText: '#ffffff',
  tabBarBackground: '#ffffff',
  tabBarInactive: '#6b7280',
};

export const DARK_COLORS: ThemeColors = {
  background: '#0f1115',
  card: '#1e222a',
  text: '#f9fafb',
  mutedText: '#9ca3af',
  border: '#2d333b',
  primary: '#1976d2',
  primaryText: '#ffffff',
  tabBarBackground: '#16191f',
  tabBarInactive: '#9ca3af',
};

interface ThemeContextValue {
  isDark: boolean;
  colors: ThemeColors;
  isThemeLoaded: boolean;
  refreshTheme: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue>({
  isDark: false,
  colors: LIGHT_COLORS,
  isThemeLoaded: false,
  refreshTheme: async () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(false);
  const [isThemeLoaded, setIsThemeLoaded] = useState(false);

  const refreshTheme = useCallback(async () => {
    try {
      const saved = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setIsDark(Boolean(parsed.darkMode));
      } else {
        setIsDark(false);
      }
    } catch (error) {
      console.error('Failed to load theme from AsyncStorage:', error);
    } finally {
      setIsThemeLoaded(true);
    }
  }, []);

  useEffect(() => {
    refreshTheme();
  }, [refreshTheme]);

  const colors = isDark ? DARK_COLORS : LIGHT_COLORS;

  return (
    <ThemeContext.Provider
      value={{ isDark, colors, isThemeLoaded, refreshTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}