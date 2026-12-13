import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LOADER_MIN_MS } from "../welcome";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as Haptics from "expo-haptics";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useApp } from "../state/AppState";
import { addReading, openPage, resumePage } from "../state/logic";
import { AppState as RNAppState } from "react-native";
import { SURAH_INFO, SURAHS, isSurahId } from "../data/surahs";
import { SurahLoader } from "../components/Loader";
import { fonts } from "../theme/fonts";
import { surahColors } from "../theme/colors";
import { StarPattern } from "../components/Pattern";
import PressableScale from "../components/PressableScale";
import { BackIcon } from "../components/Icons";
import CurlPage from "../components/CurlPage";
import { t } from "../i18n";

const PAGE_RATIO = 1400 / 1873; // width / height of the mushaf scans
const TURN_MS = 460;

export default function ReaderScreen({ route, navigation }) {
  const { state, update, night } = useApp();
  const insets = useSafeAreaInsets();
  const { width: sw, height: sh } = useWindowDimensions();

  const surahId = isSurahId(route.params?.surah) ? route.params.surah : "yaseen";
  const surah = SURAHS[surahId];
  const total = surah.pages.length;
  const sc = surahColors[surahId][night ? "night" : "day"];

  const [cur, setCur] = useState(() => resumePage(state, surahId));
  const pos = useSharedValue(cur);

  // Keep a card with facts about the surah on screen until its page has
  // loaded (at least a moment, so it can be read), instead of a blank page.
  const loadedPages = useRef(new Set());
  const [ready, setReady] = useState(false);
  const [minShown, setMinShown] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setMinShown(true), LOADER_MIN_MS);
    return () => clearTimeout(id);
  }, []);
  const onReady = useCallback((i) => {
    loadedPages.current.add(i);
    if (i === curRef.current) setReady(true);
  }, []);
  const curRef = useRef(cur);
  useEffect(() => {
    curRef.current = cur;
    if (loadedPages.current.has(cur)) setReady(true);
  }, [cur]);
  const start = useSharedValue(cur);
  const zoom = useSharedValue(1);
  const panX = useSharedValue(0);
  const panY = useSharedValue(0);

  // Save the page whenever it changes (also counts as reading today).
  // It waits a moment so the save never lands in the middle of a page turn.
  useEffect(() => {
    const id = setTimeout(() => update((s) => openPage(s, surahId, cur)), 300);
    return () => clearTimeout(id);
  }, [cur, surahId, update]);

  // Reading time, counted while the app is open on this screen.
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
      if (pending > 0) update((s) => addReading(s, pending));
    };
  }, [update]);

  // Biggest page that fits: header (64) + progress box (~96) + gaps.
  const availH = sh - insets.top - insets.bottom - 64 - 96 - 36;
  const pageW = Math.floor(Math.min(sw - 16, availH * PAGE_RATIO, 720));
  const pageH = Math.floor(pageW / PAGE_RATIO);

  const settle = useCallback((i) => setCur(i), []);
  const tick = useCallback(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}), []);

  const goTo = useCallback(
    (i) => {
      const target = Math.max(0, Math.min(total - 1, i));
      if (Math.abs(target - pos.value) > 1.01) {
        pos.value = target; // a jump of several pages: no flip animation
        setCur(target);
        return;
      }
      pos.value = withTiming(target, { duration: TURN_MS }, (done) => done && runOnJS(settle)(target));
      tick();
    },
    [total, pos, settle, tick]
  );

  const panStartX = useSharedValue(0);
  const panStartY = useSharedValue(0);
  const zoomStart = useSharedValue(1);

  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .failOffsetY([-24, 24])
    .onBegin(() => {
      start.value = pos.value;
      panStartX.value = panX.value;
      panStartY.value = panY.value;
    })
    .onUpdate((e) => {
      if (zoom.value > 1.01) {
        // Zoomed in: move the page around instead of turning it.
        const maxX = (pageW * (zoom.value - 1)) / 2;
        const maxY = (pageH * (zoom.value - 1)) / 2;
        panX.value = Math.max(-maxX, Math.min(maxX, panStartX.value + e.translationX));
        panY.value = Math.max(-maxY, Math.min(maxY, panStartY.value + e.translationY));
        return;
      }
      // Dragging to the right turns forward (right-to-left book).
      let p = start.value + e.translationX / pageW;
      const min = Math.max(0, Math.round(start.value) - 1);
      const max = Math.min(total - 1, Math.round(start.value) + 1);
      if (p < min) p = min - (min - p) * 0.15;
      if (p > max) p = max + (p - max) * 0.15;
      pos.value = p;
    })
    .onEnd((e) => {
      if (zoom.value > 1.01) return;
      const base = Math.round(start.value);
      let target = base;
      const moved = pos.value - base;
      if (moved > 0.3 || e.velocityX > 700) target = base + 1;
      else if (moved < -0.3 || e.velocityX < -700) target = base - 1;
      target = Math.max(0, Math.min(total - 1, target));
      pos.value = withSpring(target, { damping: 22, stiffness: 180, overshootClamping: true }, (done) => {
        if (done) runOnJS(settle)(target);
      });
      if (target !== base) runOnJS(tick)();
    });

  // A tap on the left third turns forward, on the right third back.
  // It fires at once (no waiting for a double tap), and never after a swipe.
  const tapTurn = Gesture.Tap()
    .maxDistance(10)
    .onEnd((e) => {
      if (zoom.value > 1.01) return;
      if (e.x < pageW * 0.33) runOnJS(goTo)(Math.round(pos.value) + 1);
      else if (e.x > pageW * 0.67) runOnJS(goTo)(Math.round(pos.value) - 1);
    });

  // Two fingers to zoom in on the text; let go near 1x to snap back.
  const pinch = Gesture.Pinch()
    .onBegin(() => {
      zoomStart.value = zoom.value;
    })
    .onUpdate((e) => {
      zoom.value = Math.max(1, Math.min(3, zoomStart.value * e.scale));
    })
    .onEnd(() => {
      if (zoom.value < 1.15) {
        zoom.value = withTiming(1, { duration: 200 });
        panX.value = withTiming(0, { duration: 200 });
        panY.value = withTiming(0, { duration: 200 });
      }
    });

  const gestures = Gesture.Simultaneous(pinch, Gesture.Exclusive(pan, tapTurn));

  const zoomStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: panX.value }, { translateY: panY.value }, { scale: zoom.value }],
  }));

  // Pages around the current one stay mounted so turning is instant.
  const window = useMemo(() => {
    const out = [];
    for (let i = Math.max(0, cur - 1); i <= Math.min(total - 1, cur + 2); i++) out.push(i);
    return out;
  }, [cur, total]);

  const bg = sc.soft;
  const ink = night ? "#F3ECD9" : "#1F2A26";

  return (
    <View style={[styles.flex, { backgroundColor: bg }]}>
      <StatusBar style={night ? "light" : "dark"} />
      <StarPattern color={sc.accent} opacity={night ? 0.16 : 0.18} />

      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <PressableScale onPress={() => navigation.goBack()} accessibilityLabel={t("Back")} style={[styles.round, { borderColor: sc.accent }]}>
          <BackIcon color={sc.accent} />
        </PressableScale>
        <View style={styles.titleBox}>
          <Text style={[styles.titleAr, { color: sc.accent }]}>{`سُورَةُ ${surah.arabic}`}</Text>
          <Text style={[styles.title, { color: ink }]} accessibilityRole="header">{t(surah.name)}</Text>
        </View>
        <PressableScale
          onPress={() => goTo(0)}
          disabled={cur === 0}
          accessibilityLabel={t("Go to the first page")}
          style={[styles.firstBtn, { borderColor: sc.accent, opacity: cur === 0 ? 0.45 : 1 }]}
        >
          <Text style={[styles.firstText, { color: sc.accent }]}>{t("Page 1")}</Text>
        </PressableScale>
      </View>

      <View style={styles.stage}>
        <GestureDetector gesture={gestures}>
          <Animated.View
            accessible
            accessibilityLabel={`${t(surah.name)}, ${t("Page {n} of {m}", { n: cur + 1, m: total })}. ${t("Swipe right for the next page.")}`}
            style={[{ width: pageW + 8, height: pageH + 8 }, zoomStyle]}
          >
            <View style={[styles.stack, { width: pageW, height: pageH, left: 8, top: 8, backgroundColor: sc.tint, borderColor: sc.accent + "55" }]} />
            <View style={[styles.stack, { width: pageW, height: pageH, left: 4, top: 4, backgroundColor: sc.tint, borderColor: sc.accent + "77" }]} />
            {window.map((i) => (
              <CurlPage
                key={i}
                index={i}
                current={i === cur}
                z={1000 - i}
                source={surah.pages[i]}
                pos={pos}
                width={pageW}
                height={pageH}
                accent={sc.accent}
                back={night ? "#D9CFB8" : "#EFE6CF"}
                onReady={onReady}
              />
            ))}
          </Animated.View>
        </GestureDetector>
      </View>

      {!(ready && minShown) ? <SurahLoader surah={surah} info={SURAH_INFO[surahId]} colors={sc} night={night} /> : null}

      <View style={[styles.progress, { width: Math.min(sw - 32, 720), marginBottom: insets.bottom + 12, backgroundColor: night ? "rgba(0,0,0,0.35)" : "rgba(255,255,255,0.85)", borderColor: sc.accent + "66" }]}>
        <View style={styles.progressTop}>
          <Text style={[styles.hint, { color: night ? "#C9D6D0" : "#5C5A4F" }]}>
            {total === 1 ? t("Pinch with two fingers to zoom") : t("Swipe right or tap left for next page")}
          </Text>
          <Text style={[styles.count, { color: sc.accent }]}>
            {cur + 1} <Text style={[styles.countOf, { color: night ? "#A9BDB5" : "#6B6A5E" }]}>of {total}</Text>
          </Text>
        </View>
        <Segments total={total} cur={cur} accent={sc.accent} goTo={goTo} />
      </View>
    </View>
  );
}

// One bar per page; tap one to jump there. Redraws only when the page changes.
const Segments = React.memo(function Segments({ total, cur, accent, goTo }) {
  return (
    <View style={styles.segs}>
      {Array.from({ length: total }, (_, i) => (
        <PressableScale
          key={i}
          haptic={false}
          onPress={() => goTo(i)}
          accessibilityLabel={t("Go to page {n}", { n: i + 1 })}
          hitSlop={{ top: 14, bottom: 14 }}
          style={[styles.seg, { backgroundColor: i <= cur ? accent : accent + "33" }]}
        />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingBottom: 6, zIndex: 60 },
  round: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  titleBox: { alignItems: "center", flex: 1 },
  titleAr: { fontFamily: fonts.quran, fontSize: 20, lineHeight: 36 },
  title: { fontFamily: fonts.display, fontSize: 20, lineHeight: 22 },
  stage: { flex: 1, alignItems: "center", justifyContent: "center" },
  stack: { position: "absolute", borderRadius: 8, borderWidth: 1 },
  firstBtn: { height: 40, paddingHorizontal: 12, borderRadius: 20, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  firstText: { fontFamily: fonts.bodySemi, fontSize: 12 },
  progress: { borderRadius: 22, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 12, gap: 10, alignSelf: "center" },
  progressTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  hint: { fontFamily: fonts.body, fontSize: 12, flex: 1, marginRight: 8 },
  count: { fontFamily: fonts.display, fontSize: 22 },
  countOf: { fontFamily: fonts.display, fontSize: 16 },
  segs: { flexDirection: "row-reverse", gap: 4 },
  seg: { flex: 1, height: 8, borderRadius: 4 },
});
