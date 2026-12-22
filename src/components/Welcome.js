import React, { useEffect } from "react";
import { StyleSheet, Text, View, useColorScheme } from "react-native";
import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg";
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { Spinner } from "./Loader";
import { WELCOME, welcomeColors } from "../welcome";
import { WORDMARK } from "../data/wordmark";
import { t } from "../i18n";

// The Zahra wordmark, drawn: a font or a picture would still be loading while
// the loader already turns, and the name came up to 0.7 s after it.
function Word({ dark, color }) {
  const w = 132;
  return (
    <View style={styles.word} accessible accessibilityRole="header" accessibilityLabel="Zahra">
      <Svg width={w} height={(w * WORDMARK.h) / WORDMARK.w} viewBox={`0 0 ${WORDMARK.w} ${WORDMARK.h}`}>
        <Defs>
          <LinearGradient id="wordGold" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FBEAB7" />
            <Stop offset="0.55" stopColor="#DAB057" />
            <Stop offset="1" stopColor="#E9CB82" />
          </LinearGradient>
        </Defs>
        <Path d={WORDMARK.d} fill={dark ? "url(#wordGold)" : color} />
      </Svg>
    </View>
  );
}

// The app's own loader at start: the turning gold star and tasbeeh ring,
// Zahra and a line beneath, on the native splash's own colour (cream by day,
// emerald at night), so the splash fades straight onto it. When the app is ready it fades into Home.
export default function Welcome({ leaving, onMarkShown, onGone }) {
  const fade = useSharedValue(1);
  const scheme = useColorScheme();
  const c = welcomeColors(scheme);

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
      <Word dark={scheme === "dark"} color={c.name} />
      <Text style={[styles.line, { color: c.line }]}>{t("Your daily companion for Quran, Dhikr and Prayer")}</Text>
      <Text style={[styles.tags, { color: c.spinner }]}>Quran · Tasbeeh · Dua · Mothers</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: "center", justifyContent: "center", gap: 12, zIndex: 10 },
  word: { width: 186, height: 48, alignItems: "center", justifyContent: "center" },
  line: { fontSize: 14.5, textAlign: "center", paddingHorizontal: 32 },
  tags: { fontSize: 11.5, letterSpacing: 1.2, marginTop: -4 },
});
