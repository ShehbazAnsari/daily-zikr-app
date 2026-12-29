import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Text from "./Text";
import Animated, { Easing, FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";
import { StarMark } from "./Icons";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { t } from "../i18n";

// The loader: a glowing, breathing eight-point star inside a turning gold
// arc, with a ring of beads where one bright bead runs round like a tasbeeh.
// Everything turns on the UI thread. Small sizes (inside buttons) get just the star.
export function Spinner({ size = 76, color = gold.base }) {
  const spin = useSharedValue(0);
  const slow = useSharedValue(0);
  const breathe = useSharedValue(0);
  useEffect(() => {
    spin.value = withRepeat(withTiming(1, { duration: 1300, easing: Easing.linear }), -1, false);
    slow.value = withRepeat(withTiming(1, { duration: 9000, easing: Easing.linear }), -1, false);
    breathe.value = withRepeat(withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.quad) }), -1, true);
  }, [spin, slow, breathe]);

  const arc = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value * 360}deg` }] }));
  const bead = useAnimatedStyle(() => ({ transform: [{ rotate: `${slow.value * 360 * 4}deg` }] }));
  const ring = useAnimatedStyle(() => ({ transform: [{ rotate: `${-slow.value * 360}deg` }] }));
  const star = useAnimatedStyle(() => ({
    transform: [{ rotate: `${-slow.value * 360 * 1.5}deg` }, { scale: 0.9 + breathe.value * 0.12 }],
  }));
  const glow = useAnimatedStyle(() => ({ opacity: 0.18 + breathe.value * 0.3, transform: [{ scale: 0.8 + breathe.value * 0.25 }] }));

  if (size < 40) {
    return (
      <Animated.View style={arc} accessibilityRole="progressbar" accessibilityLabel={t("Loading")}>
        <StarMark size={size} color={color} />
      </Animated.View>
    );
  }

  const c = size / 2;
  const rArc = c - 3;
  const rBeads = c - 12;
  const circ = 2 * Math.PI * rArc;
  const beads = 16;
  const layer = { position: "absolute", left: 0, top: 0, width: size, height: size };
  return (
    <View style={{ width: size, height: size }} accessibilityRole="progressbar" accessibilityLabel={t("Loading")}>
      <Animated.View style={[layer, { borderRadius: c, backgroundColor: color }, glow]} />
      <Animated.View style={[layer, ring]}>
        <Svg width={size} height={size}>
          {Array.from({ length: beads }).map((_, i) => {
            const a = (i / beads) * Math.PI * 2;
            return <Circle key={i} cx={c + rBeads * Math.cos(a)} cy={c + rBeads * Math.sin(a)} r={1.6} fill={color} opacity={0.45} />;
          })}
        </Svg>
      </Animated.View>
      <Animated.View style={[layer, bead]}>
        <Svg width={size} height={size}>
          <Circle cx={c} cy={c - rBeads} r={3.6} fill={gold.bright} />
          <Circle cx={c - 6} cy={c - rBeads + 0.9} r={2.6} fill={gold.bright} opacity={0.55} />
          <Circle cx={c - 11.5} cy={c - rBeads + 3.4} r={1.9} fill={gold.bright} opacity={0.3} />
        </Svg>
      </Animated.View>
      <Animated.View style={[layer, arc]}>
        <Svg width={size} height={size}>
          <Circle cx={c} cy={c} r={rArc} stroke={color} strokeOpacity={0.18} strokeWidth={2} fill="none" />
          <Circle
            cx={c}
            cy={c}
            r={rArc}
            stroke={gold.bright}
            strokeWidth={2.6}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={`${circ * 0.28} ${circ}`}
          />
        </Svg>
      </Animated.View>
      <Animated.View style={[layer, styles.center, { padding: 0, gap: 0 }, star]}>
        <StarMark size={size * 0.46} color={color} />
      </Animated.View>
    </View>
  );
}

// Full-screen loader with a short message, so a screen is never blank.
export default function Loader({ message, sub, color = gold.base, ink = "#0F3D33", bg = "#FFF2D5" }) {
  return (
    <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(250)} style={[StyleSheet.absoluteFill, styles.center, { backgroundColor: bg }]}>
      <Spinner color={color} />
      <Text style={[styles.message, { color: ink }]}>{message || t("Loading…")}</Text>
      {sub ? <Text style={[styles.sub, { color: ink }]}>{sub}</Text> : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center", padding: 32, gap: 14, zIndex: 50 },
  message: { fontFamily: fonts.display, fontSize: 22, textAlign: "center", marginTop: 6 },
  sub: { fontSize: 14, textAlign: "center", opacity: 0.75, maxWidth: 320, lineHeight: 20 },
});

// Card shown over the reader while a surah's page loads.
export function SurahLoader({ surah, info, colors, night }) {
  const ink = night ? "#F3ECD9" : "#1F2A26";
  const sub = night ? "#C9D6D0" : "#5C5A4F";
  return (
    <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(320)} style={[StyleSheet.absoluteFill, styles.center, { backgroundColor: colors.soft }]}>
      <View style={[cardStyles.card, { backgroundColor: night ? "rgba(0,0,0,0.35)" : "rgba(255,255,255,0.9)", borderColor: colors.accent + "88" }]}>
        <Spinner color={colors.accent} size={78} />
        <Text style={[cardStyles.arabic, { color: colors.accent }]}>{`سُورَةُ ${surah.arabic}`}</Text>
        <Text style={[cardStyles.name, { color: ink }]}>{t(surah.name)}</Text>
        <Text style={[cardStyles.meaning, { color: sub }]}>“{t(info.meaning)}”</Text>
        <View style={cardStyles.facts}>
          <Fact label={t("Surah")} value={t("No. {n}", { n: toLatin(surah.number) })} color={colors.accent} ink={ink} />
          <Fact label={t("Ayahs")} value={String(info.ayahs)} color={colors.accent} ink={ink} />
          <Fact label={t("Revealed")} value={info.place === "Makki" ? t("Makkah") : t("Madinah")} color={colors.accent} ink={ink} />
        </View>
        <Text style={[cardStyles.about, { color: sub }]}>{t(info.about)}</Text>
        <Text style={[cardStyles.wait, { color: colors.accent }]}>{t("Opening the pages…")}</Text>
      </View>
    </Animated.View>
  );
}

// Card shown while the full Quran opens: the surah and para you are going to,
// in Arabic and English, with the page.
export function MushafLoader({ arabic, title, facts, night }) {
  const accent = night ? "#E9C877" : "#7A1F2B";
  const ink = night ? "#F4E9D3" : "#3E0D16";
  const sub = night ? "#CDB892" : "#7A6248";
  return (
    <Animated.View entering={FadeIn.duration(160)} exiting={FadeOut.duration(320)} style={[StyleSheet.absoluteFill, styles.center, { backgroundColor: night ? "#1D0A0D" : "#F7EEDC" }]}>
      <View style={[cardStyles.card, { backgroundColor: night ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.9)", borderColor: accent + "88" }]}>
        <Spinner color={accent} size={78} />
        <Text style={[cardStyles.arabic, { color: accent }]} numberOfLines={1} adjustsFontSizeToFit>{arabic}</Text>
        <Text style={[cardStyles.name, { color: ink, textAlign: "center" }]}>{title}</Text>
        <View style={cardStyles.facts}>
          {facts.map(([label, value]) => <Fact key={label} label={label} value={value} color={accent} ink={ink} />)}
        </View>
        <Text style={[cardStyles.wait, { color: sub }]}>{t("Opening the pages…")}</Text>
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
  arabic: { fontFamily: fonts.quran, fontSize: 28, lineHeight: 70, marginTop: 6 },
  name: { fontFamily: fonts.display, fontSize: 26 },
  meaning: { fontFamily: fonts.bodyMedium, fontSize: 14, fontStyle: "italic" },
  facts: { flexDirection: "row", gap: 8, marginTop: 10, alignSelf: "stretch" },
  fact: { flex: 1, borderWidth: 1, borderRadius: 14, paddingVertical: 8, alignItems: "center" },
  factLabel: { fontFamily: fonts.bodySemi, fontSize: 10.5, letterSpacing: 0.8, textTransform: "uppercase" },
  factValue: { fontFamily: fonts.display, fontSize: 18 },
  about: { fontFamily: fonts.body, fontSize: 13.5, lineHeight: 20, textAlign: "center", marginTop: 10 },
  wait: { fontFamily: fonts.bodySemi, fontSize: 12, marginTop: 8 },
});
