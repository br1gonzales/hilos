import React from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider.tsx';
import { Text } from './Text.tsx';

type BaseButtonProps = {
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  loading?: boolean;
  accessibilityHint?: string;
  onPress: () => void;
  testID?: string;
};

// Visible label -> screen reader derives accessible name from `label` unless overridden
type LabeledButtonProps = BaseButtonProps & {
  label: string;
  iconOnly?: false;
  icon?: React.ReactNode;
  accessibilityLabel?: string;
};

// Icon-only -> TypeScript enforces `accessibilityLabel` at COMPILE TIME!
type IconOnlyButtonProps = BaseButtonProps & {
  label?: never;
  iconOnly: true;
  icon: React.ReactNode;
  accessibilityLabel: string;
};

export type ButtonProps = LabeledButtonProps | IconOnlyButtonProps;

/**
 * Accessible Multi-Brand Button Atom (RN 0.88)
 * - Uses `minHeight: 48` (never fixed `height`) so 200% OS Dynamic Type never clips labels.
 * - Exposes synchronized `accessibilityRole="button"` and `accessibilityState={{ disabled, busy }}`
 *   for VoiceOver (iOS) & TalkBack (Android), testable directly via RNTL v13 `getByRole('button')`.
 */
export function Button(props: ButtonProps) {
  const {
    variant = 'primary',
    disabled = false,
    loading = false,
    accessibilityHint,
    onPress,
    testID,
  } = props;

  const theme = useTheme();
  const isBlocked = disabled || loading;
  const resolvedA11yLabel = props.iconOnly ? props.accessibilityLabel : (props.accessibilityLabel ?? props.label);

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={resolvedA11yLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isBlocked, busy: loading }}
      disabled={isBlocked}
      hitSlop={props.iconOnly ? 10 : 4}
      onPress={() => {
        if (!isBlocked) onPress();
      }}
      style={({ pressed }) => ({
        minHeight: theme.typography.minTouchTarget,
        minWidth: theme.typography.minTouchTarget,
        paddingHorizontal: props.iconOnly ? theme.space.sm : theme.space.md,
        paddingVertical: theme.space.sm,
        borderRadius: theme.radius.button,
        borderWidth: variant === 'secondary' ? 1 : 0,
        borderColor: theme.color.surface.border,
        backgroundColor:
          variant === 'primary'
            ? pressed
              ? theme.color.action.primaryPressed
              : theme.color.action.primary
            : theme.color.surface.elevated,
        opacity: isBlocked ? 0.55 : 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: theme.space.xs,
      })}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? theme.color.text.onAction : theme.color.text.primary}
        />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.xs }}>
          {props.icon}
          {!props.iconOnly && (
            <Text
              variant="body"
              weight="600"
              tone={variant === 'primary' ? 'onAction' : 'primary'}
            >
              {props.label}
            </Text>
          )}
        </View>
      )}
    </Pressable>
  );
}
