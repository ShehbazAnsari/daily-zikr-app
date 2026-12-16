import React from "react";
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop, Text as SvgText } from "react-native-svg";

// Pictures for the Duas and Mothers tiles. Like TileArt, each is drawn to its
// tile's size and keeps to the top right, so the words at the bottom left read.

const GOLD = "#E9C877";
const CREAM = "#FFF0C4";
const grow = (w, h) => Math.max(1, Math.min(w, h) / 130);
const box = (w, h) => ({ width: w, height: h, style: { position: "absolute", left: 0, top: 0 } });

const star8 = (x, y, r) => {
  const pts = [];
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI / 8) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.55 : r;
    pts.push(`${(x + rr * Math.cos(a)).toFixed(2)} ${(y + rr * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join("L")}Z`;
};
const sparkle = (x, y, r) =>
  `M${x} ${y - r}Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y}Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r}Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y}Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r}Z`;
const crescent = (x, y, r) => {
  const k = 0.35;
  const ty = r * Math.sqrt(1 - k * k);
  return `M${x + k * r} ${y - ty}A${r} ${r} 0 1 0 ${x + k * r} ${y + ty}A${r * 1.05} ${r * 1.05} 0 0 1 ${x + k * r} ${y - ty}Z`;
};
const glow = (id, x, y, r, colour = CREAM, o = 0.35) => (
  <RadialGradient id={id} cx={x} cy={y} r={r} gradientUnits="userSpaceOnUse">
    <Stop offset="0" stopColor={colour} stopOpacity={o} />
    <Stop offset="1" stopColor={colour} stopOpacity={0} />
  </RadialGradient>
);

// Morning: the sun rising over a low horizon, rays fanning out.
export function SunriseArt({ w, h, id }) {
  const cx = w * 0.7;
  const base = h * 0.5;
  const r = Math.min(w, h) * 0.16;
  return (
    <Svg {...box(w, h)}>
      <Defs>{glow(`${id}g`, cx, base, r * 3, "#FFE3A8", 0.5)}</Defs>
      <Circle cx={cx} cy={base} r={r * 3} fill={`url(#${id}g)`} />
      {Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI + (i + 1) * (Math.PI / 10);
        return <Line key={i} x1={cx + r * 1.35 * Math.cos(a)} y1={base + r * 1.35 * Math.sin(a)} x2={cx + r * 2.1 * Math.cos(a)} y2={base + r * 2.1 * Math.sin(a)} stroke={CREAM} strokeOpacity={0.75} strokeWidth={1.2} strokeLinecap="round" />;
      })}
      <Path d={`M${cx - r} ${base}A${r} ${r} 0 0 1 ${cx + r} ${base}Z`} fill={CREAM} />
      <Line x1={w * 0.3} y1={base} x2={w - 8} y2={base} stroke={CREAM} strokeOpacity={0.7} strokeWidth={1} />
      <Line x1={w * 0.42} y1={base + 6} x2={w - 22} y2={base + 6} stroke={CREAM} strokeOpacity={0.35} strokeWidth={1} />
      <Path d={`M${w * 0.4} ${h * 0.2}q4 -4 8 0q4 -4 8 0`} stroke={CREAM} strokeOpacity={0.7} fill="none" strokeWidth={1.1} />
    </Svg>
  );
}

// Evening: the sun has set; a crescent rises over the last light.
export function DuskArt({ w, h, id }) {
  const base = h * 0.5;
  const mx = w * 0.74;
  const my = h * 0.24;
  const mr = Math.min(w, h) * 0.12;
  return (
    <Svg {...box(w, h)}>
      <Defs>
        {glow(`${id}g`, w * 0.62, base, w * 0.5, "#FFB08A", 0.45)}
        {glow(`${id}m`, mx, my, mr * 2.4, CREAM, 0.3)}
      </Defs>
      <Rect x={0} y={0} width={w} height={base} fill={`url(#${id}g)`} />
      <Circle cx={mx} cy={my} r={mr * 2.4} fill={`url(#${id}m)`} />
      <Path d={crescent(mx, my, mr)} fill={CREAM} />
      <Path d={`M${w * 0.5} ${base}A${w * 0.1} ${w * 0.1} 0 0 1 ${w * 0.7} ${base}Z`} fill="#FFC49A" fillOpacity={0.8} />
      <Line x1={w * 0.3} y1={base} x2={w - 8} y2={base} stroke={CREAM} strokeOpacity={0.6} strokeWidth={1} />
      <Path d={sparkle(w * 0.52, h * 0.16, 3)} fill={CREAM} />
      <Path d={sparkle(w - 14, h * 0.38, 2.5)} fill={CREAM} fillOpacity={0.8} />
    </Svg>
  );
}

// Before sleep: a crescent, stars, and a small hanging star.
export function SleepArt({ w, h, id }) {
  const mx = w * 0.72;
  const my = h * 0.32;
  const mr = Math.min(w, h) * 0.17;
  return (
    <Svg {...box(w, h)}>
      <Defs>{glow(`${id}g`, mx, my, mr * 2.6, CREAM, 0.28)}</Defs>
      <Circle cx={mx} cy={my} r={mr * 2.6} fill={`url(#${id}g)`} />
      <Path d={crescent(mx, my, mr)} fill={CREAM} />
      <Line x1={mx + mr * 0.9} y1={0} x2={mx + mr * 0.9} y2={my + mr * 0.2} stroke={GOLD} strokeOpacity={0.6} strokeWidth={0.8} />
      <Path d={star8(mx + mr * 0.9, my + mr * 0.4, 4.5)} fill={GOLD} />
      <Path d={sparkle(w * 0.48, h * 0.14, 3.2)} fill={CREAM} />
      <Path d={sparkle(w - 12, h * 0.54, 2.6)} fill={CREAM} fillOpacity={0.8} />
      <Circle cx={w * 0.55} cy={h * 0.42} r={1.2} fill={CREAM} />
    </Svg>
  );
}

// Sunnah: the green dome of the Prophet's masjid ﷺ with its minaret.
export function DomeArt({ w, h, id }) {
  const k = grow(w, h);
  const cx = w * 0.66;
  const base = h * 0.48;
  const dw = 22 * k;
  return (
    <Svg {...box(w, h)}>
      <Defs>
        {glow(`${id}g`, cx, base - dw, dw * 2.4, CREAM, 0.25)}
        <LinearGradient id={`${id}d`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#7FD1A8" />
          <Stop offset="1" stopColor="#2E8A62" />
        </LinearGradient>
      </Defs>
      <Circle cx={cx} cy={base - dw} r={dw * 2.4} fill={`url(#${id}g)`} />
      <Rect x={cx - dw * 0.75} y={base - dw * 0.55} width={dw * 1.5} height={dw * 0.55} fill="#E8DDC4" fillOpacity={0.9} />
      <Path d={`M${cx - dw * 0.7} ${base - dw * 0.55}C${cx - dw * 0.7} ${base - dw * 1.5} ${cx} ${base - dw * 1.55} ${cx} ${base - dw * 1.75}C${cx} ${base - dw * 1.55} ${cx + dw * 0.7} ${base - dw * 1.5} ${cx + dw * 0.7} ${base - dw * 0.55}Z`} fill={`url(#${id}d)`} />
      <Line x1={cx} y1={base - dw * 1.75} x2={cx} y2={base - dw * 2.05} stroke={GOLD} strokeWidth={1.2} />
      <Path d={crescent(cx, base - dw * 2.15, 3 * k)} fill={GOLD} />
      <Rect x={cx + dw * 1.0} y={base - dw * 2.1} width={dw * 0.24} height={dw * 2.1} fill="#E8DDC4" fillOpacity={0.85} />
      <Path d={`M${cx + dw * 0.96} ${base - dw * 2.1}L${cx + dw * 1.12} ${base - dw * 2.5}L${cx + dw * 1.28} ${base - dw * 2.1}Z`} fill={`url(#${id}d)`} />
      <Line x1={w * 0.34} y1={base} x2={w - 8} y2={base} stroke={GOLD} strokeOpacity={0.55} strokeWidth={1} />
    </Svg>
  );
}

// 99 Names: a gold rosette with today's name in Arabic at its heart.
export function NamesArt({ w, h, id, arabic }) {
  const r = Math.min(w, h) * 0.24;
  const cx = w - r - 12;
  const cy = h * 0.34;
  return (
    <Svg {...box(w, h)}>
      <Defs>{glow(`${id}g`, cx, cy, r * 1.8, GOLD, 0.3)}</Defs>
      <Circle cx={cx} cy={cy} r={r * 1.8} fill={`url(#${id}g)`} />
      <Path d={star8(cx, cy, r)} fill="none" stroke={GOLD} strokeWidth={1.2} />
      <G rotation={22.5} origin={`${cx}, ${cy}`}>
        <Path d={star8(cx, cy, r * 0.82)} fill="none" stroke={GOLD} strokeOpacity={0.55} strokeWidth={0.8} />
      </G>
      <Circle cx={cx} cy={cy} r={r * 0.5} fill={GOLD} fillOpacity={0.14} stroke={GOLD} strokeOpacity={0.6} strokeWidth={0.8} />
      {arabic ? <SvgText x={cx} y={cy + r * 0.12} fontSize={r * 0.36} fill={CREAM} textAnchor="middle">{arabic}</SvgText> : null}
    </Svg>
  );
}

// Duas for kids: a string of little stars and a smiling crescent.
export function KidsArt({ w, h, id }) {
  const mx = w * 0.76;
  const my = h * 0.32;
  const mr = Math.min(w, h) * 0.13;
  const y0 = h * 0.12;
  return (
    <Svg {...box(w, h)}>
      <Defs>{glow(`${id}g`, mx, my, mr * 2.4, CREAM, 0.3)}</Defs>
      <Path d={`M${w * 0.36} ${y0}Q${w * 0.62} ${y0 + h * 0.16} ${w - 6} ${y0}`} stroke={CREAM} strokeOpacity={0.5} fill="none" strokeWidth={0.8} />
      {[0.44, 0.56, 0.68, 0.8, 0.92].map((f, i) => {
        const x = w * f;
        const t = (x - w * 0.36) / (w - 6 - w * 0.36);
        const y = y0 + 2 * t * (1 - t) * h * 0.16 * 2 * 0.5 + 6;
        return <Path key={i} d={star8(x, y, 3.6)} fill={i % 2 ? "#FFD3E0" : CREAM} />;
      })}
      <Circle cx={mx} cy={my + 6} r={mr * 2.4} fill={`url(#${id}g)`} />
      <Path d={crescent(mx, my + 6, mr)} fill={CREAM} />
      <Path d={`M${w * 0.5} ${h * 0.5}c-6 0 -8 -8 -2 -9c2 -5 10 -5 11 0c6 0 6 9 0 9z`} fill={CREAM} fillOpacity={0.35} />
    </Svg>
  );
}

// Family: a home with an arched window lit from inside.
export function HomeArt({ w, h, id }) {
  const k = grow(w, h);
  const cx = w * 0.72;
  const base = h * 0.56;
  const hw = 24 * k;
  return (
    <Svg {...box(w, h)}>
      <Defs>{glow(`${id}g`, cx, base - hw * 0.7, hw * 2.2, "#FFD98A", 0.4)}</Defs>
      <Circle cx={cx} cy={base - hw * 0.7} r={hw * 2.2} fill={`url(#${id}g)`} />
      <Path d={`M${cx - hw} ${base}V${base - hw * 1.1}L${cx} ${base - hw * 1.9}L${cx + hw} ${base - hw * 1.1}V${base}Z`} fill="none" stroke={CREAM} strokeWidth={1.3} strokeLinejoin="round" />
      <Path d={`M${cx - hw * 0.32} ${base - hw * 0.25}V${base - hw * 0.75}A${hw * 0.32} ${hw * 0.32} 0 0 1 ${cx + hw * 0.32} ${base - hw * 0.75}V${base - hw * 0.25}Z`} fill="#FFE3A3" fillOpacity={0.9} />
      <Path d={`M${cx - hw * 1.25} ${base - hw * 0.95}L${cx} ${base - hw * 2.05}L${cx + hw * 1.25} ${base - hw * 0.95}`} fill="none" stroke={GOLD} strokeWidth={1.1} strokeLinejoin="round" />
      <Line x1={w * 0.36} y1={base} x2={w - 8} y2={base} stroke={CREAM} strokeOpacity={0.5} strokeWidth={1} />
      <Path d={sparkle(w * 0.48, h * 0.18, 3)} fill={CREAM} fillOpacity={0.8} />
    </Svg>
  );
}

// Zakat: a small stack of gold coins and one standing.
export function CoinsArt({ w, h, id }) {
  const k = grow(w, h);
  const cx = w * 0.7;
  const base = h * 0.52;
  const rx = 15 * k;
  const ry = 5 * k;
  return (
    <Svg {...box(w, h)}>
      <Defs>
        {glow(`${id}g`, cx, base - 14 * k, rx * 3, GOLD, 0.3)}
        <LinearGradient id={`${id}c`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#B8893E" />
          <Stop offset="0.5" stopColor="#F3D58A" />
          <Stop offset="1" stopColor="#B8893E" />
        </LinearGradient>
      </Defs>
      <Circle cx={cx} cy={base - 14 * k} r={rx * 3} fill={`url(#${id}g)`} />
      {[0, 1, 2, 3].map((i) => {
        const y = base - i * 6 * k;
        return (
          <G key={i}>
            <Path d={`M${cx - rx} ${y}v${-4 * k}a${rx} ${ry} 0 0 0 ${rx * 2} 0v${4 * k}a${rx} ${ry} 0 0 1 ${-rx * 2} 0z`} fill={`url(#${id}c)`} />
            <Path d={`M${cx - rx} ${y - 4 * k}a${rx} ${ry} 0 0 1 ${rx * 2} 0a${rx} ${ry} 0 0 1 ${-rx * 2} 0z`} fill="#F7DE9A" />
          </G>
        );
      })}
      <Circle cx={cx + rx * 1.9} cy={base - 9 * k} r={10 * k} fill={`url(#${id}c)`} stroke="#F7DE9A" strokeWidth={1} />
      <Path d={star8(cx + rx * 1.9, base - 9 * k, 4.5 * k)} fill="#7A5A1E" fillOpacity={0.6} />
    </Svg>
  );
}

// Ramadan: a lantern hanging from a fine chain.
export function FanousArt({ w, h, id }) {
  const k = grow(w, h);
  const cx = w * 0.75;
  const y = h * 0.1;
  const bw = 12 * k;
  const bh = bw * 1.7;
  return (
    <Svg {...box(w, h)}>
      <Defs>{glow(`${id}g`, cx, y + bw + bh / 2, bh * 1.5, "#FFD98A", 0.5)}</Defs>
      <Circle cx={cx} cy={y + bw + bh / 2} r={bh * 1.5} fill={`url(#${id}g)`} />
      <Line x1={cx} y1={0} x2={cx} y2={y} stroke={GOLD} strokeOpacity={0.7} strokeWidth={0.8} />
      <Path d={`M${cx} ${y}L${cx + bw * 0.8} ${y + bw}H${cx - bw * 0.8}Z`} fill={GOLD} />
      <Path d={`M${cx - bw * 0.8} ${y + bw}H${cx + bw * 0.8}L${cx + bw} ${y + bw + bh * 0.5}L${cx + bw * 0.7} ${y + bw + bh}H${cx - bw * 0.7}L${cx - bw} ${y + bw + bh * 0.5}Z`} fill="#FFE3A3" fillOpacity={0.9} stroke={GOLD} strokeWidth={0.9} />
      <Path d={`M${cx - bw * 0.7} ${y + bw + bh}H${cx + bw * 0.7}L${cx} ${y + bw + bh + bw * 0.6}Z`} fill={GOLD} />
      <Path d={crescent(w * 0.5, h * 0.2, 7 * k)} fill={CREAM} fillOpacity={0.85} />
    </Svg>
  );
}

// ——— Expecting mothers: softer pictures in rose and gold ———

// Daily practices: a rose in bloom with a small tick.
export function BloomArt({ w, h, id, ink }) {
  const k = grow(w, h);
  const cx = w * 0.74;
  const cy = h * 0.3;
  const r = 9 * k;
  return (
    <Svg {...box(w, h)}>
      <Defs>{glow(`${id}g`, cx, cy, r * 3.2, "#FFFFFF", 0.5)}</Defs>
      <Circle cx={cx} cy={cy} r={r * 3.2} fill={`url(#${id}g)`} />
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return <Circle key={i} cx={cx + r * Math.cos(a)} cy={cy + r * Math.sin(a)} r={r * 0.85} fill={ink} fillOpacity={0.2} stroke={ink} strokeOpacity={0.55} strokeWidth={0.8} />;
      })}
      <Circle cx={cx} cy={cy} r={r * 0.7} fill="#E3B65C" />
      <Path d={`M${cx} ${cy + r * 1.9}Q${cx - 4} ${cy + r * 3.2} ${cx - 2} ${cy + r * 4}`} stroke={ink} strokeOpacity={0.5} fill="none" strokeWidth={1.1} />
      <Path d={`M${cx - r * 3} ${cy - r * 1.5}l3 3l6 -7`} stroke={ink} strokeOpacity={0.7} fill="none" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

// Labour duas: a heart held in a crescent, for calm.
export function CalmArt({ w, h, id, ink }) {
  const k = grow(w, h);
  const cx = w * 0.72;
  const cy = h * 0.3;
  const r = 17 * k;
  return (
    <Svg {...box(w, h)}>
      <Defs>{glow(`${id}g`, cx, cy, r * 2.4, "#FFFFFF", 0.5)}</Defs>
      <Circle cx={cx} cy={cy} r={r * 2.4} fill={`url(#${id}g)`} />
      <Path d={crescent(cx, cy, r)} fill="#E3B65C" fillOpacity={0.85} />
      <Path d={`M${cx + r * 0.62} ${cy + r * 0.35}s${-r * 0.55} ${-r * 0.32} ${-r * 0.55} ${-r * 0.65}a${r * 0.22} ${r * 0.22} 0 0 1 ${r * 0.55} ${-r * 0.1}a${r * 0.22} ${r * 0.22} 0 0 1 ${r * 0.55} ${r * 0.1}c0 ${r * 0.33} ${-r * 0.55} ${r * 0.65} ${-r * 0.55} ${r * 0.65}z`} fill={ink} fillOpacity={0.75} />
      <Path d={sparkle(w * 0.5, h * 0.16, 3)} fill={ink} fillOpacity={0.5} />
    </Svg>
  );
}

// Letters to baby: an envelope sealed with a heart.
export function LetterArt({ w, h, id, ink }) {
  const k = grow(w, h);
  const cx = w * 0.72;
  const cy = h * 0.3;
  const ew = 26 * k;
  const eh = 18 * k;
  return (
    <Svg {...box(w, h)}>
      <Defs>{glow(`${id}g`, cx, cy, ew * 1.8, "#FFFFFF", 0.5)}</Defs>
      <Circle cx={cx} cy={cy} r={ew * 1.8} fill={`url(#${id}g)`} />
      <Rect x={cx - ew} y={cy - eh} width={ew * 2} height={eh * 2} rx={3} fill="#FFFFFF" fillOpacity={0.75} stroke={ink} strokeOpacity={0.55} strokeWidth={1} />
      <Path d={`M${cx - ew} ${cy - eh}L${cx} ${cy + eh * 0.1}L${cx + ew} ${cy - eh}`} fill="none" stroke={ink} strokeOpacity={0.55} strokeWidth={1} />
      <Path d={`M${cx} ${cy + eh * 0.55}s-6 -3.6 -6 -7.4a3.2 3.2 0 0 1 6 -1.4a3.2 3.2 0 0 1 6 1.4c0 3.8 -6 7.4 -6 7.4z`} fill="#C9727F" />
    </Svg>
  );
}

// Baby names: a ribbon tag with a star.
export function NameTagArt({ w, h, id, ink }) {
  const k = grow(w, h);
  const cx = w * 0.72;
  const cy = h * 0.3;
  const tw = 24 * k;
  return (
    <Svg {...box(w, h)}>
      <Defs>{glow(`${id}g`, cx, cy, tw * 1.9, "#FFFFFF", 0.5)}</Defs>
      <Circle cx={cx} cy={cy} r={tw * 1.9} fill={`url(#${id}g)`} />
      <G rotation={-14} origin={`${cx}, ${cy}`}>
        <Path d={`M${cx - tw} ${cy - tw * 0.45}H${cx + tw * 0.6}L${cx + tw} ${cy}L${cx + tw * 0.6} ${cy + tw * 0.45}H${cx - tw}Z`} fill="#FFFFFF" fillOpacity={0.8} stroke={ink} strokeOpacity={0.55} strokeWidth={1} />
        <Circle cx={cx + tw * 0.55} cy={cy} r={2.4} fill="none" stroke={ink} strokeOpacity={0.6} />
        <Path d={star8(cx - tw * 0.3, cy, 7 * k)} fill="#E3B65C" />
      </G>
      <Path d={`M${cx + tw * 0.9} ${cy - tw * 0.2}q${tw * 0.5} ${-tw * 0.6} ${tw * 0.2} ${-tw * 1.1}`} stroke={ink} strokeOpacity={0.4} fill="none" />
    </Svg>
  );
}

// Hospital bag: a soft travel bag with a heart.
export function BagArt({ w, h, id, ink }) {
  const k = grow(w, h);
  const cx = w * 0.72;
  const cy = h * 0.32;
  const bw = 24 * k;
  const bh = 17 * k;
  return (
    <Svg {...box(w, h)}>
      <Defs>{glow(`${id}g`, cx, cy, bw * 1.8, "#FFFFFF", 0.5)}</Defs>
      <Circle cx={cx} cy={cy} r={bw * 1.8} fill={`url(#${id}g)`} />
      <Path d={`M${cx - bw * 0.4} ${cy - bh}V${cy - bh * 1.45}a4 4 0 0 1 4 -4h${bw * 0.8 - 8}a4 4 0 0 1 4 4V${cy - bh}`} fill="none" stroke={ink} strokeOpacity={0.6} strokeWidth={1.4} />
      <Rect x={cx - bw} y={cy - bh} width={bw * 2} height={bh * 2} rx={7} fill="#FFFFFF" fillOpacity={0.8} stroke={ink} strokeOpacity={0.55} strokeWidth={1} />
      <Line x1={cx - bw} y1={cy - bh * 0.3} x2={cx + bw} y2={cy - bh * 0.3} stroke={ink} strokeOpacity={0.3} />
      <Path d={`M${cx} ${cy + bh * 0.75}s-6 -3.6 -6 -7.4a3.2 3.2 0 0 1 6 -1.4a3.2 3.2 0 0 1 6 1.4c0 3.8 -6 7.4 -6 7.4z`} fill="#C9727F" />
    </Svg>
  );
}

// After the birth: a cradle under a crescent.
export function CradleArt({ w, h, id, ink }) {
  const k = grow(w, h);
  const cx = w * 0.72;
  const cy = h * 0.36;
  const cw = 24 * k;
  return (
    <Svg {...box(w, h)}>
      <Defs>{glow(`${id}g`, cx, cy, cw * 1.9, "#FFFFFF", 0.5)}</Defs>
      <Circle cx={cx} cy={cy} r={cw * 1.9} fill={`url(#${id}g)`} />
      <Path d={crescent(cx + cw * 0.9, cy - cw * 0.9, 7 * k)} fill="#E3B65C" />
      <Path d={`M${cx - cw} ${cy - cw * 0.2}A${cw} ${cw * 0.8} 0 0 0 ${cx + cw} ${cy - cw * 0.2}Z`} fill="#FFFFFF" fillOpacity={0.8} stroke={ink} strokeOpacity={0.55} strokeWidth={1} />
      <Path d={`M${cx - cw} ${cy - cw * 0.2}A${cw * 0.6} ${cw * 0.6} 0 0 1 ${cx - cw * 0.1} ${cy - cw * 0.2}`} fill={ink} fillOpacity={0.18} stroke={ink} strokeOpacity={0.45} />
      <Path d={`M${cx - cw * 1.2} ${cy + cw * 0.75}Q${cx} ${cy + cw * 1.05} ${cx + cw * 1.2} ${cy + cw * 0.75}`} stroke={ink} strokeOpacity={0.5} fill="none" strokeWidth={1.2} />
    </Svg>
  );
}

// Worry, anxiety & debt: dark clouds part and warm light breaks through,
// "with hardship comes ease".
export function ReliefArt({ w, h, id }) {
  const cx = w * 0.7;
  const cy = h * 0.3;
  const r = Math.min(w, h) * 0.12;
  const cloud = (x, y, s, o) => (
    <Path
      d={`M${x - 26 * s} ${y}a${10 * s} ${10 * s} 0 0 1 ${10 * s} ${-10 * s}a${13 * s} ${13 * s} 0 0 1 ${24 * s} ${-4 * s}a${10 * s} ${10 * s} 0 0 1 ${18 * s} ${8 * s}a${7 * s} ${7 * s} 0 0 1 0 ${6 * s}Z`}
      fill={CREAM}
      fillOpacity={o}
    />
  );
  const s = grow(w, h);
  return (
    <Svg {...box(w, h)}>
      <Defs>{glow(`${id}g`, cx, cy, r * 4, "#FFE3A8", 0.55)}</Defs>
      <Circle cx={cx} cy={cy} r={r * 4} fill={`url(#${id}g)`} />
      {Array.from({ length: 7 }, (_, i) => {
        const a = Math.PI * 0.35 + i * (Math.PI / 9);
        return <Line key={i} x1={cx + r * 1.3 * Math.cos(a)} y1={cy + r * 1.3 * Math.sin(a)} x2={cx + r * 3.4 * Math.cos(a)} y2={cy + r * 3.4 * Math.sin(a)} stroke={CREAM} strokeOpacity={0.55} strokeWidth={1.2} strokeLinecap="round" />;
      })}
      <Circle cx={cx} cy={cy} r={r} fill={CREAM} />
      {cloud(cx - r * 0.2, cy + r * 0.4, s * 1.15, 0.92)}
      {cloud(w * 0.5, h * 0.2, s * 0.8, 0.55)}
      {cloud(w - 6, h * 0.5, s * 0.7, 0.45)}
      <Path d={sparkle(w * 0.48, h * 0.38, 3)} fill={CREAM} />
      <Path d={sparkle(w - 14, h * 0.12, 2.5)} fill={CREAM} fillOpacity={0.8} />
    </Svg>
  );
}

// How to pray: a prayer mat with its arch, seen from above.
export function MatArt({ w, h, id }) {
  // Kept in the top half so the tile's title and subtitle never sit on it.
  const mw = Math.min(w * 0.24, (h * 0.44) / 1.55);
  const mh = mw * 1.55;
  const x = w * 0.8 - mw / 2;
  const y = h * 0.06;
  const ax = x + mw / 2;
  return (
    <Svg {...box(w, h)}>
      <Defs>{glow(`${id}g`, ax, y + mh * 0.3, mw * 1.4, CREAM, 0.3)}</Defs>
      <Circle cx={ax} cy={y + mh * 0.3} r={mw * 1.4} fill={`url(#${id}g)`} />
      <Rect x={x} y={y} width={mw} height={mh} rx={4} fill={GOLD} fillOpacity={0.16} stroke={GOLD} strokeWidth={1.4} />
      <Rect x={x + 5} y={y + 5} width={Math.max(0, mw - 10)} height={Math.max(0, mh - 10)} rx={2} fill="none" stroke={GOLD} strokeOpacity={0.6} strokeWidth={1} />
      <Path d={`M${x + 10} ${y + mh * 0.62}V${y + mh * 0.34}Q${x + 10} ${y + 12} ${ax} ${y + 11}Q${x + mw - 10} ${y + 12} ${x + mw - 10} ${y + mh * 0.34}V${y + mh * 0.62}`} fill="none" stroke={CREAM} strokeWidth={1.3} />
      <Path d={star8(ax, y + mh * 0.36, mw * 0.11)} fill={CREAM} fillOpacity={0.9} />
      {Array.from({ length: 5 }, (_, i) => (
        <Line key={i} x1={x + 4 + i * ((mw - 8) / 4)} y1={y + mh} x2={x + 4 + i * ((mw - 8) / 4)} y2={y + mh + 6} stroke={GOLD} strokeWidth={1} strokeOpacity={0.8} />
      ))}
      <Path d={sparkle(w * 0.52, h * 0.2, 3)} fill={CREAM} />
    </Svg>
  );
}
