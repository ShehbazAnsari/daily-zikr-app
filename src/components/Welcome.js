import React, { useEffect, useRef } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from "react-native-reanimated";
import { WELCOME } from "../welcome";

const MARK = require("../../assets/splash-icon.png");

// The launch screen the app draws itself. Its first frame is the native splash
// to the pixel (same plum, same medallion, same place); then the medallion
// breathes softly, the name and a line rise in beneath it, and when the app is ready
// the whole screen fades away into Home.
export default function Welcome({ leaving, onMarkShown, onGone }) {
  const glow = useSharedValue(0);
  const words = useSharedValue(0);
  const fade = useSharedValue(1);
  const shown = useRef(false);

  useEffect(() => {
    glow.value = withRepeat(withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.quad) }), -1, true);
    words.value = withDelay(WELCOME.nativeFadeMs, withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) }));
  }, [glow, words]);

  useEffect(() => {
    if (!leaving) return;
    fade.value = withTiming(0, { duration: WELCOME.outMs, easing: Easing.inOut(Easing.quad) }, (done) => {
      if (done && onGone) runOnJS(onGone)();
    });
  }, [leaving, fade, onGone]);

  const screen = useAnimatedStyle(() => ({ opacity: fade.value }));
  const mark = useAnimatedStyle(() => ({ opacity: 1 - glow.value * 0.12, transform: [{ scale: 1 + glow.value * 0.03 }] }));
  const text = useAnimatedStyle(() => ({ opacity: words.value, transform: [{ translateY: (1 - words.value) * 10 }] }));

  const markShown = () => {
    if (shown.current) return;
    shown.current = true;
    onMarkShown && onMarkShown();
  };
  const w = WELCOME.markWidth;

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.root, screen]} pointerEvents={leaving ? "none" : "auto"}>
      <View style={{ width: w, height: w, alignItems: "center", justifyContent: "center" }}>
        <Animated.View style={mark}>
          <Image source={MARK} style={{ width: w, height: w }} onLoad={markShown} onError={markShown} fadeDuration={0} />
        </Animated.View>
      </View>
      {/* below the medallion, out of the way of its centred place */}
      <Animated.View style={[styles.words, { top: "50%", marginTop: w / 2 + 8 }, text]}>
        <Text style={styles.name} accessibilityRole="header">BARAKAH</Text>
        <View style={styles.rule} />
        <Text style={styles.line}>Quran · Zikr · Duas</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: WELCOME.bg, alignItems: "center", justifyContent: "center", zIndex: 10 },
  words: { position: "absolute", left: 0, right: 0, alignItems: "center" },
  // system serif on purpose: the brand fonts may still be loading
  name: { color: "#EFCB78", fontSize: 26, letterSpacing: 7, fontWeight: "600", fontFamily: "serif" },
  rule: { width: 46, height: 1, backgroundColor: "#EFCB78", opacity: 0.5, marginVertical: 10 },
  line: { color: "#D8C7E6", fontSize: 13, letterSpacing: 2 },
});
