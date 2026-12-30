import React from 'react';
import { Text as RNText, type TextProps as RNTextProps } from 'react-native';
import { useTheme } from '../theme/ThemeProvider.tsx';

export type TypographyVariant = 'caption' | 'body' | 'title' | 'heading';

export interface TextProps extends Omit<RNTextProps, 'style'> {
  variant?: TypographyVariant;
  tone?: 'primary' | 'muted' | 'danger' | 'onAction';
  weight?: '400' | '500' | '600' | '700';
}

/**
 * RN 0.88 Variable-Font Ready Text Atom
 * - Consumes semantic brand typography (`fontFamilyVariable`) & color tokens exclusively.
 * - Preserves `allowFontScaling={true}` for VoiceOver/TalkBack Dynamic Type users, capping only
 *   display headings via `maxFontSizeMultiplier` so layouts remain readable at 200% OS font scale.
 */
export function Text({
  variant = 'body',
  tone = 'primary',
  weight = '400',
  allowFontScaling = true,
  maxFontSizeMultiplier,
  children,
  ...rest
}: TextProps) {
  const theme = useTheme();

  const colorMap = {
    primary: theme.color.text.primary,
    muted: theme.color.text.muted,
    danger: theme.color.status.danger,
    onAction: theme.color.text.onAction,
  } as const;

  const defaultMaxScale = variant === 'heading' || variant === 'title' ? 1.45 : 2.0;

  return (
    <RNText
      accessibilityRole={variant === 'heading' || variant === 'title' ? 'header' : 'text'}
      allowFontScaling={allowFontScaling}
      maxFontSizeMultiplier={maxFontSizeMultiplier ?? defaultMaxScale}
      style={{
        fontFamily: theme.fontFamilyVariable,
        fontSize: theme.typography.size[variant],
        fontWeight: weight,
        color: colorMap[tone],
      }}
      {...rest}
    >
      {children}
    </RNText>
  );
}
