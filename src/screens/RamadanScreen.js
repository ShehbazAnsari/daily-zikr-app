import React, { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useApp } from "../state/AppState";
import { addOwedFasts, makeUpFast, setFast, toggleJuz } from "../state/logic";
import { toHijri } from "../hijri";
import { RAMADAN_DUAS, untilRamadan } from "../ramadan";
import { JUZ, SURAH_LIST } from "../data/quran";
import { fmtTime, prayerDay } from "../prayer";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { StarPattern } from "../components/Pattern";
import ScreenHeader from "../components/ScreenHeader";
import PressableScale from "../components/PressableScale";
import { ChevronIcon, CoinsIcon } from "../components/Icons";
import { t } from "../i18n";
import { RamadanTracker } from "../components/PrayerTracker";

const NEXT = { "": "f", f: "m", m: "e", e: "" };
const MARK = {
  f: { label: "Fasted", short: "✓" },
  m: { label: "Missed", short: "✕" },
  e: { label: "Excused", short: "E" },
};

export default function RamadanScreen({ navigation }) {
  const { state, update, duas: colors, night, now } = useApp();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const w = Math.min(width, 560);
  const h = toHijri(now, state.hijriOffset);
  const inRamadan = h.month === 9;
  const next = useMemo(() => (inRamadan ? null : untilRamadan(now, state.hijriOffset)), [inRamadan, now, state.hijriOffset]);
  // During and after Ramadan show this year's; before it, the coming one.
  const year = inRamadan || h.month > 9 ? h.year : next ? next.year : h.year;
  const fasts = state.fasts[year] || Array.from({ length: 30 }, () => "");
  const juzDone = state.khatam[year] || Array.from({ length: 30 }, () => false);
  const today = inRamadan ? h.day : null;
  const fasted = fasts.filter((f) => f === "f").length;
  const readJuz = juzDone.filter(Boolean).length;
  const left = Math.max(0, state.qaza.owed - state.qaza.done);
  const times = prayerDay(state.prayer, now);
  const sehri = times && times.find((t) => t.key === "fajr");
  const iftar = times && times.find((t) => t.key === "maghrib");
  const cell = Math.floor((w - 40 - 32 - 5 * 8) / 6); // 6 a row inside the card

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <StatusBar style="light" />
      <StarPattern color={colors.pattern} opacity={colors.patternOpacity} />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 30, alignItems: "center" }} showsVerticalScrollIndicator={false}>
        <ScreenHeader title={`${t("Ramadan")} ${year}`} sub={inRamadan ? `${t("Day {n}", { n: h.day })} · ${t("Ramadan Mubarak")}` : next ? t("Begins in about {n} days", { n: next.days }) : ""} arabic="رَمَضَان" onBack={() => navigation.goBack()} color={colors.band} />
        <View style={{ width: w, paddingHorizontal: 20, gap: 12, marginTop: -22 }}>
          <View style={[styles.hero, { backgroundColor: colors.hero }]}>
            {inRamadan && sehri && iftar ? (
              <View style={styles.heroRow}>
                <View style={styles.heroCell}>
                  <Text style={styles.heroOver}>{t("Sehri ends")}</Text>
                  <Text style={styles.heroBig}>{fmtTime(sehri.time)}</Text>
                </View>
                <View style={styles.heroRule} />
                <View style={styles.heroCell}>
                  <Text style={styles.heroOver}>{t("Iftar")}</Text>
                  <Text style={styles.heroBig}>{fmtTime(iftar.time)}</Text>
                </View>
              </View>
            ) : (
              <>
                <Text style={styles.heroOver}>{inRamadan ? t("Ramadan Mubarak") : t("Get ready")}</Text>
                <Text style={styles.heroTitle}>
                  {inRamadan ? t("Set your city for sehri and iftar times") : next ? t("About {n} days to Ramadan", { n: next.days }) : t("Ramadan")}
                </Text>
                <Text style={[styles.heroSub, { color: colors.heroSub }]}>
                  {inRamadan ? t("Duas → Prayer times. Sehri ends at Fajr and iftar is at Maghrib.") : t("Make up any missed fasts before it begins, and plan to read one juz a day.")}
                </Text>
              </>
            )}
            <View style={styles.statsRow}>
              <Text style={[styles.heroSub, { color: colors.heroSub }]}>{t("{n}/30 fasts", { n: fasted })}</Text>
              <Text style={[styles.heroSub, { color: colors.heroSub }]}>{t("{n}/30 juz read", { n: readJuz })}</Text>
              <Text style={[styles.heroSub, { color: colors.heroSub }]}>{t("{n} to make up", { n: left })}</Text>
            </View>
          </View>

          <RamadanTracker year={year} width={w} />

          <PressableScale onPress={() => navigation.navigate("Zakat")} accessibilityLabel={t("Zakat calculator")}
            style={[styles.card, styles.zakatRow, { backgroundColor: colors.card, borderColor: gold.base }]}>
            <View style={[styles.zakatIcon, { backgroundColor: colors.iconBg }]}><CoinsIcon color={colors.iconInk} size={22} /></View>
            <View style={styles.flex}>
              <Text style={[styles.h, { color: colors.ink, fontSize: 20 }]}>{t("Zakat calculator")}</Text>
              <Text style={[styles.small, { color: colors.sub }]}>{t("Many pay their zakat in Ramadan. Work it out in a minute.")}</Text>
            </View>
            <ChevronIcon color={colors.goldText} size={18} />
          </PressableScale>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <Text style={[styles.h, { color: colors.ink }]}>{t("Duas of Ramadan")}</Text>
            {[RAMADAN_DUAS.iftar, RAMADAN_DUAS.qadr, RAMADAN_DUAS.takbeer].map((d, i) => (
              <View key={d.ref} style={[styles.duaBlock, i > 0 && { borderTopWidth: 1, borderTopColor: colors.cardBorder }]}>
                <Text style={[styles.duaTitle, { color: colors.goldText }]}>{t(d.title)}</Text>
                <Text style={[styles.duaArabic, { color: colors.ink }]}>{d.arabic}</Text>
                <Text style={[styles.small, { color: colors.ink, fontStyle: "italic" }]}>{d.translit}</Text>
                <Text style={[styles.small, { color: colors.sub }]}>{t(d.meaning)}</Text>
                <Text style={[styles.small, { color: colors.goldText }]}>{d.ref}</Text>
              </View>
            ))}
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <Text style={[styles.h, { color: colors.ink }]}>{t("Fasts")}</Text>
            <Text style={[styles.small, { color: colors.sub }]}>{t("Tap a day: fasted, then missed, then excused (travel, illness, pregnancy, nursing). Missed and excused days are added to fasts to make up.")}</Text>
            <View style={styles.grid}>
              {fasts.map((f, i) => {
                const isToday = today === i + 1;
                const bg = f === "f" ? gold.base : f === "m" ? "#B8566A" : f === "e" ? "#6E5A8E" : colors.track;
                return (
                  <PressableScale
                    key={i}
                    onPress={() => update((s) => setFast(s, year, i + 1, NEXT[f]))}
                    accessibilityLabel={`${t("Day {n}", { n: i + 1 })}: ${f ? t(MARK[f].label) : t("not marked")}. ${t("Tap to change")}`}
                    style={[styles.day, { width: cell, height: cell, backgroundColor: bg, borderColor: isToday ? gold.bright : "transparent" }]}
                  >
                    <Text style={[styles.dayNum, { color: f ? "#FFFFFF" : colors.sub }, f === "f" && { color: "#1D1031" }]}>{i + 1}</Text>
                    {f ? <Text style={[styles.dayMark, f === "f" && { color: "#1D1031" }]}>{MARK[f].short}</Text> : null}
                  </PressableScale>
                );
              })}
            </View>
            <View style={styles.legend}>
              {[["f", gold.base], ["m", "#B8566A"], ["e", "#6E5A8E"]].map(([k, c]) => (
                <View key={k} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: c }]} />
                  <Text style={[styles.small, { color: colors.sub }]}>{t(MARK[k].label)}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <Text style={[styles.h, { color: colors.ink }]}>{t("Fasts to make up (qaza)")}</Text>
            <View style={styles.qazaRow}>
              <Counter label={t("Owed")} value={state.qaza.owed} colors={colors} onMinus={() => update((s) => addOwedFasts(s, -1))} onPlus={() => update((s) => addOwedFasts(s, 1))} />
              <Counter label={t("Made up")} value={state.qaza.done} colors={colors} onMinus={() => update((s) => makeUpFast(s, -1))} onPlus={() => update((s) => makeUpFast(s, 1))} />
            </View>
            <Text style={[styles.big, { color: left ? colors.ink : colors.goldText }]}>{left ? t("{n} left", { n: left }) : t("All made up, alhamdulillah")}</Text>
            <Text style={[styles.small, { color: colors.sub }]}>{t("Add fasts missed in earlier years with “Owed”. Ask a scholar about fidya if you cannot fast.")}</Text>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <Text style={[styles.h, { color: colors.ink }]}>{t("Quran in 30 days")}</Text>
            <Text style={[styles.small, { color: colors.sub }]}>{t("One juz a day finishes the Quran in Ramadan. Tick each juz when you read it.")}</Text>
            {JUZ.map((j) => {
              const on = juzDone[j.n - 1];
              const isToday = today === j.n;
              return (
                <PressableScale
                  key={j.n}
                  onPress={() => update((s) => toggleJuz(s, year, j.n))}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={`${t("Juz {n}", { n: j.n })}, ${j.name}${isToday ? `, ${t("today")}` : ""}`}
                  style={[styles.juz, { borderColor: isToday ? gold.base : colors.rule }, isToday && { backgroundColor: night ? "rgba(233,200,119,0.08)" : "rgba(201,162,77,0.10)" }]}
                >
                  <View style={[styles.tick, { borderColor: on ? gold.base : colors.cardBorder, backgroundColor: on ? gold.base : "transparent" }]}>
                    {on ? <Text style={styles.tickMark}>✓</Text> : null}
                  </View>
                  <View style={styles.flex}>
                    <Text style={[styles.juzName, { color: colors.ink }]}>{t("Juz {n}", { n: j.n })} · {j.name}{isToday ? `  · ${t("today")}` : ""}</Text>
                    <Text style={[styles.small, { color: colors.sub }]}>{t("From {name}", { name: `${t(SURAH_LIST[j.surah - 1].name)} ${j.surah}:${j.ayah}` })}</Text>
                  </View>
                </PressableScale>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function Counter({ label, value, onMinus, onPlus, colors }) {
  return (
    <View style={[styles.counter, { borderColor: colors.cardBorder }]}>
      <Text style={[styles.small, { color: colors.sub }]}>{label}</Text>
      <View style={styles.counterRow}>
        <PressableScale onPress={onMinus} accessibilityLabel={`${label} −1`} style={[styles.stepBtn, { borderColor: gold.base }]}>
          <Text style={[styles.stepText, { color: colors.ink }]}>−</Text>
        </PressableScale>
        <Text style={[styles.counterValue, { color: colors.ink }]}>{value}</Text>
        <PressableScale onPress={onPlus} accessibilityLabel={`${label} +1`} style={[styles.stepBtn, { borderColor: gold.base }]}>
          <Text style={[styles.stepText, { color: colors.ink }]}>+</Text>
        </PressableScale>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  duaBlock: { paddingVertical: 12, gap: 6 },
  zakatRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  zakatIcon: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  duaTitle: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase" },
  duaArabic: { fontFamily: fonts.quran, fontSize: 22, lineHeight: 44, textAlign: "right", writingDirection: "rtl" },
  flex: { flex: 1 },
  hero: { borderRadius: 24, padding: 18, borderWidth: 1, borderColor: "rgba(201,162,77,0.6)", gap: 6 },
  heroRow: { flexDirection: "row", alignItems: "center" },
  heroCell: { flex: 1, alignItems: "center" },
  heroRule: { width: 1, height: 44, backgroundColor: "rgba(255,255,255,0.18)" },
  heroOver: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase", color: gold.soft },
  heroBig: { fontFamily: fonts.display, fontSize: 30, color: "#F7F3E8" },
  heroTitle: { fontFamily: fonts.display, fontSize: 24, color: "#F7F3E8" },
  heroSub: { fontFamily: fonts.bodyMedium, fontSize: 13 },
  statsRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.12)" },
  card: { borderRadius: 22, borderWidth: 1, padding: 16, gap: 10 },
  h: { fontFamily: fonts.display, fontSize: 22 },
  big: { fontFamily: fonts.display, fontSize: 22, textAlign: "center" },
  small: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  day: { borderRadius: 12, alignItems: "center", justifyContent: "center", borderWidth: 2 },
  dayNum: { fontFamily: fonts.bodyBold, fontSize: 14 },
  dayMark: { fontFamily: fonts.bodyBold, fontSize: 11, color: "#FFFFFF" },
  legend: { flexDirection: "row", gap: 16, justifyContent: "center" },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  qazaRow: { flexDirection: "row", gap: 10 },
  counter: { flex: 1, borderRadius: 16, borderWidth: 1, padding: 10, alignItems: "center", gap: 6 },
  counterRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  counterValue: { fontFamily: fonts.display, fontSize: 26, minWidth: 34, textAlign: "center" },
  stepBtn: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  stepText: { fontFamily: fonts.bodyBold, fontSize: 18 },
  juz: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10, paddingHorizontal: 8, borderBottomWidth: 1, borderRadius: 10 },
  juzName: { fontFamily: fonts.bodySemi, fontSize: 14.5 },
  tick: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  tickMark: { fontFamily: fonts.bodyBold, fontSize: 13, color: "#1D1031" },
});
