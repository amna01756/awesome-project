import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AUTH_EMAIL_KEY = '@signed_in_email';

const ACCOUNTS_KEY = '@accounts';

// Demo account that always works. Accounts created on the sign-up screen are
// stored on the device only; replace this with a real auth backend before release.
const DEMO_ACCOUNTS: Record<string, string> = {
  'amna@example.com': 'secret1',
};

async function loadAccounts(): Promise<Record<string, string>> {
  const raw = await AsyncStorage.getItem(ACCOUNTS_KEY);
  return { ...DEMO_ACCOUNTS, ...(raw ? JSON.parse(raw) : {}) };
}

interface AuthContextType {
  userEmail: string | null;
  isAuthLoading: boolean;
  signIn: (
    email: string,
    password: string,
    rememberMe: boolean,
  ) => Promise<boolean>;
  signUp: (email: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  useEffect(() => {
    const loadSavedEmail = async () => {
      try {
        const savedEmail = await AsyncStorage.getItem(AUTH_EMAIL_KEY);
        if (savedEmail) {
          setUserEmail(savedEmail);
        }
      } catch (error) {
        console.warn('Failed to load saved email:', error);
      } finally {
        setIsAuthLoading(false);
      }
    };

    loadSavedEmail();
  }, []);

  const signIn = async (
    email: string,
    password: string,
    rememberMe: boolean,
  ): Promise<boolean> => {
    const normalizedEmail = email.trim().toLowerCase();
    const accounts = await loadAccounts();
    if (accounts[normalizedEmail] !== password) {
      return false;
    }
    email = normalizedEmail;

    if (rememberMe) {
      await AsyncStorage.setItem(AUTH_EMAIL_KEY, email);
    } else {
      await AsyncStorage.removeItem(AUTH_EMAIL_KEY);
    }
    setUserEmail(email);
    return true;
  };

  // Returns false if an account with this email already exists.
  const signUp = async (email: string, password: string): Promise<boolean> => {
    const normalizedEmail = email.trim().toLowerCase();
    const accounts = await loadAccounts();
    if (accounts[normalizedEmail] !== undefined) {
      return false;
    }

    const raw = await AsyncStorage.getItem(ACCOUNTS_KEY);
    const stored = raw ? JSON.parse(raw) : {};
    stored[normalizedEmail] = password;
    await AsyncStorage.setItem(ACCOUNTS_KEY, JSON.stringify(stored));

    await AsyncStorage.setItem(AUTH_EMAIL_KEY, normalizedEmail);
    setUserEmail(normalizedEmail);
    return true;
  };

  const signOut = async () => {
    await AsyncStorage.removeItem(AUTH_EMAIL_KEY);
    setUserEmail(null);
  };

  return (
    <AuthContext.Provider
      value={{ userEmail, isAuthLoading, signIn, signUp, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}