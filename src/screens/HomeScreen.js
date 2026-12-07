import React from "react";
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { useApp } from "../state/AppState";
import { homeLayout } from "./homeLayout";
import { resumePage, setFast, toggleJuz, visibleStreak } from "../state/logic";
import { ramadanHome } from "../ramadan";
import { EidCard, RamadanCard } from "../components/RamadanCard";
import { formatHijri } from "../hijri";
import { SURAHS } from "../data/surahs";
import { BISMILLAH } from "../data/zikr";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { HeaderBand, StarPattern } from "../components/Pattern";
import PressableScale from "../components/PressableScale";
import { BookIcon, GearIcon, ChevronIcon, FlameIcon, MoonIcon, SunIcon } from "../components/Icons";

const MAX_W = 560;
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

  // Under the title: the Hijri date, with the greeting of the season.
  const dateLine = formatHijri(R.hijri);
  const greeting =
    R.phase === "ramadan" ? `Ramadan Mubarak · ${dateLine}`
    : R.phase === "eid" ? `Eid Mubarak · ${dateLine}`
    : `${now.getDay() === 5 ? "Jumu'ah Mubarak" : "Assalamu alaikum"} · ${dateLine}`;
  const fastsDone = R.phase === "eid" ? (state.fasts[R.year] || []).filter((x) => x === "f").length : 0;

  const themeLabel = state.theme === "auto" ? (night ? "Auto · night" : "Auto · day") : night ? "Night" : "Day";
  const cycleTheme = () =>
    update((s) => ({ ...s, mothersNight: null, theme: s.theme === "auto" ? (night ? "day" : "night") : s.theme === "day" ? "night" : "auto" }));

  const open = (id) => navigation.navigate("Reader", { surah: id });
  const t = colors.tiles;

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <StarPattern color={colors.pattern} opacity={colors.patternOpacity} />
      <ScrollView scrollEnabled={!L.fits} bounces={!L.fits} contentContainerStyle={{ paddingBottom: L.tabSpace, alignItems: "center" }} showsVerticalScrollIndicator={false}>
        <View style={{ width, height: bandH }}>
          <HeaderBand width={width} height={bandH} color={colors.band} />
          <View style={[styles.headerInner, { paddingTop: insets.top + Math.round(10 * f), width: w, alignSelf: "center" }]}>
            <View style={styles.topRow}>
              <PressableScale onPress={cycleTheme} accessibilityLabel={`Theme: ${themeLabel}. Tap to change`} style={styles.chip}>
                {night ? <MoonIcon color={gold.soft} /> : <SunIcon color={gold.soft} />}
                <Text style={styles.chipText}>{themeLabel}</Text>
              </PressableScale>
              <PressableScale onPress={() => navigation.navigate("Settings")} accessibilityLabel="Settings" style={styles.roundBtn}>
                <GearIcon color={gold.soft} />
              </PressableScale>
            </View>
            <Text style={[styles.bismillah, { fontSize: 24 * f, lineHeight: 46 * f, marginTop: 2 * f }]}>{BISMILLAH}</Text>
            <Text style={[styles.title, { fontSize: 38 * f, lineHeight: 42 * f }]} accessibilityRole="header">Barakah</Text>
            {R.phase === "pre" ? (
              <PressableScale onPress={() => navigation.navigate("Ramadan")} accessibilityLabel={`Ramadan in ${R.days} days. Get ready`} style={[styles.prePill, { marginTop: 4 * f }]}>
                <Text style={styles.prePillText} numberOfLines={1}>{`🌙  Ramadan in ${R.days} ${R.days === 1 ? "day" : "days"} · Get ready ›`}</Text>
              </PressableScale>
            ) : (
              <Text style={styles.greeting} numberOfLines={1}>{greeting}</Text>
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
                onOpen={() => navigation.navigate("Ramadan")}
                onCity={() => navigation.navigate("Prayer")}
                onFast={() => update((s) => setFast(s, R.year, R.day, R.fasting ? "" : "f"))}
                onJuz={() => update((s) => toggleJuz(s, R.year, R.day))}
              />
            ) : R.phase === "eid" ? (
              <EidCard e={R} h={L.cardH} f={f} fasted={fastsDone} onOpen={() => navigation.navigate("Ramadan")} />
            ) : (
            <PressableScale
              onPress={() => open(last.surah)}
              accessibilityLabel={startAgain ? `${lastSurah.name} finished. Read again from page 1` : `Continue reading ${lastSurah.name}, page ${last.page + 1} of ${lastSurah.pages.length}`}
              style={[styles.continue, { height: L.cardH, backgroundColor: colors.card, borderColor: colors.cardBorder }]}
            >
              <View style={[styles.continueIcon, { width: 52 * f, height: 52 * f, borderRadius: 16 * f }]}><BookIcon color={gold.base} size={26 * f} width={1.6} /></View>
              <View style={styles.flex}>
                <Text style={[styles.overline, { color: colors.goldText }]}>{startAgain ? "Finished · MashaAllah" : "Continue reading"}</Text>
                <Text style={[styles.continueTitle, { color: colors.ink, fontSize: 19 * Math.min(f, 1), marginTop: 2 * f }]} numberOfLines={1}>
                  {startAgain ? `${lastSurah.name} · Read again` : `${lastSurah.name} · Page ${last.page + 1} of ${lastSurah.pages.length}`}
                </Text>
                <View style={[styles.track, { backgroundColor: colors.track }]}>
                  <View style={[styles.fill, { width: `${Math.round(pct * 100)}%` }]} />
                </View>
              </View>
              <ChevronIcon color={colors.ink} />
            </PressableScale>
            )}
          </Animated.View>

          {big ? (
            // Ramadan / Eid: the card above takes the reading card's place, so
            // Continue reading moves here as a slim bar (with the streak).
            <View style={{ height: L.rowH, justifyContent: "center" }}>
              <PressableScale
                onPress={() => open(last.surah)}
                accessibilityLabel={startAgain ? `${lastSurah.name} finished. Read again from page 1` : `Continue reading ${lastSurah.name}, page ${last.page + 1} of ${lastSurah.pages.length}`}
                style={[styles.bar, { height: L.rowH - 10, backgroundColor: colors.card, borderColor: colors.cardBorder }]}
              >
                <View style={styles.barIcon}><BookIcon color={gold.base} size={18} width={1.6} /></View>
                <View style={styles.flex}>
                  <Text style={[styles.barTitle, { color: colors.ink }]} numberOfLines={1}>
                    {startAgain ? `${lastSurah.name} · Read again` : `Continue ${lastSurah.name} · p. ${last.page + 1}/${lastSurah.pages.length}`}
                  </Text>
                  <View style={[styles.barTrack, { backgroundColor: colors.track }]}>
                    <View style={[styles.fill, { height: 3, width: `${Math.round(pct * 100)}%` }]} />
                  </View>
                </View>
                {streak > 0 ? (
                  <View style={styles.streak}>
                    <FlameIcon color={gold.base} />
                    <Text style={[styles.streakText, { color: colors.goldText }]}>{streak}</Text>
                  </View>
                ) : null}
                <ChevronIcon color={colors.ink} size={18} />
              </PressableScale>
            </View>
          ) : (
          <View style={[styles.sectionRow, { height: L.rowH, marginTop: 0, marginBottom: 0 }]}>
              <Text style={[styles.h2, { color: colors.ink, fontSize: 22 * f }]}>Your sections</Text>
              <View style={[styles.rule, { backgroundColor: colors.rule }]} />
              <View style={styles.streak}>
                <FlameIcon color={gold.base} />
                <Text style={[styles.streakText, { color: colors.goldText }]}>{streak > 0 ? `${streak}-day streak` : "Start a streak today"}</Text>
              </View>
            </View>
          )}

          <View style={styles.grid}>
            <Tile h={L.tileH} f={L.tf} delay={60} c={t.yaseen} onPress={() => open("yaseen")} label="Surah Yaseen, 8 pages"
              top={<Text style={[styles.tileArabic, { color: t.yaseen.art }]}>يسٓ</Text>}
              art={<ArchArt color={t.yaseen.art} />} title="Surah Yaseen" sub="Morning recitation · 8 pages" />
            <Tile h={L.tileH} f={L.tf} delay={120} c={t.mulk} onPress={() => open("mulk")} label="Surah Mulk, 4 pages"
              top={<Text style={[styles.tileArabic, { color: t.mulk.art }]}>الملك</Text>}
              art={<MoonArt color={t.mulk.art} />} title="Surah Mulk" sub="Before sleep · 4 pages" />
            <Tile h={L.tileH} f={L.tf} delay={180} c={t.tasbeeh} onPress={() => navigation.navigate("Tasbeeh")} label={`Tasbeeh, ${state.today.rounds} rounds today`}
              top={<Text style={[styles.rounds, { color: t.tasbeeh.number }]}>{state.today.rounds}<Text style={[styles.roundsSmall, { color: t.tasbeeh.sub }]}>  rounds today</Text></Text>}
              art={<BeadsArt color={t.tasbeeh.art} />} title="Tasbeeh" sub="Fatima · zikr counter" />
            <Tile h={L.tileH} f={L.tf} delay={240} c={t.mothers} onPress={() => navigation.navigate("Mothers")} label="For expecting mothers, 5 surahs"
              top={<Text style={[styles.overline, { color: t.mothers.number }]}>5 surahs</Text>}
              art={<HeartArt color={t.mothers.art} />} title="Expecting mothers" sub="Duas for a blessed journey" />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function Tile({ c, top, art, title, sub, onPress, label, delay, h, f }) {
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(380)} style={styles.tileWrap}>
      <PressableScale onPress={onPress} accessibilityLabel={label} style={[styles.tile, { height: h, padding: 14 * f, backgroundColor: c.bg, borderColor: c.border }]}>
        <View style={[styles.tileArt, { transform: [{ scale: f }] }]} pointerEvents="none">{art}</View>
        {top}
        <View>
          <Text style={[styles.tileTitle, { color: c.title, fontSize: 20 * f }]} numberOfLines={2}>{title}</Text>
          <Text style={[styles.tileSub, { color: c.sub, fontSize: 12 * Math.max(0.92, f) }]} numberOfLines={f < 0.9 ? 1 : 2}>{sub}</Text>
        </View>
      </PressableScale>
    </Animated.View>
  );
}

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
  greeting: { fontFamily: fonts.body, fontSize: 13, color: "#CFE0D8", marginTop: 2 },
  prePill: { height: 28, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1, borderColor: "rgba(233,200,119,0.7)", backgroundColor: "rgba(201,162,77,0.16)", justifyContent: "center" },
  prePillText: { fontFamily: fonts.bodySemi, fontSize: 12.5, color: "#F2E3B8" },
  continue: { borderRadius: 22, borderWidth: 1, paddingVertical: 12, paddingHorizontal: 18, flexDirection: "row", alignItems: "center", gap: 14, shadowColor: "#000", shadowOpacity: 0.16, shadowRadius: 14, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
  continueIcon: { width: 52, height: 52, borderRadius: 16, backgroundColor: "#0F3D33", borderWidth: 1, borderColor: "rgba(201,162,77,0.5)", alignItems: "center", justifyContent: "center" },
  overline: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase" },
  continueTitle: { fontFamily: fonts.display, fontSize: 20, marginTop: 4 },
  track: { height: 6, borderRadius: 3, overflow: "hidden", marginTop: 8 },
  fill: { height: 6, borderRadius: 3, backgroundColor: gold.base },
  sectionRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 26, marginBottom: 12 },
  h2: { fontFamily: fonts.display, fontSize: 22 },
  rule: { flex: 1, height: 1 },
  bar: { borderRadius: 16, borderWidth: 1, paddingHorizontal: 12, flexDirection: "row", alignItems: "center", gap: 10 },
  barIcon: { width: 30, height: 30, borderRadius: 10, backgroundColor: "#0F3D33", borderWidth: 1, borderColor: "rgba(201,162,77,0.5)", alignItems: "center", justifyContent: "center" },
  barTitle: { fontFamily: fonts.bodySemi, fontSize: 13 },
  barTrack: { height: 3, borderRadius: 2, overflow: "hidden", marginTop: 5 },
  streak: { flexDirection: "row", alignItems: "center", gap: 4 },
  streakText: { fontFamily: fonts.bodySemi, fontSize: 12 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 12 },
  tileWrap: { width: "48.3%" },
  tile: { borderRadius: 22, borderWidth: 1, padding: 14, justifyContent: "space-between", overflow: "hidden" },
  tileArt: { position: "absolute", right: -10, top: -10 },
  tileArabic: { fontFamily: fonts.quran, fontSize: 24, lineHeight: 40, textAlign: "left" },
  tileTitle: { fontFamily: fonts.display, fontSize: 20 },
  tileSub: { fontFamily: fonts.body, fontSize: 12, marginTop: 2 },
  rounds: { fontFamily: fonts.display, fontSize: 30 },
  roundsSmall: { fontFamily: fonts.body, fontSize: 12 },
});
