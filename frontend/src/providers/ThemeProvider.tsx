import React, { createContext, useContext, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';

interface ThemeContextType {
  theme: any;
  setTheme: (theme: any) => void;
  isLoading: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const FALLBACK_THEME = {
  primaryColor: '#123E97',
  secondaryColor: '#0B2D78',
  accentColor: '#F2B233',
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeOverride, setThemeOverride] = useState<any>(null);

  const { data: fetchedTheme, isLoading, isError } = useQuery({
    queryKey: ['school-profile'],
    queryFn: async ({ signal }) => {
      const res = await api.get('/settings/school-profile', { signal });
      return res.data?.data || FALLBACK_THEME;
    },
    staleTime: 30 * 60 * 1000, // 30 minutes (non-sensitive public school metadata)
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const activeTheme = themeOverride ?? fetchedTheme ?? (isError ? FALLBACK_THEME : null);

  const applyThemeVariables = (t: any) => {
    if (!t) return;
    const root = document.documentElement;
    if (t.primaryColor) {
      root.style.setProperty('--color-primary-600', t.primaryColor);
    }
    if (t.secondaryColor) {
      root.style.setProperty('--color-primary-700', t.secondaryColor);
    }
    if (t.accentColor) {
      root.style.setProperty('--color-accent-500', t.accentColor);
    }
  };

  useEffect(() => {
    applyThemeVariables(activeTheme || FALLBACK_THEME);
  }, [activeTheme]);

  return (
    <ThemeContext.Provider value={{ theme: activeTheme, setTheme: setThemeOverride, isLoading }}>
      {children}
    </ThemeContext.Provider>
  );
};
