import React, { useEffect } from "react";
import { Platform, StyleSheet, useWindowDimensions } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withTiming, Easing } from "react-native-reanimated";
import Under, { peek, peeking } from "./Under";

// Swipe from left to right anywhere on a screen to go back, like turning back
// a page. iPhones already do this natively (set in the navigator), so this
// covers Android phones and the web. Vertical scrolling is left alone.
// The page it came from is there underneath, a little in the shade until it is in front.
export default function withSwipeBack(Screen) {
  function SwipeBackScreen(props) {
    const { width } = useWindowDimensions();
    const x = useSharedValue(0);
    useEffect(() => () => { peek(false); peeking.value = 0; }, []);
    // If the page is still in front after all, it slides back into place.
    const settle = () => {
      peek(false);
      peeking.value = 0;
      if (props.navigation.isFocused()) x.value = withTiming(0, { duration: 220, easing: Easing.out(Easing.cubic) });
    };
    const goBack = () => {
      if (props.navigation.canGoBack()) props.navigation.goBack();
      requestAnimationFrame(settle);
    };
    const pan = Gesture.Pan()
      .enabled(Platform.OS !== "ios")
      .activeOffsetX(18)
      .failOffsetX(-18)
      .failOffsetY([-14, 14])
      .onStart(() => { peeking.value = 1; runOnJS(peek)(true); })
      .onUpdate((e) => {
        x.value = Math.max(0, e.translationX);
      })
      .onEnd((e) => {
        if (e.translationX > width * 0.28 || e.velocityX > 700) {
          x.value = withTiming(width, { duration: 180, easing: Easing.out(Easing.quad) }, (done) => done && runOnJS(goBack)());
        } else {
          x.value = withTiming(0, { duration: 200, easing: Easing.out(Easing.cubic) }, (done) => { if (done) { peeking.value = 0; runOnJS(peek)(false); } });
        }
      });
    const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
    const shade = useAnimatedStyle(() => ({ opacity: x.value > 0 ? 0.32 * (1 - x.value / width) : 0 }));
    return (
      <Under>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.shade, shade]} />
        <GestureDetector gesture={pan}>
          <Animated.View style={[styles.fill, style]}>
            <Screen {...props} />
          </Animated.View>
        </GestureDetector>
      </Under>
    );
  }
  SwipeBackScreen.displayName = `SwipeBack(${Screen.displayName || Screen.name || "Screen"})`;
  return SwipeBackScreen;
}

const styles = StyleSheet.create({ fill: { flex: 1 }, shade: { backgroundColor: "#000000" } });
