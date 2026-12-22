import React from "react";
import { StyleSheet, View } from "react-native";
import { arcLayout, evenArc } from "../tileMath";
import { PhotoTileArt } from "./CardPhoto";
import { MiniCompass } from "./QiblaArt";
import Svg, { Circle, Defs, G, Path, RadialGradient, Stop, Text as SvgText } from "react-native-svg";

const GOLD = "#E9C877";

// Namaz: the sun's path over the day, with today's prayers placed on it at
// their times. Prayed ones are gold; the next one glows; a small sun marks now.
// `marks` = [{ letter, at (0..1 across the day), done, next }].
export function PrayerArcArt({ w, h, id, marks: times, sun: sunTime, photo, color, short, bearing }) {
  const { marks, sun } = evenArc(times, sunTime);
  const { r, left, right, peak, base, compass } = arcLayout(w, h, short, marks.length);
  const pt = (t) => ({ x: left + t * (right - left), y: base - (base - peak) * Math.sin(Math.PI * t) });
  const path = Array.from({ length: 41 }, (_, i) => {
    const p = pt(i / 40);
    return `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }).join("");
  const s = sun == null ? null : pt(sun);
  const svg = (
    <Svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
      <Defs>
        <RadialGradient id={`${id}n`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#FFE7A8" stopOpacity={0.7} />
          <Stop offset="1" stopColor="#FFE7A8" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Path d={path} fill="none" stroke="#FFF3CF" strokeOpacity={0.85} strokeWidth={1.6} strokeDasharray="1 3.5" strokeLinecap="round" />
      {s ? (
        <G>
          <Circle cx={s.x} cy={s.y} r={r + 6} fill={`url(#${id}n)`} />
          <Circle cx={s.x} cy={s.y} r={3.2} fill="#FFF0C4" />
        </G>
      ) : null}
      {compass ? <G transform={`translate(${compass.x} ${compass.y.toFixed(1)})`}><MiniCompass id={id} r={compass.r} bearing={bearing} /></G> : null}
      {marks.map((m, i) => {
        const p = pt(m.at);
        return (
          <G key={i}>
            {m.next ? <Circle cx={p.x} cy={p.y} r={r * 2} fill={`url(#${id}n)`} /> : null}
            {/* Solid rings with a dark edge, so each prayer's letter reads on a bright day sky as well as at night. */}
            <Circle cx={p.x} cy={p.y + 0.8} r={r + 1.6} fill="rgba(0,0,0,0.35)" />
            <Circle cx={p.x} cy={p.y} r={r} fill={m.done ? GOLD : "#1B2440"} stroke={m.next ? "#FFF0C4" : GOLD} strokeWidth={m.next ? 2 : 1.4} />
            <SvgText x={p.x} y={p.y + r * 0.37} fontSize={r * 1.05} fontWeight="800" fill={m.done ? "#2A0A14" : "#FFF3CF"} textAnchor="middle">{m.letter}</SvgText>
          </G>
        );
      })}
    </Svg>
  );
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <PhotoTileArt photo={photo} color={color} />
      {svg}
    </View>
  );
}
