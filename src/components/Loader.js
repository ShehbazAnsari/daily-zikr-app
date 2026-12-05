import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { Easing, FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { StarMark } from "./Icons";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";

// A turning eight-point star: used wherever something is loading.
export function Spinner({ size = 44, color = gold.base }) {
  const r = useSharedValue(0);
  useEffect(() => {
    r.value = withRepeat(withTiming(360, { duration: 2400, easing: Easing.linear }), -1, false);
  }, [r]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${r.value}deg` }] }));
  return (
    <Animated.View style={style} accessibilityRole="progressbar" accessibilityLabel="Loading">
      <StarMark size={size} color={color} />
    </Animated.View>
  );
}

// Full-screen loader with a short message, so a screen is never blank.
export default function Loader({ message = "Loading…", sub, color = gold.base, ink = "#0F3D33", bg = "#FFF2D5" }) {
  return (
    <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(250)} style={[StyleSheet.absoluteFill, styles.center, { backgroundColor: bg }]}>
      <Spinner color={color} />
      <Text style={[styles.message, { color: ink }]}>{message}</Text>
      {sub ? <Text style={[styles.sub, { color: ink }]}>{sub}</Text> : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center", padding: 32, gap: 14, zIndex: 50 },
  message: { fontFamily: fonts.display, fontSize: 22, textAlign: "center" },
  sub: { fontSize: 14, textAlign: "center", opacity: 0.75, maxWidth: 320, lineHeight: 20 },
});

// Card shown over the reader while a surah's page loads.
export function SurahLoader({ surah, info, colors, night }) {
  const ink = night ? "#F3ECD9" : "#1F2A26";
  const sub = night ? "#C9D6D0" : "#5C5A4F";
  return (
    <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(320)} style={[StyleSheet.absoluteFill, styles.center, { backgroundColor: colors.soft }]}>
      <View style={[cardStyles.card, { backgroundColor: night ? "rgba(0,0,0,0.35)" : "rgba(255,255,255,0.9)", borderColor: colors.accent + "88" }]}>
        <Spinner color={colors.accent} size={40} />
        <Text style={[cardStyles.arabic, { color: colors.accent }]}>{`سُورَةُ ${surah.arabic}`}</Text>
        <Text style={[cardStyles.name, { color: ink }]}>{surah.name}</Text>
        <Text style={[cardStyles.meaning, { color: sub }]}>“{info.meaning}”</Text>
        <View style={cardStyles.facts}>
          <Fact label="Surah" value={`No. ${toLatin(surah.number)}`} color={colors.accent} ink={ink} />
          <Fact label="Ayahs" value={String(info.ayahs)} color={colors.accent} ink={ink} />
          <Fact label="Revealed" value={info.place === "Makki" ? "Makkah" : "Madinah"} color={colors.accent} ink={ink} />
        </View>
        <Text style={[cardStyles.about, { color: sub }]}>{info.about}</Text>
        <Text style={[cardStyles.wait, { color: colors.accent }]}>Opening the pages…</Text>
      </View>
    </Animated.View>
  );
}

function Fact({ label, value, color, ink }) {
  return (
    <View style={[cardStyles.fact, { borderColor: color + "66" }]}>
      <Text style={[cardStyles.factLabel, { color }]}>{label}</Text>
      <Text style={[cardStyles.factValue, { color: ink }]}>{value}</Text>
    </View>
  );
}

const toLatin = (s) => s.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));

const cardStyles = StyleSheet.create({
  card: { width: "100%", maxWidth: 400, borderRadius: 26, borderWidth: 1, padding: 22, alignItems: "center", gap: 6 },
  arabic: { fontFamily: fonts.quran, fontSize: 28, lineHeight: 56, marginTop: 6 },
  name: { fontFamily: fonts.display, fontSize: 26 },
  meaning: { fontFamily: fonts.bodyMedium, fontSize: 14, fontStyle: "italic" },
  facts: { flexDirection: "row", gap: 8, marginTop: 10, alignSelf: "stretch" },
  fact: { flex: 1, borderWidth: 1, borderRadius: 14, paddingVertical: 8, alignItems: "center" },
  factLabel: { fontFamily: fonts.bodySemi, fontSize: 10.5, letterSpacing: 0.8, textTransform: "uppercase" },
  factValue: { fontFamily: fonts.display, fontSize: 18 },
  about: { fontFamily: fonts.body, fontSize: 13.5, lineHeight: 20, textAlign: "center", marginTop: 10 },
  wait: { fontFamily: fonts.bodySemi, fontSize: 12, marginTop: 8 },
});
