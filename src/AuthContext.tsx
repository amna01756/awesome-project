import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AUTH_EMAIL_KEY = '@signed_in_email';

interface AuthContextType {
  userEmail: string | null;
  isAuthLoading: boolean;
  signIn: (email: string, rememberMe: boolean) => Promise<void>;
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

  const signIn = async (email: string, rememberMe: boolean) => {
    if (rememberMe) {
      await AsyncStorage.setItem(AUTH_EMAIL_KEY, email);
    } else {
      await AsyncStorage.removeItem(AUTH_EMAIL_KEY);
    }
    setUserEmail(email);
  };

  const signOut = async () => {
    await AsyncStorage.removeItem(AUTH_EMAIL_KEY);
    setUserEmail(null);
  };

  return (
    <AuthContext.Provider
      value={{ userEmail, isAuthLoading, signIn, signOut }}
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