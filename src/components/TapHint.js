import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { fonts } from "../theme/fonts";
import FitText from "./FitText";
import { t } from "../i18n";

// A pointing hand seen from the back: index finger up, three fingers folded, thumb out to the left.
export function Hand({ size }) {
  return (
    <Svg width={size} height={size * 1.2} viewBox="0 0 40 48">
      <Path
        d="M15 6.5c0-2.5 1.8-4.2 4-4.2s4 1.7 4 4.2v14.2c.6-.5 1.4-.8 2.3-.8c1.7 0 3 1.1 3.4 2.6c.6-.5 1.4-.8 2.3-.8c1.8 0 3.2 1.3 3.4 3c.5-.3 1.1-.4 1.7-.4c2 0 3.5 1.6 3.5 3.6v6.6c0 7.6-5.6 12.8-12.6 12.8h-2.4c-4.2 0-7.4-1.8-9.6-5.2L6.3 29.6c-1-1.6-.5-3.5 1-4.4c1.5-.9 3.3-.5 4.3.9l3.4 4.6V6.5z"
        fill="#FFF3D6" stroke="#B8893E" strokeWidth={1.6} strokeLinejoin="round"
      />
      <Path d="M23 20.7v6.3M28.7 22.5v5M35.4 24.3v4.4" stroke="#C9A25A" strokeWidth={1.3} strokeLinecap="round" opacity={0.75} />
      <Path d="M16.6 6.4c.4-1.4 1.3-2.2 2.4-2.2" stroke="#FFFFFF" strokeWidth={1.4} strokeLinecap="round" opacity={0.8} />
    </Svg>
  );
}

// Until someone taps the Tasbeeh circle for the first time, a hand shows how:
// it glides in, presses the circle (which glows and sends out a ring) and
// lifts again, every two and a half seconds. It never blocks the tap.
export default function TapHint({ size }) {
  const still = useReducedMotion();
  const p = useSharedValue(0); // 0..1 one full loop
  useEffect(() => {
    if (still) {
      p.value = 0.5;
      return undefined;
    }
    p.value = withRepeat(withSequence(withTiming(1, { duration: 2500, easing: Easing.linear }), withTiming(0, { duration: 0 })), -1, false);
    return () => cancelAnimation(p);
  }, [still]);

  const hand = size * 0.26;
  // where the fingertip lands: just below the count, inside the inner circle
  const tipX = size * 0.12;
  const tipY = size * 0.14;
  // the hand: comes in from the lower right, presses at 45%, lifts by 70%
  const handStyle = useAnimatedStyle(() => {
    const v = p.value;
    const inT = Math.min(1, v / 0.4);
    const press = v > 0.4 && v < 0.55 ? 1 : 0;
    const out = v > 0.7 ? Math.min(1, (v - 0.7) / 0.3) : 0;
    const ease = 1 - (1 - inT) * (1 - inT);
    return {
      opacity: 1 - out,
      transform: [
        { translateX: (1 - ease) * size * 0.2 + out * size * 0.08 },
        { translateY: (1 - ease) * size * 0.16 + out * size * 0.08 },
        { scale: press ? 0.88 : 1 },
      ],
    };
  });
  // the ring that spreads from the press
  const ringStyle = useAnimatedStyle(() => {
    const v = p.value;
    const k = v < 0.45 ? 0 : Math.min(1, (v - 0.45) / 0.45);
    return { opacity: v < 0.45 ? 0 : 0.8 * (1 - k), transform: [{ scale: 0.6 + k * 0.7 }] };
  });
  // a soft glow that breathes around the whole circle
  const glowStyle = useAnimatedStyle(() => ({ opacity: 0.35 + 0.45 * Math.sin(p.value * Math.PI) }));

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.center]}>
      <Animated.View style={[styles.glow, { width: size * 1.02, height: size * 1.02, borderRadius: size * 0.51 }, glowStyle]} />
      <Animated.View style={[styles.ring, { width: size * 0.7, height: size * 0.7, borderRadius: size * 0.35 }, ringStyle]} />
      <Animated.View style={[styles.hand, { width: hand, height: hand * 1.2, marginLeft: tipX - hand * 0.475, marginTop: tipY - hand * 0.06 }, handStyle]}>
        <Hand size={hand} />
      </Animated.View>
      {/* A dark glass label with a gold edge, wide enough to show the whole line (two lines on small buttons). */}
      <View style={[styles.chip, { top: size * 0.02, width: CHIP_W, left: (size - CHIP_W) / 2, paddingHorizontal: 12 }]}>
        <LinearGradient colors={["#1E1A3E", "#0E0B22"]} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={[StyleSheet.absoluteFill, { borderRadius: 18 }]} />
        <Text style={styles.star}>✦</Text>
        <FitText style={styles.chipText} numberOfLines={1} minimumFontScale={0.55}>{t("Tap the circle to count")}</FitText>
        <Text style={styles.star}>✦</Text>
      </View>
    </View>
  );
}

// Wide enough for the whole line in every language; it may spill past the button.
const CHIP_W = 236;

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center" },
  glow: { position: "absolute", borderWidth: 3, borderColor: "#F0CF7E", shadowColor: "#F0CF7E", shadowOpacity: 0.9, shadowRadius: 18, shadowOffset: { width: 0, height: 0 } },
  ring: { position: "absolute", borderWidth: 3, borderColor: "#FFF0C4" },
  hand: { position: "absolute", left: "50%", top: "50%" },
  chip: { position: "absolute", justifyContent: "center", flexDirection: "row", alignItems: "center", gap: 7, paddingVertical: 7, borderRadius: 18, borderWidth: 1.2, borderColor: "#E9C877", overflow: "hidden", shadowColor: "#000", shadowOpacity: 0.35, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 6 },
  chipText: { flexShrink: 1, fontFamily: fonts.bodySemi, fontSize: 13, color: "#FFF3CF", textAlign: "center", letterSpacing: 0.2 },
  star: { fontSize: 9, color: "#E9C877" },
});
