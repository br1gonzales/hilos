import React from 'react';
import { Text as RNText, View } from 'react-native';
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

export const Secondary: Story = {
  args: {
    label: 'Cancelar',
    variant: 'secondary',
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

export const Disabled: Story = {
  args: {
    label: 'Deshabilitado',
    disabled: true,
    onPress: () => {},
  },
};

export const IconOnlyAccessible: Story = {
  args: {
    iconOnly: true,
    icon: <RNText>✕</RNText>,
    accessibilityLabel: 'Cerrar ventana modal',
    variant: 'secondary',
    onPress: () => {},
  },
};

export const AllStatesGrid: Story = {
  render: () => (
    <View style={{ gap: 12 }}>
      <Button label="Primary Action" variant="primary" onPress={() => {}} />
      <Button label="Secondary Action" variant="secondary" onPress={() => {}} />
      <Button label="Loading..." loading onPress={() => {}} />
      <Button label="Disabled" disabled onPress={() => {}} />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Button iconOnly icon={<RNText>＋</RNText>} accessibilityLabel="Agregar" onPress={() => {}} />
        <Button iconOnly variant="secondary" icon={<RNText>✕</RNText>} accessibilityLabel="Cerrar" onPress={() => {}} />
      </View>
    </View>
  ),
};

export const BrandBDarkOverride: Story = {
  args: {
    label: 'Comprar ahora (Pill + Dark)',
    variant: 'primary',
    onPress: () => {},
  },
  globals: { brand: 'brand-b', mode: 'dark' },
};
