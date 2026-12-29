import React from 'react';

/**
 * Minimal React Native Host-Component Mock for fast Node/CI RNTL execution
 * (No 200MB iOS/Android SDK download required to test component contracts,
 *  accessibility roles/states, or ThemeProvider behavior.)
 *
 * On a full mobile app repo with Xcode/Gradle, swap this out for `preset: 'react-native'`
 * and `react-native-reanimated/mock` directly.
 */
export const Platform = { OS: 'ios', select: (obj: Record<string, unknown>) => obj.ios ?? obj.default };

export function useColorScheme(): 'light' | 'dark' {
  return 'light';
}

export const AccessibilityInfo = {
  announceForAccessibility: jest.fn(),
  setAccessibilityFocus: jest.fn(),
};

export const Linking = {
  openURL: jest.fn(async () => true),
};

export const StyleSheet = {
  create: <T extends Record<string, unknown>>(styles: T): T => styles,
  flatten: (style: unknown) => {
    if (Array.isArray(style)) return Object.assign({}, ...style.filter(Boolean));
    return style ?? {};
  },
};

export const View = React.forwardRef((props: any, ref: any) =>
  React.createElement('View', { ...props, ref }, props.children)
);

export const Text = React.forwardRef((props: any, ref: any) =>
  React.createElement('Text', { ...props, ref }, props.children)
);

export const ActivityIndicator = (props: any) =>
  React.createElement('ActivityIndicator', props);

export const KeyboardAvoidingView = (props: any) =>
  React.createElement('KeyboardAvoidingView', props, props.children);

export const Pressable = React.forwardRef((props: any, ref: any) => {
  const { style, children, disabled, accessibilityState, accessible, ...rest } = props;
  const resolvedStyle = typeof style === 'function' ? style({ pressed: false }) : style;
  return React.createElement(
    'View',
    {
      ...rest,
      ref,
      accessible: accessible ?? true,
      disabled,
      accessibilityState: { disabled: Boolean(disabled), ...accessibilityState },
      style: resolvedStyle,
    },
    typeof children === 'function' ? children({ pressed: false }) : children
  );
});

export const TextInput = React.forwardRef((props: any, ref: any) => {
  const { onChangeText, editable, accessibilityState, ...rest } = props;
  return React.createElement('TextInput', {
    ...rest,
    ref,
    editable: editable ?? true,
    onChangeText,
    accessibilityState: { disabled: editable === false, ...accessibilityState },
  });
});

export const NativeModules = {};
export const TurboModuleRegistry = { get: () => null, getEnforcing: () => ({}) };
export const AppRegistry = { registerComponent: jest.fn() };
export const UIManager = {};
export const PixelRatio = { get: () => 2, roundToNearestPixel: (n: number) => Math.round(n) };
export const Dimensions = { get: () => ({ width: 390, height: 844, scale: 2, fontScale: 1 }) };

export default {
  Platform,
  useColorScheme,
  AccessibilityInfo,
  Linking,
  StyleSheet,
  View,
  Text,
  Pressable,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  NativeModules,
  TurboModuleRegistry,
  AppRegistry,
  UIManager,
  PixelRatio,
  Dimensions,
};
