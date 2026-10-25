import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getStoredValue, removeStoredValue, setStoredValue } from '@/utils/storage';
import type { AuthUser } from '@/types';

interface AuthStore {
  user: AuthUser | null;
  loading: boolean;
  signIn: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthStore | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStoredValue<AuthUser>('auth_user').then(setUser).finally(() => setLoading(false));
  }, []);

  const value = useMemo<AuthStore>(() => ({
    user,
    loading,
    signIn: async (email) => {
      const nextUser = { id: email, email };
      await setStoredValue('auth_user', nextUser);
      setUser(nextUser);
    },
    signOut: async () => {
      await removeStoredValue('auth_user');
      setUser(null);
    },
  }), [loading, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthStore(): AuthStore {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuthStore debe utilizarse dentro de AuthProvider.');
  return context;
}
