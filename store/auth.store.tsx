import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AuthService } from '@/services/auth.service';
import type { AuthUser } from '@/types';

export interface AuthStore {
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
    AuthService.getCurrentUser().then(setUser).finally(() => setLoading(false));
  }, []);

  const value = useMemo<AuthStore>(() => ({
    user,
    loading,
    signIn: async (email) => {
      const nextUser = await AuthService.signIn(email);
      setUser(nextUser);
    },
    signOut: async () => {
      await AuthService.signOut();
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
