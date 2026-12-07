import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { LinearGradient } from "expo-linear-gradient";
import { shade } from "../components/Lux";
import { useApp } from "../state/AppState";
import { homeLayout } from "./homeLayout";
import { fullDaysStreak, resumePage, setFast, visibleStreak } from "../state/logic";
import ParaSheet from "../components/ParaSheet";
import { ShareSheet } from "../components/ShareCards";
import { ramadanHome } from "../ramadan";
import { EidCard, RamadanCard } from "../components/RamadanCard";
import { formatHijri } from "../hijri";
import { SURAHS } from "../data/surahs";
import { BISMILLAH } from "../data/zikr";
import { fonts } from "../theme/fonts";
import { t } from "../i18n";
import { gold } from "../theme/colors";
import { HeaderBand, StarPattern } from "../components/Pattern";
import PressableScale from "../components/PressableScale";
import { BookIcon, GearIcon, ChevronIcon, FlameIcon, MoonIcon, SunIcon } from "../components/Icons";

const MAX_W = 560;
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export default function HomeScreen({ navigation }) {
  const { state, update, colors, night, now } = useApp();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const w = Math.min(width, MAX_W);
  // Home always fits one screen on every phone, small or tall: each part
  // takes a share of the height that is left after the status bar and the
  // tab bar, and fonts scale with it.
  // Ramadan mode: from 14 days before, through the month, to 3 Shawwal.
  const R = ramadanHome(state, now);
  const big = R.phase === "ramadan" || R.phase === "eid";
  const L = homeLayout(height, insets, big);
  const { f } = L;
  const bandH = L.bandH;

  const last = state.lastRead;
  const lastSurah = SURAHS[last.surah];
  const startAgain = last.page === lastSurah.pages.length - 1 && resumePage(state, last.surah) === 0;
  const pct = startAgain ? 1 : (last.page + 1) / lastSurah.pages.length;
  const streak = visibleStreak(state);
  const [sharing, setSharing] = useState(false);
  const [paraOpen, setParaOpen] = useState(false);

  // Under the title: just today's date, the day and the Hijri date. No
  // greeting here, so Bismillah and Barakah read clearly on their own (the
  // Ramadan, Eid and Jumu'ah cards carry their own greetings).
  const greeting = `${t(WEEKDAYS[now.getDay()])} · ${formatHijri(R.hijri)}`;
  const name = t(lastSurah.name);
  const pageOf = t("Page {n} of {m}", { n: last.page + 1, m: lastSurah.pages.length });
  const continueA11y = startAgain ? t("{name} finished. Read again from page 1", { name }) : `${t("Continue reading")} ${name}, ${pageOf}`;
  const reading = {
    onPress: () => open(last.surah),
    over: startAgain ? t("Finished · MashaAllah") : t("Continue reading"),
    title: startAgain ? `${name} · ${t("Read again")}` : `${name} · ${pageOf}`,
    pct,
    a11y: continueA11y,
  };
  const fastsDone = R.phase === "eid" ? (state.fasts[R.year] || []).filter((x) => x === "f").length : 0;

  const themeLabel = state.theme === "auto" ? (night ? t("Auto · night") : t("Auto · day")) : night ? t("Night") : t("Day");
  const cycleTheme = () =>
    update((s) => ({ ...s, mothersNight: null, theme: s.theme === "auto" ? (night ? "day" : "night") : s.theme === "day" ? "night" : "auto" }));

  const open = (id) => navigation.navigate("Reader", { surah: id });
  const tl = colors.tiles;

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <StarPattern color={colors.pattern} opacity={colors.patternOpacity} />
      <ScrollView scrollEnabled={!L.fits} bounces={!L.fits} contentContainerStyle={{ paddingBottom: L.tabSpace, alignItems: "center" }} showsVerticalScrollIndicator={false}>
        <View style={{ width, height: bandH }}>
          <HeaderBand width={width} height={bandH} color={colors.band} glow />
          <View style={[styles.headerInner, { paddingTop: insets.top + Math.round(10 * f), width: w, alignSelf: "center" }]}>
            <View style={styles.topRow}>
              <PressableScale onPress={cycleTheme} accessibilityLabel={t("Theme: {name}. Tap to change", { name: themeLabel })} style={styles.chip}>
                {night ? <MoonIcon color={gold.soft} /> : <SunIcon color={gold.soft} />}
                <Text style={styles.chipText}>{themeLabel}</Text>
              </PressableScale>
              <PressableScale onPress={() => navigation.navigate("Settings")} accessibilityLabel={t("Settings")} style={styles.roundBtn}>
                <GearIcon color={gold.soft} />
              </PressableScale>
            </View>
            <Text style={[styles.bismillah, { fontSize: 24 * f, lineHeight: 46 * f, marginTop: 2 * f }]}>{BISMILLAH}</Text>
            <View style={styles.titleRow}>
              <Flourish f={f} />
              <Text style={[styles.title, { fontSize: 38 * f, lineHeight: 42 * f }]} accessibilityRole="header">Barakah</Text>
              <Flourish f={f} flip />
            </View>
            {R.phase === "pre" ? (
              <PressableScale onPress={() => navigation.navigate("Ramadan")} accessibilityLabel={t("Ramadan in {n} days. Get ready", { n: R.days })} style={[styles.prePill, { marginTop: 4 * f }]}>
                <Text style={styles.prePillText} numberOfLines={1}>{`🌙  ${R.days === 1 ? t("Ramadan in 1 day") : t("Ramadan in {n} days", { n: R.days })} · ${t("Get ready")} ›`}</Text>
              </PressableScale>
            ) : R.phase === "none" && now.getDay() === 5 ? (
              <PressableScale onPress={() => navigation.navigate("Adhkar", { set: "friday" })} accessibilityLabel={t("Jumu'ah Mubarak. Surah Al-Kahf, salawat and the hour of acceptance")} style={[styles.prePill, { marginTop: 4 * f }]}>
                <Text style={styles.prePillText} numberOfLines={1}>{`${t("Jumu'ah Mubarak")} · ${t("Kahf, salawat, dua")} ›`}</Text>
              </PressableScale>
            ) : (
              <View style={styles.dateRow} accessibilityLabel={greeting}>
                <View><MoonIcon color={gold.base} size={13} /></View>
                <Text style={styles.greeting} numberOfLines={1}>{greeting}</Text>
              </View>
            )}
          </View>
        </View>

        <View style={{ width: w, paddingHorizontal: 20, marginTop: -L.overlap }}>
          <Animated.View entering={FadeInDown.duration(380)}>
            {R.phase === "ramadan" ? (
              <RamadanCard
                r={R}
                h={L.cardH}
                w={w}
                f={f}
                reading={reading}
                onOpen={() => navigation.navigate("Ramadan")}
                onCity={() => navigation.navigate("Prayer")}
                onFast={() => update((s) => setFast(s, R.year, R.day, R.fasting ? "" : "f"))}
                onJuz={() => setParaOpen(true)}
              />
            ) : R.phase === "eid" ? (
              <EidCard e={R} h={L.cardH} f={f} fasted={fastsDone} reading={reading} onOpen={() => navigation.navigate("Ramadan")} />
            ) : (
            <PressableScale
              onPress={() => open(last.surah)}
              accessibilityLabel={continueA11y}
              style={[styles.continue, { height: L.cardH, borderColor: night ? colors.cardBorder : "#E6D3A3" }]}
            >
              <LinearGradient colors={night ? ["#163A32", colors.card] : ["#FFFEF9", "#FBF3E1"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
              <View style={[styles.innerFrame, { borderColor: night ? "rgba(201,162,77,0.22)" : "rgba(201,162,77,0.34)" }]} pointerEvents="none" />
              <ProgressMedal pct={pct} size={Math.round(56 * f)} />
              <View style={styles.flex}>
                <Text style={[styles.overline, { color: colors.goldText }]}>{reading.over}</Text>
                <Text style={[styles.continueTitle, { color: colors.ink, fontSize: 19 * Math.min(f, 1), marginTop: 2 * f }]} numberOfLines={1}>
                  {reading.title}
                </Text>
                <View style={[styles.track, { backgroundColor: colors.track }]}>
                  <LinearGradient colors={["#E9C877", gold.base, "#A9833A"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.fill, { width: `${Math.max(4, Math.round(pct * 100))}%` }]} />
                </View>
              </View>
              <View style={[styles.goBtn, { borderColor: night ? "rgba(201,162,77,0.5)" : "#E2C98E", backgroundColor: night ? "rgba(201,162,77,0.1)" : "#FFF9EA" }]}>
                <ChevronIcon color={colors.goldText} />
              </View>
            </PressableScale>
            )}
          </Animated.View>

          <View style={[styles.sectionRow, { height: L.rowH, marginTop: 0, marginBottom: 0 }]}>
            <Text style={[styles.h2, { color: colors.ink, fontSize: 22 * f }]}>{t("Your sections")}</Text>
            <View style={styles.ruleWrap}>
              <View style={[styles.rule, { backgroundColor: colors.rule }]} />
              <View style={[styles.diamond, { backgroundColor: gold.base }]} />
            </View>
            <PressableScale onPress={() => (streak > 0 ? setSharing(true) : open(last.surah))}
              accessibilityLabel={streak > 0 ? `${t("{n}-day streak", { n: streak })}. ${t("Share your streak")}` : t("Start a streak today")}
              style={[styles.streak, { borderColor: night ? "rgba(201,162,77,0.45)" : "#E6D3A3", backgroundColor: night ? "rgba(201,162,77,0.1)" : "#FFF8E6" }]}>
              <FlameIcon color={gold.base} />
              <Text style={[styles.streakText, { color: colors.goldText }]}>{streak > 0 ? t("{n}-day streak", { n: streak }) : t("Start a streak today")}</Text>
            </PressableScale>
          </View>

          <View style={styles.grid}>
            <Tile h={L.tileH} f={L.tf} delay={60} c={tl.yaseen} onPress={() => open("yaseen")} label={`${t("Surah Yaseen")}, ${t("{n} pages", { n: 8 })}`}
              top={<Text style={[styles.tileArabic, { color: tl.yaseen.art }]}>يسٓ</Text>}
              art={<ArchArt color={tl.yaseen.art} />} title={t("Surah Yaseen")} sub={`${t("Morning recitation")} · ${t("{n} pages", { n: 8 })}`} />
            <Tile h={L.tileH} f={L.tf} delay={120} c={tl.mulk} onPress={() => open("mulk")} label={`${t("Surah Mulk")}, ${t("{n} pages", { n: 4 })}`}
              top={<Text style={[styles.tileArabic, { color: tl.mulk.art }]}>الملك</Text>}
              art={<MoonArt color={tl.mulk.art} />} title={t("Surah Mulk")} sub={`${t("Before sleep")} · ${t("{n} pages", { n: 4 })}`} />
            <Tile h={L.tileH} f={L.tf} delay={180} c={tl.tasbeeh} onPress={() => navigation.navigate("Tasbeeh")} label={`${t("Tasbeeh")}, ${state.today.rounds} ${t("rounds today")}`}
              top={<Text style={[styles.rounds, { color: tl.tasbeeh.number }]}>{state.today.rounds}<Text style={[styles.roundsSmall, { color: tl.tasbeeh.sub }]}>  {t("rounds today")}</Text></Text>}
              art={<BeadsArt color={tl.tasbeeh.art} />} title={t("Tasbeeh")} sub={t("Fatima · zikr counter")} />
            <Tile h={L.tileH} f={L.tf} delay={240} c={tl.mothers} onPress={() => navigation.navigate("Mothers")} label={`${t("Expecting mothers")}, ${t("{n} surahs", { n: 5 })}`}
              top={<Text style={[styles.overline, { color: tl.mothers.number }]}>{t("{n} surahs", { n: 5 })}</Text>}
              art={<HeartArt color={tl.mothers.art} />} title={t("Expecting mothers")} sub={t("Duas for a blessed journey")} />
          </View>
        </View>
      </ScrollView>
      {R.phase === "ramadan" ? <ParaSheet visible={paraOpen} onClose={() => setParaOpen(false)} year={R.year} day={R.day} /> : null}
      <ShareSheet visible={sharing} onClose={() => setSharing(false)} kind="streak" data={{ streak, prayFull: fullDaysStreak(state), hijri: R.hijri }} />
    </View>
  );
}

function Tile({ c, top, art, title, sub, onPress, label, delay, h, f }) {
  // Short tiles (Ramadan on small phones) keep just the title and line.
  const short = h < 100;
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(380)} style={styles.tileWrap}>
      <PressableScale onPress={onPress} accessibilityLabel={label} style={[styles.tile, { height: h, padding: 14 * f, backgroundColor: c.bg, borderColor: c.border }, short && { justifyContent: "flex-end" }]}>
        {/* Light falls from the top left; a fine gold frame sits just inside the edge. */}
        <LinearGradient colors={[shade(c.bg, c.light ? 0.5 : 0.13), c.bg, shade(c.bg, c.light ? -0.05 : -0.18)]} locations={[0, 0.55, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        <View style={[styles.tileFrame, { borderColor: c.light ? "rgba(183,110,121,0.28)" : "rgba(201,162,77,0.3)" }]} pointerEvents="none" />
        <View style={[styles.tileArt, { transform: [{ scale: f }] }]} pointerEvents="none">{art}</View>
        {short ? null : top}
        <View>
          <Text style={[styles.tileTitle, { color: c.title, fontSize: 20 * f }]} numberOfLines={2}>{title}</Text>
          <Text style={[styles.tileSub, { color: c.sub, fontSize: 12 * Math.max(0.92, f) }]} numberOfLines={f < 0.9 || short ? 1 : 2}>{sub}</Text>
        </View>
      </PressableScale>
    </Animated.View>
  );
}

// A fine gold line ending in a small eight-point star, either side of the title.
const Flourish = ({ f, flip }) => (
  <Svg width={46 * f} height={12} viewBox="0 0 46 12" style={flip ? { transform: [{ scaleX: -1 }] } : null}>
    <Path d="M0 6 H30" stroke="#C9A24D" strokeWidth={1} strokeOpacity={0.75} />
    <Circle cx={2} cy={6} r={1.2} fill="#C9A24D" fillOpacity={0.6} />
    <Rect x={34} y={2} width={8} height={8} fill="#E9C877" transform="rotate(45 38 6)" />
    <Rect x={35.5} y={3.5} width={5} height={5} fill="#C9A24D" />
  </Svg>
);

// The book in an emerald medallion, ringed in gold by how far you have read.
const ProgressMedal = ({ pct, size }) => {
  const r = size / 2 - 2.5;
  const len = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(201,162,77,0.25)" strokeWidth={2.5} fill="#0F3D33" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="#D9B45E" strokeWidth={2.5} fill="none" strokeLinecap="round"
          strokeDasharray={`${len * Math.max(0.03, pct)} ${len}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
        <Circle cx={size / 2} cy={size / 2} r={r - 5} stroke="rgba(233,200,119,0.3)" strokeWidth={0.8} fill="none" />
      </Svg>
      <View><BookIcon color={gold.soft} size={Math.round(size * 0.44)} width={1.6} /></View>
    </View>
  );
};

const ArchArt = ({ color }) => (
  <Svg width={90} height={110} viewBox="0 0 90 110" fill="none" stroke={color} strokeWidth={1.2} strokeOpacity={0.6}>
    <Path d="M10 110V50a35 35 0 0170 0v60" /><Path d="M22 110V54a23 23 0 0146 0v56" />
  </Svg>
);
const MoonArt = ({ color }) => (
  <Svg width={80} height={80} viewBox="0 0 80 80" fill="none" stroke={color} strokeWidth={1.2} strokeOpacity={0.6}>
    <Path d="M52 14a26 26 0 1 0 14 40 22 22 0 1 1-14-40z" /><Path d="M60 24l2 5 5 1-4 3 1 5-4-3-5 3 1-5-4-3 5-1z" />
  </Svg>
);
const BeadsArt = ({ color }) => (
  <Svg width={84} height={84} viewBox="0 0 84 84" fill={color} fillOpacity={0.7}>
    {[[42, 12], [63, 21], [72, 42], [63, 63], [42, 72], [21, 63], [12, 42], [21, 21]].map(([x, y]) => (
      <Circle key={`${x}-${y}`} cx={x} cy={y} r={5} />
    ))}
  </Svg>
);
const HeartArt = ({ color }) => (
  <Svg width={80} height={80} viewBox="0 0 80 80" fill="none" stroke={color} strokeWidth={1.3} strokeOpacity={0.8}>
    <Path d="M40 66s-24-14-24-32a12 12 0 0124-4 12 12 0 0124 4c0 18-24 32-24 32z" />
    <Path d="M40 54s-12-7-12-16a6 6 0 0112-2 6 6 0 0112 2c0 9-12 16-12 16z" />
  </Svg>
);

const styles = StyleSheet.create({
  flex: { flex: 1 },
  headerInner: { paddingHorizontal: 20, alignItems: "center" },
  topRow: { width: "100%", flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  chip: { height: 40, paddingLeft: 10, paddingRight: 14, borderRadius: 20, borderWidth: 1, borderColor: "rgba(201,162,77,0.55)", backgroundColor: "rgba(255,255,255,0.08)", flexDirection: "row", alignItems: "center", gap: 8 },
  chipText: { color: "#F2E3B8", fontSize: 12, fontFamily: fonts.bodySemi },
  roundBtn: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: "rgba(201,162,77,0.55)", backgroundColor: "rgba(255,255,255,0.08)", alignItems: "center", justifyContent: "center" },
  bismillah: { fontFamily: fonts.quran, fontSize: 24, lineHeight: 46, color: gold.base, marginTop: 4, writingDirection: "rtl", textAlign: "center" },
  title: { fontFamily: fonts.displaySemi, fontSize: 38, lineHeight: 42, color: "#F7F3E8" },
  dateRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4 },
  greeting: { fontFamily: fonts.bodyMedium, fontSize: 12.5, letterSpacing: 0.3, color: "#E3D6B0" },
  prePill: { height: 28, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1, borderColor: "rgba(233,200,119,0.7)", backgroundColor: "rgba(201,162,77,0.16)", justifyContent: "center" },
  prePillText: { fontFamily: fonts.bodySemi, fontSize: 12.5, color: "#F2E3B8" },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  continue: { borderRadius: 22, borderWidth: 1, paddingVertical: 12, paddingLeft: 14, paddingRight: 12, flexDirection: "row", alignItems: "center", gap: 14, overflow: "hidden", shadowColor: "#5B4413", shadowOpacity: 0.18, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
  innerFrame: { position: "absolute", top: 4, left: 4, right: 4, bottom: 4, borderRadius: 18, borderWidth: 1 },
  goBtn: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  overline: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase" },
  continueTitle: { fontFamily: fonts.display, fontSize: 20, marginTop: 4 },
  track: { height: 6, borderRadius: 3, overflow: "hidden", marginTop: 8 },
  fill: { height: 6, borderRadius: 3, backgroundColor: gold.base },
  sectionRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 26, marginBottom: 12 },
  h2: { fontFamily: fonts.display, fontSize: 22 },
  ruleWrap: { flex: 1, flexDirection: "row", alignItems: "center" },
  rule: { flex: 1, height: 1 },
  diamond: { width: 6, height: 6, transform: [{ rotate: "45deg" }], marginLeft: 3 },
  streak: { flexDirection: "row", alignItems: "center", gap: 4, height: 28, paddingLeft: 8, paddingRight: 11, borderRadius: 14, borderWidth: 1 },
  streakText: { fontFamily: fonts.bodySemi, fontSize: 12 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 12 },
  tileWrap: { width: "48.3%" },
  tile: { borderRadius: 22, borderWidth: 1, padding: 14, justifyContent: "space-between", overflow: "hidden" },
  tileArt: { position: "absolute", right: -10, top: -10 },
  tileFrame: { position: "absolute", top: 5, left: 5, right: 5, bottom: 5, borderRadius: 17, borderWidth: 1 },
  tileArabic: { fontFamily: fonts.quran, fontSize: 24, lineHeight: 40, textAlign: "left" },
  tileTitle: { fontFamily: fonts.display, fontSize: 20 },
  tileSub: { fontFamily: fonts.body, fontSize: 12, marginTop: 2 },
  rounds: { fontFamily: fonts.display, fontSize: 30 },
  roundsSmall: { fontFamily: fonts.body, fontSize: 12 },
});
