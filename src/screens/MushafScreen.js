import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppState as RNAppState, FlatList, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useApp } from "../state/AppState";
import { addQuranSitting, addReading, markParaRead, openQuranPage } from "../state/logic";
import { FIRST_READ_PAGE, JUZ_START, MUSHAF_TOTAL, isGuidePage, juzAt, juzRange, pageNo, surahsOn } from "../data/mushaf";
import { JUZ, SURAH_LIST } from "../data/quran";
import { ramadanPhase } from "../ramadan";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { StarPattern } from "../components/Pattern";
import PressableScale from "../components/PressableScale";
import { BackIcon } from "../components/Icons";
import FitText from "../components/FitText";
import QuranIndex from "../components/QuranIndex";
import { pageSource } from "../data/mushafSource";
import { t } from "../i18n";

const PAGE_RATIO = 720 / 1057; // width / height of the page scans

// The full Quran, page by page, right to left like a printed mushaf.
// Pages are a paged list: only the page in view and its neighbours are
// drawn, so turning stays instant on any phone. Its place is kept apart
// from the single surahs, so opening Yaseen never moves your Quran page.
export default function MushafScreen({ route, navigation }) {
  const { state, update, night } = useApp();
  const insets = useSafeAreaInsets();
  const { width: sw, height: sh } = useWindowDimensions();

  const fresh = state.quran.page === 0 && !(state.quran.history || []).length;
  const startPage = clampPage(Number.isInteger(route.params?.page) ? route.params.page : fresh ? FIRST_READ_PAGE : state.quran.page);
  const [cur, setCur] = useState(startPage);
  const [chrome, setChrome] = useState(true);
  const [index, setIndex] = useState(null); // "surah" | "juz" | null
  const listRef = useRef(null);
  const from = useRef(startPage);
  const curRef = useRef(startPage);

  // The list runs left to right, so it holds the pages last to first:
  // swiping right brings the next page in from the left, as in a mushaf.
  const data = useMemo(() => Array.from({ length: MUSHAF_TOTAL }, (_, i) => MUSHAF_TOTAL - 1 - i), []);
  const toRow = (p) => MUSHAF_TOTAL - 1 - p;

  // The biggest page that fits between the bars.
  const topH = insets.top + 58;
  const botH = insets.bottom + 92;
  const availH = sh - topH - botH - 8;
  const pageW = Math.floor(Math.min(sw - 12, availH * PAGE_RATIO, 900));
  const pageH = Math.floor(pageW / PAGE_RATIO);

  // Save the page (a short moment after turning stops) and tick a para read in Ramadan.
  useEffect(() => {
    curRef.current = cur;
    const id = setTimeout(() => {
      update((s) => {
        let next = openQuranPage(s, cur);
        const r = ramadanPhase(new Date(), s.hijriOffset || 0);
        if (r.phase === "ramadan") {
          const j = juzAt(cur);
          if (cur === juzRange(j)[1]) next = markParaRead(next, r.year, j, r.day);
        }
        return next;
      });
    }, 350);
    return () => clearTimeout(id);
  }, [cur, update]);

  // Reading time while this screen is open, and one line in "Recently read" when it closes.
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
      const start = from.current;
      update((s) => addQuranSitting(pending > 0 ? addReading(s, pending) : s, start, end));
    };
  }, [update]);

  const onEnd = useCallback(
    (e) => {
      const row = Math.round(e.nativeEvent.contentOffset.x / sw);
      const p = clampPage(MUSHAF_TOTAL - 1 - row);
      if (p !== curRef.current) {
        Haptics.selectionAsync().catch(() => {});
        setCur(p);
      }
    },
    [sw]
  );

  // A jump (index, para button) starts a new sitting and redraws the list
  // straight at the new page, which is instant and works the same everywhere.
  const [jump, setJump] = useState({ key: 0, page: startPage });
  const goTo = useCallback(
    (p) => {
      const target = clampPage(p);
      const was = curRef.current;
      if (was !== from.current) {
        const a = from.current;
        update((s) => addQuranSitting(s, a, was));
      }
      from.current = target;
      setCur(target);
      setJump((j) => ({ key: j.key + 1, page: target }));
    },
    [update]
  );

  const renderItem = useCallback(
    ({ item }) => (
      <View style={{ width: sw, height: sh, alignItems: "center", paddingTop: topH + 2 }}>
        <PressableScale haptic={false} scaleTo={1} onPress={() => setChrome((c) => !c)} accessibilityRole="image"
          accessibilityLabel={`${t("Page {n}", { n: pageNo(item) })}. ${t("Tap to show or hide the controls")}`}
          style={[styles.page, { width: pageW, height: pageH, borderColor: night ? "rgba(201,162,77,0.45)" : "rgba(138,106,43,0.35)" }]}>
          <PageImage index={item} width={pageW} height={pageH} />
          {night ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.nightVeil]} /> : null}
        </PressableScale>
      </View>
    ),
    [sw, sh, topH, pageW, pageH, night]
  );

  const surahs = surahsOn(cur);
  const juz = juzAt(cur);
  const [jFrom, jTo] = juzRange(juz);
  const inJuz = Math.min(1, (cur - jFrom + 1) / (jTo - jFrom + 1));
  const ink = night ? "#F4E9D3" : "#3E0D16";
  const sub = night ? "#CDB892" : "#6E5A3E";
  const surahLine = isGuidePage(cur) ? t("Tajweed colour guide") : surahs.map((n) => SURAH_LIST[n - 1].name).join(" · ");
  const arabicLine = isGuidePage(cur) ? "قَوَاعِدُ ٱلتَّجْوِيد" : surahs.map((n) => SURAH_LIST[n - 1].arabic).join(" · ");

  return (
    <View style={[styles.flex, { backgroundColor: night ? "#150809" : "#F3E8D2" }]}>
      <StatusBar style={night ? "light" : "dark"} />
      <StarPattern color={night ? "#C9A24D" : "#B8893E"} opacity={night ? 0.1 : 0.16} />
      <FlatList
        key={jump.key}
        ref={listRef}
        data={data}
        keyExtractor={(i) => String(i)}
        renderItem={renderItem}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        initialScrollIndex={toRow(jump.page)}
        getItemLayout={(_, i) => ({ length: sw, offset: sw * i, index: i })}
        initialNumToRender={1}
        maxToRenderPerBatch={2}
        windowSize={3}
        removeClippedSubviews
        decelerationRate="fast"
        onMomentumScrollEnd={onEnd}
        extraData={night}
      />

      {chrome ? (
        <Animated.View entering={FadeIn.duration(160)} exiting={FadeOut.duration(140)} pointerEvents="box-none" style={StyleSheet.absoluteFill}>
          <LinearGradient colors={night ? ["#2A0C12", "#2A0C12E6", "#2A0C1200"] : ["#4A0F1A", "#4A0F1AEE", "#4A0F1A00"]} style={[styles.top, { paddingTop: insets.top + 6 }]}>
            <PressableScale onPress={() => navigation.goBack()} accessibilityLabel={t("Back")} style={styles.round}>
              <BackIcon color={gold.soft} />
            </PressableScale>
            <View style={styles.titleBox}>
              <FitText style={styles.titleAr} numberOfLines={1}>{arabicLine}</FitText>
              <FitText style={styles.title} numberOfLines={1} accessibilityRole="header">{surahLine}</FitText>
            </View>
            <PressableScale onPress={() => setIndex("juz")} accessibilityLabel={`${t("Juz {n}", { n: juz })}. ${t("Choose a para")}`} style={styles.juzChip}>
              <Text style={styles.juzSmall}>{t("Para")}</Text>
              <Text style={styles.juzBig}>{juz}</Text>
            </PressableScale>
          </LinearGradient>

          <View style={[styles.bottom, { paddingBottom: insets.bottom + 10, width: Math.min(sw - 20, 640) }]}>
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
              {/* The para you are in: a gold bar that fills right to left. */}
              <View style={[styles.track, { backgroundColor: night ? "#3A2420" : "#EEE1C4" }]} accessibilityLabel={t("{p}% of Juz {n}", { p: Math.round(inJuz * 100), n: juz })}>
                <View style={[styles.fill, { width: `${Math.round(inJuz * 100)}%` }]} />
              </View>
              <Text style={[styles.hint, { color: sub }]}>{t("Swipe right for the next page.")}</Text>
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
    </View>
  );
}

// One page's picture. On phones each page is its own file; the web preview packs
// ten to a picture and shows the right tenth.
const PageImage = React.memo(function PageImage({ index, width, height }) {
  const { source, slot, count } = pageSource(index);
  if (count === 1) {
    return <Image source={source} style={StyleSheet.absoluteFill} contentFit="fill" transition={0} cachePolicy="memory" recyclingKey={String(index)} draggable={false} />;
  }
  return <Image source={source} style={{ position: "absolute", left: 0, top: -slot * height, width, height: height * count }} contentFit="fill" transition={0} cachePolicy="memory" draggable={false} />;
});

export const clampPage = (p) => Math.max(0, Math.min(MUSHAF_TOTAL - 1, Number.isInteger(p) ? p : 0));

const styles = StyleSheet.create({
  flex: { flex: 1 },
  page: { borderRadius: 6, overflow: "hidden", borderWidth: 1, backgroundColor: "#FFFFFF", shadowColor: "#3E0D16", shadowOpacity: 0.18, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  nightVeil: { backgroundColor: "rgba(40,22,10,0.16)" },
  top: { position: "absolute", left: 0, right: 0, top: 0, flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingBottom: 18, gap: 10 },
  round: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: "rgba(233,200,119,0.6)", alignItems: "center", justifyContent: "center" },
  titleBox: { flex: 1, alignItems: "center" },
  titleAr: { fontFamily: fonts.quran, fontSize: 19, lineHeight: 32, color: "#F2E3B8", textAlign: "center" },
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
  track: { height: 6, borderRadius: 3, overflow: "hidden", flexDirection: "row-reverse" },
  fill: { height: 6, borderRadius: 3, backgroundColor: gold.base },
  hint: { fontFamily: fonts.body, fontSize: 11, textAlign: "center" },
});
