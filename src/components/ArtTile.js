import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import PressableStill from "./PressableStill";
import FitText from "./FitText";
import { PhotoTileArt } from "./CardPhoto";
import { deep, shade } from "./Lux";
import { fonts } from "../theme/fonts";

// A tile for two in a row: its own solid colour on the left, where the words
// sit, and a picture on the right. Used on the Duas and Mothers tabs, Sunnah
// and Prayer times. `art(size)` can draw something of its own over the colour.
// `tone` = { bg: [top, bottom], border, ink, sub, frame, light }.
export default function ArtTile({ tone, photo, art, title, sub, top, badge, onPress, label, height = 128, dim, big, titleLines = 3 }) {
  const [size, setSize] = useState(null);
  const measure = art ? (e) => setSize({ w: Math.round(e.nativeEvent.layout.width), h: Math.round(e.nativeEvent.layout.height) }) : undefined;
  // Android keeps each as one finished picture, so a page of these slides aside at once. Not on
  // an iPhone: it throws such pictures away a tenth of a second after they were last seen, and
  // making all of them again was the little stop on the way back to Duas and Mothers.
  return (
    <PressableStill onPress={onPress} accessibilityLabel={label} down={dim ? 0.5 : undefined} renderToHardwareTextureAndroid
      onLayout={measure}
      style={[styles.tile, { minHeight: height, borderColor: tone.border }, dim && { opacity: 0.62 }]}>
      {photo ? <PhotoTileArt photo={photo} color={tone.light ? tone.bg[0] : deep(tone.bg[0])} light={tone.light} />
        : <LinearGradient colors={[shade(tone.bg[0], 0.08), tone.bg[0], tone.bg[1]]} locations={[0, 0.4, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />}
      {size && art ? <View style={StyleSheet.absoluteFill} pointerEvents="none">{art(size)}</View> : null}
      <View pointerEvents="none" style={[styles.frame, { borderColor: tone.frame }]} />
      <View style={styles.topRow}>
        <View style={styles.flex}>{top}</View>
        {badge}
      </View>
      <View>
        <FitText style={[styles.title, big && styles.titleBig, { color: tone.ink }, !tone.light && styles.shadow]} numberOfLines={titleLines} minimumFontScale={0.66}>{title}</FitText>
        {sub ? <FitText style={[styles.sub, big && styles.subBig, { color: tone.sub }, !tone.light && styles.shadow]} numberOfLines={4} minimumFontScale={0.85}>{sub}</FitText> : null}
      </View>
    </PressableStill>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  shadow: { textShadowColor: "rgba(0,0,0,0.55)", textShadowRadius: 6, textShadowOffset: { width: 0, height: 1 } },
  tile: { borderRadius: 22, borderWidth: 1, padding: 14, justifyContent: "space-between", overflow: "hidden" },
  frame: { position: "absolute", top: 5, left: 5, right: 5, bottom: 5, borderRadius: 17, borderWidth: 1 },
  topRow: { flexDirection: "row", alignItems: "flex-start", minHeight: 20 },
  title: { fontFamily: fonts.display, fontSize: 19, lineHeight: 22 },
  titleBig: { fontSize: 26, lineHeight: 30 },
  subBig: { fontSize: 14, lineHeight: 19 },
  sub: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, marginTop: 2, paddingBottom: 1 },
});
