import React from "react";
import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";

// A real picture on the right half of a card, melting into the card's own
// colour on the left so the words there stay clear. Half picture, half shade.
export default function CardPhoto({ photo, color, radius = 22, strength = 1 }) {
  if (!photo) return null;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: "hidden" }]}>
      <Image source={photo} style={styles.photo} contentFit="cover" contentPosition="right" transition={0} />
      <LinearGradient colors={[color, color, hexA(color, 0.55 * strength), hexA(color, 0.15 * strength)]} locations={[0, 0.38, 0.68, 1]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={["rgba(0,0,0,0)", hexA(color, 0.5)]} start={{ x: 0, y: 0.5 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
    </View>
  );
}

function hexA(hex, a) {
  if (!hex || hex[0] !== "#" || hex.length < 7) return hex;
  return `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;
}

const styles = StyleSheet.create({
  photo: { position: "absolute", right: 0, top: 0, bottom: 0, width: "62%" },
});
