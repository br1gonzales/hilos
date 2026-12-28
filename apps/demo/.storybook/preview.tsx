import React from 'react';
import { View } from 'react-native';
import type { Preview } from '@storybook/react';
import type { BrandId, ThemeMode } from '@ds/tokens';
import { ThemeProvider, useTheme } from '@ds/ui';

/**
 * @storybook/react-native v8/v9 Cross-Platform Multi-Brand Decorator
 * Works identically on native iOS/Android on-device Storybook runners AND React Native Web
 * without relying on DOM-only `@storybook/addon-themes`.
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
        flex: 1,
        padding: theme.space.lg,
        backgroundColor: theme.color.surface.canvas,
      }}
    >
      {children}
    </View>
  );
}

const preview: Preview = {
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
