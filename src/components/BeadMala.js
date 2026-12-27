import React, { memo, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from "react-native-svg";
import { IMAM_PX } from "../data/beads";
import { useHeld } from "../held";

// A real tasbeeh string: big stone beads on a gently sagging thread that runs
// across the whole screen, with the imam bead and its tassel standing in the
// middle. Every tap pulls the string by one bead, so the beads slide along
// the thread and the tassel sways.
//
// Sizes are design units (the screen is 390 wide in the design) times scale.
export const STRING_Y = 406; // where the imam bead sits, in design units from the top of the design
export const STRING_K = 0.0023; // how much the thread sags: y = STRING_Y + K * x * x
export const BEAD_GAP = 54; // bead to bead, along the thread
export const BEAD_SIZE = 50;
export const LAYER_TOP = 196; // the string's layer starts here (room for the tallest tassel), in design units
export const LAYER_H = 330;
const TASSEL = 0.5; // the tassel pictures are drawn at twice the size we show them
const SLIDE_MS = 480;
const WET = [require("../../assets/weather/wet_0.webp"), require("../../assets/weather/wet_1.webp"), require("../../assets/weather/wet_2.webp")];
const WET_TASSEL = require("../../assets/weather/wet_tassel.webp");
const CAPS_DAY = [require("../../assets/weather/cap_a_day.webp"), require("../../assets/weather/cap_b_day.webp")];
const CAPS_NIGHT = [require("../../assets/weather/cap_a_night.webp"), require("../../assets/weather/cap_b_night.webp")];
const TOP_DAY = require("../../assets/weather/top_day.webp");
const TOP_NIGHT = require("../../assets/weather/top_night.webp");

// Points along the thread every 2 units of length, from the left end to the
// right end; half is half the screen's width in design units.
export function stringTable(half) {
  const xmax = half + 40;
  const N = 600;
  const raw = [[-xmax, STRING_K * xmax * xmax, 0]];
  for (let i = 1; i <= N; i++) {
    const x = -xmax + (2 * xmax * i) / N;
    const y = STRING_K * x * x;
    const p = raw[i - 1];
    raw.push([x, y, p[2] + Math.hypot(x - p[0], y - p[1])]);
  }
  const len = raw[N][2];
  const X = [];
  const Y = [];
  let j = 0;
  for (let s = 0; s <= len; s += 2) {
    while (j < N - 1 && raw[j + 1][2] < s) j++;
    const a = raw[j];
    const b = raw[j + 1];
    const u = b[2] === a[2] ? 0 : (s - a[2]) / (b[2] - a[2]);
    X.push(a[0] + (b[0] - a[0]) * u);
    Y.push(a[1] + (b[1] - a[1]) * u);
  }
  // An even count puts a bead exactly in the middle of the thread at rest,
  // so the imam bead and its tassel always sit on a bead, never between two.
  let count = Math.ceil(len / BEAD_GAP) + 1;
  if (count % 2) count += 1;
  return { X, Y, len, count };
}

function Bead({ i, phase, scale, cx, src, table, coat }) {
  const pic = useHeld(src);
  const size = BEAD_SIZE * scale;
  const { X, Y, len, count } = table;
  const total = count * BEAD_GAP;
  const style = useAnimatedStyle(() => {
    // Bead i sits at a place along the thread; one tap moves it one gap right.
    let s = ((i + phase.value) * BEAD_GAP) % total;
    if (s < 0) s += total;
    s -= (total - len) / 2;
    if (s < 0 || s > len) return { opacity: 0 };
    const p = s / 2;
    const a = Math.min(X.length - 2, Math.floor(p));
    const r = p - a;
    const x = X[a] + (X[a + 1] - X[a]) * r;
    const y = Y[a] + (Y[a + 1] - Y[a]) * r;
    return {
      opacity: 1,
      transform: [{ translateX: cx + x * scale - size / 2 }, { translateY: (STRING_Y + y - LAYER_TOP) * scale - size / 2 }],
    };
  });
  return (
    <Animated.View style={[styles.bead, { width: size, height: size }, style]}>
      <Image source={pic} style={{ width: size, height: size }} contentFit="contain" transition={0} priority="high" cachePolicy="memory-disk" />
      {coat ? (
        <>
          <Animated.View style={[styles.abs, { left: -7 * scale, top: -7 * scale, width: 64 * scale, height: 64 * scale, transformOrigin: [32 * scale, 8 * scale, 0] }, coat.cap]}>
            <Image source={coat.caps[i % 2]} style={StyleSheet.absoluteFill} contentFit="fill" transition={0} />
          </Animated.View>
          {coat.film ? (
            <Animated.View style={[styles.abs, { left: -17 * scale, top: -19 * scale, width: 84 * scale, height: 150 * scale }, coat.wet]}>
              <Image source={WET[i % 3]} autoplay style={StyleSheet.absoluteFill} contentFit="fill" transition={0} />
            </Animated.View>
          ) : null}
        </>
      ) : null}
    </Animated.View>
  );
}

// width: the screen's width in pixels. ref.current.pull() moves the string by one
// bead; it runs on the UI thread, so nothing is drawn again for it.
// bead: one of BEAD_STYLES. Place it at LAYER_TOP * scale in the design frame.
export default memo(function BeadMala({ ref, scale, width, bead, still, day, sky }) {
  const phase = useSharedValue(0);
  const swing = useSharedValue(0);
  const flash = useSharedValue(0);
  const at = useRef(0);
  const half = width / 2 / scale;
  const table = useMemo(() => stringTable(half), [half]);

  // Under rain water gathers on the beads and the tassel, runs down and drips (small films);
  // under snow a cap grows on each. A tap shakes much of it off (what flies is in Weather.js).
  // Without weather (sky undefined) none of this is there.
  const wet = useSharedValue(0);
  const cap = useSharedValue(0);
  const [film, setFilm] = useState(sky === "rain");
  if (sky === "rain" && !film) setFilm(true);
  useEffect(() => {
    wet.value = withTiming(sky === "rain" ? 1 : 0, { duration: 4000 });
    cap.value = withTiming(sky === "snow" ? 1 : 0, { duration: sky === "snow" ? 14000 : 9000 });
    if (sky === "rain") return undefined;
    const timer = setTimeout(() => setFilm(false), 4200);
    return () => clearTimeout(timer);
  }, [sky, wet, cap]);
  // In steps, so that a slow change does not repaint every bead on every frame.
  const wetStyle = useAnimatedStyle(() => ({ opacity: Math.round(wet.value * 12) / 12 }));
  const capStyle = useAnimatedStyle(() => {
    const c = Math.round(cap.value * 12) / 12;
    return { opacity: Math.min(1, c * 4), transform: [{ scaleY: 0.6 + 0.4 * c }] };
  });
  const coat = useMemo(() => (sky ? { cap: capStyle, wet: wetStyle, film, caps: day ? CAPS_DAY : CAPS_NIGHT } : null), [!sky, day, film, wetStyle, capStyle]); // eslint-disable-line react-hooks/exhaustive-deps

  const pull = () => {
    at.current += 1;
    if (sky === "snow") cap.value = withSequence(withTiming(0.25, { duration: 140 }), withTiming(1, { duration: 9000 }));
    if (sky === "rain") wet.value = withSequence(withTiming(0.5, { duration: 120 }), withTiming(1, { duration: 1500 }));
    if (still) {
      phase.value = at.current;
      return;
    }
    phase.value = withTiming(at.current, { duration: SLIDE_MS, easing: Easing.bezier(0.22, 0.9, 0.25, 1) });
    swing.value = withSequence(
      withTiming(-5, { duration: 90, easing: Easing.out(Easing.quad) }),
      withTiming(3.5, { duration: 260, easing: Easing.inOut(Easing.sin) }),
      withTiming(-1.5, { duration: 280, easing: Easing.inOut(Easing.sin) }),
      withTiming(0, { duration: 320, easing: Easing.out(Easing.sin) })
    );
    flash.value = withSequence(withTiming(1, { duration: 90 }), withTiming(0, { duration: 520 }));
  };
  // A bird has landed: the tassel gives and settles.
  const nudge = (dir) => {
    swing.value = withSequence(
      withTiming(2.6 * dir, { duration: 160, easing: Easing.out(Easing.quad) }),
      withTiming(-1.2 * dir, { duration: 300, easing: Easing.inOut(Easing.sin) }),
      withTiming(0, { duration: 340, easing: Easing.out(Easing.sin) })
    );
  };
  useImperativeHandle(ref, () => ({ pull, nudge }), [still, sky]); // eslint-disable-line react-hooks/exhaustive-deps

  const tassel = useHeld(bead.tassel);
  const cx = width / 2;
  const imamY = (STRING_Y - LAYER_TOP) * scale;
  const k = TASSEL * scale;
  const tw = bead.size[0] * k;
  const th = bead.size[1] * k;
  const ox = bead.imam[0] * k;
  const oy = bead.imam[1] * k;
  const halo = IMAM_PX * TASSEL * 2.2 * scale;
  const tasselStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${swing.value}deg` }] }));
  const haloStyle = useAnimatedStyle(() => ({ opacity: 0.4 + 0.6 * flash.value, transform: [{ scale: 1 + 0.25 * flash.value }] }));
  const thread = useMemo(() => {
    let d = "";
    for (let i = 0; i < table.X.length; i += 3) {
      d += `${i ? "L" : "M"}${(cx + table.X[i] * scale).toFixed(1)} ${((STRING_Y + table.Y[i] - LAYER_TOP) * scale).toFixed(1)}`;
    }
    return d;
  }, [table, cx, scale]);

  return (
    <View style={{ width, height: LAYER_H * scale }} pointerEvents="none">
      <Svg width={width} height={LAYER_H * scale} style={StyleSheet.absoluteFill}>
        <Path d={thread} fill="none" stroke={day ? "rgba(120,84,30,0.55)" : "rgba(233,200,119,0.6)"} strokeWidth={1.8 * scale} />
      </Svg>
      {Array.from({ length: table.count }).map((_, i) => (
        <Bead key={`${bead.id}-${i}`} i={i} phase={phase} scale={scale} cx={cx} src={bead.bead} table={table} coat={coat} />
      ))}
      <Animated.View style={[styles.abs, { left: cx - halo / 2, top: imamY - halo / 2, width: halo, height: halo }, haloStyle]}>
        <Svg width={halo} height={halo}>
          <Defs>
            <RadialGradient id="imamHalo" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={bead.glow} stopOpacity={0.7} />
              <Stop offset="1" stopColor={bead.glow} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={halo / 2} cy={halo / 2} r={halo / 2} fill="url(#imamHalo)" />
        </Svg>
      </Animated.View>
      <Animated.View style={[styles.abs, { left: cx - ox, top: imamY - oy, width: tw, height: th, transformOrigin: [ox, oy, 0] }, tasselStyle]}>
        <Image source={tassel} style={{ width: tw, height: th }} contentFit="contain" transition={0} priority="high" cachePolicy="memory-disk" />
        {sky ? (
          <Animated.View style={[styles.abs, { left: ox - 55 * scale, top: -13 * scale, width: 110 * scale, height: 50 * scale, transformOrigin: [55 * scale, 20 * scale, 0] }, capStyle]}>
            <Image source={day ? TOP_DAY : TOP_NIGHT} style={StyleSheet.absoluteFill} contentFit="fill" transition={0} />
          </Animated.View>
        ) : null}
        {film ? (
          <Animated.View style={[styles.abs, { left: ox - 64 * scale, top: -10 * scale, width: 128 * scale, height: 170 * scale }, wetStyle]}>
            <Image source={WET_TASSEL} autoplay style={StyleSheet.absoluteFill} contentFit="fill" transition={0} />
          </Animated.View>
        ) : null}
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  abs: { position: "absolute" },
  bead: { position: "absolute", left: 0, top: 0 },
});
