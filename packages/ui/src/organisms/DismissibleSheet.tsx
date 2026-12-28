import React from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';
import { useTheme } from '../theme/ThemeProvider.tsx';

export interface DismissibleSheetProps {
  title: string;
  onDismiss: () => void;
  children: React.ReactNode;
}

/**
 * Reanimated v4 + Gesture Handler v2 + `react-native-worklets` Organism
 * - Runs pan tracking at 60/120fps on the Native UI Thread (Fabric).
 * - Crosses back to the RN JS Thread via `scheduleOnRN(onDismiss)` (modern v4 replacement for curried `runOnJS`).
 * - Respects OS Reduce Motion via `useReducedMotion()` and traps VoiceOver focus via `accessibilityViewIsModal`.
 */
export function DismissibleSheet({ title, onDismiss, children }: DismissibleSheetProps) {
  const theme = useTheme();
  const translateY = useSharedValue(0);
  const shouldReduceMotion = useReducedMotion();

  const panGesture = Gesture.Pan()
    .onChange((event) => {
      translateY.value = Math.max(0, translateY.value + event.changeY);
    })
    .onEnd((event) => {
      if (translateY.value > 140 || event.velocityY > 900) {
        scheduleOnRN(onDismiss);
      } else {
        translateY.value = shouldReduceMotion ? 0 : withSpring(0, { damping: 22, stiffness: 240 });
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        accessibilityViewIsModal={true}
        accessibilityLabel={title}
        style={[
          {
            backgroundColor: theme.color.surface.elevated,
            borderTopLeftRadius: theme.radius.lg,
            borderTopRightRadius: theme.radius.lg,
            padding: theme.space.lg,
            borderWidth: 1,
            borderColor: theme.color.surface.border,
          },
          animatedStyle,
        ]}
      >
        <View
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          style={{
            alignSelf: 'center',
            width: 40,
            height: 4,
            borderRadius: theme.radius.pill,
            backgroundColor: theme.color.surface.border,
            marginBottom: theme.space.md,
          }}
        />
        {children}
      </Animated.View>
    </GestureDetector>
  );
}
