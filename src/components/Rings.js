import React from "react";
import { StyleSheet } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { gold } from "../theme/colors";

// Five arcs round a day: one per prayer, gold when prayed.
export function DayRing({ size, mask, full, track, color }) {
  const r = size / 2 - 2.5;
  const c = size / 2;
  const seg = (i) => {
    const gap = 0.16;
    const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / 5 + gap / 2;
    const a1 = a0 + (2 * Math.PI) / 5 - gap;
    const p = (a) => `${(c + r * Math.cos(a)).toFixed(2)} ${(c + r * Math.sin(a)).toFixed(2)}`;
    return `M ${p(a0)} A ${r} ${r} 0 0 1 ${p(a1)}`;
  };
  return (
    <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
      {full ? <Circle cx={c} cy={c} r={r + 1.5} fill={gold.bright} /> : null}
      {!full ? [0, 1, 2, 3, 4].map((i) => (
        <Path key={i} d={seg(i)} stroke={mask & (1 << i) ? color : track} strokeWidth={2.6} strokeLinecap="round" fill="none" />
      )) : null}
    </Svg>
  );
}

