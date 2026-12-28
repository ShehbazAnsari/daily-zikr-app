import React from "react";
import { Pressable } from "react-native";
import * as Haptics from "expo-haptics";

// For the big cards that open a page. They do not move: shrinking and springing back while the
// next page is being put on the screen is exactly what stuttered. A touch darkens the card at
// once, and it is over with the page's first frame.
export default function PressableStill({ children, style, onPress, haptic = true, down = 0.8, ...rest }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={(e) => {
        onPress && onPress(e);
        if (haptic) Haptics.selectionAsync().catch(() => {});
      }}
      style={({ pressed }) => [style, pressed && { opacity: down }]}
      {...rest}
    >
      {children}
    </Pressable>
  );
}
