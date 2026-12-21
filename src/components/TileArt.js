import { Image } from "expo-image";
import { LinearGradient as ExpoGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, View } from "react-native";
import { beadCount, beadsLit } from "../tileMath";
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop, Text as SvgText } from "react-native-svg";

// Pictures drawn inside the Home tiles. Each one is sized to its tile (w x h)
// and keeps to the upper and right part, so the title at the bottom left
// always reads clearly. `id` keeps gradient names unique on the page.

const GOLD = "#E9C877";
// Small details (lamp, beads, prayer rings) grow on tablets with the tile.
const grow = (w, h) => Math.max(1, Math.min(w, h) / 175);
const GOLD_D = "#C9A24D";

// Eight-point star (khatam) centred on x, y.
const star8 = (x, y, r) => {
  const pts = [];
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI / 8) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.55 : r;
    pts.push(`${(x + rr * Math.cos(a)).toFixed(2)} ${(y + rr * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join("L")}Z`;
};

// A crescent opening to the right, inside the circle (x, y, r).
const crescent = (x, y, r) => {
  const k = 0.35;
  const ty = r * Math.sqrt(1 - k * k);
  return `M${x + k * r} ${y - ty}A${r} ${r} 0 1 0 ${x + k * r} ${y + ty}A${r * 1.05} ${r * 1.05} 0 0 1 ${x + k * r} ${y - ty}Z`;
};

// A four-point sparkle, for stars in the sky.
const sparkle = (x, y, r) =>
  `M${x} ${y - r}Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y}Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r}Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y}Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r}Z`;

// Surah Yaseen: a mihrab with a lamp hanging in it, its light falling softly.
export function MihrabArt({ w, h, id }) {
  const x0 = w * 0.5;
  const x1 = w - 12;
  const cx = (x0 + x1) / 2;
  const r = (x1 - x0) / 2;
  const top = h * 0.07;
  const spring = top + r * 1.15;
  const ix0 = x0 + 10;
  const ix1 = x1 - 10;
  const ir = (ix1 - ix0) / 2;
  const arch = (a, b, rad, peak) => `M${a} ${h + 2}V${peak + rad * 1.15}C${a} ${peak + rad * 0.35} ${(a + b) / 2 - rad * 0.25} ${peak + rad * 0.12} ${(a + b) / 2} ${peak}C${(a + b) / 2 + rad * 0.25} ${peak + rad * 0.12} ${b} ${peak + rad * 0.35} ${b} ${peak + rad * 1.15}V${h + 2}`;
  const lampY = spring + 6;
  const k = grow(w, h);
  return (
    <Svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
      <Defs>
        <LinearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={GOLD} stopOpacity={0.95} />
          <Stop offset="0.75" stopColor={GOLD} stopOpacity={0.12} />
          <Stop offset="1" stopColor={GOLD} stopOpacity={0} />
        </LinearGradient>
        <LinearGradient id={`${id}in`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#000" stopOpacity={0.28} />
          <Stop offset="1" stopColor="#000" stopOpacity={0} />
        </LinearGradient>
        <RadialGradient id={`${id}g`} cx={cx} cy={lampY + 8} r={r * 1.1} gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#FFE7A8" stopOpacity={0.55} />
          <Stop offset="1" stopColor="#FFE7A8" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Path d={arch(x0, x1, r, top)} fill={`url(#${id}in)`} stroke={`url(#${id}f)`} strokeWidth={1.3} />
      <Path d={arch(ix0, ix1, ir, top + 12)} fill="none" stroke={`url(#${id}f)`} strokeWidth={0.8} strokeDasharray="2 3" />
      <Circle cx={cx} cy={lampY + 8} r={r * 1.1} fill={`url(#${id}g)`} />
      <Line x1={cx} y1={top + 12} x2={cx} y2={lampY} stroke={GOLD} strokeOpacity={0.7} strokeWidth={0.8} />
      {/* the lamp: cap, glass and a small finial */}
      <G scale={k} origin={`${cx}, ${lampY}`}>
      <Path d={`M${cx - 5} ${lampY}H${cx + 5}L${cx + 8} ${lampY + 4}H${cx - 8}Z`} fill={GOLD} fillOpacity={0.9} />
      <Path d={`M${cx - 8} ${lampY + 4}H${cx + 8}C${cx + 9} ${lampY + 12} ${cx + 5} ${lampY + 17} ${cx} ${lampY + 18}C${cx - 5} ${lampY + 17} ${cx - 9} ${lampY + 12} ${cx - 8} ${lampY + 4}Z`} fill="#FFE7A8" fillOpacity={0.85} stroke={GOLD} strokeWidth={0.6} />
      <Path d={`M${cx} ${lampY + 18}V${lampY + 23}`} stroke={GOLD} strokeWidth={1} />
      </G>
      <Path d={star8(x0 - 4, top + 8, 4)} fill={GOLD} fillOpacity={0.55} />
    </Svg>
  );
}

// Surah Al-Mulk, read at night: a crescent and stars over a sleeping skyline.
export function NightArt({ w, h, id }) {
  const mx = w * 0.75;
  const my = h * 0.42;
  const mr = Math.min(w, h) * 0.17;
  const base = h - 2;
  const sky = (x) => `M${x} ${base}V${base - 10}h3v-6h2v6h3V${base}`;
  return (
    <Svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
      <Defs>
        <RadialGradient id={`${id}g`} cx={mx} cy={my} r={mr * 2.6} gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#FFE7A8" stopOpacity={0.28} />
          <Stop offset="1" stopColor="#FFE7A8" stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id={`${id}m`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFF0C4" />
          <Stop offset="1" stopColor={GOLD_D} />
        </LinearGradient>
      </Defs>
      <Circle cx={mx} cy={my} r={mr * 2.6} fill={`url(#${id}g)`} />
      {/* crescent: a full disc with a second disc cut away */}
      <Path d={crescent(mx, my, mr)} fill={`url(#${id}m)`} />
      <Path d={sparkle(mx + mr * 1.55, my - mr * 0.9, 5)} fill="#FFF0C4" />
      <Path d={sparkle(w * 0.5, h * 0.36, 3)} fill="#FFF0C4" fillOpacity={0.8} />
      <Path d={sparkle(w - 16, my + mr * 1.3, 3.4)} fill="#FFF0C4" fillOpacity={0.7} />
      <Circle cx={w * 0.58} cy={h * 0.58} r={1.2} fill="#FFF0C4" fillOpacity={0.7} />
      <Circle cx={w - 22} cy={h * 0.28} r={1} fill="#FFF0C4" fillOpacity={0.7} />
      {/* skyline: a dome and two minarets, dark against the sky */}
      <G fill="#061A20" fillOpacity={0.55}>
        <Path d={`M${w * 0.52} ${base}V${base - 14}A${w * 0.13} ${w * 0.11} 0 0 1 ${w * 0.78} ${base - 14}V${base}Z`} />
        <Path d={sky(w * 0.46)} />
        <Path d={sky(w * 0.82)} />
        <Rect x={w * 0.3} y={base - 8} width={w * 0.7} height={8} />
      </G>
    </Svg>
  );
}

// Surah Al-Kahf: the mouth of the cave, layered rock, and the moon inside it.
export function CaveArt({ w, h, id }) {
  const cx = w * 0.72;
  const base = h + 2;
  const rings = [
    { rx: w * 0.34, top: h * 0.08, o: 0.16 },
    { rx: w * 0.26, top: h * 0.2, o: 0.24 },
    { rx: w * 0.18, top: h * 0.32, o: 0.36 },
  ];
  const mouth = (rx, top) =>
    `M${cx - rx} ${base}C${cx - rx} ${top + rx * 0.4} ${cx - rx * 0.55} ${top} ${cx} ${top}C${cx + rx * 0.6} ${top - 2} ${cx + rx * 1.02} ${top + rx * 0.5} ${cx + rx} ${base}Z`;
  const mr = w * 0.075;
  const my = h * 0.5;
  return (
    <Svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
      <Defs>
        <LinearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={GOLD} stopOpacity={0.9} />
          <Stop offset="1" stopColor={GOLD} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      {rings.map((r, i) => (
        <Path key={i} d={mouth(r.rx, r.top)} fill="#000" fillOpacity={r.o} stroke={`url(#${id}s)`} strokeWidth={i === 0 ? 1.2 : 0.7} />
      ))}
      <Path d={crescent(cx, my, mr)} fill="#FFF0C4" />
      <Path d={sparkle(cx + mr * 1.8, my - mr * 0.6, 3)} fill="#FFF0C4" />
      <Path d={star8(w - 16, h * 0.1, 4)} fill={GOLD} fillOpacity={0.6} />
    </Svg>
  );
}

// Adhkar: a ring of tasbeeh beads, one filled for each dhikr done today.
export function BeadsArt({ w, h, id, done, total }) {
  // A short set still shows a full string of beads, filled in proportion.
  const n = beadCount(total);
  const lit = beadsLit(done, total);
  const r = Math.min(w, h) * 0.19;
  const cx = w - r - 16;
  const cy = h * 0.37;
  const k = grow(w, h);
  const bead = Math.max(3, Math.min(5.5 * k, (Math.PI * 2 * r) / n / 2.6));
  return (
    <Svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
      <Defs>
        <RadialGradient id={`${id}b`} cx="35%" cy="35%" r="65%">
          <Stop offset="0" stopColor="#FFF3CF" />
          <Stop offset="1" stopColor={GOLD_D} />
        </RadialGradient>
      </Defs>
      <Circle cx={cx} cy={cy} r={r} fill="none" stroke={GOLD} strokeOpacity={0.3} strokeWidth={0.8} />
      {Array.from({ length: n }, (_, i) => {
        // beads run clockwise from the top
        const a = -Math.PI / 2 + ((i + 0.5) / n) * Math.PI * 2;
        const on = i < lit;
        return (
          <Circle key={i} cx={cx + r * Math.cos(a)} cy={cy + r * Math.sin(a)} r={bead}
            fill={on ? `url(#${id}b)` : "rgba(255,255,255,0.06)"} stroke={GOLD} strokeOpacity={on ? 0.9 : 0.55} strokeWidth={0.9} />
        );
      })}
      {/* the imam bead and tassel hang below the ring */}
      <G scale={k} origin={`${cx}, ${cy + r + bead}`}>
        <Path d={`M${cx - 4} ${cy + r + bead + 1}h8l-1.5 9h-5z`} fill={GOLD} fillOpacity={0.85} />
        {[-3, 0, 3].map((dx) => (
          <Line key={dx} x1={cx + dx * 0.5} y1={cy + r + bead + 10} x2={cx + dx} y2={cy + r + bead + 22} stroke={GOLD} strokeOpacity={0.7} strokeWidth={0.8} />
        ))}
      </G>
      <SvgText x={cx} y={cy + 5 * k} fontSize={15 * k} fontWeight="600" fill="#FFF3CF" textAnchor="middle">{`${done}/${total}`}</SvgText>
    </Svg>
  );
}

// Ramadan dua: a hanging lantern (fanous) with a warm glow.
export function LanternArt({ w, h, id }) {
  const cx = w * 0.78;
  const y = h * 0.16;
  const bw = Math.min(w, h) * 0.13;
  const bh = bw * 1.7;
  return (
    <Svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
      <Defs>
        <RadialGradient id={`${id}g`} cx={cx} cy={y + bw + bh / 2} r={bh * 1.4} gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#FFD98A" stopOpacity={0.5} />
          <Stop offset="1" stopColor="#FFD98A" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={cx} cy={y + bw + bh / 2} r={bh * 1.4} fill={`url(#${id}g)`} />
      <Line x1={cx} y1={0} x2={cx} y2={y} stroke={GOLD} strokeOpacity={0.7} strokeWidth={0.8} />
      <Circle cx={cx} cy={y + 2} r={2.5} fill="none" stroke={GOLD} strokeWidth={0.9} />
      <Path d={`M${cx} ${y + 4}L${cx + bw * 0.8} ${y + bw}H${cx - bw * 0.8}Z`} fill={GOLD} fillOpacity={0.9} />
      <Path d={`M${cx - bw * 0.8} ${y + bw}H${cx + bw * 0.8}L${cx + bw} ${y + bw + bh * 0.5}L${cx + bw * 0.7} ${y + bw + bh}H${cx - bw * 0.7}L${cx - bw} ${y + bw + bh * 0.5}Z`}
        fill="#FFE3A3" fillOpacity={0.85} stroke={GOLD} strokeWidth={0.9} />
      <Path d={`M${cx} ${y + bw}V${y + bw + bh}M${cx - bw * 0.45} ${y + bw}L${cx - bw * 0.4} ${y + bw + bh}M${cx + bw * 0.45} ${y + bw}L${cx + bw * 0.4} ${y + bw + bh}`} stroke={GOLD_D} strokeWidth={0.7} />
      <Path d={`M${cx - bw * 0.7} ${y + bw + bh}H${cx + bw * 0.7}L${cx} ${y + bw + bh + bw * 0.6}Z`} fill={GOLD} fillOpacity={0.9} />
      <Path d={star8(w * 0.52, h * 0.2, 3.5)} fill={GOLD} fillOpacity={0.5} />
    </Svg>
  );
}

// Namaz: the sun's path over the day, with today's prayers placed on it at
// their times. Prayed ones are gold; the next one glows; a small sun marks now.
// `marks` = [{ letter, at (0..1 across the day), done, next }].
export function PrayerArcArt({ w, h, id, marks, sun, photo, short, night }) {
  const left = 16;
  const right = w - 16;
  // On short tiles the arc keeps to the top, clear of the words below.
  const tight = short || w < 175;
  const base = tight ? h * 0.4 : h * 0.52;
  const peak = tight ? h * 0.08 : h * 0.13;
  const pt = (t) => ({ x: left + t * (right - left), y: base - (base - peak) * Math.sin(Math.PI * t) });
  // Smaller rings and masjid on short tiles (Ramadan on small phones).
  const r = Math.max(6.5, Math.min(10 * grow(w, h), w / 17, h / 13.5));
  const domeW = Math.min(w * 0.22, h * 0.19);
  const dx = w / 2;
  const path = Array.from({ length: 41 }, (_, i) => {
    const p = pt(i / 40);
    return `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }).join("");
  const s = sun == null ? null : pt(sun);
  // With a photo, the real hills and masjid stand in for the drawn ones.
  const svg = (
    <Svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
      <Defs>
        <LinearGradient id={`${id}a`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#7FA6C9" stopOpacity={0.5} />
          <Stop offset="0.5" stopColor={GOLD} stopOpacity={0.9} />
          <Stop offset="1" stopColor="#B98AD6" stopOpacity={0.5} />
        </LinearGradient>
        <RadialGradient id={`${id}n`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#FFE7A8" stopOpacity={0.7} />
          <Stop offset="1" stopColor="#FFE7A8" stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={GOLD} stopOpacity={0.12} />
          <Stop offset="1" stopColor={GOLD} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      {/* the glow of the day under the arc, and the horizon */}
      <Path d={`${path}L${right} ${base}Z`} fill={`url(#${id}h)`} />
      <Path d={path} fill="none" stroke={photo ? "#FFF3CF" : `url(#${id}a)`} strokeOpacity={photo ? 0.85 : 1} strokeWidth={photo ? 1.6 : 1.2} strokeDasharray="1 3.5" strokeLinecap="round" />
      {photo ? null : <Line x1={8} y1={base} x2={w - 8} y2={base} stroke={GOLD} strokeOpacity={0.35} strokeWidth={0.8} />}
      {/* a masjid on the horizon */}
      <G opacity={photo ? 0 : 1} fill={GOLD} fillOpacity={0.26} stroke={GOLD} strokeOpacity={0.45} strokeWidth={0.6}>
        <Path d={`M${dx - domeW / 2} ${base}V${base - 6}C${dx - domeW / 2} ${base - 6 - domeW * 0.55} ${dx} ${base - 6 - domeW * 0.62} ${dx} ${base - 8 - domeW * 0.7}C${dx} ${base - 6 - domeW * 0.62} ${dx + domeW / 2} ${base - 6 - domeW * 0.55} ${dx + domeW / 2} ${base - 6}V${base}Z`} />
        <Rect x={dx - domeW / 2 - 7} y={base - domeW * 0.85} width={3.5} height={domeW * 0.85} />
        <Rect x={dx + domeW / 2 + 3.5} y={base - domeW * 0.85} width={3.5} height={domeW * 0.85} />
      </G>
      {s ? (
        <G>
          <Circle cx={s.x} cy={s.y} r={r + 6} fill={`url(#${id}n)`} />
          <Circle cx={s.x} cy={s.y} r={3.2} fill="#FFF0C4" />
        </G>
      ) : null}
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
  if (!photo) return svg;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Image source={photo} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="center" />
      {/* By day the pale sky gets a warm rose-gold wash, so the tile is rich, not white. */}
      {night ? null : <ExpoGradient colors={["rgba(90,30,40,0.35)", "rgba(120,60,40,0.1)", "rgba(60,18,30,0.45)"]} locations={[0, 0.5, 1]} style={StyleSheet.absoluteFill} />}
      <ExpoGradient colors={["rgba(8,10,30,0.22)", "rgba(8,10,30,0.12)", "rgba(8,10,30,0.8)"]} locations={[0, 0.45, 1]} style={StyleSheet.absoluteFill} />
      {svg}
    </View>
  );
}
