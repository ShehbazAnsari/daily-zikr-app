import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from "react-native-svg";
import { IMAM_PX } from "../data/beads";
import { fonts } from "../theme/fonts";

const N = 8; // beads on the tile's string

// The Home tile's tasbeeh: a short string of the chosen stone with its tassel
// hanging from the middle, and today's count beside it. It stays still, so
// the tile reads light and calm in every home look (normal, Ramadan, Friday).
export default function BeadTileArt({ w, h, bead, count, label }) {
  const x0 = w * 0.44;
  const x1 = w - 12;
  const y0 = h * 0.2;
  const sag = h * 0.16;
  const size = Math.max(9, Math.min(h * 0.13, (x1 - x0) / (N + 1.6)));
  // A soft curve: y = y0 + sag * (1 - (2u - 1)^2) for u in 0..1.
  const at = (u) => ({ x: x0 + (x1 - x0) * u, y: y0 + sag * (1 - (2 * u - 1) ** 2) });
  const mid = at(0.5);
  const imamD = size * 1.25;
  const k = imamD / IMAM_PX;
  const tw = bead.size[0] * k;
  const th = bead.size[1] * k;
  const ox = bead.imam[0] * k;
  const oy = bead.imam[1] * k;
  const glowR = Math.max(th, x1 - x0) * 0.6;
  const path = `M${x0} ${y0} Q${mid.x} ${y0 + sag * 2} ${x1} ${y0}`;
  // Beads sit along the string, leaving the middle for the imam bead.
  const spots = [];
  for (let i = 0; i < N; i++) {
    let u = (i + 0.5) / N;
    u = u < 0.5 ? u * 0.84 : 1 - (1 - u) * 0.84;
    spots.push(at(u));
  }
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="tileBeadGlow" cx={mid.x} cy={mid.y + th * 0.3} r={glowR} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={bead.glow} stopOpacity={0.24} />
            <Stop offset="1" stopColor={bead.glow} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={mid.x} cy={mid.y + th * 0.3} r={glowR} fill="url(#tileBeadGlow)" />
        <Path d={path} stroke="#E9C877" strokeOpacity={0.7} strokeWidth={1.2} fill="none" />
      </Svg>
      {spots.map((p, i) => (
        <Image key={i} source={bead.bead} contentFit="contain"
          style={[styles.abs, { width: size, height: size, left: p.x - size / 2, top: p.y - size / 2 }]} />
      ))}
      <View style={[styles.abs, { left: mid.x - ox, top: mid.y - oy, width: tw, height: th }]}>
        <Image source={bead.tassel} style={{ width: tw, height: th }} contentFit="contain" />
      </View>
      <View style={[styles.abs, styles.countBox, { right: 12, top: mid.y + size * 0.9, width: Math.max(44, x1 - mid.x - tw * 0.25) }]}>
        <Text style={[styles.count, { fontSize: Math.max(13, h * 0.12) }]} numberOfLines={1} adjustsFontSizeToFit>{count.toLocaleString()}</Text>
        <Text style={[styles.label, { fontSize: Math.max(9, h * 0.06) }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: "absolute" },
  countBox: { alignItems: "flex-end" },
  count: { fontFamily: fonts.bodyBold, color: "#FFF3CF", textShadowColor: "rgba(0,0,0,0.35)", textShadowRadius: 4 },
  label: { fontFamily: fonts.body, color: "#EBD9F0", marginTop: -1 },
});
