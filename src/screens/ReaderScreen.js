import React, { useCallback, useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useApp } from "../state/AppState";
import { openPage } from "../state/logic";
import { SURAHS, isSurahId } from "../data/surahs";
import { fonts } from "../theme/fonts";
import { surahColors } from "../theme/colors";
import { StarPattern } from "../components/Pattern";
import PressableScale from "../components/PressableScale";
import { BackIcon, MoonIcon, SunIcon } from "../components/Icons";

const PAGE_RATIO = 1400 / 1873; // width / height of the mushaf scans
const TURN_MS = 460;

// One mushaf page. Its turn angle depends only on the shared position `pos`
// and its own index, so pages never flicker when the current page changes.
// Pages turn like an Arabic mushaf: the spine is on the right, and the next
// page is revealed by lifting the current one from the left.
function Page({ index, source, pos, width, height, night, accent }) {
  const style = useAnimatedStyle(() => {
    const t = Math.min(1, Math.max(0, pos.value - index)); // 0 flat … 1 turned over
    const angle = t * 180;
    return {
      opacity: angle >= 90 ? 0 : 1,
      transform: [{ perspective: 1800 }, { rotateY: `${angle}deg` }],
    };
  });
  const shade = useAnimatedStyle(() => {
    const t = Math.min(1, Math.max(0, pos.value - index));
    return { opacity: interpolate(t, [0, 0.5], [0, 0.45], Extrapolation.CLAMP) };
  });
  return (
    <Animated.View
      style={[styles.page, { width, height, zIndex: 1000 - index, borderColor: accent, transformOrigin: "right center" }, style]}
    >
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Image source={source} style={StyleSheet.absoluteFill} contentFit="contain" transition={0} cachePolicy="memory" draggable={false} />
      </View>
      {night ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.nightVeil]} /> : null}
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.shade, shade]} />
    </Animated.View>
  );
}

export default function ReaderScreen({ route, navigation }) {
  const { state, update, night } = useApp();
  const insets = useSafeAreaInsets();
  const { width: sw, height: sh } = useWindowDimensions();

  const surahId = isSurahId(route.params?.surah) ? route.params.surah : "yaseen";
  const surah = SURAHS[surahId];
  const total = surah.pages.length;
  const sc = surahColors[surahId][night ? "night" : "day"];
  const readerNight = state.readerNight === null ? night : state.readerNight;

  const [cur, setCur] = useState(() => Math.min(state.pages[surahId] || 0, total - 1));
  const pos = useSharedValue(cur);
  const start = useSharedValue(cur);
  const zoom = useSharedValue(1);
  const panX = useSharedValue(0);
  const panY = useSharedValue(0);

  // Save the page whenever it changes (also counts as reading today).
  useEffect(() => {
    update((s) => openPage(s, surahId, cur));
  }, [cur, surahId, update]);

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

  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .failOffsetY([-24, 24])
    .onBegin(() => {
      start.value = pos.value;
    })
    .onUpdate((e) => {
      if (zoom.value > 1) {
        panX.value = e.translationX;
        panY.value = e.translationY;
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
      if (zoom.value > 1) return;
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

  const singleTap = Gesture.Tap().onEnd((e) => {
    if (zoom.value > 1) return;
    if (e.x < pageW * 0.33) runOnJS(goTo)(Math.round(pos.value) + 1);
    else if (e.x > pageW * 0.67) runOnJS(goTo)(Math.round(pos.value) - 1);
  });
  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      const z = zoom.value > 1 ? 1 : 2;
      zoom.value = withTiming(z, { duration: 220 });
      panX.value = withTiming(0, { duration: 220 });
      panY.value = withTiming(0, { duration: 220 });
    });
  const gestures = Gesture.Simultaneous(pan, Gesture.Exclusive(doubleTap, singleTap));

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
        <PressableScale onPress={() => navigation.goBack()} accessibilityLabel="Back" style={[styles.round, { borderColor: sc.accent }]}>
          <BackIcon color={sc.accent} />
        </PressableScale>
        <View style={styles.titleBox}>
          <Text style={[styles.titleAr, { color: sc.accent }]}>{`سُورَةُ ${surah.arabic}`}</Text>
          <Text style={[styles.title, { color: ink }]} accessibilityRole="header">{surah.name}</Text>
        </View>
        <PressableScale
          onPress={() => update((s) => ({ ...s, readerNight: !readerNight }))}
          accessibilityLabel={readerNight ? "Turn off night reading" : "Night reading"}
          style={[styles.round, { borderColor: sc.accent, backgroundColor: readerNight ? sc.accent + "33" : "transparent" }]}
        >
          {readerNight ? <SunIcon color={sc.accent} /> : <MoonIcon color={sc.accent} />}
        </PressableScale>
      </View>

      <View style={styles.stage}>
        <GestureDetector gesture={gestures}>
          <Animated.View
            accessible
            accessibilityLabel={`${surah.name}, page ${cur + 1} of ${total}. Swipe right for the next page.`}
            style={[{ width: pageW + 8, height: pageH + 8 }, zoomStyle]}
          >
            <View style={[styles.stack, { width: pageW, height: pageH, left: 8, top: 8, backgroundColor: sc.tint, borderColor: sc.accent + "55" }]} />
            <View style={[styles.stack, { width: pageW, height: pageH, left: 4, top: 4, backgroundColor: sc.tint, borderColor: sc.accent + "77" }]} />
            {window.map((i) => (
              <Page key={i} index={i} source={surah.pages[i]} pos={pos} width={pageW} height={pageH} night={readerNight} accent={sc.accent} />
            ))}
          </Animated.View>
        </GestureDetector>
      </View>

      <View style={[styles.progress, { width: Math.min(sw - 32, 720), marginBottom: insets.bottom + 12, backgroundColor: night ? "rgba(0,0,0,0.35)" : "rgba(255,255,255,0.85)", borderColor: sc.accent + "66" }]}>
        <View style={styles.progressTop}>
          <Text style={[styles.hint, { color: night ? "#C9D6D0" : "#5C5A4F" }]}>
            {total === 1 ? "Double-tap to zoom" : "Swipe right or tap left for next page"}
          </Text>
          <Text style={[styles.count, { color: sc.accent }]}>
            {cur + 1} <Text style={[styles.countOf, { color: night ? "#A9BDB5" : "#6B6A5E" }]}>of {total}</Text>
          </Text>
        </View>
        <View style={styles.segs}>
          {surah.pages.map((_, i) => (
            <PressableScale
              key={i}
              haptic={false}
              onPress={() => goTo(i)}
              accessibilityLabel={`Go to page ${i + 1}`}
              hitSlop={{ top: 14, bottom: 14 }}
              style={[styles.seg, { backgroundColor: i <= cur ? sc.accent : sc.accent + "33" }]}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingBottom: 6 },
  round: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  titleBox: { alignItems: "center", flex: 1 },
  titleAr: { fontFamily: fonts.quran, fontSize: 20, lineHeight: 36 },
  title: { fontFamily: fonts.display, fontSize: 20, lineHeight: 22 },
  stage: { flex: 1, alignItems: "center", justifyContent: "center" },
  stack: { position: "absolute", borderRadius: 8, borderWidth: 1 },
  page: { position: "absolute", left: 0, top: 0, borderRadius: 8, borderWidth: 1, overflow: "hidden", backgroundColor: "#FFFDF5" },
  nightVeil: { backgroundColor: "#1B1408", opacity: 0.32 },
  shade: { backgroundColor: "#000" },
  progress: { borderRadius: 22, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 12, gap: 10, alignSelf: "center" },
  progressTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  hint: { fontFamily: fonts.body, fontSize: 12, flex: 1, marginRight: 8 },
  count: { fontFamily: fonts.display, fontSize: 22 },
  countOf: { fontFamily: fonts.display, fontSize: 16 },
  segs: { flexDirection: "row-reverse", gap: 4 },
  seg: { flex: 1, height: 8, borderRadius: 4 },
});
