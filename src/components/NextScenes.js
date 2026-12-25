import React, { memo, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from "react-native-reanimated";
import { NEXT_ART as ART } from "../data/nextPieces";
import { DROPS, HEART_PERCH, PUMP, RAIN, SWAY, dropAt } from "../heartPath";

// The two scenes of the next release (see src/next.js). "Heart": under a real cloud hangs a dark
// heart; every tap lets a drop fall on it and washes a little more of it clean, and flowers open.
// "Rose": every tap brings a little rain, and a dry valley turns green until the rose opens.
// How far they are is the goal itself (p, 0 to 1), the same number that draws the gold ring.
//
// The clean picture lies over the old one in small pieces, each with its own see-through-ness,
// all moved by p on the UI thread. A tap draws nothing again.

// What a tap moves: the heart pumps (beat), the flowers sway, and in between it breathes (air).
// One of these is shared by the scene and by the bird that sits on it.
export function useSceneMove(still) {
  const air = useSharedValue(0);
  const beat = useSharedValue(0);
  const sway = useSharedValue(0);
  useEffect(() => {
    if (still) return undefined;
    air.value = withRepeat(withTiming(1, { duration: 3600, easing: Easing.inOut(Easing.sin) }), -1, true);
    return () => cancelAnimation(air);
  }, [still, air]);
  return useMemo(() => ({
    air, beat, sway,
    tap() {
      if (still) return;
      const ease = { easing: Easing.inOut(Easing.quad) };
      beat.value = withSequence(...PUMP.map(([to, duration]) => withTiming(to, { duration, ...ease })));
      sway.value = withSequence(...SWAY.map(([to, duration]) => withTiming(to, { duration, ...ease })));
    },
  }), [still, air, beat, sway]);
}

const Piece = memo(function Piece({ d, k, p }) {
  const [pic, x, y, w, h, from, over] = d;
  const style = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, (p.value - from) / over)) }));
  return (
    <Animated.View style={[styles.abs, { left: x * k, top: y * k, width: w * k, height: h * k }, style]}>
      <Image source={pic} style={styles.fill} contentFit="fill" transition={0} />
    </Animated.View>
  );
});

// A flower opens from the point where it sits on the heart, and sways from there.
const Flower = memo(function Flower({ d, k, p, i, move }) {
  const [pic, x, y, w, h, from, over, rx, ry] = d;
  const turn = (i % 2 ? -1 : 1) * (8 + (i % 3) * 2.5); // degrees, each its own way
  const style = useAnimatedStyle(() => {
    const u = Math.min(1, Math.max(0, (p.value - from) / over));
    return { opacity: Math.min(1, u * 2), transform: [{ rotate: `${turn * move.sway.value + (i % 2 ? 1.5 : -1.5) * (move.air.value - 0.5)}deg` }, { scale: (0.25 + 0.75 * u * (2 - u)) * (1 + 0.05 * move.beat.value) }] };
  });
  return (
    <Animated.View style={[styles.abs, { left: x * k, top: y * k, width: w * k, height: h * k, transformOrigin: [rx * k, ry * k, 0] }, style]}>
      <Image source={pic} style={styles.fill} contentFit="fill" transition={0} />
    </Animated.View>
  );
});

const SKY = {
  day: { clear: ["#BCD3E8", "#E6ECEC", "#F4E7D1", "#E2C79E"], dull: ["#A3ABB3", "#C6C6C2", "#C3BCAE", "#ADA28F"], glow: "#FFF6E0" },
  night: { clear: ["#15143A", "#2C1A40", "#4A2034", "#2B1320"], dull: ["#10121C", "#1E1F2B", "#292730", "#18161B"], glow: "#8E9CCB" },
};

// The heart's sky: grey at first, clear and warm at the goal.
export const HeartSky = memo(function HeartSky({ width, height, night, p, cx, cy, r }) {
  const c = SKY[night ? "night" : "day"];
  const dull = useAnimatedStyle(() => ({ opacity: 1 - p.value }));
  const glow = useAnimatedStyle(() => ({ opacity: 0.55 + 0.45 * p.value }));
  const R = r * 1.7;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient colors={c.clear} locations={[0, 0.38, 0.72, 1]} style={{ width, height }} />
      <Animated.View style={[StyleSheet.absoluteFill, dull]}>
        <LinearGradient colors={c.dull} locations={[0, 0.38, 0.72, 1]} style={{ width, height }} />
      </Animated.View>
      <Animated.View style={[styles.abs, { left: cx - R, top: cy - R }, glow]}>
        <Svg width={R * 2} height={R * 2}>
          <Defs>
            <RadialGradient id={`heartGlow${night ? "N" : "D"}`} cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={c.glow} stopOpacity={night ? 0.8 : 0.8} />
              <Stop offset="0.55" stopColor={c.glow} stopOpacity={night ? 0.36 : 0.3} />
              <Stop offset="1" stopColor={c.glow} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={R} cy={R} r={R} fill={`url(#heartGlow${night ? "N" : "D"})`} />
        </Svg>
      </Animated.View>
    </View>
  );
});

function Drop({ v, side, from, top, left, k, end, r }) {
  const drop = useAnimatedStyle(() => {
    const d = dropAt(v.value, side.value, from, top, left, k, end);
    return { opacity: d.o, transform: [{ translateX: d.x - r }, { translateY: d.y - r * 2.7 }, { scaleX: d.w }, { scaleY: d.h }] };
  });
  return (
    <Animated.View style={[styles.abs, { left: 0, top: 0, width: r * 2, height: r * 4, transformOrigin: ["50%", "68%", 0] }, drop]}>
      <Image source={ART.drop} style={styles.fill} contentFit="fill" transition={0} />
    </Animated.View>
  );
}

// Where the heart lies in a ring at cx, cy with radius r, and where the bird sits.
export function heartBox(cx, cy, r) {
  const [W, H] = ART.heart.size;
  const h = r * 1.74;
  const k = h / H;
  const w = W * k;
  const left = cx - w * 0.505;
  const top = cy - h * 0.51;
  return { w, h, k, left, top, perch: [left + HEART_PERCH[0] * k, top + HEART_PERCH[1] * k] };
}

// Whatever is inside moves with the heart: the heart itself, and the bird on it.
export function WithHeart({ cx, cy, r, move, children }) {
  const { air, beat } = move;
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: (air.value - 0.5) * r * 0.045 }, { scale: 1 + 0.012 * air.value + 0.075 * beat.value }] }));
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { transformOrigin: [cx, cy, 0] }, style]}>{children}</Animated.View>;
}

// The same for the rose: it sways on its stem and opens a little at every tap.
export function WithRose({ cx, cy, r, move, children }) {
  const { air, beat, sway } = move;
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${2.6 * sway.value + 0.9 * (air.value - 0.5)}deg` }, { scale: 1.004 + 0.045 * beat.value }] }));
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { transformOrigin: [cx, cy + r, 0] }, style]}>{children}</Animated.View>;
}

// The cloud, the heart and the drops. cx, cy: the middle of the gold ring; r: how big it is.
export function HeartScene({ ref, cx, cy, r, cloudTop, cloudW, night, p, still, move }) {
  const { black, pieces, flowers } = ART.heart;
  const { w, h, k, left, top } = heartBox(cx, cy, r);
  const cloudH = (cloudW * ART.cloud.size[1]) / ART.cloud.size[0];
  const { air } = move;
  const v = [useSharedValue(1), useSharedValue(1), useSharedValue(1)];
  const side = [useSharedValue(0), useSharedValue(0), useSharedValue(0)];
  const turn = useRef(0);
  const last = useRef(0);
  useImperativeHandle(ref, () => ({
    tap() {
      if (still) return;
      move.tap();
      const now = Date.now();
      if (now - last.current < DROPS.gap) return; // quick taps: the heart beats, the drops keep their distance
      last.current = now;
      const i = turn.current++ % v.length;
      side[i].value = Math.random() * 2 - 1;
      v[i].value = 0;
      v[i].value = withTiming(1, { duration: DROPS.ms, easing: Easing.linear });
    },
  }));
  const drift = useAnimatedStyle(() => ({ transform: [{ translateX: (air.value - 0.5) * cloudW * 0.05 }] }));
  const shade = useAnimatedStyle(() => ({ opacity: (night ? 0.5 : 0.16) * (1 - 0.6 * p.value) }));
  const parts = useMemo(() => (
    <>
      <Image source={black} style={styles.fill} contentFit="fill" transition={0} />
      {pieces.map((d, i) => <Piece key={i} d={d} k={k} p={p} />)}
      {flowers.map((d, i) => <Flower key={`f${i}`} d={d} k={k} p={p} i={i} move={move} />)}
    </>
  ), [black, pieces, flowers, k, p, move]);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <WithHeart cx={cx} cy={cy} r={r} move={move}><View style={[styles.abs, { left, top, width: w, height: h }]}>{parts}</View></WithHeart>
      {still ? null : v.map((x, i) => (
        <Drop key={i} v={x} side={side[i]} from={cloudTop + cloudH * 0.86} top={top} left={left} k={k} end={cy + r} r={r * 0.034} />
      ))}
      <Animated.View style={[styles.abs, { left: cx - cloudW / 2, top: cloudTop, width: cloudW, height: cloudH }, drift]}>
        <Image source={ART.cloud.pic} style={styles.fill} contentFit="fill" transition={0} />
        <Animated.View style={[StyleSheet.absoluteFill, shade]}>
          <Image source={ART.cloud.pic} style={styles.fill} contentFit="fill" transition={0} tintColor={night ? "#1B1E3C" : "#4A5566"} />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

// Where the valley's picture lies, so that the rose stands in the middle of the ring.
export function gardenBox(width, height, cx, cy) {
  const [W, H] = ART.garden.size;
  const [rx, ry, rr] = ART.garden.rose;
  const k = Math.max(cx / rx, (width - cx) / (W - rx), cy / ry, (height - cy) / (H - ry)) * 1.005;
  return { k, left: cx - rx * k, top: cy - ry * k, r: rr * k, perch: [cx - rr * k * 0.12, cy - rr * k * 0.93] };
}

function Streak({ v, d, width, height }) {
  const [x, y, len, late] = d;
  const style = useAnimatedStyle(() => {
    const u = (v.value - late) / (1 - late);
    return { opacity: u <= 0 || u >= 1 ? 0 : 0.75 * Math.sin(Math.PI * Math.min(1, u * 1.15)), transform: [{ translateX: -18 * u }, { translateY: height * (-0.3 + (y + 0.3) * u) }, { rotate: "2deg" }] };
  });
  return <Animated.View style={[styles.abs, styles.streak, { left: x * width, top: 0, height: len }, style]} />;
}

export function RoseScene({ ref, width, height, cx, cy, night, p, still, move }) {
  const { size, day, night: dark, box } = ART.garden;
  const art = night ? dark : day;
  const { k, left, top, r } = gardenBox(width, height, cx, cy);
  const v = [useSharedValue(1), useSharedValue(1), useSharedValue(1)];
  const turn = useRef(0);
  const last = useRef(0);
  useImperativeHandle(ref, () => ({
    tap() {
      move.tap();
      const now = Date.now();
      if (still || now - last.current < RAIN.gap) return;
      last.current = now;
      const x = v[turn.current++ % v.length];
      x.value = 0;
      x.value = withDelay(0, withTiming(1, { duration: RAIN.ms, easing: Easing.linear }));
    },
  }));
  const parts = useMemo(() => (
    <>
      <Image source={art.dry} style={styles.fill} contentFit="fill" transition={0} />
      {art.pieces.map((d, i) => <Piece key={i} d={d} k={k} p={p} />)}
    </>
  ), [art, k, p]);
  const rose = useMemo(() => (
    <View style={[styles.abs, { left: left + box[0] * k, top: top + box[1] * k, width: box[2] * k, height: box[3] * k }]}>
      <Image source={art.rose} style={styles.fill} contentFit="fill" transition={0} />
      {art.petals.map((d, i) => <Piece key={i} d={d} k={k} p={p} />)}
    </View>
  ), [art, box, k, left, top, p]);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}>
      <View style={[styles.abs, { left, top, width: size[0] * k, height: size[1] * k }]}>{parts}</View>
      <WithRose cx={cx} cy={cy} r={r} move={move}>{rose}</WithRose>
      <LinearGradient colors={night ? ["rgba(6,8,24,0.5)", "rgba(6,8,24,0)"] : ["rgba(255,250,240,0.5)", "rgba(255,250,240,0)"]} style={[styles.abs, { left: 0, right: 0, top: 0, height: height * 0.38 }]} />
      <LinearGradient colors={["rgba(0,0,0,0)", "rgba(6,12,10,0.55)"]} style={[styles.abs, { left: 0, right: 0, bottom: 0, height: height * 0.3 }]} />
      {still ? null : v.map((x, g) => RAIN.streaks[g].map((d, i) => <Streak key={`${g}${i}`} v={x} d={d} width={width} height={height} />))}
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: "absolute" },
  fill: { width: "100%", height: "100%" },
  streak: { width: 1.6, borderRadius: 1, backgroundColor: "#EAF4FF" },
});
