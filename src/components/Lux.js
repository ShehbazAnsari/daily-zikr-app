// The finish used across the app (as on Home): a soft light falling from
// the top left, and a fine gold frame just inside the card's edge.
// Put it first inside a card that has overflow: "hidden".
import React from "react";
import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

export { contrast, deep, mix, shade } from "../theme/shade";

export default function Lux({ from, to, frame = "rgba(201,162,77,0.3)", radius = 20, inset = 5 }) {
  return (
    <>
      <LinearGradient colors={[from, to]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} pointerEvents="none" />
      <View pointerEvents="none" style={{ position: "absolute", top: inset, left: inset, right: inset, bottom: inset, borderRadius: Math.max(4, radius - inset), borderWidth: 1, borderColor: frame }} />
    </>
  );
}
