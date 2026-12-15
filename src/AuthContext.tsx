import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AUTH_EMAIL_KEY = '@signed_in_email';
const AUTH_NAME_KEY = '@signed_in_name';
const ACCOUNTS_KEY = '@registered_accounts';

export interface StoredAccount {
  name: string;
  email: string;
  password: string;
}

const DEFAULT_ACCOUNT: StoredAccount = {
  name: 'Amna Mushtaq',
  email: 'amna@example.com',
  password: 'secret1',
};

interface AuthContextType {
  userEmail: string | null;
  userName: string | null;
  isAuthLoading: boolean;
  signIn: (
    email: string,
    password: string,
    rememberMe: boolean
  ) => Promise<boolean>;
  createAccount: (
    name: string,
    email: string,
    password: string,
    rememberMe?: boolean
  ) => Promise<{ ok: boolean; error?: string }>;
  changePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<StoredAccount[]>([DEFAULT_ACCOUNT]);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  useEffect(() => {
    const loadAuthState = async () => {
      try {
        const [savedEmail, savedName, savedAccountsJson] = await Promise.all([
          AsyncStorage.getItem(AUTH_EMAIL_KEY),
          AsyncStorage.getItem(AUTH_NAME_KEY),
          AsyncStorage.getItem(ACCOUNTS_KEY),
        ]);

        let loadedAccounts: StoredAccount[] = [DEFAULT_ACCOUNT];
        if (savedAccountsJson) {
          const parsed: StoredAccount[] = JSON.parse(savedAccountsJson);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const hasDefault = parsed.some(
              (acc) => acc.email.toLowerCase() === DEFAULT_ACCOUNT.email
            );
            loadedAccounts = hasDefault ? parsed : [DEFAULT_ACCOUNT, ...parsed];
          }
        }
        setAccounts(loadedAccounts);

        if (savedEmail) {
          const normalized = savedEmail.trim().toLowerCase();
          const matched = loadedAccounts.find(
            (acc) => acc.email.toLowerCase() === normalized
          );
          setUserEmail(normalized);
          setUserName(
            matched?.name ||
              savedName ||
              (normalized === DEFAULT_ACCOUNT.email ? 'Amna Mushtaq' : '')
          );
        }
      } catch (error) {
        console.warn('Failed to load auth state:', error);
      } finally {
        setIsAuthLoading(false);
      }
    };

    loadAuthState();
  }, []);

  const signIn = async (
    email: string,
    password: string,
    rememberMe: boolean
  ): Promise<boolean> => {
    const normalizedEmail = email.trim().toLowerCase();
    const matched = accounts.find(
      (acc) =>
        acc.email.toLowerCase() === normalizedEmail && acc.password === password
    );

    if (!matched) {
      return false;
    }

    if (rememberMe) {
      await AsyncStorage.setItem(AUTH_EMAIL_KEY, matched.email);
      await AsyncStorage.setItem(AUTH_NAME_KEY, matched.name);
    } else {
      await AsyncStorage.removeItem(AUTH_EMAIL_KEY);
      await AsyncStorage.removeItem(AUTH_NAME_KEY);
    }

    setUserEmail(matched.email);
    setUserName(matched.name);
    return true;
  };

  const createAccount = async (
    rawName: string,
    rawEmail: string,
    password: string,
    rememberMe = true
  ): Promise<{ ok: boolean; error?: string }> => {
    const cleanName = rawName.trim();
    const cleanEmail = rawEmail.trim().toLowerCase();

    const alreadyExists = accounts.some(
      (acc) => acc.email.toLowerCase() === cleanEmail
    );
    if (alreadyExists) {
      return { ok: false, error: 'An account with this email already exists.' };
    }

    const newAccount: StoredAccount = {
      name: cleanName,
      email: cleanEmail,
      password,
    };

    const updatedAccounts = [...accounts, newAccount];
    await AsyncStorage.setItem(ACCOUNTS_KEY, JSON.stringify(updatedAccounts));
    setAccounts(updatedAccounts);

    if (rememberMe) {
      await AsyncStorage.setItem(AUTH_EMAIL_KEY, newAccount.email);
      await AsyncStorage.setItem(AUTH_NAME_KEY, newAccount.name);
    } else {
      await AsyncStorage.removeItem(AUTH_EMAIL_KEY);
      await AsyncStorage.removeItem(AUTH_NAME_KEY);
    }

    setUserEmail(newAccount.email);
    setUserName(newAccount.name);
    return { ok: true };
  };

  const changePassword = async (
    currentPassword: string,
    newPassword: string
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!userEmail) {
      return { ok: false, error: 'No active account.' };
    }

    const normalizedEmail = userEmail.trim().toLowerCase();
    const currentAccount = accounts.find(
      (acc) => acc.email.toLowerCase() === normalizedEmail
    );

    if (!currentAccount || currentAccount.password !== currentPassword) {
      return { ok: false, error: 'Current password is wrong.' };
    }

    const updatedAccounts = accounts.map((acc) =>
      acc.email.toLowerCase() === normalizedEmail
        ? { ...acc, password: newPassword }
        : acc
    );

    await AsyncStorage.setItem(ACCOUNTS_KEY, JSON.stringify(updatedAccounts));
    setAccounts(updatedAccounts);
    return { ok: true };
  };

  const signOut = async () => {
    await AsyncStorage.removeItem(AUTH_EMAIL_KEY);
    await AsyncStorage.removeItem(AUTH_NAME_KEY);
    setUserEmail(null);
    setUserName(null);
  };

  return (
    <AuthContext.Provider
      value={{
        userEmail,
        userName,
        isAuthLoading,
        signIn,
        createAccount,
        changePassword,
        signOut,
      }}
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