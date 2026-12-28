// Minimal strict ambient types so `tsc --noEmit` verifies component contracts in CI without mobile SDK binaries.
declare module 'react-native' {
  import type * as React from 'react';

  export type AccessibilityRole =
    | 'none'
    | 'button'
    | 'link'
    | 'search'
    | 'image'
    | 'header'
    | 'alert'
    | 'checkbox'
    | 'radio'
    | 'switch'
    | 'adjustable'
    | 'text';

  export interface AccessibilityState {
    disabled?: boolean;
    selected?: boolean;
    checked?: boolean | 'mixed';
    busy?: boolean;
    expanded?: boolean;
  }

  export interface Insets {
    top?: number;
    bottom?: number;
    left?: number;
    right?: number;
  }

  export interface AccessibilityProps {
    accessible?: boolean;
    accessibilityLabel?: string;
    accessibilityHint?: string;
    accessibilityRole?: AccessibilityRole;
    accessibilityState?: AccessibilityState;
    accessibilityLiveRegion?: 'none' | 'polite' | 'assertive';
    accessibilityViewIsModal?: boolean;
    importantForAccessibility?: 'auto' | 'yes' | 'no' | 'no-hide-descendants';
  }

  export type ViewStyle = Record<string, unknown>;
  export type TextStyle = Record<string, unknown>;
  export type StyleProp<T> = T | T[] | null | undefined | false;

  export interface ViewProps extends AccessibilityProps {
    style?: StyleProp<ViewStyle>;
    children?: React.ReactNode;
    testID?: string;
  }

  export interface TextProps extends AccessibilityProps {
    style?: StyleProp<TextStyle>;
    allowFontScaling?: boolean;
    maxFontSizeMultiplier?: number;
    numberOfLines?: number;
    children?: React.ReactNode;
  }

  export interface PressableStateCallbackType {
    pressed: boolean;
  }

  export interface PressableProps extends AccessibilityProps {
    onPress?: () => void;
    disabled?: boolean;
    hitSlop?: number | Insets;
    style?: StyleProp<ViewStyle> | ((state: PressableStateCallbackType) => StyleProp<ViewStyle>);
    children?: React.ReactNode;
    testID?: string;
  }

  export interface TextInputProps extends AccessibilityProps {
    value?: string;
    onChangeText?: (text: string) => void;
    placeholder?: string;
    placeholderTextColor?: string;
    allowFontScaling?: boolean;
    editable?: boolean;
    style?: StyleProp<TextStyle>;
  }

  export const View: React.ComponentType<ViewProps>;
  export const Text: React.ComponentType<TextProps>;
  export const Pressable: React.ComponentType<PressableProps>;
  export const TextInput: React.ComponentType<TextInputProps>;
  export const ActivityIndicator: React.ComponentType<{ color?: string; size?: 'small' | 'large' }>;
  export const KeyboardAvoidingView: React.ComponentType<ViewProps & { behavior?: 'padding' | 'height' | 'position' }>;

  export const Platform: { OS: 'ios' | 'android' | 'web' };
  export function useColorScheme(): 'light' | 'dark' | null;
  export const AccessibilityInfo: {
    announceForAccessibility: (announcement: string) => void;
  };
  export const Linking: {
    openURL: (url: string) => Promise<void>;
  };
  export const StyleSheet: {
    create: <T extends Record<string, ViewStyle | TextStyle>>(styles: T) => T;
  };
}

declare module 'react-native-reanimated' {
  import type * as React from 'react';
  import type { ViewProps, ViewStyle } from 'react-native';

  export interface SharedValue<T> {
    value: T;
  }

  export const ReduceMotion: {
    System: 'system';
    Always: 'always';
    Never: 'never';
  };

  export function useSharedValue<T>(initial: T): SharedValue<T>;
  export function useAnimatedStyle(updater: () => ViewStyle): ViewStyle;
  export function withSpring(toValue: number, config?: Record<string, unknown>): number;
  export function withTiming(toValue: number, config?: Record<string, unknown>): number;
  export function useReducedMotion(): boolean;

  const Animated: {
    View: React.ComponentType<ViewProps>;
  };
  export default Animated;
}

declare module 'react-native-worklets' {
  export function scheduleOnRN<Args extends unknown[]>(
    fn: (...args: Args) => unknown,
    ...args: Args
  ): void;
}

declare module 'react-native-gesture-handler' {
  import type * as React from 'react';

  export interface PanEvent {
    changeX: number;
    changeY: number;
    translationX: number;
    translationY: number;
    velocityX: number;
    velocityY: number;
  }

  export interface PanGesture {
    onBegin: (cb: () => void) => PanGesture;
    onChange: (cb: (e: PanEvent) => void) => PanGesture;
    onEnd: (cb: (e: PanEvent) => void) => PanGesture;
  }

  export const Gesture: {
    Pan: () => PanGesture;
  };

  export const GestureDetector: React.ComponentType<{
    gesture: PanGesture;
    children: React.ReactNode;
  }>;
}

declare module 'react-native-webview' {
  import type * as React from 'react';
  import type { ViewStyle, StyleProp } from 'react-native';

  export interface WebViewMessageEvent {
    nativeEvent: { data: string };
  }

  export interface ShouldStartLoadRequest {
    url: string;
  }

  export interface WebViewProps {
    source: { html: string } | { uri: string };
    originWhitelist?: string[];
    onMessage?: (event: WebViewMessageEvent) => void;
    onShouldStartLoadWithRequest?: (request: ShouldStartLoadRequest) => boolean;
    keyboardDisplayRequiresUserAction?: boolean;
    scrollEnabled?: boolean;
    javaScriptEnabled?: boolean;
    style?: StyleProp<ViewStyle>;
  }

  export class WebView extends React.Component<WebViewProps> {
    injectJavaScript(script: string): void;
  }
}

declare module '@storybook/react' {
  import type * as React from 'react';

  export interface StoryContext {
    globals: Record<string, string>;
  }

  export type Decorator = (Story: React.ComponentType, context: StoryContext) => React.ReactElement;

  export interface Preview {
    decorators?: Decorator[];
    parameters?: Record<string, unknown>;
  }

  export interface Meta<TProps = unknown> {
    title?: string;
    component?: React.ComponentType<TProps>;
    args?: Partial<TProps>;
  }

  export interface StoryObj<TProps = unknown> {
    args?: Partial<TProps>;
    globals?: Record<string, string>;
    render?: (args: TProps) => React.ReactElement;
  }
}
