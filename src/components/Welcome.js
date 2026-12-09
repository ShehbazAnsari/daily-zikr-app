import React, { useEffect } from "react";
import { StyleSheet, Text } from "react-native";
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { Spinner } from "./Loader";
import { WELCOME } from "../welcome";

// The app's own loader at start: the turning gold star and tasbeeh ring,
// Barakah and a line beneath, on the same plum as the native splash, so the
// splash fades straight onto it. When the app is ready it fades into Home.
export default function Welcome({ leaving, onMarkShown, onGone }) {
  const fade = useSharedValue(1);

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
    <Animated.View style={[StyleSheet.absoluteFill, styles.root, screen]} pointerEvents={leaving ? "none" : "auto"}>
      <Spinner size={84} color="#E9C877" />
      {/* system font on purpose: the brand fonts may still be loading */}
      <Text style={styles.name}>Barakah</Text>
      <Text style={styles.line}>Preparing your Quran and zikr…</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: WELCOME.bg, alignItems: "center", justifyContent: "center", gap: 12, zIndex: 10 },
  name: { fontSize: 22, fontWeight: "600", color: "#F3E3B4" },
  line: { fontSize: 14, color: "#D6C6E4" },
});
