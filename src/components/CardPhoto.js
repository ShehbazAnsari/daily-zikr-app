import React from "react";
import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";

// Three parts colour, seven parts picture: a real picture on the right, melting
// into the card's own solid colour on the left. The colour also rises from the
// foot, behind the words, so they are always clear.

// For wide cards. `words`: how much of the width stays plain for the words.
export default function CardPhoto({ photo, color, radius = 22, strength = 1, words = 0.3 }) {
  if (!photo) return null;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: "hidden" }]}>
      <Image source={photo} style={styles.photo} contentFit="cover" contentPosition="right" transition={0} />
      <LinearGradient colors={[color, color, hexA(color, 0.42 * strength), hexA(color, 0.06 * strength)]} locations={[0, words, words + (1 - words) * 0.42, 1]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={["rgba(0,0,0,0)", hexA(color, 0.5)]} start={{ x: 0, y: 0.5 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
    </View>
  );
}

// For the tiles, two in a row. `light`: a pale tile with dark words.
export function PhotoTileArt({ photo, color, light }) {
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: color }]} pointerEvents="none">
      <Image source={photo} style={styles.tilePhoto} contentFit="cover" contentPosition="right" transition={0} />
      <LinearGradient colors={[color, color, hexA(color, 0.55), hexA(color, 0)]} locations={[0, 0.26, 0.42, 0.62]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
      {/* The words' own line at the foot: the colour comes a little further across. */}
      <LinearGradient colors={[hexA(color, 0), hexA(color, 0.5), hexA(color, 0.62)]} locations={[0, 0.5, 1]} start={{ x: 0, y: 0.42 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={[color, hexA(color, 0.75), hexA(color, 0)]} locations={[0, 0.4, 0.8]} start={{ x: 0.1, y: 1 }} end={{ x: 0.8, y: 0.2 }} style={StyleSheet.absoluteFill} />
      {light ? null : <LinearGradient colors={["rgba(255,255,255,0.1)", "rgba(255,255,255,0)"]} start={{ x: 0, y: 0 }} end={{ x: 0.5, y: 0.7 }} style={StyleSheet.absoluteFill} />}
    </View>
  );
}

function hexA(hex, a) {
  if (!hex || hex[0] !== "#" || hex.length < 7) return hex;
  return `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;
}

const styles = StyleSheet.create({
  photo: { position: "absolute", right: 0, top: 0, bottom: 0, width: "76%" },
  tilePhoto: { position: "absolute", right: 0, top: 0, bottom: 0, width: "78%" },
});
