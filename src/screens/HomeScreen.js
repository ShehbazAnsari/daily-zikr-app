import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { LinearGradient } from "expo-linear-gradient";
import { shade } from "../components/Lux";
import { useApp } from "../state/AppState";
import { homeLayout } from "./homeLayout";
import { localDate, resumePage, setFast, tasbeehWeek, visibleStreak } from "../state/logic";
import { duasPeriod, homeSurahNow, isFriday } from "../homeTiles";
import { fmtLeft, fmtAt, prayerStatus } from "../prayer";
import { MUSHAF_TOTAL, pageNo } from "../data/mushaf";
import { pageTitle } from "../components/QuranContinue";
import { DaySheet } from "../components/PrayerTracker";
import ParaSheet from "../components/ParaSheet";
import { openWeek } from "../weekOpen";
import { hasWeek } from "../week";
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
import FitText from "../components/FitText";
import { DUA_DAY, DUA_NIGHT } from "../homePictures";
import CardPhoto from "../components/CardPhoto";
import { PrayerArcArt } from "../components/TileArt";
import { homeHeader, tilePhoto } from "../data/photos";
import BeadTileArt, { PhotoTileArt } from "../components/BeadTileArt";
import { beadById, PHOTO_SCENES, photoSceneId } from "../data/beads";

import { arcLayout, prayerMarks, sunOnArc } from "../tileMath";
import { hasPlace, qiblaBearing } from "../qibla";

const MAX_W = 560;
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// The Duas tile's pictures: a sunrise arch in the morning, a moonlit one later.

export default function HomeScreen({ navigation }) {
  const { state, update, colors, night, now } = useApp();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const tablet = Math.min(width, height) >= 600;
  const w = Math.min(width, tablet ? 760 : MAX_W);
  // Home always fits one screen on every phone, small or tall: each part
  // takes a share of the height that is left after the status bar and the
  // tab bar, and fonts scale with it.
  // Ramadan mode: from 14 days before, through the month, to 3 Shawwal.
  const R = ramadanHome(state, now);
  const big = R.phase === "ramadan" || R.phase === "eid";
  const L = homeLayout(height, insets, big, tablet);
  const { f } = L;
  const bandH = L.bandH;

  const last = state.lastRead;
  // Continue reading shows whatever was read last: a single surah or the full Quran.
  const inQuran = last.kind === "quran";
  const lastSurah = inQuran ? null : SURAHS[last.surah];
  const qPage = Math.min(state.quran.page, MUSHAF_TOTAL - 1);
  const startAgain = !inQuran && last.page === lastSurah.pages.length - 1 && resumePage(state, last.surah) === 0;
  const pct = inQuran ? (qPage + 1) / MUSHAF_TOTAL : startAgain ? 1 : (last.page + 1) / lastSurah.pages.length;
  const streak = visibleStreak(state);
  // The streak opens the weekly report; before anything is recorded it opens the reading.
  const hasReport = streak > 0 || hasWeek(state, 0) || hasWeek(state, 1);
  const [paraOpen, setParaOpen] = useState(false);

  // Under the title: just today's date, the day and the Hijri date. No
  // greeting here, so Bismillah and Zahra read clearly on their own (the
  // Ramadan, Eid and Jumu'ah cards carry their own greetings).
  const greeting = `${t(WEEKDAYS[now.getDay()])} · ${formatHijri(R.hijri)}`;
  const name = inQuran ? pageTitle(qPage) : t(lastSurah.name);
  const pageOf = inQuran ? t("Page {n}", { n: pageNo(qPage) }) : t("Page {n} of {m}", { n: last.page + 1, m: lastSurah.pages.length });
  const continueA11y = startAgain ? t("{name} finished. Read again from page 1", { name }) : `${t("Continue reading")} ${name}, ${pageOf}`;
  const reading = {
    onPress: () => (inQuran ? navigation.navigate("Mushaf", { page: qPage }) : open(last.surah)),
    over: inQuran ? t("Quran Majeed · Continue reading") : startAgain ? t("Finished · MashaAllah") : t("Continue reading"),
    title: startAgain ? `${name} · ${t("Read again")}` : `${name} · ${pageOf}`,
    pct,
    a11y: continueA11y,
  };
  const fastsDone = R.phase === "eid" ? (state.fasts[R.year] || []).filter((x) => x === "f").length : 0;

  const themeLabel = state.theme === "auto" ? (night ? t("Auto · night") : t("Auto · day")) : night ? t("Night") : t("Day");
  const cycleTheme = () =>
    update((s) => ({ ...s, mothersNight: null, theme: s.theme === "auto" ? (night ? "day" : "night") : s.theme === "day" ? "night" : "auto" }));

  const open = (id) => navigation.navigate("Reader", { surah: id });
  const tileW = Math.floor((w - 40) * 0.483);
  // The Arabic at the top of a tile grows with the tile (phone to tablet).
  const tk = Math.max(1, Math.min(1.7, Math.min(tileW, L.tileH) / 180));
  // The line is tall enough for every mark (nothing is clipped on Android),
  // and the negative margins keep the tile's layout as compact as before.
  const arF = { fontSize: 26 * tk, lineHeight: 66 * tk, marginTop: -10 * tk, marginBottom: -10 * tk };
  const tl = colors.tiles;

  // Namaz tile: today's ticks and the next prayer.
  const today = localDate(now);
  const prayed = state.prayed.date === today ? state.prayed.done : [false, false, false, false, false];
  const prayedN = prayed.filter(Boolean).length;
  const friday = isFriday(now);
  const ps0 = prayerStatus(state.prayer, now);
  const namazTitle = prayedN === 5 ? t("All five today") : ps0 ? `${ps0.next.label} · ${fmtAt(ps0.next.time, state.prayer)}` : t("Namaz");
  const namazSub = prayedN === 5 ? t("MashaAllah") : ps0 ? t("in {time}", { time: fmtLeft(ps0.minutesLeft) }) : t("Set your city for times");
  // Namaz tile: the five prayers on the day's arc, at today's times (or usual
  // times until a city is set), the next one glowing and a sun for now.
  const marks = prayerMarks(ps0, prayed, friday);
  const sunAt = sunOnArc(ps0, now);
  const qibla = hasPlace(state.prayer) ? qiblaBearing(state.prayer.lat, state.prayer.lon) : null;
  // Touching the compass on the tile opens the Qibla; the rest of the tile, the prayers.
  const qiblaSpot = (a) => {
    const c = arcLayout(a.w, a.h, a.short, a.n).compass;
    if (!c) return null;
    const s = Math.max(48, c.r * 2 + 8);
    return <PressableScale onPress={() => navigation.navigate("Qibla")} accessibilityLabel={t("Qibla")} style={{ position: "absolute", width: s, height: s, left: c.x - s / 2, top: c.y - s / 2, borderRadius: s / 2 }} />;
  };
  // Ramadan tiles.
  const tar = big && R.phase === "ramadan" ? !!(state.taraweeh[R.year] || [])[R.day - 1] : false;
  const [dayOpen, setDayOpen] = useState(false);

  // Tasbeeh: the tile opens the General counter. It shows a short, still
  // string of the chosen stone with today's count from all three counters.
  const tb = state.tasbeeh;
  const rounds = state.today.date === today ? state.today.rounds : 0;
  const tapsToday = tasbeehWeek(state, today)[6].n;
  const tileBead = beadById(tb.bead, night);
  const tbPhoto = PHOTO_SCENES[photoSceneId(tileBead.id, night)].photo;
  const tasbeehTile = (
    <Tile w={tileW} h={L.tileH} f={L.tf} delay={180} c={tl.tasbeeh}
      onPress={() => { update((s) => ({ ...s, tasbeeh: { ...s.tasbeeh, mode: "count" } })); navigation.navigate("Tasbeeh"); }}
      label={`${t("Tasbeeh")}. ${t("Counter")}. ${t("Counted today")} ${tapsToday}${rounds > 0 ? `. ${t("Tasbeeh-e-Fatima")} ${t("done")}` : ""}`}
      top={<Text style={[styles.tileArabicSm, { fontSize: 18 * tk, lineHeight: 45 * tk, marginTop: -6 * tk, marginBottom: -6 * tk, color: tl.tasbeeh.art }]}>سُبْحَانَ ٱللَّٰه</Text>}
      art={(a) => <BeadTileArt {...a} bead={tileBead} photo={tbPhoto} count={tapsToday} label={t("Today")} />}
      title={t("Tasbeeh")} sub={rounds > 0 ? `${t("Tasbeeh-e-Fatima")} ✓` : t("Counter")} />
  );

  // The surah of the hour: Yaseen by day, Al-Waqiah from Maghrib to Isha,
  // Al-Mulk from Isha until Fajr.
  const surahNow = homeSurahNow(state, now);
  const surahTile =
    surahNow === "kahf" ? (
      <Tile w={tileW} h={L.tileH} f={L.tf} delay={60} c={tl.kahf} onPress={() => open("kahf")}
        label={`${t("Surah Al-Kahf")}, ${t("{n} pages", { n: 18 })}. ${t("Jumu'ah Mubarak")}`}
        top={<Text style={[styles.tileArabic, arF, { color: tl.kahf.art }]}>ٱلْكَهْف</Text>}
        art={(a) => <PhotoTileArt photo={tilePhoto("kahf", night)} />} title={t("Surah Al-Kahf")}
        sub={`${t("Jumu'ah Mubarak")} · ${t("{n} pages", { n: 18 })}`} />
    ) : surahNow === "waqiah" ? (
      <Tile w={tileW} h={L.tileH} f={L.tf} delay={60} c={tl.waqiah} onPress={() => open("waqiah")} label={`${t("Surah Al-Waqiah")}, ${t("{n} pages", { n: 6 })}. ${t("After Maghrib")}`}
        top={<Text style={[styles.tileArabic, arF, { color: tl.waqiah.art }]}>ٱلْوَاقِعَة</Text>}
        art={(a) => <PhotoTileArt photo={tilePhoto("waqiah", night)} />} title={t("Surah Al-Waqiah")} sub={`${t("After Maghrib")} · ${t("{n} pages", { n: 6 })}`} />
    ) : surahNow === "mulk" ? (
      <Tile w={tileW} h={L.tileH} f={L.tf} delay={60} c={tl.mulk} onPress={() => open("mulk")} label={`${t("Surah Mulk")}, ${t("{n} pages", { n: 4 })}. ${t("Before sleep")}`}
        top={<Text style={[styles.tileArabic, arF, { color: tl.mulk.art }]}>ٱلْمُلْك</Text>}
        art={(a) => <PhotoTileArt photo={tilePhoto("mulk", night)} />} title={t("Surah Mulk")} sub={`${t("Before sleep")} · ${t("{n} pages", { n: 4 })}`} />
    ) : (
      <Tile w={tileW} h={L.tileH} f={L.tf} delay={60} c={tl.yaseen} onPress={() => open("yaseen")} label={`${t("Surah Yaseen")}, ${t("{n} pages", { n: 8 })}`}
        top={<Text style={[styles.tileArabic, arF, { color: tl.yaseen.art }]}>يس</Text>}
        art={(a) => <PhotoTileArt photo={tilePhoto("quran", night)} />} title={t("Surah Yaseen")} sub={`${t("Morning recitation")} · ${t("{n} pages", { n: 8 })}`} />
    );

  // Duas: always the 4th tile, in the Duas tab's own purple, showing the
  // adhkar of the hour; it opens the Duas tab.
  const period = duasPeriod(state, now);
  const duaSub = period === "morning" ? t("Morning adhkar") : period === "evening" ? t("Evening adhkar") : t("Bedtime adhkar");
  const duasTile = (
    <Tile w={tileW} h={L.tileH} f={L.tf} delay={300} c={tl.dua} onPress={() => navigation.navigate("Duas")} label={`${t("Duas")}. ${duaSub}`}
      top={<Text style={[styles.tileArabicSm, { fontSize: 18 * tk, lineHeight: 45 * tk, marginTop: -6 * tk, marginBottom: -6 * tk, color: tl.dua.art }]}>أَدْعِيَة</Text>}
      art={() => <PhotoTileArt photo={night ? DUA_NIGHT : DUA_DAY} />} title={t("Duas")} sub={duaSub} />
  );

  const namazTile = (
    <Tile w={tileW} h={L.tileH} f={L.tf} delay={240} c={tl.namaz} onPress={() => navigation.navigate("Prayer")}
      label={`${t("Namaz")}. ${t("{n}/5 prayed", { n: prayedN })}. ${namazTitle}. ${namazSub}`}
      art={(a) => <PrayerArcArt {...a} id="namaz" marks={marks} sun={sunAt} photo={tilePhoto("namaz_rug", night)} night={night} bearing={qibla} />} over={qiblaSpot} title={namazTitle} sub={namazSub} />
  );

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <StarPattern color={colors.pattern} opacity={colors.patternOpacity} />
      <ScrollView scrollEnabled={!L.fits} bounces={!L.fits} contentContainerStyle={{ paddingBottom: L.tabSpace, alignItems: "center" }} showsVerticalScrollIndicator={false}>
        <View style={{ width, height: bandH }}>
          <HeaderBand width={width} height={bandH} color={colors.band} glow id="home" photo={homeHeader(now, night, state.hijriOffset)} />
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
            <Text style={[styles.bismillah, { fontSize: 24 * f, lineHeight: 60 * f, marginTop: (L.snug ? -13 : -6) * f, marginBottom: (L.snug ? -15 : -10) * f }]}>{BISMILLAH}</Text>
            <View style={styles.titleRow}>
              <Flourish f={f} />
              <Text style={[styles.title, { fontSize: 46 * f, lineHeight: (L.snug ? 49 : 56) * f }]} accessibilityRole="header">Zahra</Text>
              <Flourish f={f} flip />
            </View>
            {R.phase === "pre" ? (
              <PressableScale onPress={() => navigation.navigate("Ramadan")} accessibilityLabel={t("Ramadan in {n} days. Get ready", { n: R.days })} style={[styles.prePill, { marginTop: 4 * f }]}>
                <FitText style={styles.prePillText} numberOfLines={1}>{`🌙  ${R.days === 1 ? t("Ramadan in 1 day") : t("Ramadan in {n} days", { n: R.days })} · ${t("Get ready")} ›`}</FitText>
              </PressableScale>
            ) : R.phase === "none" && now.getDay() === 5 ? (
              <PressableScale onPress={() => navigation.navigate("Adhkar", { set: "friday" })} accessibilityLabel={t("Jumu'ah Mubarak. Surah Al-Kahf, salawat and the hour of acceptance")} style={[styles.prePill, { marginTop: 4 * f }]}>
                <FitText style={styles.prePillText} numberOfLines={1}>{`${t("Jumu'ah Mubarak")} · ${t("Kahf, salawat, dua")} ›`}</FitText>
              </PressableScale>
            ) : (
              <View style={styles.dateRow} accessibilityLabel={greeting}>
                <View><MoonIcon color={gold.base} size={13} /></View>
                <FitText style={styles.greeting} numberOfLines={1}>{greeting}</FitText>
              </View>
            )}
          </View>
        </View>

        <View style={{ width: w, paddingHorizontal: 20, marginTop: -L.overlap }}>
          <Animated.View entering={FadeInDown.duration(380)}>
            {R.phase === "ramadan" ? (
              <RamadanCard
                place={state.prayer}
                night={night}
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
              <EidCard night={night} e={R} h={L.cardH} f={f} fasted={fastsDone} reading={reading} onOpen={() => navigation.navigate("Ramadan")} />
            ) : (
            <PressableScale
              onPress={reading.onPress}
              accessibilityLabel={continueA11y}
              style={[styles.continue, { height: L.cardH, borderColor: night ? colors.cardBorder : "#E6D3A3" }]}
            >
              <LinearGradient colors={night ? ["#163A32", colors.card] : ["#FFFEF9", "#FBF3E1"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
              {/* The open mushaf on its stand, melting into the card from the right. */}
              <CardPhoto photo={tilePhoto("qcont", night)} color={night ? "#123029" : "#FBF3E1"} radius={22} strength={night ? 0.9 : 0.75} />
              <View style={[styles.innerFrame, { borderColor: night ? "rgba(201,162,77,0.22)" : "rgba(201,162,77,0.34)" }]} pointerEvents="none" />
              <ProgressMedal pct={pct} size={Math.round(56 * f)} />
              <View style={styles.flex}>
                <FitText style={[styles.overline, { color: colors.goldText }]} numberOfLines={1} minimumFontScale={0.7}>{reading.over}</FitText>
                <FitText style={[styles.continueTitle, { color: colors.ink, fontSize: 19 * Math.min(f, 1), marginTop: 2 * f }]} numberOfLines={1}>
                  {reading.title}
                </FitText>
                <View style={[styles.track, { backgroundColor: colors.track }]}>
                  <LinearGradient colors={["#E9C877", gold.base, "#A9833A"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.fill, { width: `${Math.max(4, Math.round(pct * 100))}%` }]} />
                </View>
              </View>
              <View style={[styles.goBtn, { borderColor: night ? "rgba(201,162,77,0.5)" : "#E2C98E", backgroundColor: night ? "rgba(14,38,33,0.82)" : "#FFF9EA" }]}>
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
            <PressableScale onPress={() => (hasReport ? openWeek() : reading.onPress())}
              accessibilityLabel={streak > 0 ? `${t("{n}-day streak", { n: streak })}. ${t("See your week")}` : t("Start a streak today")}
              style={[styles.streak, { borderColor: night ? "rgba(201,162,77,0.45)" : "#E6D3A3", backgroundColor: night ? "rgba(201,162,77,0.1)" : "#FFF8E6" }]}>
              <FlameIcon color={gold.base} />
              <FitText style={[styles.streakText, { color: colors.goldText }]} minimumFontScale={0.65}>{streak > 0 ? t("{n}-day streak", { n: streak }) : t("Start a streak today")}</FitText>
            </PressableScale>
          </View>

          <View style={styles.grid}>
            {big ? (
              <>
                {/* Taraweeh only in Ramadan; on Eid the tile is plain Namaz. */}
                {R.phase === "ramadan" ? (
                <Tile w={tileW} h={L.tileH} f={L.tf} delay={60} c={tl.namaz} onPress={() => setDayOpen(true)}
                  label={`${t("Namaz & Taraweeh")}. ${t("{n}/5 prayed", { n: prayedN })}`}
                  art={(a) => <PrayerArcArt {...a} id="namazr" photo={tilePhoto("namaz_rug", night)} night={night} marks={[...marks, { letter: "T", at: 1, done: tar, next: false }]} sun={sunAt} bearing={qibla} />} over={(a) => qiblaSpot({ ...a, n: 6 })} title={t("Namaz & Taraweeh")} sub={`${prayedN}/5 · ${tar ? t("Taraweeh ✓") : t("Taraweeh tonight")}`} />
                ) : namazTile}
{surahTile}
                {tasbeehTile}
                {duasTile}
              </>
            ) : (
              <>
                {friday ? (
                  <>
                    {/* Jumu'ah: the surah of the hour (Yaseen in the morning, Al-Kahf from Dhuhr until Maghrib, Al-Waqiah until Isha, Al-Mulk after Isha), then Tasbeeh, Namaz and Duas. */}
{surahTile}
                    {tasbeehTile}
                    {namazTile}
                    {duasTile}
                  </>
                ) : (
                  <>
{surahTile}
                    {tasbeehTile}
                    {namazTile}
                    {duasTile}
                  </>
                )}
              </>
            )}
          </View>
        </View>
      </ScrollView>
      {R.phase === "ramadan" ? (
        <>
          <ParaSheet visible={paraOpen} onClose={() => setParaOpen(false)} year={R.year} day={R.day} />
          <DaySheet date={dayOpen ? today : null} ramadan={{ year: R.year, day: R.day }} onClose={() => setDayOpen(false)} />
        </>
      ) : null}
    </View>
  );
}

function Tile({ c, top, art, title, sub, onPress, label, delay, w, h, f, keepTop, over }) {
  // Short tiles (Ramadan on small phones) keep just the title and line.
  const short = h < 100;
  // Break lines between words, never inside "Al-Kahf" or between "4" and "pages".
  const nice = (x) => (typeof x === "string" ? x.replace(/-(?=\S)/g, "-\u2060").replace(/(\d+) /g, "$1\u00A0") : x);
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(380)} style={styles.tileWrap}>
      <PressableScale onPress={onPress} accessibilityLabel={label} style={[styles.tile, { height: h, padding: 14 * f, backgroundColor: c.bg, borderColor: c.border }, (!top || (short && !keepTop)) && { justifyContent: "flex-end" }]}>
        {/* Light falls from the top left; a fine gold frame sits just inside the edge. */}
        <LinearGradient colors={[shade(c.bg, c.light ? 0.5 : 0.13), c.bg, shade(c.bg, c.light ? -0.05 : -0.18)]} locations={[0, 0.55, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        {/* A soft sheen across the top, like light on silk. */}
        <LinearGradient colors={["rgba(255,255,255,0.10)", "rgba(255,255,255,0)"]} start={{ x: 0, y: 0 }} end={{ x: 0, y: 0.5 }} style={StyleSheet.absoluteFill} pointerEvents="none" />
        <View style={[styles.tileFrame, { borderColor: c.light ? "rgba(183,110,121,0.28)" : "rgba(201,162,77,0.3)" }]} pointerEvents="none" />
        {/* The tile's picture, drawn to its exact size. */}
        {/* Short tiles (Ramadan) keep the picture sharp and full; only a darker
            shade at the bottom keeps the words clear. Nothing is faded. */}
        {art ? <View style={StyleSheet.absoluteFill} pointerEvents="none">{art({ w, h, short })}</View> : null}
        {/* A soft shade under the words so they read over the picture. */}
        <LinearGradient colors={["rgba(0,0,0,0)", c.light ? "rgba(255,255,255,0.35)" : short ? "rgba(0,0,0,0.55)" : "rgba(0,0,0,0.32)"]} start={{ x: 0, y: short ? 0.25 : 0.45 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} pointerEvents="none" />
        {short && !keepTop ? null : top}
        <View>
          <FitText style={[styles.tileTitle, { color: c.title, fontSize: 20 * f }]} numberOfLines={over ? 1 : 2} minimumFontScale={over ? 0.55 : 0.72}>{nice(title)}</FitText>
          <FitText style={[styles.tileSub, { color: c.sub, fontSize: 12 * Math.max(0.92, f) }]} numberOfLines={f < 0.9 || short ? 1 : 2}>{nice(sub)}</FitText>
        </View>
      </PressableScale>
      {/* A second button lying on the tile (the compass), beside it and not inside, so screen readers find both. */}
      {over ? over({ w, h, short }) : null}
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

const styles = StyleSheet.create({
  flex: { flex: 1 },
  headerInner: { paddingHorizontal: 20, alignItems: "center" },
  topRow: { width: "100%", flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  chip: { height: 40, paddingLeft: 10, paddingRight: 14, borderRadius: 20, borderWidth: 1, borderColor: "rgba(201,162,77,0.55)", backgroundColor: "rgba(255,255,255,0.08)", flexDirection: "row", alignItems: "center", gap: 8 },
  chipText: { color: "#F2E3B8", fontSize: 12, fontFamily: fonts.bodySemi, textAlign: "center" },
  roundBtn: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: "rgba(201,162,77,0.55)", backgroundColor: "rgba(255,255,255,0.08)", alignItems: "center", justifyContent: "center" },
  bismillah: { fontFamily: fonts.quran, fontSize: 24, lineHeight: 60, color: gold.base, marginTop: 4, writingDirection: "rtl", textAlign: "center" },
  // the wordmark: Alex Brush in soft gold, with a faint glow
  title: { fontFamily: fonts.brand, fontSize: 46, lineHeight: 56, color: "#F3D58A", paddingHorizontal: 6, textShadowColor: "rgba(240,200,110,0.35)", textShadowRadius: 10 },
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
  streak: { flexShrink: 1, flexDirection: "row", alignItems: "center", gap: 4, height: 28, paddingLeft: 8, paddingRight: 11, borderRadius: 14, borderWidth: 1 },
  streakText: { flexShrink: 1, fontFamily: fonts.bodySemi, fontSize: 12 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 12 },
  tileWrap: { width: "48.3%" },
  tile: { borderRadius: 22, borderWidth: 1, padding: 14, justifyContent: "space-between", overflow: "hidden" },
  tileFrame: { position: "absolute", top: 5, left: 5, right: 5, bottom: 5, borderRadius: 17, borderWidth: 1 },
  topNarrow: { maxWidth: "62%" },
  tileArabicSm: { fontFamily: fonts.quran, fontSize: 18, lineHeight: 45, textAlign: "left", textShadowColor: "rgba(0,0,0,0.6)", textShadowRadius: 6, textShadowOffset: { width: 0, height: 1 } },
  dots: { flexDirection: "row", gap: 4, alignSelf: "stretch" },
  dot: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: "rgba(233,200,119,0.6)", alignItems: "center", justifyContent: "center" },
  dotT: { borderRadius: 6 },
  dotOn: { backgroundColor: "#E9C877", borderColor: "#E9C877" },
  dotText: { fontFamily: fonts.bodyBold, fontSize: 9.5, color: "#E9C877" },
  paraN: { fontFamily: fonts.bodyBold, fontSize: 18, color: "#F7F3E8" },
  paraOf: { fontFamily: fonts.body, fontSize: 11.5, color: "#BFD6CC" },
  tileArabic: { fontFamily: fonts.quran, fontSize: 24, lineHeight: 60, textAlign: "left" },
  tileTitle: { fontFamily: fonts.display, fontSize: 20, textShadowColor: "rgba(0,0,0,0.45)", textShadowRadius: 6, textShadowOffset: { width: 0, height: 1 } },
  tileSub: { fontFamily: fonts.body, fontSize: 12, marginTop: 2, textShadowColor: "rgba(0,0,0,0.45)", textShadowRadius: 5 },
  rounds: { fontFamily: fonts.display, fontSize: 30 },
  roundsSmall: { fontFamily: fonts.body, fontSize: 12 },
});
