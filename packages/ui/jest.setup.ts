import React from 'react';
import { AccessibilityInfo } from 'react-native';

// Reset mocks cleanly between tests so assertions never leak across suites
beforeEach(() => {
  jest.clearAllMocks();
  (AccessibilityInfo.announceForAccessibility as jest.Mock).mockClear();
});

jest.mock(
  'react-native-reanimated',
  () => ({
    __esModule: true,
    default: {
      View: ({ children, ...props }: any) => React.createElement('AnimatedView', props, children),
    },
    ReduceMotion: { System: 'system', Always: 'always', Never: 'never' },
    useSharedValue: (init: number) => ({ value: init }),
    useAnimatedStyle: (fn: () => Record<string, unknown>) => fn(),
    withSpring: (v: number) => v,
    withTiming: (v: number) => v,
    useReducedMotion: () => false,
  }),
  { virtual: true }
);

jest.mock(
  'react-native-worklets',
  () => ({
    scheduleOnRN: (fn: (...args: unknown[]) => unknown, ...args: unknown[]) => fn(...args),
  }),
  { virtual: true }
);

jest.mock(
  'react-native-gesture-handler',
  () => ({
    Gesture: {
      Pan: () => {
        const api: any = {
          onBegin: () => api,
          onChange: () => api,
          onEnd: () => api,
        };
        return api;
      },
    },
    GestureDetector: ({ children }: any) => children,
  }),
  { virtual: true }
);

jest.mock(
  'react-native-webview',
  () => ({
    WebView: React.forwardRef((props: any, ref: any) => {
      React.useImperativeHandle(ref, () => ({ injectJavaScript: jest.fn() }));
      return React.createElement('WebView', props);
    }),
  }),
  { virtual: true }
);
