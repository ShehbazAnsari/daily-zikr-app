import React from "react";
import { View } from "react-native";
import Text from "./Text";
import { Image } from "expo-image";
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Rect, Stop, Text as SvgText } from "react-native-svg";
import { letters, turnTo } from "../qibla";
import { fonts } from "../theme/fonts";
import { useHeld } from "../held";

// The drawn parts of the Qibla dial, all in one drawing space with 0,0 in the
// middle. The Qibla page turns some of them; the tile shows them still.
export const GOLD = "#E9C877";
export const BRIGHT = "#F3D58A";
export const RIM = 150; // the gold ring; the Kaaba's badge sits on it
export const HALF = 196; // the drawing reaches this far from the middle
export const LETTER_R = 113;
export const at = (deg, r) => ({ x: r * Math.sin((deg * Math.PI) / 180), y: -r * Math.cos((deg * Math.PI) / 180) });
const xy = (deg, r) => { const p = at(deg, r); return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`; };
const TICKS = [0, 1].map((long) => Array.from({ length: 72 }, (_, i) => i * 5).filter((a) => (a % 30 === 0) === !!long)
  .map((a) => `M${xy(a, RIM - 5)}L${xy(a, RIM - (long ? 18 : 11))}`).join(""));
// The flower round the rug: twelve wide petals with twelve narrow ones between
// them, and a pearl at every tip. Each is one path, so the dial turns lightly.
const petals = (n, turn, r1, r2, half) => Array.from({ length: n }, (_, i) => {
  const a = turn + (i * 360) / n;
  const m = r1 + (r2 - r1) * 0.52;
  return `M${xy(a, r1)}Q${xy(a - half, m)} ${xy(a, r2)}Q${xy(a + half, m)} ${xy(a, r1)}Z`;
}).join("");
const FLOWER_WIDE = petals(12, 0, 43, 92, 17);
const FLOWER_FINE = petals(12, 15, 43, 80, 8);
const PEARLS = Array.from({ length: 12 }, (_, i) => `M${xy(i * 30 + 15, 87)}l0.01 0`).join("");
const RAYS = Array.from({ length: 8 }, (_, i) => `M${xy(i * 45, 10.5)}L${xy(i * 45, 14)}`).join("");

export function Dial({ size, children, half = HALF }) {
  return <Svg width={size} height={size} viewBox={`${-half} ${-half} ${half * 2} ${half * 2}`}>{children}</Svg>;
}

// Plate, gold ring and the glow behind them.
export function Plate({ id, on }) {
  return (
    <G>
      <Defs>
        <LinearGradient id={`${id}ring`} x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#F8E3A6" /><Stop offset="0.5" stopColor="#B98C34" /><Stop offset="1" stopColor={BRIGHT} /></LinearGradient>
        <RadialGradient id={`${id}face`} cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor="#3A2147" /><Stop offset="1" stopColor="#1B1024" /></RadialGradient>
        <RadialGradient id={`${id}glow`} cx="50%" cy="50%" r="50%">
          <Stop offset="0.72" stopColor={on ? "#F3C95F" : "#7D4FA0"} stopOpacity={on ? 0.8 : 0.42} />
          <Stop offset="1" stopColor={on ? "#F3C95F" : "#7D4FA0"} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle r={194} fill={`url(#${id}glow)`} />
      <Circle r={RIM} fill={`url(#${id}face)`} stroke={`url(#${id}ring)`} strokeWidth={3} />
      <Circle r={RIM - 26} fill="none" stroke={GOLD} strokeOpacity={0.35} />
    </G>
  );
}

// What turns with the compass: ticks, an open flower, the beam to the Kaaba.
export function Rose({ id, bearing }) {
  return (
    <G>
      <Defs>
        <RadialGradient id={`${id}beam`} cx={0} cy={0} r={128} gradientUnits="userSpaceOnUse"><Stop offset="0" stopColor={BRIGHT} stopOpacity={0.05} /><Stop offset="1" stopColor={BRIGHT} stopOpacity={0.6} /></RadialGradient>
      </Defs>
      <Path d={TICKS[0]} stroke={GOLD} strokeOpacity={0.45} strokeWidth={1} />
      <Path d={TICKS[1]} stroke={GOLD} strokeOpacity={0.95} strokeWidth={1.8} />
      <G fill="none" stroke={GOLD}>
        <Path d={FLOWER_WIDE} strokeOpacity={0.55} strokeWidth={1.1} />
        <Path d={FLOWER_FINE} strokeOpacity={0.35} strokeWidth={0.9} />
        <Circle r={43} strokeOpacity={0.5} />
        <Circle r={95} strokeOpacity={0.4} />
      </G>
      <Path d={PEARLS} stroke={GOLD} strokeOpacity={0.6} strokeWidth={2.6} strokeLinecap="round" />
      <Path d={`M0 0L${xy(bearing - 9, 128)}A128 128 0 0 1 ${xy(bearing + 9, 128)}Z`} fill={`url(#${id}beam)`} />
    </G>
  );
}

// The prayer rug in the middle: you, facing the top of the phone.
export function Rug() {
  return (
    <G>
      <Path d="M-15 31v4M-9 31v4M-3 31v4M3 31v4M9 31v4M15 31v4M-15 -31v-4M-9 -31v-4M-3 -31v-4M3 -31v-4M9 -31v-4M15 -31v-4" stroke={GOLD} strokeWidth={1.2} />
      <Rect x={-19} y={-30} width={38} height={60} rx={3} fill="#5C1524" stroke={GOLD} strokeWidth={1.6} />
      <Rect x={-15} y={-26} width={30} height={52} rx={1.5} fill="none" stroke={GOLD} strokeOpacity={0.5} strokeWidth={0.8} />
      <Path d="M-11 21V-8H-7L0 -19L7 -8H11V21Z" fill="#7A1F2B" stroke={GOLD} strokeWidth={1} strokeLinejoin="round" />
      <Path d="M0 -4L2.6 0.4L7 3L2.6 5.6L0 10L-2.6 5.6L-7 3L-2.6 0.4Z" fill={GOLD} fillOpacity={0.75} />
    </G>
  );
}

export function Kaaba({ on, s = 0.92 }) {
  return (
    <G>
      <Circle r={on ? 34 : 29} fill={BRIGHT} opacity={on ? 0.4 : 0.16} />
      <Circle r={25} fill={on ? BRIGHT : "#2A1833"} stroke={GOLD} strokeWidth={2} />
      <G transform={`scale(${s})`}>
        <Path d="M-15 -11L0 -17L15 -11V12L0 19L-15 12Z" fill="#15120F" stroke={GOLD} strokeWidth={1.1} />
        <Path d="M-15 -11L0 -5L15 -11M0 -5V19" fill="none" stroke="#5D4D2C" strokeWidth={0.8} />
        <Path d="M-15 -5.5L0 0.8L15 -5.5V-1.7L0 4.6L-15 -1.7Z" fill={GOLD} />
        <Path d="M5 6.6L10 4.6V14.5L5 16.5Z" fill="#D9B45E" />
      </G>
    </G>
  );
}

export function SunMark() {
  return (
    <G>
      <Circle r={17} fill="#F7C65A" opacity={0.2} />
      <Circle r={7.5} fill="#F9D272" />
      <Path d={RAYS} stroke="#F9D272" strokeWidth={1.8} strokeLinecap="round" />
    </G>
  );
}

export function Letter({ a }) {
  return <SvgText y={6} textAnchor="middle" fontSize={a === "N" ? 18 : 15} fontFamily={fonts.bodyBold} fill={a === "N" ? "#FF9E7A" : "#E8D6B0"}>{a}</SvgText>;
}

// The small compass on Home's Namaz tile: north up, the Kaaba on its rim.
// Before a city is set there is no Kaaba yet. (Kaaba art is 58 wide.)
export function MiniCompass({ id, r, bearing = null }) {
  const north = bearing === null || Math.abs(turnTo(0, bearing)) >= 40; // the N, unless the Kaaba is there
  const ticks = Array.from({ length: 12 }, (_, i) => (i === 0 && north ? "" : `M${xy(i * 30, r - 3)}L${xy(i * 30, r - (i % 3 ? 6 : 8))}`)).join("");
  const k = bearing === null ? null : at(bearing, r);
  return (
    <G>
      <Defs>
        <LinearGradient id={`${id}mr`} x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#F8E3A6" /><Stop offset="0.5" stopColor="#B98C34" /><Stop offset="1" stopColor={BRIGHT} /></LinearGradient>
        <RadialGradient id={`${id}mf`} cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor="#43213A" /><Stop offset="1" stopColor="#1A0D1C" /></RadialGradient>
      </Defs>
      <Circle r={r + 3} fill="#000" fillOpacity={0.3} />
      <Circle r={r} fill={`url(#${id}mf)`} stroke={`url(#${id}mr)`} strokeWidth={2} />
      <Path d={ticks} stroke={GOLD} strokeWidth={1.1} />
      <Path d={petals(8, 0, r * 0.13, r * 0.44, 24)} fill="none" stroke={GOLD} strokeOpacity={0.55} strokeWidth={0.8} />
      {k ? <Path d={`M0 0L${xy(bearing - 13, r - 2)}L${xy(bearing + 13, r - 2)}Z`} fill={BRIGHT} fillOpacity={0.5} /> : null}
      <Circle r={r * 0.09} fill={GOLD} />
      {!north ? null : <SvgText y={-r * 0.6} textAnchor="middle" fontSize={r * 0.3} fontFamily={fonts.bodyBold} fill="#FF9E7A">N</SvgText>}
      {k ? <G transform={`translate(${k.x.toFixed(1)} ${k.y.toFixed(1)}) scale(${(r * 0.0135).toFixed(3)})`}><Kaaba /></G> : null}
    </G>
  );
}

// The whole dial, still, with north at the top: the picture on a tile. It is made of
// pictures of the parts above, not drawn: drawing it took longer than the rest of the page.
export const DIAL_PICS = [require("../../assets/ui/dial.webp"), require("../../assets/ui/beam.webp"), require("../../assets/ui/kaaba.webp")];
export function QiblaStill({ size, bearing = 0 }) {
  const [dial, beam, kaaba] = [useHeld(DIAL_PICS[0]), useHeld(DIAL_PICS[1]), useHeld(DIAL_PICS[2])];
  const k = size / (HALF * 2);
  const box = (deg, r, half) => { const p = at(deg, r); return { position: "absolute", width: half * 2 * k, height: half * 2 * k, left: (HALF + p.x - half) * k, top: (HALF + p.y - half) * k }; };
  return (
    <View style={{ width: size, height: size }}>
      <Image source={dial} style={{ position: "absolute", width: size, height: size }} transition={0} />
      <Image source={beam} style={{ position: "absolute", width: size, height: size, transform: [{ rotate: `${bearing}deg` }] }} transition={0} />
      {letters(bearing).map(([a, l]) => (
        <View key={l} style={[box(a, LETTER_R, 17), { alignItems: "center", justifyContent: "center" }]}>
          <Text allowFontScaling={false} style={{ fontFamily: fonts.bodyBold, fontSize: (l === "N" ? 18 : 15) * k, lineHeight: 26 * k, color: l === "N" ? "#FF9E7A" : "#E8D6B0" }}>{l}</Text>
        </View>
      ))}
      <Image source={kaaba} style={box(bearing, RIM, 36)} transition={0} />
    </View>
  );
}
