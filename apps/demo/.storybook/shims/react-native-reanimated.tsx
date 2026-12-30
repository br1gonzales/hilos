import React, { useEffect, useState } from 'react';
import { View, type ViewProps, type ViewStyle } from 'react-native-web';

export interface SharedValue<T> {
  value: T;
  __listeners: Set<() => void>;
}

export const ReduceMotion = {
  System: 'system' as const,
  Always: 'always' as const,
  Never: 'never' as const,
};

export function useSharedValue<T>(initial: T): SharedValue<T> {
  const [box] = useState<SharedValue<T>>(() => {
    let inner = initial;
    const listeners = new Set<() => void>();
    return {
      __listeners: listeners,
      get value() {
        return inner;
      },
      set value(next: T) {
        inner = next;
        listeners.forEach((cb) => cb());
      },
    };
  });
  return box;
}

export function useAnimatedStyle(updater: () => ViewStyle): ViewStyle {
  return updater();
}

export function withSpring(toValue: number): number {
  return toValue;
}

export function withTiming(toValue: number): number {
  return toValue;
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

const Animated = {
  View: React.forwardRef<any, ViewProps>((props, ref) => <View ref={ref} {...props} />),
};

export default Animated;
