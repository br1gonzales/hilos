import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider.tsx';
import { Text } from '../atoms/Text.tsx';

export interface FormScreenTemplateProps {
  title: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
  footer: React.ReactNode;
}

/**
 * Atomic Design Template Layer
 * - Zero `useNavigation()` coupling! Navigation callbacks are passed from the consuming host app
 *   so templates stay portable across React Navigation, Expo Router, and Storybook RN.
 */
export function FormScreenTemplate({
  title,
  subtitle,
  headerAction,
  children,
  footer,
}: FormScreenTemplateProps) {
  const theme = useTheme();

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.color.surface.canvas,
        padding: theme.space.lg,
        justifyContent: 'space-between',
      }}
    >
      <View style={{ gap: theme.space.md }}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: theme.space.sm,
          }}
        >
          <Text variant="heading" weight="700">
            {title}
          </Text>
          {headerAction}
        </View>
        {subtitle ? (
          <Text variant="body" tone="muted">
            {subtitle}
          </Text>
        ) : null}
        <View style={{ gap: theme.space.md, marginTop: theme.space.sm }}>{children}</View>
      </View>

      <View style={{ paddingTop: theme.space.md }}>{footer}</View>
    </View>
  );
}
