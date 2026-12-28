import React from 'react';
import { Text as RNText } from 'react-native';
import type { Meta, StoryObj } from '@storybook/react';
import { Button, type ButtonProps } from '@ds/ui';

const meta: Meta<ButtonProps> = {
  title: 'Atoms/Button',
  component: Button,
};

export default meta;
type Story = StoryObj<ButtonProps>;

export const Primary: Story = {
  args: {
    label: 'Confirmar transferencia',
    variant: 'primary',
    onPress: () => {},
  },
};

export const LoadingBusyState: Story = {
  args: {
    label: 'Procesando...',
    loading: true,
    onPress: () => {},
  },
};

export const IconOnlyCompileTimeAccessible: Story = {
  args: {
    iconOnly: true,
    icon: <RNText>✕</RNText>,
    // Removing `accessibilityLabel` triggers an immediate TypeScript compile error!
    accessibilityLabel: 'Cerrar ventana modal',
    variant: 'secondary',
    onPress: () => {},
  },
};

export const BrandBDarkOverride: Story = {
  args: {
    label: 'Comprar ahora',
    variant: 'primary',
    onPress: () => {},
  },
  globals: {
    brand: 'brand-b',
    mode: 'dark',
  },
};
