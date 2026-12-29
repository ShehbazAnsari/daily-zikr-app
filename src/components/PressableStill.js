import React, { useRef } from "react";
import { Animated, Platform, Pressable } from "react-native";
import * as Haptics from "expo-haptics";

const APressable = Animated.createAnimatedComponent(Pressable);
const native = Platform.OS !== "web";

// For the big cards that open a page. A touch presses the card in a little and lets it spring
// back, on the phone's own drawing thread. The page behind it is already made (see Ready.js), so
// the two no longer get in each other's way.
export default function PressableStill({ children, style, onPress, haptic = true, ...rest }) {
  const scale = useRef(new Animated.Value(1)).current;
  const to = (toValue) => Animated.spring(scale, { toValue, speed: toValue < 1 ? 60 : 24, bounciness: toValue < 1 ? 0 : 7, useNativeDriver: native }).start();
  return (
    <APressable
      accessibilityRole="button"
      onPressIn={() => { to(0.965); }}
      onPressOut={() => { to(1); }}
      onPress={(e) => {
        onPress && onPress(e);
        if (haptic) Haptics.selectionAsync().catch(() => {});
      }}
      style={[style, { transform: [{ scale }] }]}
      {...rest}
    >
      {children}
    </APressable>
  );
}
