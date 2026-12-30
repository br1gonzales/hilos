import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { themes, type BrandId, type ThemeMode, type SemanticTheme } from '@ds/tokens';

const ThemeContext = createContext<SemanticTheme | null>(null);

export interface ThemeProviderProps {
  brand: BrandId;
  mode?: ThemeMode | 'system';
  children: React.ReactNode;
}

export function ThemeProvider({ brand, mode = 'system', children }: ThemeProviderProps) {
  const osScheme = useColorScheme();
  const resolvedMode: ThemeMode = mode === 'system' ? (osScheme === 'dark' ? 'dark' : 'light') : mode;
  const activeTheme = themes[brand][resolvedMode];

  return <ThemeContext.Provider value={activeTheme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): SemanticTheme {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme() must be called inside <ThemeProvider>');
  }
  return ctx;
}

/**
 * Memoizes derived style maps per SemanticTheme reference so switching brands or dark mode
 * updates cleanly without reallocating style objects on unrelated parent re-renders.
 */
export function useThemedStyles<T>(factory: (theme: SemanticTheme) => T): T {
  const theme = useTheme();
  return useMemo(() => factory(theme), [theme, factory]);
}
