// AUTO-GENERATED BARREL — STYLE DICTIONARY v4
import { theme as brandALight } from './brand-a/light/theme.ts';
import { theme as brandADark } from './brand-a/dark/theme.ts';
import { theme as brandBLight } from './brand-b/light/theme.ts';
import { theme as brandBDark } from './brand-b/dark/theme.ts';
import { theme as brandCLight } from './brand-c/light/theme.ts';
import { theme as brandCDark } from './brand-c/dark/theme.ts';

export type BrandId = 'brand-a' | 'brand-b' | 'brand-c';
export type ThemeMode = 'light' | 'dark';

export interface SemanticTheme {
  brand: BrandId;
  mode: ThemeMode;
  brandName: string;
  fontFamilyVariable: string;
  color: {
    surface: { canvas: string; elevated: string; border: string };
    text: { primary: string; muted: string; onAction: string };
    action: { primary: string; primaryPressed: string; focusRing: string };
    status: { danger: string };
  };
  space: { xs: number; sm: number; md: number; lg: number; xl: number };
  radius: { sm: number; md: number; lg: number; pill: number; button: number };
  typography: {
    size: { caption: number; body: number; title: number; heading: number };
    minTouchTarget: number;
  };
}

export const themes: Record<BrandId, Record<ThemeMode, SemanticTheme>> = {
  'brand-a': { light: brandALight as SemanticTheme, dark: brandADark as SemanticTheme },
  'brand-b': { light: brandBLight as SemanticTheme, dark: brandBDark as SemanticTheme },
  'brand-c': { light: brandCLight as SemanticTheme, dark: brandCDark as SemanticTheme },
};
