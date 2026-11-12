import React, { createContext, useEffect, useMemo, useState } from 'react';
import type { User } from '@react-native-firebase/auth';
import { signInWithGoogle } from '../services/googleAuthService';
import {
  registerWithEmail,
  requestPasswordReset,
  signInWithEmail,
  signOutCurrentUser,
  subscribeToAuthState,
} from '../services/authService';
import type { AuthContextValue } from '../types/auth';

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(
    () =>
      subscribeToAuthState(currentUser => {
        setUser(currentUser);
        setIsLoading(false);
      }),
    [],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      signIn: signInWithEmail,
      signUp: registerWithEmail,
      signInWithGoogle,
      sendPasswordReset: requestPasswordReset,
      signOut: signOutCurrentUser,
    }),
    [user, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
