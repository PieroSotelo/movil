import React, { createContext, useContext, useMemo, useState } from 'react';

export type ThemeMode = 'light' | 'dark';

export interface ThemeStore {
  mode: ThemeMode;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeStore | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>('light');
  const value = useMemo(() => ({ mode, toggle: () => setMode((current) => current === 'light' ? 'dark' : 'light') }), [mode]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemeStore(): ThemeStore {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useThemeStore debe utilizarse dentro de ThemeProvider.');
  return context;
}
