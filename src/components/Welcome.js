import React, { useEffect } from "react";
import { StyleSheet, Text, useColorScheme } from "react-native";
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { Spinner } from "./Loader";
import { WELCOME, welcomeColors } from "../welcome";

// The app's own loader at start: the turning gold star and tasbeeh ring,
// Barakah and a line beneath, on the native splash's own colour (cream by day,
// emerald at night), so the splash fades straight onto it. When the app is ready it fades into Home.
export default function Welcome({ leaving, onMarkShown, onGone }) {
  const fade = useSharedValue(1);
  const c = welcomeColors(useColorScheme());

  // Drawn on the first frame: the native splash can go now.
  useEffect(() => {
    onMarkShown && onMarkShown();
  }, [onMarkShown]);

  useEffect(() => {
    if (!leaving) return;
    fade.value = withTiming(0, { duration: WELCOME.outMs, easing: Easing.inOut(Easing.quad) }, (done) => {
      if (done && onGone) runOnJS(onGone)();
    });
  }, [leaving, fade, onGone]);

  const screen = useAnimatedStyle(() => ({ opacity: fade.value }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.root, { backgroundColor: c.bg }, screen]} pointerEvents={leaving ? "none" : "auto"}>
      <Spinner size={84} color={c.spinner} />
      {/* system font on purpose: the brand fonts may still be loading */}
      <Text style={[styles.name, { color: c.name }]}>Barakah</Text>
      <Text style={[styles.line, { color: c.line }]}>Preparing your Quran and zikr…</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: "center", justifyContent: "center", gap: 12, zIndex: 10 },
  name: { fontSize: 22, fontWeight: "600" },
  line: { fontSize: 14 },
});
