import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import PressableScale from "./PressableScale";
import FitText from "./FitText";
import CardPhoto from "./CardPhoto";
import { tilePhoto } from "../data/photos";
import { FIRST_READ_PAGE, MUSHAF_TOTAL, juzAt, pageNo, surahsOn } from "../data/mushaf";
import { JUZ, SURAH_LIST } from "../data/quran";
import { quranProgress } from "../quranWords";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { t } from "../i18n";

export { whenRead, pageTitle } from "../quranWords";
import { whenRead, pageTitle } from "../quranWords";

// The full Quran's own "continue reading", apart from the single surahs:
// where you stopped, how far the khatam has come, and the last five sittings.
export default function QuranContinue({ state, onOpen, night }) {
  const q = state.quran;
  const started = q.page > 0 || (q.history || []).length > 0;
  const p = started ? Math.min(q.page, MUSHAF_TOTAL - 1) : FIRST_READ_PAGE;
  // How far through the Quran your place is, and each para's share of it.
  const prog = quranProgress(started ? p : 0);
  const arabic = surahsOn(p).map((n) => SURAH_LIST[n - 1].arabic).join(" · ");
  const history = (q.history || []).filter((h) => h.to < MUSHAF_TOTAL);

  return (
    <Animated.View entering={FadeInDown.duration(360)} style={styles.wrap}>
      <PressableScale onPress={() => onOpen(p)} accessibilityLabel={`${started ? t("Continue reading") : t("Start reading")}. ${pageTitle(p)}, ${t("Para {n}", { n: juzAt(p) })}, ${t("Page {n}", { n: pageNo(p) })}`}>
        <LinearGradient colors={night ? ["#3A0E16", "#250A0E"] : ["#5A1420", "#3A0B14"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          {/* Half picture, half the card's own deep red: the open mushaf on its stand. */}
          <CardPhoto photo={tilePhoto("qcont", night)} color={night ? "#2C0B11" : "#44101A"} radius={24} />
          <View style={styles.frame} pointerEvents="none" />
          <View style={styles.topRow}>
            <Text style={styles.over}>{started ? t("Quran Majeed · Continue reading") : t("Quran Majeed")}</Text>
            <Text style={styles.khatams}>{q.khatams > 0 ? t("Completed {n}×", { n: q.khatams }) : ""}</Text>
          </View>
          <FitText style={styles.ar} numberOfLines={1}>{arabic}</FitText>
          <FitText style={styles.title} numberOfLines={1}>{pageTitle(p)}</FitText>
          <Text style={styles.meta}>{`${t("Para {n}", { n: juzAt(p) })} · ${t("Page {n}", { n: pageNo(p) })}`}</Text>
          {/* Thirty segments, one per para, filling right to left like the mushaf. */}
          <View style={styles.progHead}>
            <Text style={styles.progLabel}>{t("Quran progress")}</Text>
            <Text style={styles.progPct}>{`${prog.percent}%`}</Text>
          </View>
          <View style={styles.paras} accessible accessibilityLabel={`${t("Quran progress")} ${prog.percent}%. ${t("Para {n} of 30", { n: prog.juz })}`}>
            {prog.paras.map((f, i) => (
              <View key={i} style={[styles.para, i === prog.juz - 1 && styles.paraNow]}>
                <View style={[styles.paraFill, { width: `${Math.round(f * 100)}%` }]} />
              </View>
            ))}
          </View>
          <View style={styles.bottomRow}>
            <Text style={styles.small}>{`${t("Para {n} of 30", { n: prog.juz })} · ${t("Page {n} of {m}", { n: pageNo(p), m: pageNo(MUSHAF_TOTAL - 1) })}`}</Text>
            <View style={styles.cta}>
              <Text style={styles.ctaText}>{started ? t("Continue") : t("Start reading")} ›</Text>
            </View>
          </View>
        </LinearGradient>
      </PressableScale>

      {history.length > 0 ? (
        <View style={[styles.recent, { backgroundColor: night ? "#221012" : "#FFFBF0", borderColor: night ? "#4D3320" : "#E2C98E" }]}>
          <Text style={[styles.recentHead, { color: night ? "#E2C26F" : "#8A6A2B" }]}>{t("Recently read")}</Text>
          {history.map((h, i) => (
            <PressableScale key={`${h.at}-${i}`} onPress={() => onOpen(h.to)}
              accessibilityLabel={`${pageTitle(h.to)}, ${t("Para {n}", { n: juzAt(h.to) })}, ${t("Page {n}", { n: pageNo(h.to) })}. ${whenRead(h.at)}`}
              style={[styles.hRow, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: night ? "#4D3320" : "#E8D6AE" }]}>
              <View style={[styles.dot, { borderColor: gold.base, backgroundColor: i === 0 ? gold.base : "transparent" }]} />
              <View style={styles.flex}>
                <FitText style={[styles.hTitle, { color: night ? "#F4E9D3" : "#3E0D16" }]} numberOfLines={1}>{`${t("Para {n}", { n: juzAt(h.to) })} · ${JUZ[juzAt(h.to) - 1].name}`}</FitText>
                <FitText style={[styles.hMeta, { color: night ? "#BFA98A" : "#6E5A3E" }]} numberOfLines={1}>
                  {`${pageTitle(h.to)} · ${h.from === h.to ? t("Page {n}", { n: pageNo(h.to) }) : t("Pages {a}–{b}", { a: pageNo(Math.min(h.from, h.to)), b: pageNo(Math.max(h.from, h.to)) })}`}
                </FitText>
                <FitText style={[styles.hWhen, { color: night ? "#E2C26F" : "#8A6A2B" }]} numberOfLines={1}>{whenRead(h.at)}</FitText>
              </View>
              <Text style={[styles.go, { color: gold.base }]}>›</Text>
            </PressableScale>
          ))}
        </View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { gap: 12 },
  hero: { borderRadius: 24, padding: 18, paddingTop: 16, gap: 4, overflow: "hidden" },
  frame: { position: "absolute", left: 6, right: 6, top: 6, bottom: 6, borderRadius: 19, borderWidth: 1, borderColor: "rgba(233,200,119,0.45)" },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  over: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase", color: "#E9C877", flex: 1 },
  khatams: { fontFamily: fonts.bodySemi, fontSize: 11, color: "#E9C877" },
  ar: { fontFamily: fonts.quran, fontSize: 26, lineHeight: 65, color: "#F2E3B8", textAlign: "right" },
  title: { fontFamily: fonts.display, fontSize: 26, lineHeight: 30, color: "#FBF4E4" },
  meta: { fontFamily: fonts.body, fontSize: 13, color: "#E8D6B0" },
  progHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginTop: 12 },
  progLabel: { fontFamily: fonts.bodySemi, fontSize: 12.5, color: "#E8D6B0" },
  progPct: { fontFamily: fonts.display, fontSize: 22, lineHeight: 24, color: "#F3D58A" },
  paras: { flexDirection: "row-reverse", gap: 2.5, marginTop: 6 },
  para: { flex: 1, height: 9, borderRadius: 3, backgroundColor: "rgba(233,200,119,0.16)", overflow: "hidden", flexDirection: "row-reverse" },
  paraNow: { borderWidth: 1, borderColor: "#F3D58A", height: 11, marginTop: -1 },
  paraFill: { height: "100%", backgroundColor: "#E9C877" },
  bottomRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 8, gap: 8 },
  small: { fontFamily: fonts.body, fontSize: 12, color: "#E8D6B0", flex: 1 },
  cta: { backgroundColor: "#E9C877", borderRadius: 18, paddingHorizontal: 16, height: 36, alignItems: "center", justifyContent: "center" },
  ctaText: { fontFamily: fonts.bodyBold, fontSize: 13.5, color: "#2A0A10", textAlign: "center" },
  recent: { borderRadius: 20, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 8 },
  recentHead: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase", paddingVertical: 6 },
  hRow: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 56, paddingVertical: 8 },
  dot: { width: 10, height: 10, borderRadius: 5, borderWidth: 1.4 },
  hTitle: { fontFamily: fonts.display, fontSize: 16.5 },
  hMeta: { fontFamily: fonts.body, fontSize: 11.5 },
  hWhen: { fontFamily: fonts.bodySemi, fontSize: 11.5, marginTop: 1 },
  go: { fontFamily: fonts.display, fontSize: 24 },
});
