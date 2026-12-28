import React, { useState } from 'react';
import { View } from 'react-native';
import type { Meta, StoryObj } from '@storybook/react';
import type { BrandId, ThemeMode } from '@ds/tokens';
import {
  Button,
  DismissibleSheet,
  FormScreenTemplate,
  FroalaRichTextEditor,
  Text,
  TextField,
  ThemeProvider,
} from '@ds/ui';

const BRANDS: BrandId[] = ['brand-a', 'brand-b', 'brand-c'];

function FullInteractiveDemoApp() {
  const [brandIdx, setBrandIdx] = useState(0);
  const [mode, setMode] = useState<ThemeMode>('light');
  const [recipient, setRecipient] = useState('Romina Avalos');
  const [amount, setAmount] = useState('250.00');
  const [noteHtml, setNoteHtml] = useState('<p>Demo app consumiendo <strong>@ds/ui</strong> y <strong>@ds/tokens</strong>.</p>');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sentBanner, setSentBanner] = useState('');

  const brand = BRANDS[brandIdx % BRANDS.length] ?? 'brand-a';
  const amountNum = Number(amount);
  const amountErr = !amount.trim() || Number.isNaN(amountNum) || amountNum <= 0
    ? 'Ingresa un monto válido > 0'
    : undefined;

  return (
    <ThemeProvider brand={brand} mode={mode}>
      <FormScreenTemplate
        title="Hilos Demo App"
        subtitle={`${brand} · ${mode}`}
        headerAction={
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <Button variant="secondary" label="Marca" onPress={() => setBrandIdx((i) => i + 1)} />
            <Button variant="secondary" label={mode === 'light' ? 'Oscuro' : 'Claro'} onPress={() => setMode((m) => (m === 'light' ? 'dark' : 'light'))} />
          </View>
        }
        footer={
          <Button
            label="Revisar envío"
            disabled={Boolean(amountErr)}
            onPress={() => setConfirmOpen(true)}
          />
        }
      >
        {sentBanner ? (
          <Text variant="caption" weight="600" tone="primary">
            ✓ {sentBanner}
          </Text>
        ) : null}
        <TextField label="Destinatario" value={recipient} onChangeText={setRecipient} />
        <TextField label="Monto (S/)" value={amount} onChangeText={setAmount} errorMessage={amountErr} />
        <Text variant="caption" weight="600">
          Nota enriquecida (Froala WebView sanitizado)
        </Text>
        <FroalaRichTextEditor initialHtml={noteHtml} onChangeSanitizedHtml={setNoteHtml} minHeight={140} />
        {confirmOpen ? (
          <DismissibleSheet title="Confirmar" onDismiss={() => setConfirmOpen(false)}>
            <View style={{ gap: 10 }}>
              <Text variant="title" weight="700">Enviar S/ {amount} a {recipient}</Text>
              <Button
                label="Confirmar ahora"
                onPress={() => {
                  setConfirmOpen(false);
                  setSentBanner(`Simulado envío a ${recipient} (HTML sanitizado: ${noteHtml.length} chars)`);
                }}
              />
            </View>
          </DismissibleSheet>
        ) : null}
      </FormScreenTemplate>
    </ThemeProvider>
  );
}

const meta: Meta = {
  title: 'Demo App/Multi-Brand Flow',
  component: FullInteractiveDemoApp,
};

export default meta;
type Story = StoryObj;

export const InteractiveDemo: Story = {};
