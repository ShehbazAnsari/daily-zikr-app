import React, { memo, useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useIsFocused } from "@react-navigation/native";
import Svg, { Ellipse, Path } from "react-native-svg";
import { LinearGradient } from "expo-linear-gradient";
import { FLOCK, GLIDERS, SPARKLES, birdWait, gliderAt, nextFlock, nextStar, starWait, wingAt } from "../skyVisits";
import { Bank, CLOUDS } from "./Weather";
import { clockNow } from "../clock";

// What passes across the sky behind the tasbeeh (see skyVisits.js). Nothing here ever
// draws the screen again: a timer picks the next one, and it moves on the UI thread
// alone, so counting stays as quick as without it. Away from the tab nothing runs.
const HIDDEN = { on: 0 };

export const ShootingStar = memo(function ShootingStar({ width, height }) {
  const seen = useIsFocused();
  const star = useSharedValue(HIDDEN);
  const f = useSharedValue(0);
  useEffect(() => {
    if (!seen) return undefined;
    let timer;
    const wait = (first) => {
      timer = setTimeout(() => {
        const s = nextStar();
        f.value = 0;
        star.value = { ...s, on: 1 };
        f.value = withTiming(1, { duration: s.ms, easing: Easing.out(Easing.quad) });
        wait(false);
      }, starWait(first) * 1000);
    };
    wait(true);
    return () => {
      clearTimeout(timer);
      cancelAnimation(f);
      f.value = 0;
      star.value = HIDDEN;
    };
  }, [seen, f, star]);
  const L = Math.round(width * 0.5);
  const style = useAnimatedStyle(() => {
    const s = star.value;
    const u = f.value;
    if (!s.on || u <= 0 || u >= 1) return { opacity: 0 };
    const a = (s.angle * Math.PI) / 180;
    const go = s.far * width * u;
    // The head is at the right end of the streak: the tail grows out behind it.
    const light = u < 0.12 ? u / 0.12 : u > 0.55 ? 1 - (u - 0.55) / 0.45 : 1;
    return {
      opacity: s.bright * light,
      transform: [
        { translateX: s.x * width + s.dir * go * Math.cos(a) - L },
        { translateY: s.y * height + go * Math.sin(a) },
        { rotate: `${s.dir === 1 ? s.angle : 180 - s.angle}deg` },
      ],
    };
  });
  // Only the tail grows; the head stays round.
  const tail = useAnimatedStyle(() => ({ transform: [{ scaleX: star.value.on ? (star.value.tail / 0.5) * Math.min(1, f.value * 3.2) : 0 }] }));
  return (
    <Animated.View testID="shooting-star" pointerEvents="none" style={[styles.star, { width: L, transformOrigin: [L, 7, 0] }, style]}>
      <Animated.View style={[styles.trail, { transformOrigin: [L - 2, 1.2, 0] }, tail]}>
        <LinearGradient colors={["rgba(255,255,255,0)", "rgba(214,228,255,0.45)", "#FFFFFF"]} locations={[0, 0.65, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <View style={styles.halo} />
      <View style={styles.glow} />
      <View style={styles.head} />
    </Animated.View>
  );
});

// One bird, as seen from afar: both wings as one curved shape that folds up and down
// about the body, which is drawn apart so that it never folds.
const WING = "M0 1.4C3.6 -0.6 8 1 11.4 6.2C12.6 8 14.4 8 15.6 6.2C18.4 1.6 21.8 0 25.6 1.8C21.8 2.4 18.6 5 16.4 9.2C15 11.2 12.4 11.2 10.8 9.2C8 5 4.6 2.6 0 1.4Z";
const Bird = memo(function Bird({ i, flock, f, clock, width, height, color }) {
  const place = useAnimatedStyle(() => {
    const k = flock.value;
    const b = k.on ? k.birds[i] : null;
    if (!b || !b.on || f.value <= 0 || f.value >= 1) return { opacity: 0 };
    const t = clock.value;
    const span = width + 200;
    const lead = k.dir === 1 ? -100 + span * f.value : width + 100 - span * f.value;
    return {
      opacity: 0.86,
      transform: [
        { translateX: lead - k.dir * b.back * k.size },
        { translateY: height * (k.y + k.rise * f.value) + b.side * k.size + 5 * Math.sin(t * 0.9 + b.from * 6.283) - 1.6 * wingAt(t, b) },
        { scale: k.size * b.size },
        { scaleX: k.dir },
        { rotate: "-5deg" },
      ],
    };
  });
  const wings = useAnimatedStyle(() => {
    const k = flock.value;
    if (!k.on || !k.birds[i].on) return {};
    const w = wingAt(clock.value, k.birds[i]);
    return { transform: [{ scaleY: w >= 0 ? 0.2 + 0.95 * w : 0.2 + 0.85 * w }] };
  });
  return (
    <Animated.View style={[styles.bird, place]}>
      <Animated.View style={[styles.wings, wings]}>
        <Svg width={26} height={12} viewBox="0 0 26 12"><Path d={WING} fill={color} /></Svg>
      </Animated.View>
      <Svg width={26} height={16} viewBox="0 0 26 16" style={styles.body}>
        <Ellipse cx={13.6} cy={10.2} rx={3.6} ry={1.35} fill={color} />
        <Path d="M10.6 10.2L7.4 9.2L7.6 11.4Z" fill={color} />
      </Svg>
    </Animated.View>
  );
});

const LINE = Array.from({ length: FLOCK }, (_, i) => i);
export const Birds = memo(function Birds({ width, height, clock, color = "#4B3838" }) {
  const seen = useIsFocused();
  const flock = useSharedValue(HIDDEN);
  const f = useSharedValue(0);
  useEffect(() => {
    if (!seen) return undefined;
    let timer;
    const wait = (first) => {
      timer = setTimeout(() => {
        const k = nextFlock(clockNow().getHours());
        f.value = 0;
        flock.value = { ...k, on: 1 };
        f.value = withTiming(1, { duration: k.ms, easing: Easing.linear });
        timer = setTimeout(() => wait(false), k.ms);
      }, birdWait(first, clockNow().getHours()) * 1000);
    };
    wait(true);
    return () => {
      clearTimeout(timer);
      cancelAnimation(f);
      f.value = 0;
      flock.value = HIDDEN;
    };
  }, [seen, f, flock]);
  return (
    <View testID="birds" pointerEvents="none" style={StyleSheet.absoluteFill}>
      {LINE.map((i) => <Bird key={i} i={i} flock={flock} f={f} clock={clock} width={width} height={height} color={color} />)}
    </View>
  );
});

// A bird sailing far away on still wings, with a beat now and then.
const Glider = memo(function Glider({ g, clock, width, height, color }) {
  const place = useAnimatedStyle(() => {
    const p = gliderAt(clock.value, g);
    return { opacity: 0.72, transform: [{ translateX: p.x * width }, { translateY: p.y * height }, { scale: p.size }, { scaleX: Math.abs(p.face) < 0.25 ? (p.face < 0 ? -0.25 : 0.25) : p.face }] };
  });
  const wings = useAnimatedStyle(() => ({ transform: [{ scaleY: 0.5 + 0.5 * wingAt(clock.value * 0.5, g) }] }));
  return (
    <Animated.View style={[styles.bird, place]}>
      <Animated.View style={[styles.wings, wings]}><Svg width={26} height={12} viewBox="0 0 26 12"><Path d={WING} fill={color} /></Svg></Animated.View>
      <Svg width={26} height={16} viewBox="0 0 26 16" style={styles.body}><Ellipse cx={13.6} cy={10.2} rx={3.6} ry={1.35} fill={color} /></Svg>
    </Animated.View>
  );
});

// A star that breathes: four fine points.
const Sparkle = memo(function Sparkle({ q, clock, width, height }) {
  const [x, y, size, secs, from] = q;
  const style = useAnimatedStyle(() => {
    const u = 0.5 + 0.5 * Math.sin((6.2832 * (clock.value + from)) / secs);
    return { opacity: 0.12 + 0.88 * u * u, transform: [{ scale: 0.55 + 0.5 * u }] };
  });
  return (
    <Animated.View style={[styles.sparkle, { left: x * width - size, top: y * height - size, width: size * 2, height: size * 2 }, style]}>
      <Svg width={size * 2} height={size * 2} viewBox="-10 -10 20 20">
        <Path d="M0 -10C0.7 -2.4 2.4 -0.7 10 0C2.4 0.7 0.7 2.4 0 10C-0.7 2.4 -2.4 0.7 -10 0C-2.4 -0.7 -0.7 -2.4 0 -10Z" fill="#FFF8E2" />
      </Svg>
    </Animated.View>
  );
});

// The open sky over a real scene: light clouds that drift by and two birds far off by day;
// thin clouds in the moonlight and a few sparkling stars by night. The clouds are the
// weather's own pictures, so nothing is added to the app.
export const OpenSky = memo(function OpenSky({ width, height, night, clock }) {
  const u = Math.max(width / 390, height / 844);
  const amount = useSharedValue(0);
  useEffect(() => { amount.value = withTiming(1, { duration: 2600 }); }, [amount]);
  const src = night ? CLOUDS.night : CLOUDS.day;
  return (
    <View testID="open-sky" pointerEvents="none" style={StyleSheet.absoluteFill}>
      {night ? SPARKLES.map((q, i) => <Sparkle key={i} q={q} clock={clock} width={width} height={height} />) : null}
      <Bank src={src} y={70 * u} w={620 * u} secs={190} amount={amount} most={night ? 0.34 : 0.62} clock={clock} width={width} />
      <Bank src={src} y={150 * u} w={430 * u} secs={120} amount={amount} most={night ? 0.22 : 0.42} clock={clock} width={width} flip />
      {night ? null : GLIDERS.map((g, i) => <Glider key={i} g={g} clock={clock} width={width} height={height} color="#5A4646" />)}
    </View>
  );
});

const styles = StyleSheet.create({
  sparkle: { position: "absolute", opacity: 0 },
  star: { position: "absolute", left: 0, top: -7, height: 14, opacity: 0 },
  trail: { position: "absolute", left: 0, right: 2, top: 5.8, height: 2.4, borderRadius: 2, overflow: "hidden" },
  halo: { position: "absolute", right: -5, top: 0, width: 14, height: 14, borderRadius: 7, backgroundColor: "rgba(200,220,255,0.09)" },
  glow: { position: "absolute", right: -2, top: 2.8, width: 8.4, height: 8.4, borderRadius: 5, backgroundColor: "rgba(214,228,255,0.24)" },
  head: { position: "absolute", right: 0, top: 4.8, width: 4.4, height: 4.4, borderRadius: 3, backgroundColor: "#FFFFFF" },
  bird: { position: "absolute", left: -13, top: -10, width: 26, height: 16, opacity: 0 },
  // folds about the shoulders, where the wings meet the body
  wings: { position: "absolute", left: 0, top: 0, width: 26, height: 12, transformOrigin: [13, 10, 0] },
  body: { position: "absolute", left: 0, top: 0 },
});
