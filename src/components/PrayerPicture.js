// The position of each step of the prayer, as a picture: a man or a woman on a prayer rug,
// by day or by night. All nine positions are on one sheet (design/prayer-people, built on the
// CC0 MakeHuman base), and each step shows its own square of it.
import React from "react";
import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useHeld } from "../held";

const SHEET = {
  m: { day: require("../../assets/ui/pray_m_day.webp"), night: require("../../assets/ui/pray_m_night.webp") },
  w: { day: require("../../assets/ui/pray_w_day.webp"), night: require("../../assets/ui/pray_w_night.webp") },
};
export const POSES = ["qiyam", "takbir", "ruku", "rising", "sajdah", "jalsa", "salam", "dua", "tasbeeh"];
export const PICTURE_RATIO = 1.9;
export const praySheet = (who, night) => SHEET[who === "w" ? "w" : "m"][night ? "night" : "day"];

export default function PrayerPicture({ pose, who, night, width, color }) {
  const pic = useHeld(praySheet(who, night));
  const h = Math.round(width / PICTURE_RATIO);
  const at = Math.max(0, POSES.indexOf(pose));
  return (
    <View pointerEvents="none" style={{ width, height: h, overflow: "hidden", backgroundColor: color }}>
      <Image source={pic} contentFit="fill" transition={0} cachePolicy="memory-disk" style={{ position: "absolute", width: width * 3, height: h * 3, left: -(at % 3) * width, top: -Math.floor(at / 3) * h }} />
      <LinearGradient colors={[color, color + "E6", color + "66", color + "00"]} locations={[0, 0.2, 0.42, 0.62]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={[color + "00", color + "00", color + "A0"]} locations={[0, 0.72, 1]} style={StyleSheet.absoluteFill} />
    </View>
  );
}
