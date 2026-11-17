import React, { createContext, useEffect, useMemo, useState } from 'react';
import type { User } from '@react-native-firebase/auth';
import { signInWithGoogle } from '../services/googleAuthService';
import {
  changeDisplayName,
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
  // Đổi tên không đổi đối tượng `user`, nên tăng số này để các màn đang dùng `useAuth()` vẽ lại.
  const [profileVersion, setProfileVersion] = useState(0);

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
      updateDisplayName: async (name: string) => {
        await changeDisplayName(name);
        setProfileVersion(version => version + 1);
      },
      signOut: signOutCurrentUser,
    }),
    [user, isLoading, profileVersion], // eslint-disable-line react-hooks/exhaustive-deps
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
