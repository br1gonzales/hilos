import React from 'react';
import { render, type RenderOptions } from '@testing-library/react-native';
import type { BrandId, ThemeMode } from '@ds/tokens';
import { ThemeProvider } from '../src/theme/ThemeProvider';

interface ThemeRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  brand?: BrandId;
  mode?: ThemeMode;
}

/**
 * Shared RNTL v13 Render Helper
 * Always wraps component tests in `<ThemeProvider>` so every test exercises real
 * Style Dictionary v4 semantic tokens for any Brand x Mode combination.
 */
export function renderWithTheme(
  ui: React.ReactElement,
  { brand = 'brand-a', mode = 'light', ...options }: ThemeRenderOptions = {}
) {
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <ThemeProvider brand={brand} mode={mode}>
      {children}
    </ThemeProvider>
  );

  return render(ui, { wrapper: Wrapper, ...options });
}

export * from '@testing-library/react-native';
