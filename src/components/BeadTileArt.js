import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";
import { IMAM_PX } from "../data/beads";
import { fonts } from "../theme/fonts";

const N = 18; // beads round the loop

// The Home tile's tasbeeh: the stone's own real scene (day or night, the same
// one the Tasbeeh tab shows) behind a full round mala of the chosen stone,
// its tassel hanging from the imam bead on the right, and today's count in
// the middle of the loop. It stays still, so the tile reads calm.
export default function BeadTileArt({ w, h, bead, count, label, photo, short }) {
  const r = short ? Math.min(w * 0.16, h * 0.26) : Math.min(w * 0.21, h * 0.2);
  const cx = w - r - Math.max(18, w * 0.11);
  const cy = short ? h * 0.36 : h * 0.33;
  const size = Math.max(8, ((2 * Math.PI * r) / N) * 0.98);
  const imamD = size * 1.3;
  // The tassel picture has its threads up; turned over, it hangs down from
  // the imam bead. Keep it within the tile.
  // The imam bead sits on the right of the loop and the tassel hangs straight
  // down beside the words; turned over, the threads fall imam[1] below it.
  const k = Math.min(imamD / IMAM_PX, Math.max(4, h * (short ? 0.92 : 0.72) - cy) / bead.imam[1]);
  const tw = bead.size[0] * k;
  const th = bead.size[1] * k;
  const ox = bead.imam[0] * k;
  const oy = bead.imam[1] * k;
  const spots = [];
  for (let i = 0; i < N; i++) {
    // Leave the right side free for the imam bead.
    const a = 0.36 + ((2 * Math.PI - 0.72) * i) / (N - 1);
    spots.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  }
  // Turned over, the picture's imam point moves to (tw - ox, th - oy).
  const ix = cx + r - (tw - ox);
  const iy = cy - (th - oy);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {photo ? (
        <>
          <Image source={photo} style={StyleSheet.absoluteFill} contentFit="cover" />
          <LinearGradient colors={["rgba(14,12,34,0.62)", "rgba(14,12,34,0.2)", "rgba(14,12,34,0.55)"]} locations={[0, 0.45, 1]} style={StyleSheet.absoluteFill} />
        </>
      ) : null}
      <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id={`tileGlow-${bead.id}`} cx={cx} cy={cy} r={r * 1.6} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={bead.glow} stopOpacity={0.4} />
            <Stop offset="0.6" stopColor={bead.glow} stopOpacity={0.14} />
            <Stop offset="1" stopColor={bead.glow} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={cx} cy={cy} r={r * 1.6} fill={`url(#tileGlow-${bead.id})`} />
        {/* A quiet dark middle, so the count reads over a bright day picture. */}
        {photo ? <Circle cx={cx} cy={cy} r={r * 0.92} fill="#14122A" fillOpacity={0.42} /> : null}
        <Circle cx={cx} cy={cy} r={r} stroke="#E9C877" strokeOpacity={0.55} strokeWidth={1} fill="none" />
      </Svg>
      {spots.map((p, i) => (
        <Image key={i} source={bead.bead} contentFit="contain"
          style={[styles.abs, { width: size, height: size, left: p.x - size / 2, top: p.y - size / 2 }]} />
      ))}
      <View style={[styles.abs, { left: ix, top: iy, width: tw, height: th, transform: [{ rotate: "180deg" }] }]}>
        <Image source={bead.tassel} style={{ width: tw, height: th }} contentFit="contain" />
      </View>
      <View style={[styles.abs, styles.countBox, { left: cx - r * 0.78, top: cy - r * 0.75, width: r * 1.56, height: r * 1.5 }]}>
        <Text style={[styles.count, { fontSize: Math.max(13, r * 0.52) }]} numberOfLines={1} adjustsFontSizeToFit>{count.toLocaleString()}</Text>
        <Text style={[styles.label, { fontSize: Math.max(9, r * 0.22) }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>{label}</Text>
      </View>
    </View>
  );
}

// A real picture filling a Home tile, shaded on the left where the words sit.
export function PhotoTileArt({ photo, shade = "rgba(30,14,40,0.62)", tint }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Image source={photo} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="right" />
      {tint ? <View style={[StyleSheet.absoluteFill, { backgroundColor: tint }]} /> : null}
      <LinearGradient colors={[shade, "rgba(0,0,0,0)"]} start={{ x: 0, y: 0.5 }} end={{ x: 0.75, y: 0.5 }} style={StyleSheet.absoluteFill} />
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: "absolute" },
  countBox: { alignItems: "center", justifyContent: "center" },
  count: { flexShrink: 0, fontFamily: fonts.bodyBold, color: "#FFF3CF", textShadowColor: "rgba(0,0,0,0.55)", textShadowRadius: 5 },
  label: { flexShrink: 0, fontFamily: fonts.body, color: "#F1E6D0", marginTop: -1, textShadowColor: "rgba(0,0,0,0.5)", textShadowRadius: 4 },
});
