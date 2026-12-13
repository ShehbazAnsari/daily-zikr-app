import React, { useEffect } from "react";
import { Image, StyleSheet, Text, useColorScheme } from "react-native";
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { Spinner } from "./Loader";
import { WELCOME, welcomeColors } from "../welcome";
import { t } from "../i18n";

// The Barakah wordmark in Alex Brush, as a picture: the font itself is still
// loading while this screen shows.
const WORD = { day: require("../../assets/brand/barakah-day.png"), night: require("../../assets/brand/barakah-night.png") };

// The app's own loader at start: the turning gold star and tasbeeh ring,
// Barakah and a line beneath, on the native splash's own colour (cream by day,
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
      <Image source={scheme === "dark" ? WORD.night : WORD.day} style={styles.word} accessibilityRole="header" accessibilityLabel="Barakah" fadeDuration={0} />
      <Text style={[styles.line, { color: c.line }]}>{t("Your daily companion for Quran, dhikr and prayer")}</Text>
      <Text style={[styles.tags, { color: c.spinner }]}>Quran · Tasbeeh · Namaz · Dua</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: "center", justifyContent: "center", gap: 12, zIndex: 10 },
  word: { width: 186, height: 48, resizeMode: "contain" },
  line: { fontSize: 14.5, textAlign: "center", paddingHorizontal: 32 },
  tags: { fontSize: 11.5, letterSpacing: 1.2, marginTop: -4 },
});
