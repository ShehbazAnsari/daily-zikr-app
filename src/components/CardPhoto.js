import React from "react";
import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useHeld } from "../held";
import { isRTL } from "../i18n";

// Colour and picture: a real picture on the right, melting
// into the card's own solid colour on the left.

// For wide cards. `words`: how much of the width stays plain for the words.
export default function CardPhoto({ photo, color, radius = 22, strength = 1, words = 0.3 }) {
  const pic = useHeld(photo);
  if (!photo) return null;
  // Urdu, Arabic and Persian words end at the right, on top of the picture: it is softer there.
  const [mid, end] = isRTL() ? [0.8, 0.58] : [0.42, 0.06];
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: "hidden" }]}>
      <Image source={pic} style={styles.photo} contentFit="cover" contentPosition="right" transition={0} />
      <LinearGradient colors={[color, color, hexA(color, Math.min(0.9, mid * strength)), hexA(color, Math.min(0.9, end * strength))]} locations={[0, words, words + (1 - words) * 0.42, 1]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={["rgba(0,0,0,0)", hexA(color, 0.5)]} start={{ x: 0, y: 0.5 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
    </View>
  );
}

// For the tiles, two in a row: a tenth of colour at the left edge, then the
// picture, left clear. A soft shade of the same colour lies only in the corner
// where the words are. `light`: a pale tile with dark words.
export function PhotoTileArt({ photo, color, light }) {
  const pic = useHeld(photo);
  const far = light && isRTL(); // dark words at the right end
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: color }]} pointerEvents="none">
      <Image source={pic} style={styles.tilePhoto} contentFit="cover" contentPosition="right" transition={0} />
      <LinearGradient colors={[color, hexA(color, 0.92), hexA(color, light ? 0.72 : 0.42), hexA(color, 0)]} locations={[0, 0.1, light ? 0.36 : 0.3, light ? 0.68 : 0.55]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={[hexA(color, 0), hexA(color, far ? 0.8 : light ? 0.66 : 0.5), hexA(color, far ? 0.88 : light ? 0.8 : 0.72)]} locations={[0, 0.5, 1]} start={{ x: 0, y: 0.45 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
    </View>
  );
}

function hexA(hex, a) {
  if (!hex || hex[0] !== "#" || hex.length < 7) return hex;
  return `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;
}

const styles = StyleSheet.create({
  photo: { position: "absolute", right: 0, top: 0, bottom: 0, width: "76%" },
  tilePhoto: { position: "absolute", right: 0, top: 0, bottom: 0, width: "94%" },
});
