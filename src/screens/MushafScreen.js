import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppState as RNAppState, StyleSheet, View, useWindowDimensions } from "react-native";
import Text from "../components/Text";
import { afterSettle } from "../afterSettle";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { GestureDetector } from "react-native-gesture-handler";
import CurlPage from "../components/CurlPage";
import { pageWindow, usePageTurn } from "../components/usePageTurn";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useApp } from "../state/AppState";
import { addReading, keepSitting, markPagesRead, markParaRead, openQuranPage } from "../state/logic";
import { FIRST_READ_PAGE, JUZ_START, MUSHAF_TOTAL, isGuidePage, juzAt, pageNo, surahsOn } from "../data/mushaf";
import { STAY_MS, paraPages, paraPart, turnedOn } from "../quranRead";
import { PageCells } from "../components/QuranProgress";
import { JUZ, SURAH_LIST } from "../data/quran";
import { ramadanPhase } from "../ramadan";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { Ornament } from "../components/Pattern";
import PressableScale from "../components/PressableScale";
import { BackIcon } from "../components/Icons";
import FitText from "../components/FitText";
import QuranIndex from "../components/QuranIndex";
import { pageSource } from "../data/mushafSource";
import { MushafLoader } from "../components/Loader";
import { LOADER_MIN_MS } from "../welcome";
import { isRTL, t } from "../i18n";
import { onceGone } from "../later";
import { paraLabel, surahLabel } from "../i18n/names";

const PAGE_RATIO = 720 / 1057; // width / height of the page scans
export const PAGE_WAIT_MAX_MS = 6000; // the longest the loader waits for a page picture
const PAPER = "#FBF5E6"; // warm paper under the scan, never a bare white sheet

// The full Quran, page by page, right to left like a printed mushaf.
// Pages turn with the same paper curl as the surah reader; only the page in
// view and its neighbours are drawn, so turning stays instant. Its place is kept apart
// from the single surahs, so opening Yaseen never moves your Quran page.
export default function MushafScreen({ route, navigation }) {
  const { state, update, night } = useApp();
  const insets = useSafeAreaInsets();
  const { width: sw, height: sh } = useWindowDimensions();

  const fresh = state.quran.page === 0 && !(state.quran.history || []).length;
  const startPage = clampPage(Number.isInteger(route.params?.page) ? route.params.page : fresh ? FIRST_READ_PAGE : state.quran.page);
  const [cur, setCur] = useState(startPage);
  // The pages are drawn only once the opening slide has finished, behind a
  // loader, so opening the Quran never stutters.
  const [mounted, setMounted] = useState(false);
  const [minShown, setMinShown] = useState(false);
  useEffect(() => {
    const task = afterSettle(() => setMounted(true));
    const id = setTimeout(() => setMinShown(true), LOADER_MIN_MS);
    return () => {
      task.cancel();
      clearTimeout(id);
    };
  }, []);
  // The loader stays up until the page you asked for has really been drawn,
  // so a para never opens on a blank white sheet. A page that never reports
  // (a broken file) lets the loader go after a few seconds anyway.
  const loaded = useRef(new Set());
  const [waitFor, setWaitFor] = useState(startPage);
  const onPageLoad = useCallback((i) => {
    loaded.current.add(i);
    // one more frame, so the decoded picture is on screen before the loader fades
    requestAnimationFrame(() => setWaitFor((w) => (w === i ? null : w)));
  }, []);
  useEffect(() => {
    if (waitFor === null) return undefined;
    const id = setTimeout(() => setWaitFor(null), PAGE_WAIT_MAX_MS);
    return () => clearTimeout(id);
  }, [waitFor]);
  const [chrome, setChrome] = useState(true);
  const [index, setIndex] = useState(null); // "surah" | "juz" | null
  const sitting = useRef([Date.now(), startPage]); // when it began, and on which page
  const curRef = useRef(startPage);

  // The biggest page that fits between the bars.
  // The page fits exactly between the top bar and the bottom panel. Their
  // real heights are measured (text size, language and phone all change
  // them); until then a safe guess keeps the page clear of both.
  const [bars, setBars] = useState({ top: insets.top + 74, bot: insets.bottom + 150 });
  const measure = (key) => (e) => {
    const h = Math.ceil(e.nativeEvent.layout.height);
    setBars((b) => (Math.abs(b[key] - h) > 1 ? { ...b, [key]: h } : b));
  };
  const topH = bars.top;
  const botH = bars.bot;
  const availH = sh - topH - botH - 16;
  const pageW = Math.floor(Math.max(120, Math.min(sw - 16, availH * PAGE_RATIO, 900)));
  const pageH = Math.floor(pageW / PAGE_RATIO);

  // Save the page (a short moment after turning stops) and tick a para read in Ramadan.
  useEffect(() => {
    curRef.current = cur;
    const id = setTimeout(() => {
      update((s) => {
        // The place and its line in "Recently read" are kept as you go, so the
        // Quran tab behind is already right when you come back to it.
        const [at, a] = sitting.current;
        return keepSitting(openQuranPage(s, cur), at, a, cur);
      });
    }, 350);
    return () => clearTimeout(id);
  }, [cur, update]);

  // A page counts as read when you swipe on from it, or have stayed on it a while. In Ramadan a para whose pages are all read is ticked by itself.
  const countPage = useCallback((p) => {
    update((s) => {
      const next = markPagesRead(s, p);
      if (next === s) return s;
      const j = juzAt(p);
      const r = ramadanPhase(new Date(), s.hijriOffset || 0);
      return r.phase === "ramadan" && paraPart(next.quran.read, j).share === 1 ? markParaRead(next, r.year, j, r.day) : next;
    });
  }, [update]);
  const seen = useRef([startPage, false]); // the page in front, and whether it came into view
  const drawn = mounted && minShown && waitFor === null;
  useEffect(() => {
    const [was, shown] = seen.current;
    if (shown && turnedOn(was, cur)) countPage(was);
    seen.current = [cur, drawn];
    if (!drawn) return undefined;
    const id = setTimeout(() => RNAppState.currentState !== "background" && countPage(cur), STAY_MS);
    return () => clearTimeout(id);
  }, [cur, drawn, countPage]);

  // Reading time while this screen is open.
  useEffect(() => {
    let active = RNAppState.currentState === "active";
    let pending = 0;
    const sub = RNAppState.addEventListener("change", (st) => {
      active = st === "active";
    });
    const tickId = setInterval(() => {
      if (!active) return;
      pending += 5;
      if (pending >= 60) {
        const n = pending;
        pending = 0;
        update((s) => addReading(s, n));
      }
    }, 5000);
    return () => {
      clearInterval(tickId);
      sub.remove();
      const end = curRef.current;
      const [at, start] = sitting.current;
      onceGone(() => update((s) => keepSitting(openQuranPage(pending > 0 ? addReading(s, pending) : s, end), at, start, end)));
    };
  }, [update]);

  const toggleChrome = useCallback(() => setChrome((c) => !c), []);
  const turn = usePageTurn({ total: MUSHAF_TOTAL, initial: startPage, setCur, pageW, pageH, onMiddleTap: toggleChrome });
  const window = useMemo(() => pageWindow(cur, MUSHAF_TOTAL), [cur]);

  // A jump (index, para button) starts a new sitting in "Recently read".
  const goTo = useCallback(
    (p) => {
      const target = clampPage(p);
      const was = curRef.current;
      if (Math.abs(target - was) > 1) sitting.current = [Date.now(), target];
      seen.current = [was, false]; // a jump is not a page read
      if (!loaded.current.has(target)) setWaitFor(target);
      turn.goTo(target);
    },
    [turn.goTo]
  );

  const surahs = surahsOn(cur);
  const juz = juzAt(cur);
  const inPara = paraPart(state.quran.read, juz);
  const ink = night ? "#F4E9D3" : "#3E0D16";
  const sub = night ? "#CDB892" : "#6E5A3E";
  const surahLine = isGuidePage(cur) ? t("Tajweed colour guide") : surahs.map((n) => surahLabel(n)).join(" · ");
  const arabicLine = isGuidePage(cur) ? "قَوَاعِدُ ٱلتَّجْوِيد" : surahs.map((n) => SURAH_LIST[n - 1].arabic).join(" · ");

  return (
    <View style={[styles.flex, { backgroundColor: night ? "#150809" : "#F3E8D2" }]}>
      <StatusBar style={night ? "light" : "dark"} />
      <Ornament color={night ? "#C9A24D" : "#B8893E"} opacity={night ? 0.1 : 0.16} />
      <View style={[styles.stage, { paddingTop: topH + 4, paddingBottom: botH + 4 }]}>
        <GestureDetector gesture={turn.gestures}>
          <Animated.View
            accessible
            accessibilityLabel={`${t("Page {n}", { n: pageNo(cur) })}. ${t("Swipe right for the next page.")} ${t("Tap to show or hide the controls")}`}
            style={[{ width: pageW + 6, height: pageH + 6 }, turn.zoomStyle]}
          >
            <View style={[styles.stack, { width: pageW, height: pageH, left: 6, top: 6, backgroundColor: night ? "#3A2A22" : "#E9DCC0", borderColor: gold.base + "55" }]} />
            <View style={[styles.stack, { width: pageW, height: pageH, left: 3, top: 3, backgroundColor: night ? "#4A372C" : "#F1E6CE", borderColor: gold.base + "77" }]} />
            {mounted && window.map((i) => (
              <CurlPage key={i} index={i} current={i === cur} z={MUSHAF_TOTAL - i} pos={turn.pos} width={pageW} height={pageH}
                accent={night ? "#8A6A2B" : "#B8893E"} paper={PAPER} back={night ? "#D9CFB8" : "#EFE6CF"}>
                <PageImage index={i} width={pageW} height={pageH} onReady={onPageLoad} />
                {night ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.nightVeil]} /> : null}
              </CurlPage>
            ))}
          </Animated.View>
        </GestureDetector>
      </View>

      {chrome ? (
        <Animated.View entering={FadeIn.duration(160)} exiting={FadeOut.duration(140)} pointerEvents="box-none" style={StyleSheet.absoluteFill}>
          <LinearGradient colors={night ? ["#2A0C12", "#2A0C12E6", "#2A0C1200"] : ["#4A0F1A", "#4A0F1AEE", "#4A0F1A00"]} style={[styles.top, { paddingTop: insets.top + 6 }]}>
            <View style={styles.topMeasure} onLayout={measure("top")} pointerEvents="none" />
            <PressableScale onPress={() => navigation.goBack()} accessibilityLabel={t("Back")} style={styles.round}>
              <BackIcon color={gold.soft} />
            </PressableScale>
            <View style={styles.titleBox}>
              {isRTL() && !isGuidePage(cur) ? null : <FitText style={styles.titleAr} numberOfLines={1}>{arabicLine}</FitText>}
              <FitText style={styles.title} numberOfLines={1} accessibilityRole="header">{surahLine}</FitText>
            </View>
            <PressableScale onPress={() => setIndex("juz")} accessibilityLabel={`${t("Juz {n}", { n: juz })}. ${t("Choose a para")}`} style={styles.juzChip}>
              <Text style={styles.juzSmall}>{t("Para")}</Text>
              <Text style={styles.juzBig}>{juz}</Text>
            </PressableScale>
          </LinearGradient>

          <View onLayout={measure("bot")} style={[styles.bottom, { paddingBottom: insets.bottom + 10, width: Math.min(sw - 20, 640) }]}>
            <View style={[styles.panel, { backgroundColor: night ? "rgba(34,16,18,0.94)" : "rgba(255,251,240,0.96)", borderColor: gold.base + "88" }]}>
              <View style={styles.row}>
                <PressableScale onPress={() => setIndex("surah")} accessibilityLabel={t("Choose a surah")} style={[styles.btn, { borderColor: gold.base + "99" }]}>
                  <Text style={[styles.btnText, { color: ink }]}>{t("Surah")}</Text>
                </PressableScale>
                <View style={styles.mid}>
                  <Text style={[styles.pageNo, { color: ink }]}>{pageNo(cur)}</Text>
                  <Text style={[styles.pageOf, { color: sub }]}>{t("Page {n} of {m}", { n: pageNo(cur), m: pageNo(MUSHAF_TOTAL - 1) })}</Text>
                </View>
                <PressableScale onPress={() => setIndex("juz")} accessibilityLabel={t("Choose a para")} style={[styles.btn, { borderColor: gold.base + "99" }]}>
                  <Text style={[styles.btnText, { color: ink }]}>{t("Para")}</Text>
                </PressableScale>
              </View>
              {/* Every page of this para, right to left: gold once read, a ring where you are. */}
              <PageCells read={state.quran.read} range={paraPages(juz)} here={cur} night={night} />
              <FitText style={[styles.hint, { color: sub }]} numberOfLines={1} minimumFontScale={0.7}>{`${t("Para {n}", { n: juz })}: ${t("{n} of {m} pages read", { n: inPara.done, m: inPara.of })}`}</FitText>
            </View>
          </View>
        </Animated.View>
      ) : null}

      <QuranIndex
        mode={index}
        onClose={() => setIndex(null)}
        current={cur}
        onPick={(p) => {
          setIndex(null);
          goTo(p);
        }}
      />

      {!(mounted && minShown) || waitFor !== null ? <OpeningCard page={waitFor ?? startPage} night={night} /> : null}
    </View>
  );
}

// The loader while the Quran opens, naming where it opens: the surah in
// Arabic and English, the para and the page.
function OpeningCard({ page, night }) {
  const list = surahsOn(page);
  const n = list.length ? list[list.length - 1] : 1;
  const s = SURAH_LIST[n - 1];
  const j = juzAt(page);
  const atPara = JUZ_START[j - 1] === page;
  return (
    <MushafLoader night={night}
      arabic={atPara ? JUZ[j - 1].arabic : s.arabic}
      title={isRTL() ? t(atPara ? "Para {n}" : "Surah", { n: j }) : atPara ? `${t("Para {n}", { n: j })} · ${paraLabel(j)}` : surahLabel(s.n)}
      facts={[[t("Para"), String(j)], [t("Page"), String(pageNo(page))], [t("Surah"), String(n)]]} />
  );
}

// One page's picture. On phones each page is its own file; the web preview packs
// ten to a picture and shows the right tenth.
// It tells the screen once its picture has loaded (or failed), so the loader knows when to go.
const PageImage = React.memo(function PageImage({ index, width, height, onReady }) {
  const { source, slot, count } = pageSource(index);
  const done = onReady ? () => onReady(index) : undefined;
  if (count === 1) {
    return <Image source={source} style={StyleSheet.absoluteFill} contentFit="fill" transition={0} cachePolicy="memory" recyclingKey={String(index)} draggable={false} onLoad={done} onError={done} />;
  }
  return <Image source={source} style={{ position: "absolute", left: 0, top: -slot * height, width, height: height * count }} contentFit="fill" transition={0} cachePolicy="memory" draggable={false} onLoad={done} onError={done} />;
});

export const clampPage = (p) => Math.max(0, Math.min(MUSHAF_TOTAL - 1, Number.isInteger(p) ? p : 0));

const styles = StyleSheet.create({
  flex: { flex: 1 },
  stage: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0, alignItems: "center", justifyContent: "center" },
  stack: { position: "absolute", borderRadius: 8, borderWidth: 1 },
  page: { borderRadius: 6, overflow: "hidden", borderWidth: 1, backgroundColor: "#FFFFFF", shadowColor: "#3E0D16", shadowOpacity: 0.18, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  nightVeil: { backgroundColor: "rgba(40,22,10,0.16)" },
  topMeasure: { position: "absolute", left: 0, right: 0, top: 0, bottom: 12 },
  top: { position: "absolute", left: 0, right: 0, top: 0, flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingBottom: 18, gap: 10 },
  round: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: "rgba(233,200,119,0.6)", alignItems: "center", justifyContent: "center" },
  titleBox: { flex: 1, alignItems: "center" },
  titleAr: { fontFamily: fonts.quran, fontSize: 19, lineHeight: 48, color: "#F2E3B8", textAlign: "center" },
  title: { fontFamily: fonts.display, fontSize: 16, lineHeight: 19, color: "#F7EEDB", textAlign: "center" },
  juzChip: { width: 48, height: 48, borderRadius: 24, borderWidth: 1.2, borderColor: "#E9C877", alignItems: "center", justifyContent: "center", backgroundColor: "rgba(233,200,119,0.12)" },
  juzSmall: { fontFamily: fonts.bodySemi, fontSize: 9, color: "#E9C877", letterSpacing: 0.6, textAlign: "center" },
  juzBig: { fontFamily: fonts.display, fontSize: 19, lineHeight: 21, color: "#F7EEDB", textAlign: "center" },
  bottom: { position: "absolute", bottom: 0, alignSelf: "center" },
  panel: { borderRadius: 22, borderWidth: 1, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 10, gap: 8 },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  btn: { minWidth: 76, height: 40, paddingHorizontal: 12, borderRadius: 20, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  btnText: { fontFamily: fonts.bodySemi, fontSize: 13.5, textAlign: "center" },
  mid: { flex: 1, alignItems: "center" },
  pageNo: { fontFamily: fonts.display, fontSize: 24, lineHeight: 26 },
  pageOf: { fontFamily: fonts.body, fontSize: 11.5, textAlign: "center" },
  hint: { fontFamily: fonts.body, fontSize: 11, textAlign: "center" },
});
