import React, { memo, useId } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, ClipPath, Defs, Image as SvgImage, LinearGradient, Path, Pattern as SvgPattern, RadialGradient, Stop, Rect } from "react-native-svg";

// The app's quiet background: a lattice of four-petalled flowers in fine
// lines, like carved jali work. Four petals run from the middle of each square
// to its corners, so they meet the next square's and make the next flower.
export const flowerPath = (s) => {
  const c = s / 2;
  const n = (v) => +v.toFixed(2);
  return [[0, 0], [s, 0], [s, s], [0, s]].map(([x, y]) => {
    const a = `${n(x + (c - x) * 0.82)} ${n(y + (c - y) * 0.18)}`;
    const b = `${n(x + (c - x) * 0.18)} ${n(y + (c - y) * 0.82)}`;
    return `M${x} ${y}Q${a} ${c} ${c}Q${b} ${x} ${y}Z`;
  }).join("");
};
// The web keeps every drawing's names in one list, so each drawing gets its own:
// one on a hidden page must never answer for one in front.
const useName = () => `p${useId().replace(/\W/g, "")}`;
const S = 60;
const FLOWER = flowerPath(S);

export const Ornament = memo(function Ornament({ color = "#C9A24D", opacity = 0.24, size = S }) {
  const id = useName();
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none"><Svg width="100%" height="100%">
      <Defs>
        <SvgPattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">
          <Path d={size === S ? FLOWER : flowerPath(size)} fill="none" stroke={color} strokeWidth={0.9} strokeOpacity={opacity * 0.8} />
          <Circle cx={size / 2} cy={0} r={1.1} fill={color} fillOpacity={opacity} />
          <Circle cx={0} cy={size / 2} r={1.1} fill={color} fillOpacity={opacity} />
        </SvgPattern>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg></View>
  );
});

// Curved emerald header band with a gold edge, used on Home and Quran.
export function HeaderBand({ width, height, color, glow = false, glowY = 0.55, photo }) {
  const id = useName();
  const curve = Math.round(height * 0.27);
  const d = `M0 0 H${width} V${height - curve} Q${width / 2} ${height + curve * 0.1} 0 ${height - curve} Z`;
  const edge = `M0 ${height - curve} Q${width / 2} ${height + curve * 0.1} ${width} ${height - curve}`;
  return (
    <Svg width={width} height={height + 4} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <SvgPattern id={`band-${id}`} width={56} height={56} patternUnits="userSpaceOnUse">
          <Path d={flowerPath(56)} fill="none" stroke="#C9A24D" strokeWidth={1} strokeOpacity={0.17} />
        </SvgPattern>
      </Defs>
      <Path d={d} fill={color} />
      {photo ? (
        <>
          {/* The picture fills the right part of the band and melts into the
              green design on the left, so both show together. */}
          <Defs>
            <ClipPath id={`bandClip-${id}`}><Path d={d} /></ClipPath>
            <LinearGradient id={`bandFade-${id}`} x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={color} stopOpacity={1} />
              <Stop offset="0.3" stopColor={color} stopOpacity={0.9} />
              <Stop offset="0.65" stopColor={color} stopOpacity={0.55} />
              <Stop offset="1" stopColor={color} stopOpacity={0.3} />
            </LinearGradient>
            <LinearGradient id={`bandTop-${id}`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={color} stopOpacity={0.55} />
              <Stop offset="0.35" stopColor={color} stopOpacity={0} />
              <Stop offset="1" stopColor={color} stopOpacity={0.25} />
            </LinearGradient>
          </Defs>
          <SvgImage href={photo} x={0} y={0} width={width} height={height} preserveAspectRatio="xMaxYMid slice" clipPath={`url(#bandClip-${id})`} />
          <Path d={d} fill={`url(#bandFade-${id})`} />
          <Path d={d} fill={`url(#bandTop-${id})`} />
          {/* A soft shade of the band's green right behind the words in the middle. */}
          <Defs>
            <RadialGradient id={`bandMid-${id}`} cx="50%" cy="58%" rx="46%" ry="44%">
              <Stop offset="0" stopColor={color} stopOpacity={0.6} />
              <Stop offset="1" stopColor={color} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Path d={d} fill={`url(#bandMid-${id})`} />
        </>
      ) : null}
      <Path d={d} fill={`url(#band-${id})`} opacity={photo ? 0.6 : 1} />
      {glow ? (
        <>
          {/* A soft gold light behind the title, and a second fine gold line along the curve. */}
          <Defs>
            <RadialGradient id={`glow-${id}`} cx="50%" cy={`${Math.round(glowY * 100)}%`} rx="48%" ry="42%">
              <Stop offset="0" stopColor="#E9C877" stopOpacity={0.26} />
              <Stop offset="0.55" stopColor="#C9A24D" stopOpacity={0.08} />
              <Stop offset="1" stopColor="#C9A24D" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Path d={d} fill={`url(#glow-${id})`} />
          <Path d={`M0 ${height - curve - 6} Q${width / 2} ${height + curve * 0.1 - 6} ${width} ${height - curve - 6}`} fill="none" stroke="#E9C877" strokeWidth={0.8} strokeOpacity={0.45} />
        </>
      ) : null}
      <Path d={edge} fill="none" stroke="#C9A24D" strokeWidth={1.5} strokeOpacity={0.7} />
    </Svg>
  );
}
