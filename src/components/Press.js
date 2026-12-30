// The app's touchable. On Android things move without the phone's layout being worked out anew
// (see "reanimated" in package.json), so for a moment after a panel has slid up React Native
// still thinks its buttons are where they came from: a finger that trembled there counted as
// having left the button, and the tap was lost. Here a tap counts wherever the button is
// thought to be; only a finger that has clearly gone elsewhere lets go of it.
import React, { forwardRef, useRef } from "react";
import { Platform, Pressable } from "react-native";

const FAR = 4000;
const HOLD = { top: FAR, bottom: FAR, left: FAR, right: FAR };
export const LET_GO = 120; // points

// A click from a screen reader or a keyboard has no finger, and always counts.
export const stillMeant = (from, e) => {
  const at = e?.nativeEvent;
  if (!from || !Number.isFinite(at?.pageX) || !Number.isFinite(at?.pageY)) return true;
  return Math.hypot(at.pageX - from.x, at.pageY - from.y) <= LET_GO;
};

const Held = forwardRef(function Held({ onPress, onPressIn, ...rest }, ref) {
  const from = useRef(null);
  return (
    <Pressable
      ref={ref}
      pressRetentionOffset={HOLD}
      {...rest}
      onPressIn={(e) => {
        const at = e?.nativeEvent;
        from.current = at && Number.isFinite(at.pageX) ? { x: at.pageX, y: at.pageY } : null;
        onPressIn?.(e);
      }}
      onPress={onPress ? (e) => {
        const meant = stillMeant(from.current, e);
        from.current = null;
        if (meant) onPress(e);
      } : undefined}
    />
  );
});

export default Platform.OS === "android" ? Held : Pressable;
