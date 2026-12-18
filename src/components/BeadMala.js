import React, { useEffect, useMemo, useRef } from "react";
import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from "react-native-svg";
import { IMAM_PX } from "../data/beads";

// A real tasbeeh: a loop of stone beads with the imam bead and its tassel at
// the top. Every tap pulls the string by one bead, so one bead slides in
// behind the imam bead, and the tassel sways.
//
// Everything is laid out in a 360 x 476 box and scaled to the screen. The
// count sits inside the loop (COUNT_Y) and the tap button below it (BTN_CY),
// so a thumb on the button never hides the number.
export const MALA_W = 360;
export const MALA_H = 476;
export const COUNT_Y = 266;
export const BTN_CY = 380;
export const BTN_D = 112;
export const MALA_BEAD = 31; // bead size: bigger than the old dots and stones
const CX = 180;
const TOP = 196; // the imam bead's centre
const BOTTOM = 458;
const RX = 150;
const IMAM_D = 46;
const RY = (BOTTOM - TOP) / 2;
const CY = TOP + RY;

// The loop is a soft pear shape: narrow by the imam bead, wider below.
function shape(a) {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const widen = 0.74 + (0.26 * (1 - c)) / 2;
  return [CX + RX * s * widen, CY - RY * c];
}

// Points every equal step along the loop, so beads keep an even gap.
export function malaTable(steps = 360) {
  const raw = [];
  const n = 2000;
  for (let i = 0; i <= n; i++) raw.push(shape((2 * Math.PI * i) / n));
  const len = [0];
  for (let i = 1; i <= n; i++) len.push(len[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const L = len[n];
  const X = [];
  const Y = [];
  let j = 0;
  for (let k = 0; k <= steps; k++) {
    const want = (L * k) / steps;
    while (j < n - 1 && len[j + 1] < want) j++;
    const f = len[j + 1] === len[j] ? 0 : (want - len[j]) / (len[j + 1] - len[j]);
    X.push(raw[j][0] + (raw[j + 1][0] - raw[j][0]) * f);
    Y.push(raw[j][1] + (raw[j + 1][1] - raw[j][1]) * f);
  }
  const count = Math.round(L / (MALA_BEAD * 0.95));
  return { X, Y, steps, count, length: L };
}

const TABLE = malaTable();
export const MALA_BEADS = TABLE.count;

function threadPath(scale) {
  let d = "";
  for (let k = 0; k <= TABLE.steps; k += 4) d += `${k ? "L" : "M"}${(TABLE.X[k] * scale).toFixed(1)} ${(TABLE.Y[k] * scale).toFixed(1)}`;
  return d + "Z";
}

function Bead({ i, phase, scale, src }) {
  const size = MALA_BEAD * scale;
  const { X, Y, steps, count } = TABLE;
  const style = useAnimatedStyle(() => {
    let f = ((i + 0.5 + phase.value) / count) % 1;
    if (f < 0) f += 1;
    const p = f * steps;
    const a = Math.min(steps - 1, Math.floor(p));
    const r = p - a;
    const x = X[a] + (X[a + 1] - X[a]) * r;
    const y = Y[a] + (Y[a + 1] - Y[a]) * r;
    return { transform: [{ translateX: x * scale - size / 2 }, { translateY: y * scale - size / 2 }] };
  });
  return (
    <Animated.View style={[styles.bead, { width: size, height: size }, style]}>
      <Image source={src} style={{ width: size, height: size }} contentFit="contain" />
    </Animated.View>
  );
}

// tick: goes up by one on every tap. bead: one of BEAD_STYLES.
export default function BeadMala({ scale, bead, tick, still, day }) {
  const phase = useSharedValue(tick);
  const swing = useSharedValue(0);
  const flash = useSharedValue(0);
  const last = useRef(tick);

  useEffect(() => {
    if (tick === last.current) return;
    const forward = tick > last.current;
    last.current = tick;
    if (still || !forward) {
      phase.value = tick;
      return;
    }
    phase.value = withTiming(tick, { duration: 430, easing: Easing.bezier(0.22, 0.9, 0.25, 1) });
    swing.value = withSequence(
      withTiming(-5, { duration: 90, easing: Easing.out(Easing.quad) }),
      withTiming(3.5, { duration: 260, easing: Easing.inOut(Easing.sin) }),
      withTiming(-1.5, { duration: 280, easing: Easing.inOut(Easing.sin) }),
      withTiming(0, { duration: 320, easing: Easing.out(Easing.sin) })
    );
    flash.value = withSequence(withTiming(1, { duration: 90 }), withTiming(0, { duration: 520 }));
  }, [tick, still, phase, swing, flash]);

  const k = IMAM_D / IMAM_PX; // picture pixels to design units
  const tw = bead.size[0] * k * scale;
  const th = bead.size[1] * k * scale;
  const ox = bead.imam[0] * k * scale;
  const oy = bead.imam[1] * k * scale;
  const tasselStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${swing.value}deg` }] }));
  const haloStyle = useAnimatedStyle(() => ({ opacity: 0.35 + 0.65 * flash.value, transform: [{ scale: 1 + 0.25 * flash.value }] }));
  const thread = useMemo(() => threadPath(scale), [scale]);
  const halo = IMAM_D * 2.1 * scale;

  return (
    <View style={{ width: MALA_W * scale, height: MALA_H * scale }} pointerEvents="none">
      <Svg width={MALA_W * scale} height={MALA_H * scale} style={StyleSheet.absoluteFill}>
        <Path d={thread} fill="none" stroke={day ? "rgba(120,84,30,0.45)" : "rgba(233,200,119,0.45)"} strokeWidth={1.6 * scale} />
      </Svg>
      {Array.from({ length: TABLE.count }).map((_, i) => (
        <Bead key={`${bead.id}-${i}`} i={i} phase={phase} scale={scale} src={bead.bead} />
      ))}
      <Animated.View style={[styles.abs, { left: CX * scale - halo / 2, top: TOP * scale - halo / 2, width: halo, height: halo }, haloStyle]}>
        <Svg width={halo} height={halo}>
          <Defs>
            <RadialGradient id="imamHalo" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={bead.glow} stopOpacity={0.75} />
              <Stop offset="1" stopColor={bead.glow} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={halo / 2} cy={halo / 2} r={halo / 2} fill="url(#imamHalo)" />
        </Svg>
      </Animated.View>
      <Animated.View
        style={[styles.abs, { left: CX * scale - ox, top: TOP * scale - oy, width: tw, height: th, transformOrigin: [ox, oy, 0] }, tasselStyle]}
      >
        <Image source={bead.tassel} style={{ width: tw, height: th }} contentFit="contain" />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: "absolute" },
  bead: { position: "absolute", left: 0, top: 0 },
});
