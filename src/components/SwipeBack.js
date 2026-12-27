import React, { startTransition, useEffect, useState } from "react";
import { Platform, StyleSheet, useWindowDimensions } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withTiming, Easing } from "react-native-reanimated";
import TabShell from "./TabShell";

// Swipe from left to right anywhere on a screen to go back, like turning back
// a page. iPhones already do this natively (set in the navigator), so this
// covers Android phones and the web. Vertical scrolling is left alone.
// The page answers a tap at once: it sets off with its own colours, and its
// content is drawn in small pieces on the way.
export default function withSwipeBack(Screen, tone = "Duas") {
  function SwipeBackScreen(props) {
    const { width } = useWindowDimensions();
    const x = useSharedValue(0);
    const [ready, setReady] = useState(false);
    // iPhone: its own swipe leaves a whole page. A page that has one inside it (a topic of
    // Sunnah & Duas) holds that back and asks for this one meanwhile.
    const [inner, setInner] = useState(false);
    useEffect(() => startTransition(() => setReady(true)), []);
    // A screen can keep the user inside it (Sunnah & Duas goes back from a
    // topic to its grid); then the page slides back into place.
    const settle = () => {
      if (props.navigation.isFocused()) x.value = withTiming(0, { duration: 220, easing: Easing.out(Easing.cubic) });
    };
    const goBack = () => {
      if (props.navigation.canGoBack()) props.navigation.goBack();
      requestAnimationFrame(settle);
    };
    const pan = Gesture.Pan()
      .enabled(Platform.OS !== "ios" || inner)
      .activeOffsetX(18)
      .failOffsetX(-18)
      .failOffsetY([-14, 14])
      .onUpdate((e) => {
        x.value = Math.max(0, e.translationX);
      })
      .onEnd((e) => {
        if (e.translationX > width * 0.28 || e.velocityX > 700) {
          x.value = withTiming(width, { duration: 180, easing: Easing.out(Easing.quad) }, (done) => done && runOnJS(goBack)());
        } else {
          x.value = withTiming(0, { duration: 200, easing: Easing.out(Easing.cubic) });
        }
      });
    const style = useAnimatedStyle(() => ({
      transform: [{ translateX: x.value }],
      opacity: 1 - (x.value / width) * 0.25,
    }));
    return (
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.fill, style]}>
          {ready ? <Screen {...props} onInner={setInner} /> : <TabShell name={tone} />}
        </Animated.View>
      </GestureDetector>
    );
  }
  SwipeBackScreen.displayName = `SwipeBack(${Screen.displayName || Screen.name || "Screen"})`;
  return SwipeBackScreen;
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
