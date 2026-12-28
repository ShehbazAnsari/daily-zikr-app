import React, { memo, useId } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle, Defs, Path, Pattern as SvgPattern, Rect } from "react-native-svg";
import Tinted from "./Tinted";
import { FLOWERS, GLOW, useHeld } from "../held";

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

const TILE_W = 420; // flowers.webp, in points (design/flowers.py)
const TILE_H = 960;
export const HEADER_STRENGTH = 0.2;

// The flowers are one picture that every page shares, only coloured differently. Drawn as
// an SVG they were painted again, over the whole screen, each time a page opened: on an
// iPhone that alone held up the tap and the swipe back.
export const Ornament = memo(function Ornament({ color = "#C9A24D", opacity = 0.24, size = S, even = false }) {
  const { width, height } = useWindowDimensions();
  if (even) return <Lattice color={color} opacity={opacity} size={size} />;
  return <Flowers width={width} height={height} color={color} opacity={opacity} />;
});

function Flowers({ width, height, color, opacity }) {
  const pic = useHeld(FLOWERS);
  const cols = Math.ceil(width / TILE_W);
  const rows = Math.ceil(height / TILE_H);
  return (
    <View style={[StyleSheet.absoluteFill, { overflow: "hidden", opacity }]} pointerEvents="none">
      {Array.from({ length: cols * rows }, (_, i) => (
        <Tinted key={i} source={pic} tintColor={color} allowDownscaling={false} transition={0} cachePolicy="memory-disk" priority="high" contentFit="fill"
          style={{ position: "absolute", left: (i % cols) * TILE_W, top: Math.floor(i / cols) * TILE_H, width: TILE_W, height: TILE_H }} />
      ))}
    </View>
  );
}

// The same flowers at any size, for the share cards, which are drawn once.
function Lattice({ color, opacity, size }) {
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
}

const see = (hex, a) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;

// A soft round shade or light: its middle and its reach, as parts of the band.
// How faint it is is said on a plain box around the picture, never on the picture itself:
// Android then paints it straight onto the page. On the picture it is first painted aside, in
// full, with every frame.
function Soft({ w, h, x, y, rx, ry, color, opacity }) {
  const pic = useHeld(GLOW);
  return (
    <View style={{ position: "absolute", left: (x - rx) * w, top: (y - ry) * h, width: 2 * rx * w, height: 2 * ry * h, opacity }}>
      <Tinted source={pic} tintColor={color} contentFit="fill" transition={0} cachePolicy="memory-disk" style={StyleSheet.absoluteFill} />
    </View>
  );
}

// Curved header band with a gold edge, on every screen. The picture is a plain
// photo view (the phone keeps it decoded, so it is there at once), the band's
// colour melts over it from the left where the name is, and the same flowers as
// on the page lie over it, very lightly in gold, under the words. `bg`: the page's colour, for the two corners under the curve.
// Only the curve at the foot is a drawing, and a small one.
export function HeaderBand({ width, height, color, glow = false, glowY = 0.55, photo, bg = "#F7F3E8" }) {
  const pic = useHeld(photo);
  const curve = Math.round(height * 0.27);
  const top = height - curve - 8; // where the drawing of the foot begins
  const line = (up) => `M0 ${height - curve - up - top} Q${width / 2} ${height + curve * 0.1 - up - top} ${width} ${height - curve - up - top}`;
  const under = `${line(0)} V${height + 5 - top} H0 Z`;
  return (
    <View style={[StyleSheet.absoluteFill, { height: height + 4, backgroundColor: color, overflow: "hidden" }]} pointerEvents="none">
      {photo ? (
        <>
          <Image source={pic} style={{ position: "absolute", top: 0, right: 0, width, height }} contentFit="cover" contentPosition="right" transition={0} cachePolicy="memory-disk" priority="high" />
          <LinearGradient colors={[see(color, 0.98), see(color, 0.84), see(color, 0.36), see(color, 0.12), see(color, 0.16)]} locations={[0, 0.28, 0.56, 0.8, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
          <LinearGradient colors={[see(color, 0.5), see(color, 0)]} start={{ x: 0, y: 0 }} end={{ x: 0, y: 0.3 }} style={StyleSheet.absoluteFill} />
        </>
      ) : null}
      <Flowers width={width} height={height} color="#E9C877" opacity={HEADER_STRENGTH} />
      {/* Behind the Arabic name at the right: just enough shade to read it on a bright picture. */}
      {photo && !glow ? <Soft w={width} h={height} x={0.84} y={0.38} rx={0.3} ry={0.42} color={color} opacity={0.74} /> : null}
      {/* Behind words that stand in the middle (Home): a soft shade, then a little gold light. */}
      {glow ? <Soft w={width} h={height} x={0.5} y={glowY} rx={0.46} ry={0.5} color={color} opacity={0.82} /> : null}
      {glow ? <Soft w={width} h={height} x={0.5} y={glowY} rx={0.44} ry={0.4} color="#E9C877" opacity={0.15} /> : null}
      <Svg width={width} height={height + 4 - top} style={{ position: "absolute", left: 0, top }}>
        <Path d={under} fill={bg} />
        {glow ? <Path d={line(6)} fill="none" stroke="#E9C877" strokeWidth={0.8} strokeOpacity={0.45} /> : null}
        <Path d={line(0)} fill="none" stroke="#C9A24D" strokeWidth={1.5} strokeOpacity={0.8} />
      </Svg>
    </View>
  );
}
