import React, { useState } from 'react';
import { View } from 'react-native';
import type { BrandId, ThemeMode } from '@ds/tokens';
import {
  Button,
  FormScreenTemplate,
  FroalaRichTextEditor,
  Text,
  TextField,
  ThemeProvider,
} from '@ds/ui';

const BRAND_ORDER: BrandId[] = ['brand-a', 'brand-b', 'brand-c'];

/**
 * Multi-Brand Demo Host App (Exercises @ds/tokens + @ds/ui across 3 brands x Light/Dark)
 */
export function DemoApp() {
  const [brandIdx, setBrandIdx] = useState<number>(0);
  const [mode, setMode] = useState<ThemeMode>('light');
  const [title, setTitle] = useState<string>('Comunicado interno');
  const [bodyHtml, setBodyHtml] = useState<string>('<p>Hola <strong>equipo</strong>, bienvenidos a RN 0.88.</p>');

  const activeBrand: BrandId = BRAND_ORDER[brandIdx % BRAND_ORDER.length] ?? 'brand-a';

  return (
    <ThemeProvider brand={activeBrand} mode={mode}>
      <FormScreenTemplate
        title="Multi-Brand UI Demo"
        subtitle={`Active: ${activeBrand} · ${mode}`}
        headerAction={
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button
              variant="secondary"
              label="Marca"
              accessibilityHint="Cambia entre Brand A, Brand B y Brand C"
              onPress={() => setBrandIdx((n) => n + 1)}
            />
            <Button
              variant="secondary"
              label={mode === 'light' ? ' Oscuro' : ' Claro'}
              onPress={() => setMode((m) => (m === 'light' ? 'dark' : 'light'))}
            />
          </View>
        }
        footer={
          <Button
            label="Publicar nota segura"
            onPress={() => {
              // `bodyHtml` is already sanitized via `sanitizeFroalaHtml`
              void title;
              void bodyHtml;
            }}
          />
        }
      >
        <TextField
          label="Título"
          value={title}
          onChangeText={setTitle}
          errorMessage={title.trim().length === 0 ? 'El título es obligatorio' : undefined}
        />
        <Text variant="caption" weight="600">
          Contenido enriquecido (Froala WebView + Sanitización XSS)
        </Text>
        <FroalaRichTextEditor
          initialHtml={bodyHtml}
          onChangeSanitizedHtml={setBodyHtml}
        />
      </FormScreenTemplate>
    </ThemeProvider>
  );
}
