import React, { useState } from 'react';
import { View } from 'react-native';
import type { Meta, StoryObj } from '@storybook/react';
import { TextField } from '@ds/ui';

function InteractiveFieldDemo({ initialError }: { initialError?: string }) {
  const [value, setValue] = useState(initialError ? '123' : 'Bruno Gonzales');
  const error =
    initialError && value.trim().length < 5 ? initialError : undefined;

  return (
    <View style={{ gap: 16 }}>
      <TextField
        label="Nombre del destinatario"
        value={value}
        onChangeText={setValue}
        placeholder="Ej. Romina Avalos"
        errorMessage={error}
      />
      <TextField
        label="Campo deshabilitado"
        value="Lima, Perú"
        onChangeText={() => {}}
        disabled
      />
    </View>
  );
}

const meta: Meta<{ initialError?: string }> = {
  title: 'Molecules/TextField',
  component: InteractiveFieldDemo,
};

export default meta;
type Story = StoryObj<{ initialError?: string }>;

export const Interactive: Story = {};

export const ValidationErrorLiveRegion: Story = {
  render: () => <InteractiveFieldDemo initialError="Ingresa al menos 5 caracteres (anunciado por VoiceOver/TalkBack)" />,
};
