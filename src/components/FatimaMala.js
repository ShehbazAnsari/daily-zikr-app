import React, { useEffect } from "react";
import { Image, StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";
import { MALA } from "../tasbeehGeom";

// The gemstone of each Tasbeeh-e-Fatima phase: turquoise for SubhanAllah,
// pearl for Alhamdulillah, aqeeq for Allahu Akbar.
export const STONES = [
  require("../../assets/beads/feroza.png"),
  require("../../assets/beads/pearl.png"),
  require("../../assets/beads/aqeeq.png"),
];
const IMAM = require("../../assets/beads/imam.png");
const IMAM_RATIO = 89 / 360;

// Where bead i sits, in degrees. The gold imam bead and tassel hang at the
// upper left, so the tassel never reaches the words above the ring.
export const beadAngle = (i, n = MALA.beads) => MALA.imamAt + MALA.gap / 2 + ((360 - MALA.gap) * (i + 0.5)) / n;

const Bead = React.memo(function Bead({ x, y, size, src, on, day }) {
  return <Image source={src} style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: on ? 1 : day ? 0.55 : 0.38 }} />;
});

// The bead just counted swells a little and glows, then settles.
function Newest({ x, y, size, src, tick }) {
  const s = useSharedValue(1);
  useEffect(() => {
    s.value = withSequence(withTiming(1.28, { duration: 110 }), withSpring(1.12, { damping: 9, stiffness: 180 }));
  }, [tick]);
  const st = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: "absolute", left: x - size, top: y - size, width: size * 2, height: size * 2, alignItems: "center", justifyContent: "center" }, st]}>
      <View style={[styles.halo, { width: size * 1.9, height: size * 1.9, borderRadius: size }]} />
      <Image source={src} style={{ width: size, height: size }} />
    </Animated.View>
  );
}

// 33 real gemstone beads around the tap circle. Counted beads shine, the rest
// wait in shadow. `size` is the ring's box; beads sit on the bead orbit.
export default function FatimaMala({ size, phase = 0, lit = 0, day }) {
  const c = size / 2;
  const orbit = size * MALA.orbit;
  const bead = size * MALA.bead;
  const src = STONES[Math.min(phase, STONES.length - 1)];
  const pts = Array.from({ length: MALA.beads }, (_, i) => {
    const a = (beadAngle(i) * Math.PI) / 180;
    return [c + orbit * Math.cos(a), c + orbit * Math.sin(a)];
  });
  const ia = (MALA.imamAt * Math.PI) / 180;
  const ih = size * MALA.imam;
  const iw = ih * IMAM_RATIO;
  // The imam bead's top sits on the string; the tassel points outward.
  const icx = c + (orbit + ih / 2 - iw * 0.6) * Math.cos(ia);
  const icy = c + (orbit + ih / 2 - iw * 0.6) * Math.sin(ia);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill]}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={c} cy={c} r={orbit} stroke="#6E1A24" strokeWidth={2.4} fill="none" />
        <Circle cx={c} cy={c} r={orbit} stroke={day ? "#B8893E" : "#E9C877"} strokeWidth={0.8} fill="none" opacity={0.8} />
      </Svg>
      <Image
        source={IMAM}
        style={{ position: "absolute", width: iw, height: ih, left: icx - iw / 2, top: icy - ih / 2, transform: [{ rotate: `${MALA.imamAt - 90}deg` }] }}
      />
      {pts.map(([x, y], i) => (i === lit - 1 ? null : <Bead key={i} x={x} y={y} size={bead} src={src} on={i < lit} day={day} />))}
      {lit > 0 ? <Newest x={pts[lit - 1][0]} y={pts[lit - 1][1]} size={bead} src={src} tick={`${phase}-${lit}`} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  halo: { position: "absolute", backgroundColor: "rgba(255,236,180,0.32)" },
});
