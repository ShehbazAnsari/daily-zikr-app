import React, { useEffect } from "react";
import { StyleSheet, View, useColorScheme, useWindowDimensions } from "react-native";
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Stop } from "react-native-svg";
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { Spinner } from "./Loader";
import FitText from "./FitText";
import { WELCOME, welcomeColors } from "../welcome";
import { WORDMARK } from "../data/wordmark";
import { t } from "../i18n";

// The Zahra wordmark, drawn: a font or a picture would still be loading while
// the loader already turns, and the name came up to 0.7 s after it.
function Word({ dark, color, w }) {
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

// Zahra also means a flower in bloom: three rings of gold petals open around
// the loader, which is the flower's heart. Drawn, not a picture, so it is there
// from the first frame; only opacity, turn and size move, on the UI thread.
const BOX = 392; // the flower's own drawing size
const RINGS = [
  { n: 16, r0: 60, r1: 190, w: 17, off: 11.25, line: 0.8, op: 0.5, delay: 260, ms: 760 },
  { n: 8, r0: 54, r1: 160, w: 40, off: 22.5, line: 1.2, op: 0.8, delay: 120, ms: 760 },
  { n: 8, r0: 50, r1: 120, w: 38, off: 0, line: 1.2, op: 1, delay: 0, ms: 700 },
];
export function petal(r0, r1, w) {
  const at = (f) => -(r0 + (r1 - r0) * f);
  return `M0 ${-r0}C${w} ${at(0.28)} ${w * 0.62} ${at(0.74)} 0 ${-r1}C${-w * 0.62} ${at(0.74)} ${-w} ${at(0.28)} 0 ${-r0}Z`;
}

function Ring({ ring, i, size, color }) {
  const open = useSharedValue(0);
  useEffect(() => {
    open.value = withDelay(ring.delay, withTiming(1, { duration: ring.ms, easing: Easing.out(Easing.cubic) }));
  }, [open, ring]);
  const move = useAnimatedStyle(() => ({
    opacity: ring.op * (0.25 + 0.75 * open.value),
    transform: [{ rotate: `${(1 - open.value) * -26}deg` }, { scale: 0.5 + 0.5 * open.value }],
  }));
  const c = BOX / 2;
  const d = petal(ring.r0, ring.r1, ring.w);
  const vein = `M0 ${-ring.r0 - 8}V${-ring.r1 + (ring.r1 - ring.r0) * 0.3}`;
  return (
    <Animated.View style={[StyleSheet.absoluteFill, move]}>
      <Svg width={size} height={size} viewBox={`0 0 ${BOX} ${BOX}`}>
        <Defs>
          <LinearGradient id={`petal${i}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#F6DE9A" stopOpacity={0.42} />
            <Stop offset="1" stopColor="#C9A24D" stopOpacity={0.05} />
          </LinearGradient>
        </Defs>
        {Array.from({ length: ring.n }, (_, k) => (
          <G key={k} transform={`translate(${c} ${c}) rotate(${ring.off + (k * 360) / ring.n})`}>
            <Path d={d} fill={`url(#petal${i})`} stroke={color} strokeWidth={ring.line} />
            <Path d={vein} stroke={color} strokeOpacity={0.45} strokeWidth={0.8} />
          </G>
        ))}
      </Svg>
    </Animated.View>
  );
}

function Flower({ size, c }) {
  const heart = (94 * size) / BOX; // the clear middle the loader sits in
  const mid = Math.max(heart, 94);
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      {RINGS.map((ring, i) => <Ring key={i} ring={ring} i={i} size={size} color={c.spinner} />)}
      <View style={{ width: mid, height: mid, borderRadius: mid / 2, backgroundColor: c.bg, borderWidth: 1, borderColor: c.spinner + "99", alignItems: "center", justifyContent: "center" }}>
        <Spinner size={84} color={c.spinner} />
      </View>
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
  const { width, height } = useWindowDimensions();
  // The flower fills a phone's width, shrinks on short screens so the words
  // keep their room, and grows a little on tablets.
  const size = Math.round(Math.max(236, Math.min(width - 8, height * 0.46, 500)));
  const k = Math.max(0.86, Math.min(1.3, size / 382));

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
      <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <RadialGradient id="bloom" cx={width / 2} cy={height * 0.4} r={size * 0.8} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor="#F0C766" stopOpacity={0.34} />
            <Stop offset="1" stopColor="#F0C766" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={width / 2} cy={height * 0.4} r={size * 0.8} fill="url(#bloom)" />
      </Svg>
      <Flower size={size} c={c} />
      <View style={{ marginTop: 26 * k }}><Word dark={scheme === "dark"} color={c.name} w={Math.round(164 * k)} /></View>
      <FitText style={[styles.line, { color: c.line, fontSize: 15 * k, lineHeight: 24 * k, marginTop: 26 * k, width: Math.min(width - 36, 520) }]} numberOfLines={1} minimumFontScale={0.6}>{t("Your daily companion for Quran, Dhikr and Prayer")}</FitText>
      <View style={[styles.rule, { marginTop: 18 * k }]}>
        <View style={[styles.ruleLine, { backgroundColor: c.spinner }]} />
        <View style={[styles.ruleGem, { backgroundColor: c.spinner }]} />
        <View style={[styles.ruleLine, { backgroundColor: c.spinner }]} />
      </View>
      <FitText style={[styles.tags, { color: c.spinner, fontSize: 12.5 * k, lineHeight: 20 * k, marginTop: 18 * k, width: Math.min(width - 36, 520) }]} numberOfLines={1} minimumFontScale={0.6}>Quran · Tasbeeh · Dua · Mothers</FitText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: "center", justifyContent: "center", zIndex: 10 },
  word: { alignItems: "center", justifyContent: "center" },
  line: { textAlign: "center" },
  rule: { flexDirection: "row", alignItems: "center", gap: 10 },
  ruleLine: { width: 44, height: 1, opacity: 0.55 },
  ruleGem: { width: 7, height: 7, transform: [{ rotate: "45deg" }] },
  tags: { letterSpacing: 1.6, textAlign: "center" },
});
