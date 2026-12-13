import React from "react";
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
export function PrayerArcArt({ w, h, id, marks, sun }) {
  const left = 16;
  const right = w - 16;
  const base = h * 0.52;
  const peak = h * 0.13;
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
  return (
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
      <Path d={path} fill="none" stroke={`url(#${id}a)`} strokeWidth={1.2} strokeDasharray="1 3.5" strokeLinecap="round" />
      <Line x1={8} y1={base} x2={w - 8} y2={base} stroke={GOLD} strokeOpacity={0.35} strokeWidth={0.8} />
      {/* a masjid on the horizon */}
      <G fill={GOLD} fillOpacity={0.26} stroke={GOLD} strokeOpacity={0.45} strokeWidth={0.6}>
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
            <Circle cx={p.x} cy={p.y} r={r} fill={m.done ? GOLD : "rgba(0,0,0,0.42)"} stroke={m.next ? "#FFF0C4" : GOLD} strokeOpacity={m.done || m.next ? 1 : 0.65} strokeWidth={m.next ? 1.6 : 1.1} />
            <SvgText x={p.x} y={p.y + r * 0.36} fontSize={r * 0.98} fontWeight="700" fill={m.done ? "#3A0F1C" : GOLD} textAnchor="middle">{m.letter}</SvgText>
          </G>
        );
      })}
    </Svg>
  );
}

// Tasbeeh-e-Fatima: a ring in three arcs (33 SubhanAllah, 33 Alhamdulillah,
// 34 Allahu Akbar) that fill as you count, strung with beads, and today's
// rounds in the middle. `fill` = [0..1, 0..1, 0..1].
export function TasbeehArt({ w, h, id, fill, rounds, todayLabel }) {
  const k = grow(w, h);
  const r = Math.min(w, h) * 0.2;
  const cx = w - r - 18;
  const cy = h * 0.36;
  const gap = 0.16; // radians between the three arcs
  const spans = [33, 33, 34].map((n) => (n / 100) * (Math.PI * 2) - gap);
  const colours = ["#9FD9C4", GOLD, "#F2B8C6"];
  let a0 = -Math.PI / 2 + gap / 2;
  const arc = (from, len) => {
    const x1 = cx + r * Math.cos(from);
    const y1 = cy + r * Math.sin(from);
    const x2 = cx + r * Math.cos(from + len);
    const y2 = cy + r * Math.sin(from + len);
    return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 ${len > Math.PI ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  };
  const parts = spans.map((len, i) => {
    const start = a0;
    a0 += len + gap;
    return { start, len, i };
  });
  return (
    <Svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
      <Defs>
        <RadialGradient id={`${id}g`} cx={cx} cy={cy} r={r * 1.9} gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#F2C6E8" stopOpacity={0.22} />
          <Stop offset="1" stopColor="#F2C6E8" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={cx} cy={cy} r={r * 1.9} fill={`url(#${id}g)`} />
      {parts.map(({ start, len, i }) => (
        <G key={i}>
          <Path d={arc(start, len)} stroke={colours[i]} strokeOpacity={0.22} strokeWidth={5 * k} fill="none" strokeLinecap="round" />
          {fill[i] > 0.01 ? <Path d={arc(start, len * Math.min(1, fill[i]))} stroke={colours[i]} strokeWidth={5 * k} fill="none" strokeLinecap="round" /> : null}
        </G>
      ))}
      {/* beads strung just outside the ring */}
      {Array.from({ length: 33 }, (_, i) => {
        const a = -Math.PI / 2 + (i / 33) * Math.PI * 2;
        return <Circle key={i} cx={cx + (r + 9 * k) * Math.cos(a)} cy={cy + (r + 9 * k) * Math.sin(a)} r={1.5 * k} fill={GOLD} fillOpacity={0.55} />;
      })}
      <SvgText x={cx} y={cy + 3 * k} fontSize={18 * k} fontWeight="700" fill="#FFF3CF" textAnchor="middle">{String(rounds)}</SvgText>
      <SvgText x={cx} y={cy + 14 * k} fontSize={8 * k} fill="#EBD9F0" textAnchor="middle">{todayLabel}</SvgText>
          </Svg>
  );
}
