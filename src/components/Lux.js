// The finish used across the app (as on Home): a soft light falling from
// the top left, and a fine gold frame just inside the card's edge.
// Put it first inside a card that has overflow: "hidden".
import React from "react";
import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

// Mix a hex colour toward white (amt > 0) or black (amt < 0).
export function shade(hex, amt) {
  if (typeof hex !== "string" || !/^#[0-9a-fA-F]{6}$/.test(hex)) return hex;
  const n = parseInt(hex.slice(1), 16);
  const to = amt > 0 ? 255 : 0;
  const a = Math.abs(amt);
  const ch = (v) => Math.round(v + (to - v) * a);
  const r = ch(n >> 16), g = ch((n >> 8) & 255), b = ch(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

// Blend two hex colours (0 = a, 1 = b).
export function mix(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = (sh) => Math.round(((pa >> sh) & 255) * (1 - k) + ((pb >> sh) & 255) * k);
  return `#${((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1)}`;
}

// The same colour, only as dark as white words need to read on it (WCAG 4.5:1
// and a little more, since a picture lies beside them).
const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  return 0.2126 * c(n >> 16) + 0.7152 * c((n >> 8) & 255) + 0.0722 * c(n & 255);
};
export const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
export function deep(hex, want = 6) {
  let out = hex;
  for (let k = 0.05; k < 0.9 && contrast(out, "#FBF4E4") < want; k += 0.05) out = shade(hex, -k);
  return out;
}

export default function Lux({ from, to, frame = "rgba(201,162,77,0.3)", radius = 20, inset = 5 }) {
  return (
    <>
      <LinearGradient colors={[from, to]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} pointerEvents="none" />
      <View pointerEvents="none" style={{ position: "absolute", top: inset, left: inset, right: inset, bottom: inset, borderRadius: Math.max(4, radius - inset), borderWidth: 1, borderColor: frame }} />
    </>
  );
}
