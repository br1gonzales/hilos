import React, { useEffect } from 'react';
import { AccessibilityInfo, TextInput, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider.tsx';
import { Text } from '../atoms/Text.tsx';

export interface TextFieldProps {
  label: string;
  value: string;
  onChangeText: (next: string) => void;
  placeholder?: string;
  errorMessage?: string;
  disabled?: boolean;
}

/**
 * Accessible TextField Molecule
 * - Guarantees >= 48dp touch height with vertical growth under Dynamic Type scaling.
 * - Announces newly surfaced validation errors via `accessibilityLiveRegion="polite"` (Android)
 *   and `AccessibilityInfo.announceForAccessibility` (iOS & Android).
 */
export function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  errorMessage,
  disabled = false,
}: TextFieldProps) {
  const theme = useTheme();

  useEffect(() => {
    if (errorMessage) {
      AccessibilityInfo.announceForAccessibility(`${label}: ${errorMessage}`);
    }
  }, [errorMessage, label]);

  return (
    <View style={{ gap: theme.space.xs }}>
      <Text variant="caption" weight="600" tone="primary">
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.color.text.muted}
        editable={!disabled}
        allowFontScaling={true}
        accessibilityLabel={label}
        accessibilityHint={errorMessage ? `Error: ${errorMessage}` : undefined}
        accessibilityState={{ disabled }}
        style={{
          minHeight: theme.typography.minTouchTarget,
          paddingHorizontal: theme.space.md,
          paddingVertical: theme.space.sm,
          borderRadius: theme.radius.md,
          borderWidth: 1.5,
          borderColor: errorMessage ? theme.color.status.danger : theme.color.surface.border,
          backgroundColor: theme.color.surface.elevated,
          color: theme.color.text.primary,
          fontFamily: theme.fontFamilyVariable,
          fontSize: theme.typography.size.body,
        }}
      />
      {errorMessage ? (
        <View accessible={true} accessibilityLiveRegion="polite" accessibilityRole="alert">
          <Text variant="caption" tone="danger">
            {errorMessage}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
