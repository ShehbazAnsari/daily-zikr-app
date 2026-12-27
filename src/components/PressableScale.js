import React from "react";
import { Pressable } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import * as Haptics from "expo-haptics";

const APressable = Animated.createAnimatedComponent(Pressable);

// A button that springs down to 96% on touch and back, on the UI thread, so it
// never lags. Adds a light haptic tick unless `haptic={false}`.
export default function PressableScale({ children, style, onPress, haptic = true, scaleTo = 0.96, disabled, ...rest }) {
  const scale = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <APressable
      accessibilityRole="button"
      disabled={disabled}
      onPressIn={() => {
        scale.value = withTiming(scaleTo, { duration: 90 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 14, stiffness: 260 });
      }}
      onPress={(e) => {
        onPress && onPress(e); // first of all: the phone's little knock can wait
        if (haptic) Haptics.selectionAsync().catch(() => {});
      }}
      style={[style, anim]}
      {...rest}
    >
      {children}
    </APressable>
  );
}
