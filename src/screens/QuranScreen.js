import React, { useCallback, useEffect, useMemo, useState, useRef } from "react";
import { FlatList, Platform, StyleSheet, TextInput, View, useWindowDimensions } from "react-native";
import Text from "../components/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path } from "react-native-svg";
import { useApp } from "../state/AppState";
import { DAILY_IDS, MOTHER_IDS, SURAHS } from "../data/surahs";
import { DISMISS } from "../keys";
import { liftBeforeKeys } from "../lift";
import { fonts } from "../theme/fonts";
import { gold, surahColors } from "../theme/colors";
import { HeaderBand, Ornament } from "../components/Pattern";
import { quranHeader, tilePhoto } from "../data/photos";
import CardPhoto from "../components/CardPhoto";
import PressableScale from "../components/PressableScale";
import PressableStill from "../components/PressableStill";
import { TAB_BAR_SPACE } from "../components/TabBar";
import Sheet from "../components/Sheet";
import { JUZ, SURAH_LIST } from "../data/quran";
import { PAGE_GOALS, READ_GOALS, countKhatam, readingWeek, setPageGoal, setReadGoal, toggleFavQuran } from "../state/logic";
import { getLang, t } from "../i18n";
import { placeLabel } from "../i18n/names";
import Lux, { mix, shade } from "../components/Lux";
import FitText from "../components/FitText";
import { countRead, paraPages, surahPages } from "../quranRead";
import { ProgressSheet } from "../components/QuranProgress";
import { findSurahs } from "../surahSearch";
import QuranContinue from "../components/QuranContinue";
import { JUZ_START, MUSHAF_TOTAL, SURAH_START, juzAt, surahAt } from "../data/mushaf";
import { ParaRow, SurahRow, listTones } from "../components/QuranLists";
import { afterSettle } from "../afterSettle";

const MAX_W = 560;
const FAVS_AT_ONCE = 6;
const NONE = [];
const SURAHS_BY_N = Object.fromEntries(SURAH_LIST.map((x) => [x.n, x]));
const WEB = Platform.OS === "web";
const keyOf = (x) => `${x.place === undefined ? "p" : "s"}${x.n}`;

// A soft, slow-out curve for every switch on this screen.
const EASE = Easing.bezier(0.22, 1, 0.36, 1);

export default function QuranScreen({ navigation }) {
  const { state, update, quran: colors, night } = useApp();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const w = Math.min(width, MAX_W);
  const bandH = 140 + insets.top;

  // The full Quran comes first, and inside it the paras (most people read by para).
  const [part, setPart] = useState("full");
  const [list, setList] = useState("juz");
  const tone = useMemo(() => listTones(night), [night]);
  const qPage = Math.min(state.quran.page, MUSHAF_TOTAL - 1);
  const started = state.quran.page > 0 || (state.quran.history || []).length > 0;
  const hereJuz = started ? juzAt(qPage) : 0;
  const hereSurah = started ? surahAt(qPage) : 0;
  const [query, setQuery] = useState("");
  // Searching: the field goes to the top and stays there. Below the results the page
  // keeps its length, so fewer results never pull it down again.
  const [searching, setSearching] = useState(false);
  const pageList = useRef(null);
  const field = useRef(null);
  const scrolled = useRef(0);
  const toField = () => {
    setSearching(true);
    requestAnimationFrame(() => field.current?.measureInWindow?.((x, y) => {
      const by = y - insets.top - 12;
      if (Math.abs(by) > 4) pageList.current?.scrollToOffset({ offset: Math.max(0, scrolled.current + by), animated: !WEB });
    }));
  };
  // In a browser it is already there when the keyboard comes (lift.js).
  const typing = useRef(null);
  const holdTyping = useCallback((node) => {
    typing.current?.();
    typing.current = WEB && node ? liftBeforeKeys(node, () => {
      const box = pageList.current?.getScrollableNode?.();
      const at = field.current?.getBoundingClientRect?.();
      if (box && at) box.scrollTop += at.top - insets.top - 12;
    }) : null;
  }, [insets.top]);
  const q = query.trim().toLowerCase();
  // The paras and surahs are one long list that draws only the rows near the
  // screen: an older phone never has to draw all 144 at once, neither when the
  // tab opens nor on a switch. The nine selected surahs are built once the tab
  // has settled, then only shown or hidden.
  const [built, setBuilt] = useState(false);
  useEffect(() => {
    const one = afterSettle(() => setBuilt(true), 700);
    return () => one.cancel();
  }, []);
  const pickPart = useCallback((k) => { setPart(k); if (k === "selected") setBuilt(true); }, []);
  const openPage = useCallback((page) => navigation.navigate("Mushaf", { page }), [navigation]);
  const surahs = useMemo(() => findSurahs(q), [q]);

  const today = state.habit.date === state.today.date;
  const mins = today ? Math.floor(state.habit.seconds / 60) : 0;
  const byPage = state.goalKind === "page";
  const goal = byPage ? state.pageGoal : state.readGoal;
  const got = byPage ? (today ? state.habit.pages.length : 0) : mins;
  const week = readingWeek(state);
  const metDays = week.filter((d) => d.met).length;
  const goalPct = Math.min(1, got / goal);
  const [goalSheet, setGoalSheet] = useState(false);
  const [kind, setKind] = useState(state.goalKind);
  const ofGoal = !byPage ? t("of {goal} min", { goal }) : goal === 1 ? t("of 1 page") : t("of {goal} pages", { goal });
  const ofFirst = /^\d/.test(ofGoal); // Urdu, Hindi and others say "out of 10 minutes, 7": never "7 10 minutes"
  const goalLabel = !byPage ? t("Goal: {n} min", { n: goal }) : goal === 1 ? t("Goal: 1 page") : t("Goal: {n} pages", { n: goal });
  const [progress, setProgress] = useState(false);

  const row = (id, i) => {
    const s = SURAHS[id];
    const sc = surahColors[id][night ? "night" : "day"];
    const saved = state.pages[id];
    const total = s.pages.length;
    const meta = `${t(s.note)} · ${total === 1 ? t("1 page") : t("{n} pages", { n: total })}`;
    return (
      <View key={id}>
        <PressableStill
          onPress={() => navigation.navigate("Reader", { surah: id })}
          accessibilityLabel={`${t(s.name)}. ${meta}`}
          style={[styles.row, { backgroundColor: colors.card, borderColor: sc.accent + (night ? "88" : "66") }]}
        >
          <Lux from={night ? shade(colors.card, 0.06) : "#FFFFFF"} to={night ? shade(colors.card, -0.2) : mix(colors.card, sc.tint, 0.6)} frame={sc.accent + "33"} radius={20} />
          <View style={[styles.badge, { backgroundColor: sc.tint, borderColor: sc.accent }]}>
            <Text style={[styles.badgeText, { color: sc.accent }]}>{s.number}</Text>
          </View>
          <View style={styles.flex}>
            <Text style={[styles.name, { color: colors.ink }]}>{t(s.name)}</Text>
            <FitText style={[styles.meta, { color: colors.sub }]} numberOfLines={2}>{meta}</FitText>
            <View style={styles.progRow}>
              <View style={[styles.prog, { backgroundColor: sc.accent + "26" }]}>
                <View style={[styles.progFill, { width: `${Math.round(((saved + 1) / total) * 100)}%`, backgroundColor: sc.accent }]} />
              </View>
              <Text style={[styles.progText, { color: sc.accent }]}>{saved + 1}/{total}</Text>
            </View>
          </View>
          <Text style={[styles.arabic, { color: sc.accent }]}>{s.arabic}</Text>
        </PressableStill>
      </View>
    );
  };

  const read = state.quran.read;
  const favs = state.favQuran;
  const onFav = useCallback((id) => update((st) => toggleFavQuran(st, id)), [update]);
  // The first favourites are part of the page; with many of them the rest are drawn
  // like the long lists, only near the screen.
  const favRows = useMemo(() => favs.slice(FAVS_AT_ONCE).map((k) => (k[0] === "p" ? JUZ[Number(k.slice(1)) - 1] : SURAHS_BY_N[Number(k.slice(1))])), [favs]);
  const rows = part === "full" ? (list === "juz" ? JUZ : surahs) : built ? favRows : NONE;
  const renderRow = ({ item }) => (
    <View style={[styles.item, { width: w }]}>{item.place === undefined ? paraRow(item) : surahRow(item)}</View>
  );
  const surahRow = (item) => (
      <SurahRow x={item} tone={tone} here={item.n === hereSurah} done={countRead(read, ...surahPages(item.n))} of={surahPages(item.n)[1] - surahPages(item.n)[0] + 1}
        page={item.n === hereSurah ? qPage : SURAH_START[item.n - 1]} onOpen={openPage} fav={favs.includes(`s${item.n}`)} onFav={onFav} />
  );
  const paraRow = (j) => {
    const [a, b] = paraPages(j.n);
    const here = j.n === hereJuz;
    return (
      <ParaRow j={j} arabic={j.arabic} tone={tone} here={here} pages={b - a + 1}
        done={countRead(read, a, b)}
        from={t("From {name}", { name: placeLabel(j.surah, j.ayah) })}
        page={here ? qPage : JUZ_START[j.n - 1]} onOpen={openPage} fav={favs.includes(`p${j.n}`)} onFav={onFav} />
    );
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <Ornament color={colors.pattern} opacity={colors.patternOpacity} />
      <FlatList
        ref={pageList}
        onScroll={(e) => { scrolled.current = e.nativeEvent.contentOffset.y; }}
        scrollEventThrottle={16}
        keyboardDismissMode={DISMISS}
        data={rows}
        keyExtractor={keyOf}
        renderItem={renderRow}
        extraData={`${JSON.stringify(read)}|${favs}|${qPage}|${night}|${getLang()}|${w}`}
        initialNumToRender={2}
        maxToRenderPerBatch={q ? 10 : 3}
        updateCellsBatchingPeriod={40}
        windowSize={7}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE + insets.bottom }}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={part === "full" && list === "surah" && (searching || q) ? (
          <View style={{ minHeight: height }}>
            {surahs.length === 0 ? <Text style={[styles.meta, { color: colors.sub, textAlign: "center", marginTop: 10 }]}>{t("No surah matches “{q}”.", { q: query })}</Text> : null}
          </View>
        ) : built ? (
          <View style={[styles.item, { width: w }]}>
            <Shown on={part === "selected"}>
              <View style={styles.listGap}>
                <Group title={t("Daily")} sub={t("Surahs many people read every day, each at its own time.")} colors={colors} />
                {DAILY_IDS.map(row)}
                <Group title={t("For expecting mothers")} sub={t("Surahs many mothers like to read. Read any of them, on any day.")} colors={colors} top />
                {MOTHER_IDS.map((id, i) => row(id, i + 2))}
              </View>
            </Shown>
          </View>
        ) : null}
        ListHeaderComponent={(
      <View style={{ alignItems: "center", paddingBottom: 10 }}>
        <View style={{ width, height: bandH }}>
          <HeaderBand width={width} height={bandH} color={colors.band} bg={colors.bg} photo={quranHeader(night)} />
          <LinearGradient pointerEvents="none" colors={["rgba(233,200,119,0.12)", "rgba(233,200,119,0)"]} start={{ x: 0, y: 0 }} end={{ x: 0.8, y: 0.9 }} style={[StyleSheet.absoluteFill, { height: bandH - 24 }]} />
          <View pointerEvents="none" style={[styles.ornament, { top: bandH - 52, width: w - 40, alignSelf: "center" }]}>
            <View style={styles.ornLine} />
            <Svg width={18} height={18} viewBox="0 0 18 18"><Path d="M9 1l2.2 5.8L17 9l-5.8 2.2L9 17l-2.2-5.8L1 9l5.8-2.2z" fill={gold.bright} /></Svg>
            <View style={styles.ornLine} />
          </View>
          <View style={[styles.header, { paddingTop: insets.top + 18, width: w, alignSelf: "center" }]}>
            <Text style={styles.title} accessibilityRole="header">{t("Quran")}</Text>
            <Text style={styles.titleAr}>اَلْقُرْاٰنُ الْكَرِيْمُ</Text>
          </View>
        </View>
        <View style={{ width: w, paddingHorizontal: 20, gap: 10, marginTop: 8 }}>
          <View
            style={[styles.goalCard, { backgroundColor: colors.card, borderColor: goalPct >= 1 ? gold.base : colors.cardBorder }]}
            accessible
            accessibilityLabel={byPage ? `${t("Today's reading")}: ${got} ${goal === 1 ? t("of 1 page") : t("of {goal} pages", { goal })}. ${metDays}/7 ${t("days met")}` : t("Today {n} of {goal} minutes read. Goal met on {d} of the last 7 days.", { n: mins, goal, d: metDays })}
          >
            <CardPhoto photo={tilePhoto("qgoal", night)} color={colors.card} radius={22} />
            <View style={styles.goalTop}>
              <View style={styles.flex}>
                <Text style={[styles.group, { color: colors.goldText }]}>{t("Today's reading")}</Text>
                <Text style={[styles.goalBig, { color: colors.ink }]}>
                  {ofFirst ? null : got}<Text style={[styles.goalOf, { color: colors.sub }]}>{ofFirst ? `${ofGoal} ` : ` ${ofGoal}`}</Text>{ofFirst ? got : null}
                </Text>
              </View>
              <PressableStill onPress={() => { setKind(state.goalKind); setGoalSheet(true); }} accessibilityLabel={`${goalLabel}. ${t("Tap to change")}`} style={[styles.goalBtn, { borderColor: gold.base, backgroundColor: colors.card + "EB" }]}>
                <Text style={[styles.goalBtnText, { color: colors.ink }]}>{goalLabel}</Text>
              </PressableStill>
            </View>
            <View style={[styles.goalTrack, { backgroundColor: colors.track }]}>
              <View style={[styles.goalFill, { width: `${Math.round(goalPct * 100)}%` }]} />
            </View>
            <Text style={[styles.meta, { color: colors.sub }]}>
              {goalPct >= 1 ? t("Goal done for today, MashaAllah.") : !byPage ? t("{n} more min to reach today's goal.", { n: goal - got }) : goal - got === 1 ? t("1 more page to reach today's goal.") : t("{n} more pages to reach today's goal.", { n: goal - got })} {byPage ? t("Pages count by themselves as you read.") : t("Time counts while a surah is open.")}
            </Text>
            <View style={styles.week}>
              {week.map((d) => {
                const h = Math.max(4, Math.min(1, (byPage ? d.pages : d.minutes) / goal) * 34);
                const dayName = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(`${d.date}T12:00:00`).getDay()];
                const label = getLang() === "en" ? dayName[0] : t(dayName);
                return (
                  <View key={d.date} style={styles.weekDay}>
                    <View style={[styles.weekBarBox]}>
                      <View style={[styles.weekBar, { height: h, backgroundColor: d.met ? gold.base : colors.track }]} />
                    </View>
                    <Text style={[styles.weekLabel, { color: colors.sub }]}>{label}</Text>
                  </View>
                );
              })}
              <View style={[styles.weekSum, { backgroundColor: colors.card + "E6" }]}>
                <Text style={[styles.goalBtnText, { color: colors.ink }]}>{metDays}/7</Text>
                <Text style={[styles.weekLabel, { color: colors.sub }]}>{t("days met")}</Text>
              </View>
            </View>
          </View>
          <Segment
            value={part}
            onChange={pickPart}
            options={[["full", t("Full Quran")], ["selected", t("Favourites")]]}
            colors={colors}
            night={night}
          />
          <Shown on={part === "selected"}>
            {built ? (
              <View style={styles.listGap}>
                <Group title={t("Your favourites")} sub={favs.length ? null : t("Tap the star on any para or surah to keep it here.")} colors={colors} />
                {favs.slice(0, FAVS_AT_ONCE).map((k) => {
                  const n = Number(k.slice(1));
                  return <View key={k}>{k[0] === "p" ? paraRow(JUZ[n - 1]) : surahRow(SURAHS_BY_N[n])}</View>;
                })}
              </View>
            ) : null}
          </Shown>
          <Shown on={part === "full"}>
            <View style={styles.listGap}>
              <QuranContinue state={state} night={night} onOpen={openPage} onManage={() => setProgress(true)} onAgain={() => update(countKhatam)} />
              <Segment value={list} onChange={setList} options={[["juz", t("Para")], ["surah", t("Surah")]]} colors={colors} night={night} small />
              {list === "surah" ? (
                <View ref={field} collapsable={false}>
                  <TextInput
                    ref={holdTyping}
                    value={query}
                    onChangeText={(v) => setQuery(v.slice(0, 30))}
                    onFocus={toField}
                    onBlur={() => setSearching(false)}
                    placeholder={t("Search by name, meaning or number")}
                    placeholderTextColor={colors.sub}
                    style={[styles.search, { color: colors.ink, borderColor: searching ? gold.base : colors.cardBorder, backgroundColor: colors.card }]}
                    accessibilityLabel={t("Search surahs")}
                    autoCorrect={false}
                    returnKeyType="search"
                  />
                  {query ? (
                    <PressableScale onPress={() => setQuery("")} style={styles.clear} accessibilityLabel={t("Cancel")}>
                      <Text style={[styles.clearText, { color: colors.goldText }]}>×</Text>
                    </PressableScale>
                  ) : null}
                </View>
              ) : null}
            </View>
          </Shown>
        </View>
      </View>
        )}
      />
      <ProgressSheet visible={progress} onClose={() => setProgress(false)} read={read} update={update} onOpen={openPage} start={hereJuz} />
      <Sheet tone="mushaf" visible={goalSheet} onClose={() => setGoalSheet(false)} title={t("Daily reading goal")} subtitle={t("How much Quran a day?")}>
        <View style={styles.kinds}>
          {[["min", t("Minutes")], ["page", t("Pages")]].map(([k, label]) => (
            <PressableScale key={k} accessibilityRole="tab" accessibilityState={{ selected: kind === k }} accessibilityLabel={label} onPress={() => setKind(k)} style={[styles.kind, kind === k && { backgroundColor: "#F4DFA6" }]}>
              <FitText style={[styles.kindText, kind === k && { color: "#3A0E17" }]} numberOfLines={1}>{label}</FitText>
            </PressableScale>
          ))}
        </View>
        <View style={styles.goalGrid}>
          {kind === "page" ? PAGE_GOALS.map((n) => {
            const on = byPage && goal === n;
            const unit = n === 1 ? t("page") : n === 14 ? t("half para") : n === 28 ? t("1 para") : t("pages");
            return (
              <PressableScale key={`p${n}`} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`${n} ${unit}`} onPress={() => { update((st) => setPageGoal(st, n)); setGoalSheet(false); }} style={[styles.goalChip, on && styles.goalChipOn]}>
                <Text style={[styles.goalChipNum, on && { color: "#0B2230" }]}>{n}</Text>
                <FitText style={[styles.goalChipUnit, on && { color: "#0B2230" }]} numberOfLines={1} minimumFontScale={0.6}>{unit}</FitText>
              </PressableScale>
            );
          }) : READ_GOALS.map((m) => (
            <PressableScale
              key={m}
              accessibilityRole="radio"
              accessibilityState={{ checked: !byPage && goal === m }}
              accessibilityLabel={t("{m} min", { m })}
              onPress={() => {
                update((st) => setReadGoal(st, m));
                setGoalSheet(false);
              }}
              style={[styles.goalChip, !byPage && goal === m && styles.goalChipOn]}
            >
              <Text style={[styles.goalChipNum, !byPage && goal === m && { color: "#0B2230" }]}>{m}</Text>
              <Text style={[styles.goalChipUnit, !byPage && goal === m && { color: "#0B2230" }]}>{t("min")}</Text>
            </PressableScale>
          ))}
        </View>
        {kind === "page" ? <Text style={[styles.sheetText, { marginBottom: 8 }]}>{t("Pages count by themselves as you read.")} {pace(byPage ? goal : 4)}</Text> : null}
        <Text style={styles.sheetText}>{t("Start small and keep it every day. “The most beloved deeds to Allah are the most consistent, even if small.” (Bukhari 6464)")}</Text>
      </Sheet>
    </View>
  );
}

// Where a number of pages a day leads: 28 pages to a para, 847 in the whole Quran.
const pace = (n) => (n >= 28 ? t("One para a day, the whole Quran in about {b} days.", { b: Math.ceil(847 / n) }) : t("{n} a day: one para in about {a} days, the whole Quran in about {b} days.", { n, a: Math.ceil(28 / n), b: Math.ceil(847 / n) }));

// The name of a part of the list, and a line on what it holds.
function Group({ title, sub, colors, top }) {
  return (
    <View style={top ? styles.groupTop : null}>
      <Text style={[styles.group, { color: colors.goldText }]} accessibilityRole="header">{title}</Text>
      {sub ? <Text style={[styles.meta, { color: colors.sub }]}>{sub}</Text> : null}
    </View>
  );
}

// Two choices with a gold pill that glides to the one you tap, at once, on the
// UI thread, before the list below even changes.
function Segment({ value, onChange, options, colors, small }) {
  const [w, setW] = useState(0);
  const idx = Math.max(0, options.findIndex(([k]) => k === value));
  const x = useSharedValue(idx);
  useEffect(() => {
    x.value = withTiming(idx, { duration: 320, easing: EASE });
  }, [idx]);
  const cell = w > 0 ? (w - 8 - 4 * (options.length - 1)) / options.length : 0;
  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * (cell + 4) }] }));
  return (
    <View
      style={[styles.segment, { backgroundColor: colors.track }, small && { alignSelf: "stretch" }]}
      accessibilityRole="tablist"
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
    >
      {cell > 0 ? <Animated.View pointerEvents="none" style={[styles.segPill, { width: cell, backgroundColor: colors.accent }, pill]} /> : null}
      {options.map(([k, label]) => (
        <PressableScale
          key={k}
          onPress={() => onChange(k)}
          accessibilityRole="tab"
          accessibilityState={{ selected: value === k }}
          style={[styles.segBtn, small && { minHeight: 36 }, cell === 0 && value === k && { backgroundColor: colors.accent }]}
        >
          <Text style={[styles.segText, { color: value === k ? colors.accentInk || "#F2E3B8" : colors.sub }]}>{label}</Text>
        </PressableScale>
      ))}
    </View>
  );
}

// Keeps its children built but out of sight when off; when it comes on, it
// fades in and drifts up a few points, gently.
function Shown({ on, children }) {
  const o = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    o.value = on ? 0 : o.value;
    if (on) o.value = withTiming(1, { duration: 280, easing: EASE });
  }, [on]);
  const fade = useAnimatedStyle(() => ({ opacity: o.value, transform: [{ translateY: (1 - o.value) * 8 }] }));
  return <Animated.View style={[!on && styles.hidden, fade]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  ornament: { position: "absolute", flexDirection: "row", alignItems: "center", gap: 10, opacity: 0.85 },
  ornLine: { flex: 1, height: 1, backgroundColor: "rgba(233,200,119,0.55)" },
  header: { paddingHorizontal: 20, flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" },
  title: { fontFamily: fonts.display, fontSize: 34, color: "#F7F3E8" },
  titleAr: { fontFamily: fonts.quran, fontSize: 24, lineHeight: 60, color: "#F6DE9A", textShadowColor: "rgba(0,0,0,0.75)", textShadowRadius: 8, textShadowOffset: { width: 0, height: 1 } },
  group: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase" },
  groupTop: { marginTop: 12 },
  row: { overflow: "hidden", minHeight: 76, borderRadius: 20, borderWidth: 1.2, paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 14 },
  badge: { width: 46, height: 46, borderRadius: 14, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  badgeText: { fontFamily: fonts.quran, fontSize: 17, lineHeight: 43 },
  name: { fontFamily: fonts.display, fontSize: 19 },
  meta: { fontFamily: fonts.body, fontSize: 12, marginTop: 2 },
  arabic: { fontFamily: fonts.quran, fontSize: 21, lineHeight: 53 },
  goalCard: { borderRadius: 22, borderWidth: 1.2, padding: 16, gap: 10, overflow: "hidden" },
  goalTop: { flexDirection: "row", alignItems: "center", gap: 10 },
  goalBig: { fontFamily: fonts.display, fontSize: 32, lineHeight: 36 },
  goalOf: { fontFamily: fonts.display, fontSize: 18 },
  goalBtn: { height: 38, paddingHorizontal: 14, borderRadius: 19, borderWidth: 1, justifyContent: "center" },
  goalBtnText: { fontFamily: fonts.bodySemi, fontSize: 12.5 },
  goalTrack: { height: 8, borderRadius: 4, overflow: "hidden" },
  goalFill: { height: "100%", borderRadius: 4, backgroundColor: gold.base },
  week: { flexDirection: "row", alignItems: "flex-end", gap: 6, marginTop: 2 },
  weekDay: { flex: 1, alignItems: "center", gap: 4 },
  weekBarBox: { height: 34, justifyContent: "flex-end", width: "100%", alignItems: "center" },
  weekBar: { width: 14, borderRadius: 4 },
  weekLabel: { fontFamily: fonts.body, fontSize: 10.5 },
  weekSum: { alignItems: "center", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  kinds: { flexDirection: "row", gap: 4, padding: 4, borderRadius: 18, backgroundColor: "rgba(0,0,0,0.28)", marginBottom: 14 },
  kind: { flex: 1, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  kindText: { fontFamily: fonts.bodyBold, fontSize: 14, color: "#EBD9C4" },
  goalGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, justifyContent: "center", marginBottom: 14 },
  goalChip: { width: 92, height: 74, borderRadius: 18, borderWidth: 1, borderColor: "rgba(201,162,77,0.5)", alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.06)" },
  goalChipOn: { backgroundColor: "#E9C877", borderColor: "#E9C877" },
  goalChipNum: { fontFamily: fonts.display, fontSize: 28, color: "#F7F3E8" },
  goalChipUnit: { fontFamily: fonts.bodySemi, fontSize: 11, color: "#E8D6B0" },
  progRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 },
  prog: { flex: 1, height: 5, borderRadius: 3, overflow: "hidden", flexDirection: "row-reverse" },
  progFill: { height: "100%", borderRadius: 3 },
  progText: { fontFamily: fonts.bodySemi, fontSize: 11, minWidth: 34, textAlign: "right" },
  segment: { flexDirection: "row", padding: 4, borderRadius: 16, gap: 4 },
  segPill: { position: "absolute", top: 4, bottom: 4, left: 4, borderRadius: 12 },
  listGap: { gap: 10 },
  item: { alignSelf: "center", paddingHorizontal: 20, paddingBottom: 10 },
  hidden: { display: "none" },
  segBtn: { flex: 1, minHeight: 42, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  segText: { fontFamily: fonts.bodySemi, fontSize: 13, textAlign: "center" },
  soonCard: { borderRadius: 22, borderWidth: 1, padding: 18, gap: 6 },
  soonOver: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase", color: gold.soft },
  soonTitle: { fontFamily: fonts.display, fontSize: 24, color: "#F7F3E8" },
  soonBody: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: "#E8D6B0" },
  clear: { position: "absolute", right: 2, top: 1, width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  clearText: { fontFamily: fonts.bodySemi, fontSize: 24, lineHeight: 28 },
  search: { outlineWidth: 0, paddingRight: 44, height: 46, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, fontFamily: fonts.bodyMedium, fontSize: 16 },
  qRow: { minHeight: 64, borderRadius: 18, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10, flexDirection: "row", alignItems: "center", gap: 12 },
  num: { width: 38, height: 38, borderRadius: 12, borderWidth: 1, alignItems: "center", justifyContent: "center", transform: [{ rotate: "45deg" }] },
  numText: { fontFamily: fonts.bodyBold, fontSize: 13, transform: [{ rotate: "-45deg" }] },
  qName: { fontFamily: fonts.display, fontSize: 18 },
  qArabic: { fontFamily: fonts.quran, fontSize: 19, lineHeight: 48 },
  sheetText: { fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: "#E8D6B0", marginBottom: 14 },
  sheetBtn: { height: 48, borderRadius: 16, backgroundColor: gold.base, alignItems: "center", justifyContent: "center", marginBottom: 6 },
  sheetBtnText: { fontFamily: fonts.bodyBold, fontSize: 15, color: "#0B2230" },
});
