import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Image as SvgImage, LinearGradient, Path, Pattern as SvgPattern, RadialGradient, Rect, Stop } from "react-native-svg";

// Islamic 8-point star (two overlapping squares) — Home, Quran, Settings.
export function StarPattern({ color = "#C9A24D", opacity = 0.24, size = 56, ring = false }) {
  const c = size / 2;
  const s = size * 0.4;
  const o = c - s / 2;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none"><Svg width="100%" height="100%">
      <Defs>
        <SvgPattern id="star" width={size} height={size} patternUnits="userSpaceOnUse">
          <G fill="none" stroke={color} strokeWidth={1} strokeOpacity={opacity}>
            <Rect x={o} y={o} width={s} height={s} />
            <Rect x={o} y={o} width={s} height={s} transform={`rotate(45 ${c} ${c})`} />
            {ring ? <Circle cx={c} cy={c} r={size * 0.09} /> : null}
          </G>
          <Circle cx={0} cy={0} r={1.5} fill={color} fillOpacity={opacity * 1.4} />
          <Circle cx={size} cy={size} r={1.5} fill={color} fillOpacity={opacity * 1.4} />
        </SvgPattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#star)" />
    </Svg></View>
  );
}

// Night sky with a few stars — Tasbeeh.
export function NightPattern({ opacity = 0.13 }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none"><Svg width="100%" height="100%">
      <Defs>
        <SvgPattern id="night" width={72} height={72} patternUnits="userSpaceOnUse">
          <G fill="none" stroke="#C9A24D" strokeWidth={1} strokeOpacity={opacity}>
            <Rect x={24} y={24} width={24} height={24} />
            <Rect x={24} y={24} width={24} height={24} transform="rotate(45 36 36)" />
            <Circle cx={36} cy={36} r={17} />
          </G>
          <Circle cx={8} cy={10} r={1} fill="#F2E3B8" fillOpacity={0.6} />
          <Circle cx={60} cy={58} r={0.8} fill="#F2E3B8" fillOpacity={0.5} />
        </SvgPattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#night)" />
    </Svg></View>
  );
}

// Soft petals — Expecting mothers.
export function PetalPattern({ color = "#B76E79", opacity = 0.2 }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none"><Svg width="100%" height="100%">
      <Defs>
        <SvgPattern id="petal" width={48} height={48} patternUnits="userSpaceOnUse">
          <G fill="none" stroke={color} strokeWidth={1} strokeOpacity={opacity}>
            <Ellipse cx={24} cy={18} rx={3} ry={6} />
            <Ellipse cx={24} cy={30} rx={3} ry={6} />
            <Ellipse cx={18} cy={24} rx={6} ry={3} />
            <Ellipse cx={30} cy={24} rx={6} ry={3} />
          </G>
          <Circle cx={24} cy={24} r={1.6} fill="#C9A24D" fillOpacity={0.5} />
        </SvgPattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#petal)" />
    </Svg></View>
  );
}

// Curved emerald header band with a gold edge, used on Home and Quran.
export function HeaderBand({ width, height, color, glow = false, glowY = 0.55, photo, id = "hb" }) {
  // Each screen's band has its own ids: on the web, ids are shared by the whole page.
  const curve = Math.round(height * 0.27);
  const d = `M0 0 H${width} V${height - curve} Q${width / 2} ${height + curve * 0.1} 0 ${height - curve} Z`;
  const edge = `M0 ${height - curve} Q${width / 2} ${height + curve * 0.1} ${width} ${height - curve}`;
  return (
    <Svg width={width} height={height + 4} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <SvgPattern id="band" width={56} height={56} patternUnits="userSpaceOnUse">
          <G fill="none" stroke="#C9A24D" strokeWidth={1} strokeOpacity={0.2}>
            <Rect x={17} y={17} width={22} height={22} />
            <Rect x={17} y={17} width={22} height={22} transform="rotate(45 28 28)" />
            <Circle cx={28} cy={28} r={5} />
          </G>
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
          <SvgImage href={photo} x={width * 0.25} y={0} width={width * 0.75} height={height} preserveAspectRatio="xMidYMid slice" clipPath={`url(#bandClip-${id})`} />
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
      <Path d={d} fill="url(#band)" opacity={photo ? 0.6 : 1} />
      {glow ? (
        <>
          {/* A soft gold light behind the title, and a second fine gold line along the curve. */}
          <Defs>
            <RadialGradient id="glow" cx="50%" cy={`${Math.round(glowY * 100)}%`} rx="48%" ry="42%">
              <Stop offset="0" stopColor="#E9C877" stopOpacity={0.26} />
              <Stop offset="0.55" stopColor="#C9A24D" stopOpacity={0.08} />
              <Stop offset="1" stopColor="#C9A24D" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Path d={d} fill="url(#glow)" />
          <Path d={`M0 ${height - curve - 6} Q${width / 2} ${height + curve * 0.1 - 6} ${width} ${height - curve - 6}`} fill="none" stroke="#E9C877" strokeWidth={0.8} strokeOpacity={0.45} />
        </>
      ) : null}
      <Path d={edge} fill="none" stroke="#C9A24D" strokeWidth={1.5} strokeOpacity={0.7} />
    </Svg>
  );
}
