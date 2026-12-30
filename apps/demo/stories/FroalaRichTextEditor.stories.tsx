import React, { useState } from 'react';
import { View } from 'react-native';
import type { Meta, StoryObj } from '@storybook/react';
import { Button, FroalaRichTextEditor, sanitizeFroalaHtml, Text, useTheme } from '@ds/ui';

function FroalaSecurityPlayground() {
  const theme = useTheme();
  const [sanitized, setSanitized] = useState(
    '<p>Hola <strong>equipo</strong>, cambia la marca o el modo oscuro arriba para ver el sync CSS sin recargar.</p>'
  );
  const [lastAttackRaw, setLastAttackRaw] = useState<string>('');

  const simulateXssPayload = () => {
    const attack =
      '<p>Nota segura</p><script>alert("XSS")</script><img src="x" onerror="stealToken()" /><a href="java&#x09;script:evil()">Mal link</a> <a href="https://github.com/br1gonzales/hilos">Safe link</a>';
    setLastAttackRaw(attack);
    setSanitized(sanitizeFroalaHtml(attack));
  };

  return (
    <View style={{ gap: theme.space.md }}>
      <FroalaRichTextEditor
        initialHtml={sanitized}
        onChangeSanitizedHtml={setSanitized}
        minHeight={180}
      />

      <Button
        variant="secondary"
        label="Simular ataque XSS"
        onPress={simulateXssPayload}
      />

      <View
        style={{
          padding: theme.space.sm,
          borderRadius: theme.radius.sm,
          borderWidth: 1,
          borderColor: theme.color.surface.border,
          backgroundColor: theme.color.surface.elevated,
          gap: 4,
        }}
      >
        <Text variant="caption" weight="600">
          Salida sanitizada (allowlist):
        </Text>
        <Text variant="caption" tone="muted">
          {sanitized}
        </Text>
        {lastAttackRaw ? (
          <Text variant="caption" tone="danger">
            Bloqueados: &lt;script&gt;, onerror, java&amp;#x09;script:
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const meta: Meta = {
  title: 'Organisms/FroalaRichTextEditor',
  component: FroalaSecurityPlayground,
};

export default meta;
type Story = StoryObj;

export const LiveEditorAndXssDemo: Story = {};
