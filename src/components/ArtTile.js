import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import PressableScale from "./PressableScale";
import FitText from "./FitText";
import { shade } from "./Lux";
import { fonts } from "../theme/fonts";

// A tile with its own drawn picture: a jewel-toned gradient, a fine inner
// frame, the picture at the top right, and the words at the bottom left
// over a soft shade so they always read. Used on the Duas and Mothers tabs.
// `tone` = { bg: [top, bottom], border, ink, sub, frame, light }.
export default function ArtTile({ tone, art, title, sub, top, badge, onPress, label, height = 128, dim, big, titleLines = 1 }) {
  const [size, setSize] = useState(null);
  return (
    <PressableScale onPress={onPress} accessibilityLabel={label}
      onLayout={(e) => setSize({ w: Math.round(e.nativeEvent.layout.width), h: Math.round(e.nativeEvent.layout.height) })}
      style={[styles.tile, { minHeight: height, borderColor: tone.border }, dim && { opacity: 0.62 }]}>
      <LinearGradient colors={[shade(tone.bg[0], tone.light ? 0.25 : 0.08), tone.bg[0], tone.bg[1]]} locations={[0, 0.4, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      {size && art ? <View style={StyleSheet.absoluteFill} pointerEvents="none">{art(size)}</View> : null}
      <LinearGradient pointerEvents="none" colors={["rgba(0,0,0,0)", tone.light ? "rgba(255,255,255,0.45)" : "rgba(0,0,0,0.3)"]} start={{ x: 0, y: 0.45 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
      <View pointerEvents="none" style={[styles.frame, { borderColor: tone.frame }]} />
      <View style={styles.topRow}>
        <View style={styles.flex}>{top}</View>
        {badge}
      </View>
      <View>
        <FitText style={[styles.title, big && styles.titleBig, { color: tone.ink }]} numberOfLines={titleLines} minimumFontScale={0.55}>{title}</FitText>
        {sub ? <FitText style={[styles.sub, big && styles.subBig, { color: tone.sub }]} numberOfLines={2}>{sub}</FitText> : null}
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tile: { borderRadius: 22, borderWidth: 1, padding: 14, justifyContent: "space-between", overflow: "hidden" },
  frame: { position: "absolute", top: 5, left: 5, right: 5, bottom: 5, borderRadius: 17, borderWidth: 1 },
  topRow: { flexDirection: "row", alignItems: "flex-start", minHeight: 20 },
  title: { fontFamily: fonts.display, fontSize: 19, lineHeight: 22 },
  titleBig: { fontSize: 26, lineHeight: 30 },
  subBig: { fontSize: 14, lineHeight: 19 },
  sub: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, marginTop: 2, paddingBottom: 1 },
});
