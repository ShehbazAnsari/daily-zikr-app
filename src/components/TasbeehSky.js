import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient as Fade } from "expo-linear-gradient";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from "react-native-reanimated";
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from "react-native-svg";
import { NightPattern } from "./Pattern";

const LANTERN = require("../../assets/beads/lantern.png");

// Stars of the night sky, as parts of the screen width and of the scene height.
const STARS = [
  [0.08, 0.1, 1.6, 0], [0.22, 0.05, 1.1, 700], [0.36, 0.16, 1.4, 1500], [0.55, 0.07, 1.2, 300], [0.68, 0.19, 1.7, 1100],
  [0.83, 0.09, 1.2, 1900], [0.93, 0.24, 1.4, 500], [0.15, 0.3, 1.1, 1300], [0.46, 0.34, 1.3, 2100], [0.76, 0.38, 1.1, 900],
  [0.28, 0.46, 1.5, 1700], [0.9, 0.5, 1.2, 200],
];

function Star({ x, y, r, delay, still }) {
  const v = useSharedValue(0.5);
  useEffect(() => {
    if (still) return;
    v.value = withDelay(delay, withRepeat(withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [still, v, delay]);
  const style = useAnimatedStyle(() => ({ opacity: 0.25 + 0.75 * v.value, transform: [{ scale: 0.8 + 0.35 * v.value }] }));
  return <Animated.View style={[styles.star, { left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r }, style]} />;
}

// A lantern on a gold chain, swinging slowly; at night it glows.
function Lantern({ x, chain, size, delay, day, still }) {
  const sway = useSharedValue(0);
  useEffect(() => {
    if (still) return;
    sway.value = withDelay(delay, withRepeat(withTiming(1, { duration: 3200, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [still, sway, delay]);
  const w = size * (90 / 185);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${-2.5 + 5 * sway.value}deg` }] }));
  const glow = size * 1.5;
  return (
    <Animated.View style={[styles.abs, { left: x - w / 2, top: 0, width: w, height: chain + size, transformOrigin: [w / 2, 0, 0] }, style]}>
      <View style={[styles.chain, { left: w / 2 - 0.75, height: chain + 4 }]} />
      {day ? null : (
        <Svg width={glow} height={glow} style={{ position: "absolute", left: w / 2 - glow / 2, top: chain + size * 0.58 - glow / 2 }}>
          <Defs>
            <RadialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#FFD889" stopOpacity={0.55} />
              <Stop offset="1" stopColor="#FFD889" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={glow / 2} cy={glow / 2} r={glow / 2} fill="url(#lampGlow)" />
        </Svg>
      )}
      <Image source={LANTERN} style={{ position: "absolute", left: 0, top: chain, width: w, height: size }} contentFit="contain" />
    </Animated.View>
  );
}

// The Tasbeeh background: a warm cream sky by day and a deep starry indigo by
// night, the chosen scene softly at the top, gold lanterns and a crescent.
export default function TasbeehSky({ width, height, top, day, scene, still }) {
  const sceneH = Math.min(height * 0.46, width * 0.95);
  const base = day ? ["#FCF6EA", "#F6EBD5", "#EDE6F1"] : ["#1A2350", "#0F1636", "#06091D"];
  const fadeTo = day ? "#F8EEDB" : "#121A40";
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="skyBase" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={base[0]} />
            <Stop offset="0.55" stopColor={base[1]} />
            <Stop offset="1" stopColor={base[2]} />
          </LinearGradient>
          <RadialGradient id="skyWarm" cx="50%" cy="62%" r="60%">
            <Stop offset="0" stopColor={day ? "#FFE3A3" : "#3A4790"} stopOpacity={day ? 0.55 : 0.45} />
            <Stop offset="1" stopColor={day ? "#FFE3A3" : "#3A4790"} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#skyBase)" />
        <Rect width="100%" height="100%" fill="url(#skyWarm)" />
      </Svg>

      {scene && scene.image ? (
        <View style={{ position: "absolute", left: 0, right: 0, top: 0, height: sceneH }}>
          <Image source={scene.image} style={[StyleSheet.absoluteFill, { opacity: day ? 0.62 : 0.55 }]} contentFit="cover" transition={600} />
          <Fade colors={[day ? "rgba(252,246,234,0.25)" : "rgba(10,14,40,0.2)", "rgba(0,0,0,0)"]} style={{ position: "absolute", left: 0, right: 0, top: 0, height: top + 70 }} />
          <Fade colors={["rgba(0,0,0,0)", fadeTo]} locations={[0.35, 1]} style={StyleSheet.absoluteFill} />
        </View>
      ) : null}

      {day ? null : STARS.map(([x, y, r, d], i) => <Star key={i} x={x * width} y={top + y * sceneH * 1.6} r={r} delay={d} still={still} />)}

      <NightPattern opacity={day ? 0.16 : 0.12} />

      {/* A crescent by night, a soft sun by day, between the lanterns. */}
      <Svg width={60} height={60} style={{ position: "absolute", left: width - 118, top: top + 2 }}>
        {day ? (
          <>
            <Circle cx={30} cy={30} r={22} fill="#F6D98B" fillOpacity={0.35} />
            <Circle cx={30} cy={30} r={12} fill="#EDBE52" />
          </>
        ) : (
          <Path d="M36 10a18 18 0 1 0 12 31 14.5 14.5 0 1 1-12-31z" fill="#F3D58A" fillOpacity={0.95} />
        )}
      </Svg>

      <Lantern x={26} chain={top + 8} size={64} delay={0} day={day} still={still} />
      <Lantern x={width - 26} chain={top - 8} size={52} delay={900} day={day} still={still} />
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: "absolute" },
  chain: { position: "absolute", top: 0, width: 1.5, backgroundColor: "#C9A24D" },
  star: { position: "absolute", backgroundColor: "#FFF4D6" },
});
