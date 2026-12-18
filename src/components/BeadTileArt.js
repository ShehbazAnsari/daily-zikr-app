import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from "react-native-reanimated";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";
import { IMAM_PX } from "../data/beads";
import { fonts } from "../theme/fonts";

const N = 14;

// The Home tile's tasbeeh: a small mala of the chosen stone that turns slowly
// through the imam bead, its tassel swaying below, and today's count inside.
export default function BeadTileArt({ w, h, bead, count, label }) {
  const still = useReducedMotion();
  const r = Math.min(h * 0.22, w * 0.2);
  const cx = w - r - 18;
  const cy = h * 0.34;
  const size = Math.max(10, r * 0.44);
  const turn = useSharedValue(0);
  const sway = useSharedValue(0);
  useEffect(() => {
    if (still) return undefined;
    turn.value = withRepeat(withTiming(360, { duration: 28000, easing: Easing.linear }), -1, false);
    sway.value = withRepeat(withSequence(withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.sin) }), withTiming(-1, { duration: 2400, easing: Easing.inOut(Easing.sin) })), -1, false);
    return () => {
      cancelAnimation(turn);
      cancelAnimation(sway);
    };
  }, [still, turn, sway]);
  const ringStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));
  const imamD = size * 1.35;
  const k = imamD / IMAM_PX;
  const tw = bead.size[0] * k;
  const th = bead.size[1] * k;
  const ox = bead.imam[0] * k;
  const oy = bead.imam[1] * k;
  // The imam bead sits at the bottom of the loop and the tassel hangs below it.
  const ix = cx;
  const iy = cy + r;
  const tasselStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${180 + 4 * sway.value}deg` }] }));
  const box = (r + size) * 2;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="tileBeadGlow" cx={cx} cy={cy} r={r * 1.8} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={bead.glow} stopOpacity={0.28} />
            <Stop offset="1" stopColor={bead.glow} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={cx} cy={cy} r={r * 1.8} fill="url(#tileBeadGlow)" />
        <Circle cx={cx} cy={cy} r={r} fill="none" stroke="#E9C877" strokeOpacity={0.45} strokeWidth={1} />
      </Svg>
      <Animated.View style={[styles.abs, { left: cx - box / 2, top: cy - box / 2, width: box, height: box }, ringStyle]}>
        {Array.from({ length: N }, (_, i) => {
          const a = (i / N) * Math.PI * 2 + Math.PI / N;
          return (
            <Image key={i} source={bead.bead} contentFit="contain"
              style={[styles.abs, { width: size, height: size, left: box / 2 + r * Math.sin(a) - size / 2, top: box / 2 - r * Math.cos(a) - size / 2 }]} />
          );
        })}
      </Animated.View>
      <Animated.View style={[styles.abs, { left: ix - ox, top: iy - oy, width: tw, height: th, transformOrigin: [ox, oy, 0] }, tasselStyle]}>
        <Image source={bead.tassel} style={{ width: tw, height: th }} contentFit="contain" />
      </Animated.View>
      <View style={[styles.abs, styles.center, { left: cx - r, top: cy - r, width: r * 2, height: r * 2 }]}>
        <Text style={[styles.count, { fontSize: Math.max(12, r * 0.5) }]} numberOfLines={1} adjustsFontSizeToFit>{count.toLocaleString()}</Text>
        <Text style={[styles.label, { fontSize: Math.max(8, r * 0.24) }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: "absolute" },
  center: { alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  count: { fontFamily: fonts.bodyBold, color: "#FFF3CF" },
  label: { fontFamily: fonts.body, color: "#EBD9F0", marginTop: -1 },
});
