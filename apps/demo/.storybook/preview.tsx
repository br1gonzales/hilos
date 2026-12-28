import React from 'react';
import { View } from 'react-native';
import type { Preview } from '@storybook/react';
import type { BrandId, ThemeMode } from '@ds/tokens';
import { ThemeProvider, useTheme } from '@ds/ui';

/**
 * Cross-Platform Multi-Brand Decorator (Works on Storybook Web AND `@storybook/react-native`!)
 * Toolbar dropdowns switch ALL 3 brands x Light/Dark live across every component & the Demo App.
 */
export const globalTypes = {
  brand: {
    name: 'Brand',
    description: 'Active Multi-Brand Token Set',
    defaultValue: 'brand-a',
    toolbar: {
      icon: 'paintbrush',
      items: [
        { value: 'brand-a', title: 'Brand A (Fintech)' },
        { value: 'brand-b', title: 'Brand B (Retail)' },
        { value: 'brand-c', title: 'Brand C (Telecom)' },
      ],
      showName: true,
    },
  },
  mode: {
    name: 'Mode',
    description: 'Color Scheme',
    defaultValue: 'light',
    toolbar: {
      icon: 'mirror',
      items: [
        { value: 'light', title: 'Light' },
        { value: 'dark', title: 'Dark' },
      ],
      showName: true,
    },
  },
};

function ThemedStoryCanvas({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <View
      style={{
        minHeight: 360,
        maxWidth: 440,
        padding: theme.space.lg,
        borderRadius: theme.radius.lg,
        borderWidth: 1,
        borderColor: theme.color.surface.border,
        backgroundColor: theme.color.surface.canvas,
      }}
    >
      {children}
    </View>
  );
}

const preview: Preview = {
  parameters: {
    layout: 'centered',
    controls: { expanded: true },
  },
  decorators: [
    (Story, context) => {
      const brand = (context.globals['brand'] as BrandId | undefined) ?? 'brand-a';
      const mode = (context.globals['mode'] as ThemeMode | undefined) ?? 'light';
      return (
        <ThemeProvider brand={brand} mode={mode}>
          <ThemedStoryCanvas>
            <Story />
          </ThemedStoryCanvas>
        </ThemeProvider>
      );
    },
  ],
};

export default preview;
