import React, { memo, useId } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import { Image } from "expo-image";
import { rowStrength, rowsFor } from "../ornamentRows";
import Svg, { Circle, Defs, LinearGradient, Path, Pattern as SvgPattern, RadialGradient, Stop, Rect } from "react-native-svg";

// The app's quiet background: a lattice of four-petalled flowers in fine
// lines, like carved jali work, so words and pictures stay in front. Four petals run from the middle of each square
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
export const HEADER_FLOWERS = 0.17; // how lightly they lie on a header

export const Ornament = memo(function Ornament({ color = "#C9A24D", opacity = 0.24, size = S, even = false }) {
  const id = useName();
  const { height } = useWindowDimensions();
  const rows = even ? 1 : rowsFor(height, size);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none"><Svg width="100%" height="100%">
      <Defs>
        <SvgPattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">
          <Path d={size === S ? FLOWER : flowerPath(size)} fill="none" stroke={color} strokeWidth={0.9} strokeOpacity={opacity * 0.8} />
          <Circle cx={size / 2} cy={0} r={1.1} fill={color} fillOpacity={opacity} />
          <Circle cx={0} cy={size / 2} r={1.1} fill={color} fillOpacity={opacity} />
        </SvgPattern>
      </Defs>
      {even ? <Rect width="100%" height="100%" fill={`url(#${id})`} /> : Array.from({ length: rows }, (_, i) => (
        <Rect key={i} y={i * size} width="100%" height={size} fill={`url(#${id})`} opacity={+rowStrength(i, rows).toFixed(3)} />
      ))}
    </Svg></View>
  );
});

// Curved header band with a gold edge, on every screen. The picture is a plain
// photo view (the phone keeps it decoded, so it is there at once), the band's
// colour melts over it from the left where the name is, and the same flowers as
// on the page lie over it, very lightly in gold, under the words. `bg`: the page's colour, for the two corners under the curve.
export function HeaderBand({ width, height, color, glow = false, glowY = 0.55, photo, bg = "#F7F3E8" }) {
  const id = useName();
  const curve = Math.round(height * 0.27);
  const line = (up) => `M0 ${height - curve - up} Q${width / 2} ${height + curve * 0.1 - up} ${width} ${height - curve - up}`;
  const under = `${line(0)} V${height + 5} H0 Z`;
  const all = `M0 0 H${width} V${height + 4} H0 Z`;
  return (
    <View style={[StyleSheet.absoluteFill, { height: height + 4, backgroundColor: color, overflow: "hidden" }]} pointerEvents="none">
      {photo ? <Image source={photo} style={{ position: "absolute", top: 0, right: 0, width, height }} contentFit="cover" contentPosition="right" transition={0} cachePolicy="memory-disk" priority="high" /> : null}
      <Svg width={width} height={height + 4} style={StyleSheet.absoluteFill}>
        <Defs>
          <SvgPattern id={`jali-${id}`} width={S} height={S} patternUnits="userSpaceOnUse">
            <Path d={FLOWER} fill="none" stroke="#E9C877" strokeWidth={0.9} strokeOpacity={HEADER_FLOWERS} />
          </SvgPattern>
          <LinearGradient id={`fade-${id}`} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={color} stopOpacity={0.98} />
            <Stop offset="0.28" stopColor={color} stopOpacity={0.84} />
            <Stop offset="0.56" stopColor={color} stopOpacity={0.36} />
            <Stop offset="0.8" stopColor={color} stopOpacity={0.12} />
            <Stop offset="1" stopColor={color} stopOpacity={0.16} />
          </LinearGradient>
          <LinearGradient id={`top-${id}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity={0.5} />
            <Stop offset="0.3" stopColor={color} stopOpacity={0} />
          </LinearGradient>
          {/* Behind the Arabic name at the right: just enough shade to read it on a bright picture. */}
          <RadialGradient id={`name-${id}`} cx="84%" cy="38%" rx="30%" ry="42%">
            <Stop offset="0" stopColor={color} stopOpacity={0.74} />
            <Stop offset="0.6" stopColor={color} stopOpacity={0.42} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
          {/* Behind words that stand in the middle (Home): a soft shade, then a little gold light. */}
          <RadialGradient id={`mid-${id}`} cx="50%" cy={`${Math.round(glowY * 100)}%`} rx="46%" ry="50%">
            <Stop offset="0" stopColor={color} stopOpacity={0.82} />
            <Stop offset="0.55" stopColor={color} stopOpacity={0.5} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={`glow-${id}`} cx="50%" cy={`${Math.round(glowY * 100)}%`} rx="44%" ry="40%">
            <Stop offset="0" stopColor="#E9C877" stopOpacity={0.16} />
            <Stop offset="1" stopColor="#C9A24D" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        {photo ? <Path d={all} fill={`url(#fade-${id})`} /> : null}
        {photo ? <Path d={all} fill={`url(#top-${id})`} /> : null}
        <Path d={all} fill={`url(#jali-${id})`} />
        {photo && !glow ? <Path d={all} fill={`url(#name-${id})`} /> : null}
        {glow ? <Path d={all} fill={`url(#mid-${id})`} /> : null}
        {glow ? <Path d={all} fill={`url(#glow-${id})`} /> : null}
        <Path d={under} fill={bg} />
        {glow ? <Path d={line(6)} fill="none" stroke="#E9C877" strokeWidth={0.8} strokeOpacity={0.45} /> : null}
        <Path d={line(0)} fill="none" stroke="#C9A24D" strokeWidth={1.5} strokeOpacity={0.8} />
      </Svg>
    </View>
  );
}
