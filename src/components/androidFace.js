// Android only. What a page or a card looks like while it opens, moved by Reanimated.
//
// The other way (Animated with the native driver) tells only the drawing thread where a movement
// ended. When the page was drawn anew in the same moment, Android went back to what React had
// written first: a card stayed pressed in, and the Quran tab stayed unseen. Reanimated writes its
// values again after every drawing. And whether a page can be seen at all is no movement here:
// React itself says so (`opacity` on the page's own box), so it can never be forgotten.
import React, { memo } from "react";
import { Platform, StyleSheet } from "react-native";
import Animated, { Easing, cancelAnimation, makeMutable, useAnimatedStyle, withTiming } from "react-native-reanimated";

// EXPO_PUBLIC_AS_ANDROID: only to try this same code in a browser.
export const ANDROID = Platform.OS === "android" || process.env.EXPO_PUBLIC_AS_ANDROID === "1";
export const FROM = 0.955;
const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const makeLook = (rest = FROM) => ({ scale: makeMutable(rest), fade: makeMutable(1) });
export const openLook = (l, ms) => { l.fade.value = 1; l.scale.value = withTiming(1, { duration: ms, easing: EASE }); };
export const closeLook = (l, ms) => {
  l.scale.value = withTiming(FROM, { duration: ms, easing: EASE });
  l.fade.value = withTiming(0, { duration: ms, easing: EASE });
};
export const setLook = (l, to) => { cancelAnimation(l.scale); l.scale.value = to; };

export const AndroidFace = memo(function AndroidFace({ look, children }) {
  const style = useAnimatedStyle(() => ({ opacity: look.fade.value, transform: [{ scale: look.scale.value }] }));
  return <Animated.View collapsable={false} style={[styles.fill, style]}>{children}</Animated.View>;
});
const styles = StyleSheet.create({ fill: { flex: 1 } });
