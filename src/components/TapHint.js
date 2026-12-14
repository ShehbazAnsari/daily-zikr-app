import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from "react-native-reanimated";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { fonts } from "../theme/fonts";
import FitText from "./FitText";
import { t } from "../i18n";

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
      <Animated.View style={[styles.glow, { width: size * 1.06, height: size * 1.06, borderRadius: size * 0.53 }, glowStyle]} />
      <Animated.View style={[styles.ring, { width: size * 0.7, height: size * 0.7, borderRadius: size * 0.35 }, ringStyle]} />
      <Animated.View style={[styles.hand, { width: hand, height: hand * 1.2, marginLeft: tipX - hand * 0.45, marginTop: tipY - hand * 0.03 }, handStyle]}>
        <Svg width={hand} height={hand * 1.2} viewBox="0 0 40 48">
          <Rect x={13} y={1} width={10} height={26} rx={5} fill="#FFF3D6" stroke="#B8893E" strokeWidth={1.6} />
          <Path d="M10 22c0-3 4-3 4 0M22 20c0-3 4-3 4 0v-0M26 21c0-3 4-3 4 0v4M30 24c0-3 4-3 4 0v8c0 9-6 15-14 15c-6 0-10-3-13-8l-5-8c-2-3 1-5 3-3l5 5V22" fill="#FFF3D6" stroke="#B8893E" strokeWidth={1.6} strokeLinejoin="round" />
          <Circle cx={18} cy={5} r={2} fill="#E9C877" opacity={0.7} />
        </Svg>
      </Animated.View>
      <View style={[styles.chip, { top: size * 0.04, maxWidth: size * 0.82, paddingHorizontal: size < 300 ? 10 : 14 }]}>
        <FitText style={[styles.chipText, size < 300 && { fontSize: 11 }]} minimumFontScale={0.6}>{t("Tap the circle to count")}</FitText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center" },
  glow: { position: "absolute", borderWidth: 3, borderColor: "#F0CF7E", shadowColor: "#F0CF7E", shadowOpacity: 0.9, shadowRadius: 18, shadowOffset: { width: 0, height: 0 } },
  ring: { position: "absolute", borderWidth: 3, borderColor: "#FFF0C4" },
  hand: { position: "absolute", left: "50%", top: "50%" },
  chip: { position: "absolute", alignSelf: "center", paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16, backgroundColor: "rgba(20,16,40,0.82)", borderWidth: 1, borderColor: "rgba(233,200,119,0.6)" },
  chipText: { fontFamily: fonts.bodySemi, fontSize: 12.5, color: "#F7EEDB", textAlign: "center" },
});
