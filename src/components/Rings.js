import React, { memo, useMemo } from "react";
import { StyleSheet } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { gold } from "../theme/colors";

// Five arcs round a day: one per prayer, gold when prayed.
const arcs = (cx, cy, r) => [0, 1, 2, 3, 4].map((i) => {
  const gap = 0.16;
  const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / 5 + gap / 2;
  const a1 = a0 + (2 * Math.PI) / 5 - gap;
  const p = (a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  return `M${p(a0)}A${r} ${r} 0 0 1 ${p(a1)}`;
});
const DROP = (x, y, k) => { const n = (v) => (v * k).toFixed(1); return `M${(x).toFixed(1)} ${(y - 10.5 * k).toFixed(1)}c${n(3)} ${n(4.9)} ${n(7.4)} ${n(8.9)} ${n(7.4)} ${n(13.6)}a${n(7.4)} ${n(7.4)} 0 0 1 ${n(-14.8)} 0c0 ${n(-4.7)} ${n(4.4)} ${n(-8.7)} ${n(7.4)} ${n(-13.6)}z`; };

// A whole month of day rings as one drawing of a few shapes (31 separate drawings made
// the Namaz page wait). `days`: { mask, count, future, drop: "" | "soft" | "full" }.
export const MonthRings = memo(function MonthRings({ days, lead, cell, gap, ring, track, color, cols = 7, high = cell, mid = high / 2 }) {
  const d = useMemo(() => {
    const out = { track: "", on: "", full: "", soft: "", drop: "", dim: "" };
    const r = ring / 2 - 2.5;
    days.forEach((x, i) => {
      const at = lead + i;
      const cx = (at % cols) * (cell + gap) + cell / 2;
      const cy = Math.floor(at / cols) * (high + gap) + mid;
      if (x.drop) out[x.drop === "soft" ? "soft" : "drop"] += DROP(cx, cy, (ring * 0.8) / 24);
      else if (x.count === 5) out.full += `M${(cx - r - 1.5).toFixed(1)} ${cy}a${r + 1.5} ${r + 1.5} 0 1 0 ${2 * r + 3} 0a${r + 1.5} ${r + 1.5} 0 1 0 ${-2 * r - 3} 0`;
      else arcs(cx, cy, r).forEach((a, k) => { out[x.mask & (1 << k) ? "on" : x.future ? "dim" : "track"] += a; });
    });
    return out;
  }, [days, lead, cell, gap, ring, cols, high, mid]);
  const h = Math.ceil((lead + days.length) / cols) * (high + gap) - gap;
  const line = { fill: "none", strokeWidth: 2.6, strokeLinecap: "round" };
  return (
    <Svg width={cols * cell + (cols - 1) * gap} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
      {d.dim ? <Path d={d.dim} stroke={track} strokeOpacity={0.4} {...line} /> : null}
      {d.track ? <Path d={d.track} stroke={track} {...line} /> : null}
      {d.on ? <Path d={d.on} stroke={color} {...line} /> : null}
      {d.full ? <Path d={d.full} fill={gold.bright} /> : null}
      {d.soft ? <Path d={d.soft} fill="#E08594" /> : null}
      {d.drop ? <Path d={d.drop} fill="#C0364F" /> : null}
    </Svg>
  );
});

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

