import React, { useState } from 'react';
import { View } from 'react-native';
import type { Meta, StoryObj } from '@storybook/react';
import { Button, DismissibleSheet, Text } from '@ds/ui';

function SheetPlayground() {
  const [open, setOpen] = useState(true);

  return (
    <View style={{ gap: 16 }}>
      <Text variant="caption" tone="muted">
        Drag the bottom sheet downward past 140px to dismiss (Reanimated v4 + Gesture.Pan + scheduleOnRN).
      </Text>
      {open ? (
        <DismissibleSheet title="Confirmar envío" onDismiss={() => setOpen(false)}>
          <View style={{ gap: 12 }}>
            <Text variant="title" weight="700">
              Confirmar S/ 250.00
            </Text>
            <Text variant="body" tone="muted">
              Arrastra hacia abajo para cerrar este modal accesible.
            </Text>
            <Button label="Confirmar ahora" onPress={() => setOpen(false)} />
          </View>
        </DismissibleSheet>
      ) : (
        <Button variant="secondary" label="Reabrir Bottom Sheet" onPress={() => setOpen(true)} />
      )}
    </View>
  );
}

const meta: Meta = {
  title: 'Organisms/DismissibleSheet',
  component: SheetPlayground,
};

export default meta;
type Story = StoryObj;

export const DraggableDemo: Story = {};
