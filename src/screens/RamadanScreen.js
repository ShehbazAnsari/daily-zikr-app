import React, { useMemo, useState } from "react";
import { ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import Text from "../components/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useApp } from "../state/AppState";
import { addOwedFasts, localDate, makeUpFast, paraStats, setFast, toggleTaraweeh } from "../state/logic";
import ParaSheet from "../components/ParaSheet";
import { LinearGradient } from "expo-linear-gradient";
import Tabs from "../components/Tabs";
import { toHijri } from "../hijri";
import { RAMADAN_DUAS, ramadanHome, untilRamadan } from "../ramadan";
import { fmtLeft, fmtAt } from "../prayer";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { Ornament } from "../components/Pattern";
import ScreenHeader from "../components/ScreenHeader";
import { homeHeader } from "../data/photos";
import PressableScale from "../components/PressableScale";
import PressableStill from "../components/PressableStill";
import { CheckIcon, ChevronIcon, CoinsIcon } from "../components/Icons";
import { t } from "../i18n";
import { refLabel } from "../i18n/names";
import { DaySheet, RamadanTracker } from "../components/PrayerTracker";
import FitText from "../components/FitText";

export default function RamadanScreen({ navigation, route }) {
  const { state, update, duas: colors, night, now } = useApp();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const w = Math.min(width, 560);
  const h = toHijri(now, state.hijriOffset);
  const inRamadan = h.month === 9;
  const next = useMemo(() => (inRamadan ? null : untilRamadan(now, state.hijriOffset)), [inRamadan, now, state.hijriOffset]);
  // During and after Ramadan show this year's; before it, the coming one.
  const year = inRamadan || h.month > 9 ? h.year : next ? next.year : h.year;
  const [tab, setTab] = useState(route?.params?.tab || "today");
  const [dayOpen, setDayOpen] = useState(false);
  const [paraOpen, setParaOpen] = useState(!!route?.params?.para);

  const fasts = state.fasts[year] || [];
  const fasted = fasts.filter((f) => f === "f").length;
  const readJuz = (state.khatam[year] || []).filter(Boolean).length;
  const tarDone = (state.taraweeh[year] || []).filter(Boolean).length;
  const left = Math.max(0, state.qaza.owed - state.qaza.done);
  const R = inRamadan ? ramadanHome(state, now) : null;
  const clock = R ? R.clock : null;
  const day = inRamadan ? h.day : null;

  const tabs = [
    { key: "today", label: inRamadan ? t("Today") : t("Get ready") },
    { key: "days", label: t("30 days") },
    { key: "qaza", label: t("Qaza"), badge: left ? String(Math.min(left, 99)) : null },
    { key: "duas", label: t("Duas") },
  ];

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <StatusBar style="light" />
      <Ornament color={colors.pattern} opacity={colors.patternOpacity} />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 30, alignItems: "center" }} showsVerticalScrollIndicator={false}>
        <ScreenHeader title={`${t("Ramadan")} ${year}`} sub={inRamadan ? `${t("Day {n}", { n: h.day })} · ${t("Ramadan Mubarak")}` : next ? t("Begins in about {n} days", { n: next.days }) : ""} arabic="رَمَضَان" onBack={() => navigation.goBack()} color={colors.band} bg={colors.bg} id="ramadan" photo={homeHeader(now, night, state ? state.hijriOffset : 0)} />

        {/* The hero: where the fasting day stands, or how long until Ramadan. */}
        <View style={{ width: w, paddingHorizontal: 20, marginTop: 14 }}>
          <View style={styles.hero}>
            <LinearGradient colors={["#134A3D", "#0C2F35", "#161A3C"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
            <LinearGradient colors={["rgba(233,200,119,0.22)", "rgba(233,200,119,0)"]} start={{ x: 0, y: 0 }} end={{ x: 0.7, y: 0.6 }} style={StyleSheet.absoluteFill} />
            <View style={styles.heroFrame} pointerEvents="none" />
            {inRamadan && clock ? (
              <>
                <Text style={styles.heroOver}>{clock.stage === "fasting" ? t("Iftar in") : clock.stage === "sehri" ? t("Sehri ends in") : t("Next sehri ends in")}</Text>
                <Text style={styles.heroBig}>{fmtLeft(clock.minutesLeft || 0)}</Text>
                <View style={styles.heroRow}>
                  <View style={styles.heroCell}><Text style={styles.heroLabel}>{t("Sehri ends")}</Text><Text style={styles.heroTime}>{fmtAt(clock.sehri, state.prayer)}</Text></View>
                  <View style={styles.heroRule} />
                  <View style={styles.heroCell}><Text style={styles.heroLabel}>{t("Iftar")}</Text><Text style={styles.heroTime}>{fmtAt(clock.iftar, state.prayer)}</Text></View>
                </View>
              </>
            ) : (
              <>
                <Text style={styles.heroOver}>{inRamadan ? t("Ramadan Mubarak") : t("Get ready")}</Text>
                <Text style={styles.heroTitle}>{inRamadan ? t("Set your city for sehri and iftar times") : next ? t("About {n} days to Ramadan", { n: next.days }) : t("Ramadan")}</Text>
                {inRamadan ? (
                  <PressableScale onPress={() => navigation.navigate("Prayer")} accessibilityLabel={t("Set your city")} style={styles.heroBtn}>
                    <Text style={styles.heroBtnText}>{t("Set your city")} ›</Text>
                  </PressableScale>
                ) : null}
              </>
            )}
            <View style={styles.stats}>
              {[[t("Fasts"), `${fasted}/30`], [t("Taraweeh"), `${tarDone}`], [t("Para"), `${readJuz}/30`]].map(([l, v]) => (
                <View key={l} style={styles.stat}><Text style={styles.statV}>{v}</Text><Text style={styles.statL}>{l}</Text></View>
              ))}
            </View>
          </View>
        </View>

        <View style={{ width: w, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 6, backgroundColor: colors.bg }}>
          <Tabs tabs={tabs} value={tab} onChange={setTab} dark={night} />
        </View>

        <View style={{ width: w, paddingHorizontal: 20, gap: 12, marginTop: 6 }}>
          {tab === "today" ? (
            inRamadan ? (
              <TodayTab year={year} day={day} R={R} colors={colors} night={night} onDay={() => setDayOpen(true)} onDuas={() => setTab("duas")} onPara={() => setParaOpen(true)} />
            ) : (
              <ReadyTab left={left} colors={colors} hasCity={state.prayer.lat !== null} navigation={navigation} onQaza={() => setTab("qaza")} onPara={() => setParaOpen(true)} />
            )
          ) : null}

          {tab === "days" ? (
            <>
              <RamadanTracker year={year} width={w - 4} />
              <Text style={[styles.hint, { color: colors.sub }]}>{t("Tap any day to fill in its namaz, fast, taraweeh and juz.")}</Text>
            </>
          ) : null}

          {tab === "qaza" ? (
            <>
              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
                <View style={[styles.innerFrame, { borderColor: night ? "rgba(201,162,77,0.2)" : "rgba(201,162,77,0.3)" }]} pointerEvents="none" />
                <Text style={[styles.over, { color: colors.goldText }]}>{t("Fasts to make up (qaza)")}</Text>
                <Text style={[styles.big, { color: left ? colors.ink : colors.goldText }]}>{left ? t("{n} left", { n: left }) : t("All made up, alhamdulillah")}</Text>
                <View style={styles.qazaRow}>
                  <Counter label={t("Owed")} value={state.qaza.owed} colors={colors} onMinus={() => update((s) => addOwedFasts(s, -1))} onPlus={() => update((s) => addOwedFasts(s, 1))} />
                  <Counter label={t("Made up")} value={state.qaza.done} colors={colors} onMinus={() => update((s) => makeUpFast(s, -1))} onPlus={() => update((s) => makeUpFast(s, 1))} />
                </View>
                <Text style={[styles.small, { color: colors.sub }]}>{t("Fasts marked missed or excused in the 30 days are added here by themselves. Add fasts from earlier years with “Owed”. Ask a scholar about fidya if you cannot fast.")}</Text>
              </View>
              <PressableStill onPress={() => navigation.navigate("Zakat")} accessibilityLabel={t("Zakat calculator")}
                style={[styles.card, styles.zakatRow, { backgroundColor: colors.card, borderColor: gold.base }]}>
                <View style={[styles.zakatIcon, { backgroundColor: colors.hero }]}><CoinsIcon color={gold.bright} size={22} /></View>
                <View style={styles.flex}>
                  <Text style={[styles.h, { color: colors.ink, fontSize: 20 }]}>{t("Zakat calculator")}</Text>
                  <Text style={[styles.small, { color: colors.sub }]}>{t("Many pay their zakat in Ramadan. Work it out in a minute.")}</Text>
                </View>
                <ChevronIcon color={colors.goldText} size={18} />
              </PressableStill>
            </>
          ) : null}

          {tab === "duas" ? (
            [RAMADAN_DUAS.iftar, RAMADAN_DUAS.qadr, RAMADAN_DUAS.takbeer].map((d) => (
              <View key={d.ref} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
                <View style={[styles.innerFrame, { borderColor: night ? "rgba(201,162,77,0.2)" : "rgba(201,162,77,0.3)" }]} pointerEvents="none" />
                <Text style={[styles.over, { color: colors.goldText }]}>{t(d.title)}</Text>
                <Text style={[styles.duaArabic, { color: colors.arabic || colors.ink }]}>{d.arabic}</Text>
                <Text style={[styles.small, { color: colors.goldText, fontStyle: "italic" }]}>{d.translit}</Text>
                <Text style={[styles.small, { color: colors.sub }]}>{t(d.meaning)}</Text>
                <Text style={[styles.ref, { color: colors.goldText }]}>{refLabel(d.ref)}</Text>
              </View>
            ))
          ) : null}
        </View>
      </ScrollView>
      <ParaSheet visible={paraOpen} onClose={() => setParaOpen(false)} year={year} day={day} />
      {inRamadan ? <DaySheet date={dayOpen ? localDate(now) : null} ramadan={{ year, day }} onClose={() => setDayOpen(false)} /> : null}
    </View>
  );
}

// In Ramadan: today's four things, each one big tap.
function TodayTab({ year, day, R, colors, night, onDay, onDuas, onPara }) {
  const { state, update, now } = useApp();
  const today = localDate(now);
  const fast = (state.fasts[year] || [])[day - 1] || "";
  const tar = !!(state.taraweeh[year] || [])[day - 1];
  const ps = paraStats(state, year, day);
  const prayed = state.prayed.date === today ? state.prayed.done.filter(Boolean).length : 0;
  const dua = R && R.qadrNight ? RAMADAN_DUAS.qadr : RAMADAN_DUAS.iftar;
  const items = [
    { key: "fast", on: fast === "f", over: t("Roza"), title: fast === "f" ? t("Fasting today") : fast === "m" ? t("Missed") : fast === "e" ? t("Excused") : t("I'm fasting today"), ar: "صَوْم",
      onPress: () => update((s) => setFast(s, year, day, fast === "f" ? "" : "f")) },
    { key: "taraweeh", on: tar, over: t("Taraweeh"), title: tar ? t("Prayed") : t("Tap when prayed"), ar: "تَرَاوِيح",
      onPress: () => update((s) => toggleTaraweeh(s, year, day)) },
    { key: "para", on: ps.today > 0, over: t("Quran · {n}/30 paras", { n: ps.done }), title: ps.today ? (ps.today === 1 ? t("1 para today") : t("{n} paras today", { n: ps.today })) : ps.next ? t("Read Para {n}", { n: ps.next }) : t("Khatam complete"), ar: "جُزْء",
      onPress: onPara, open: true },
    { key: "namaz", on: prayed === 5, over: t("Namaz"), title: t("{n}/5 prayed", { n: prayed }), ar: "صَلَاة", onPress: onDay, open: true },
  ];
  return (
    <>
      <Text style={[styles.section, { color: colors.ink }]}>{t("Today's checklist")}</Text>
      <View style={styles.grid}>
        {items.map((it) => (
          <PressableScale key={it.key} onPress={it.onPress} accessibilityRole={it.open ? "button" : "checkbox"} accessibilityState={it.open ? undefined : { checked: it.on }}
            accessibilityLabel={`${it.over}: ${it.title}`} style={[styles.tile, it.on ? styles.tileOn : { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            {it.on ? <LinearGradient colors={["#F3D98F", "#E2BC5E", "#C99A3C"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} /> : null}
            <View style={[styles.tileFrame, { borderColor: it.on ? "rgba(255,255,255,0.45)" : night ? "rgba(201,162,77,0.2)" : "rgba(201,162,77,0.3)" }]} pointerEvents="none" />
            <View style={styles.tileTop}>
              <View style={[styles.check, it.on ? styles.checkOn : { borderColor: colors.goldText }]}>
                {it.on ? <CheckIcon size={14} color="#1D1031" /> : it.open ? <ChevronIcon size={14} color={colors.goldText} /> : null}
              </View>
              <Text style={[styles.tileAr, { color: it.on ? "#5A3B12" : colors.goldText }]}>{it.ar}</Text>
            </View>
            <View>
              <Text style={[styles.tileOver, { color: it.on ? "#5A3B12" : colors.goldText }]}>{it.over}</Text>
              <FitText style={[styles.tileTitle, { color: it.on ? "#1D1031" : colors.ink }]} numberOfLines={2}>{it.title}</FitText>
            </View>
          </PressableScale>
        ))}
      </View>
      <Text style={[styles.hint, { color: colors.sub }]}>{t("Tap a box to tick it. Namaz opens the day, where you can also mark a missed fast.")}</Text>
      <PressableStill onPress={onDuas} accessibilityLabel={t(dua.title)} style={[styles.card, { backgroundColor: colors.card, borderColor: gold.base }]}>
        <View style={[styles.innerFrame, { borderColor: night ? "rgba(201,162,77,0.2)" : "rgba(201,162,77,0.3)" }]} pointerEvents="none" />
        <Text style={[styles.over, { color: colors.goldText }]}>{t(dua.title)}</Text>
        {/* the whole dua, never cut */}
        <Text style={[styles.duaArabic, { color: colors.arabic || colors.ink }]}>{dua.arabic}</Text>
        <Text style={[styles.small, { color: colors.sub }]}>{t(dua.meaning)}</Text>
      </PressableStill>
    </>
  );
}

// Before Ramadan: a short list of things to get ready.
function ReadyTab({ left, colors, hasCity, navigation, onQaza, onPara }) {
  const rows = [
    { key: "qaza", title: left ? t("{n} fasts to make up", { n: left }) : t("No fasts to make up"), sub: t("Make up missed fasts before Ramadan begins."), go: onQaza, done: !left },
    { key: "city", title: hasCity ? t("City set for sehri and iftar") : t("Set your city"), sub: t("Sehri and iftar times and reminders need it."), go: () => navigation.navigate("Prayer"), done: hasCity },
    { key: "zakat", title: t("Zakat calculator"), sub: t("Many pay their zakat in Ramadan. Work it out in a minute."), go: () => navigation.navigate("Zakat"), done: false },
  ];
  return (
    <>
      <Text style={[styles.section, { color: colors.ink }]}>{t("Get ready")}</Text>
      {rows.map((r) => (
        <PressableStill key={r.key} onPress={r.go} accessibilityLabel={r.title} style={[styles.card, styles.zakatRow, { backgroundColor: colors.card, borderColor: r.done ? gold.base : colors.cardBorder }]}>
          <View style={[styles.check, r.done ? styles.checkOn : { borderColor: colors.goldText }]}>{r.done ? <CheckIcon size={14} color="#1D1031" /> : null}</View>
          <View style={styles.flex}>
            <Text style={[styles.h, { color: colors.ink, fontSize: 19 }]}>{r.title}</Text>
            <Text style={[styles.small, { color: colors.sub }]}>{r.sub}</Text>
          </View>
          <ChevronIcon color={colors.goldText} size={18} />
        </PressableStill>
      ))}
      <PressableStill onPress={onPara} accessibilityLabel={t("Quran in Ramadan")} style={[styles.card, styles.zakatRow, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <View style={[styles.check, { borderColor: colors.goldText }]} />
        <View style={styles.flex}>
          <Text style={[styles.h, { color: colors.ink, fontSize: 19 }]}>{t("Quran in Ramadan")}</Text>
          <Text style={[styles.small, { color: colors.sub }]}>{t("Plan to finish all 30 paras. Tick each para as you read it.")}</Text>
        </View>
        <ChevronIcon color={colors.goldText} size={18} />
      </PressableStill>
    </>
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
  flex: { flex: 1 },
  hero: { borderRadius: 26, padding: 18, overflow: "hidden", borderWidth: 1, borderColor: "rgba(201,162,77,0.7)", gap: 4, shadowColor: "#000", shadowOpacity: 0.2, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
  heroFrame: { position: "absolute", top: 5, left: 5, right: 5, bottom: 5, borderRadius: 21, borderWidth: 1, borderColor: "rgba(233,200,119,0.25)" },
  heroOver: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: gold.bright },
  heroBig: { fontFamily: fonts.displaySemi, fontSize: 36, color: "#F7F3E8" },
  heroTitle: { fontFamily: fonts.display, fontSize: 24, color: "#F7F3E8" },
  heroRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  heroCell: { flex: 1 },
  heroRule: { width: 1, height: 34, backgroundColor: "rgba(233,200,119,0.35)", marginHorizontal: 12 },
  heroLabel: { fontFamily: fonts.bodySemi, fontSize: 11, color: "#BFD3CB" },
  heroTime: { fontFamily: fonts.display, fontSize: 22, color: gold.bright },
  heroBtn: { alignSelf: "flex-start", marginTop: 8, height: 38, paddingHorizontal: 16, borderRadius: 19, backgroundColor: gold.bright, justifyContent: "center" },
  heroBtnText: { fontFamily: fonts.bodyBold, fontSize: 13.5, color: "#0B2230" },
  stats: { flexDirection: "row", gap: 8, marginTop: 12 },
  stat: { flex: 1, borderRadius: 14, paddingVertical: 7, alignItems: "center", backgroundColor: "rgba(255,255,255,0.07)", borderWidth: 1, borderColor: "rgba(233,200,119,0.28)" },
  statV: { fontFamily: fonts.display, fontSize: 19, color: "#F7F3E8" },
  statL: { fontFamily: fonts.bodySemi, fontSize: 10.5, color: gold.soft },
  section: { fontFamily: fonts.display, fontSize: 22 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 12 },
  tile: { width: "48.3%", height: 132, borderRadius: 22, borderWidth: 1, padding: 14, justifyContent: "space-between", overflow: "hidden" },
  tileOn: { borderColor: gold.bright },
  tileFrame: { position: "absolute", top: 5, left: 5, right: 5, bottom: 5, borderRadius: 17, borderWidth: 1 },
  tileTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  tileAr: { fontFamily: fonts.quran, fontSize: 18, lineHeight: 45 },
  tileOver: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase" },
  tileTitle: { fontFamily: fonts.display, fontSize: 19, lineHeight: 22, marginTop: 2 },
  check: { width: 28, height: 28, borderRadius: 14, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  checkOn: { backgroundColor: "#FFF8E6", borderColor: "#FFF8E6" },
  hint: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18, textAlign: "center" },
  card: { borderRadius: 22, borderWidth: 1, padding: 16, gap: 8, overflow: "hidden" },
  innerFrame: { position: "absolute", top: 5, left: 5, right: 5, bottom: 5, borderRadius: 17, borderWidth: 1 },
  over: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase" },
  h: { fontFamily: fonts.display, fontSize: 22 },
  big: { fontFamily: fonts.display, fontSize: 28 },
  small: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18 },
  ref: { fontFamily: fonts.bodySemi, fontSize: 12 },
  duaArabic: { fontFamily: fonts.quran, fontSize: 22, lineHeight: 55, textAlign: "right", writingDirection: "rtl" },
  zakatRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  zakatIcon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(233,200,119,0.6)" },
  qazaRow: { flexDirection: "row", gap: 10 },
  counter: { flex: 1, borderRadius: 16, borderWidth: 1, padding: 10, alignItems: "center", gap: 6 },
  counterRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  counterValue: { fontFamily: fonts.display, fontSize: 26, minWidth: 34, textAlign: "center" },
  stepBtn: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  stepText: { fontFamily: fonts.bodyBold, fontSize: 18 },
});
