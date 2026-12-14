import React from "react";
import Svg, { Circle, Path } from "react-native-svg";

// A small line drawing of each position of the prayer, so a beginner sees
// what the body does at that step. Drawn on a 60 x 70 grid.
const POSES = {
  standing: { head: [30, 10], d: "M30 17V44M30 44L25 66M30 44L35 66M21 26L39 30M39 26L21 30" },
  takbir: { head: [30, 10], d: "M30 17V44M30 44L25 66M30 44L35 66M30 22L22 14L21 6M30 22L38 14L39 6" },
  rising: { head: [30, 10], d: "M30 17V44M30 44L25 66M30 44L35 66M30 22L26 42M30 22L34 42" },
  bowing: { head: [48, 24], d: "M43 28H20M20 28L21 66M20 28L25 66M38 28L37 46M32 28L32 46" },
  prostrating: { head: [10, 56], d: "M15 56L40 40M40 40L48 60M48 60L56 62M24 50L14 64M28 48L22 64" },
  sitting: { head: [24, 14], d: "M24 21V44M24 44H44M44 44L38 60H18M24 28L34 42" },
  salam: { head: [27, 14], d: "M24 21V44M24 44H44M44 44L38 60H18M24 28L34 42M34 9L42 7M34 14L42 15" },
};

export default function PrayerPose({ pose, color, size = 56 }) {
  const p = POSES[pose] || POSES.standing;
  return (
    <Svg width={size} height={(size * 70) / 60} viewBox="0 0 60 70">
      <Circle cx={p.head[0]} cy={p.head[1]} r={6} fill="none" stroke={color} strokeWidth={2.6} />
      <Path d={p.d} fill="none" stroke={color} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
