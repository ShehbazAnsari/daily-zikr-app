import React, { useEffect, useRef, useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as Haptics from "expo-haptics";
import Animated, {
  FadeIn,
  ZoomIn,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Defs, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from "react-native-svg";
import { useApp } from "../state/AppState";
import { resetCounter, tap as tapLogic, visibleStreak } from "../state/logic";
import { FATIMA_PHASES, MASHAALLAH, ROUND_SIZES, ZIKRS } from "../data/zikr";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { NightPattern } from "../components/Pattern";
import PressableScale from "../components/PressableScale";
import { ChevronIcon, ResetIcon, StarMark } from "../components/Icons";

const ACircle = Animated.createAnimatedComponent(Circle);
const BEADS = 33;

export default function TasbeehScreen() {
  const { state, update, tasbeehColors: tc } = useApp();
  const insets = useSafeAreaInsets();
  const { width: sw, height: sh } = useWindowDimensions();
  const t = state.tasbeeh;
  const fatima = t.mode === "fatima";
  const phase = FATIMA_PHASES[t.phase];
  const zikr = ZIKRS.find((z) => z.id === t.zikr) || ZIKRS[0];

  const [flash, setFlash] = useState(null); // shows "33" for a moment before the next phase
  const [done, setDone] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [picker, setPicker] = useState(false);
  const target = t.target || 100;
  const flashTimer = useRef(null);
  useEffect(() => () => clearTimeout(flashTimer.current), []);

  const count = flash ?? (fatima ? t.count : t.freeCount % target === 0 && t.freeCount > 0 ? target : t.freeCount % target);
  const limit = fatima ? flash ?? phase.limit : target;
  const frac = Math.min(1, count / limit);
  const lit = Math.round(frac * BEADS);

  // Ring geometry adapts to the screen.
  // The counter ring takes whatever height is left, so the whole screen
  // fits without scrolling on any phone.
  const tabSpace = 68 + Math.max(insets.bottom, 12) + 12;
  const tall = sh - insets.top - insets.bottom >= 760;
  const fixed = fatima ? 392 : tall ? 446 : 404; // title, switch, chips or picker, Arabic, buttons
  const ring = Math.floor(Math.max(140, Math.min(320, sw - 70, sh - insets.top - tabSpace - fixed)));
  const fitsScreen = sh - insets.top - tabSpace - fixed >= 140;
  const R = ring * 0.37;
  const C = 2 * Math.PI * R;
  const beadR = ring * 0.46;

  const progress = useSharedValue(frac);
  useEffect(() => {
    progress.value = withTiming(frac, { duration: 320 });
  }, [frac, progress]);
  const arcProps = useAnimatedProps(() => ({ strokeDashoffset: C * (1 - progress.value) }));

  const pulse = useSharedValue(0.55);
  useEffect(() => {
    pulse.value = withRepeat(withTiming(1, { duration: 2600 }), -1, true);
  }, [pulse]);
  const glow = useAnimatedStyle(() => ({ opacity: pulse.value }));

  const bump = useSharedValue(1);
  const countStyle = useAnimatedStyle(() => ({ transform: [{ scale: bump.value }] }));

  const onTap = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    bump.value = withSequence(withTiming(1.08, { duration: 70 }), withTiming(1, { duration: 160 }));
    update((s) => tapLogic(s).state);
  };

  // React to what the tap changed: a finished phase flashes its full count,
  // a finished round opens the celebration card.
  const prev = useRef({ phase: t.phase, rounds: state.today.rounds, mode: t.mode });
  useEffect(() => {
    const p = prev.current;
    const roundUp = state.today.rounds > p.rounds && p.mode === t.mode;
    const phaseUp = fatima && p.mode === t.mode && t.phase === p.phase + 1;
    if (phaseUp || (roundUp && fatima)) {
      setFlash(FATIMA_PHASES[p.phase].limit);
      clearTimeout(flashTimer.current);
      flashTimer.current = setTimeout(() => setFlash(null), 450);
    }
    if (phaseUp || roundUp) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (roundUp) setDone(true);
    prev.current = { phase: t.phase, rounds: state.today.rounds, mode: t.mode };
  }, [t.phase, t.mode, state.today.rounds, fatima]);

  const streak = visibleStreak(state);
  const arabic = fatima ? phase.arabic : zikr.arabic;
  const meaning = fatima ? phase.meaning : zikr.meaning;
  const longText = arabic.length > 30;

  return (
    <View style={[styles.flex, { backgroundColor: tc.skyBottom }]}>
      <StatusBar style="light" />
      <View style={StyleSheet.absoluteFill} pointerEvents="none"><Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={tc.skyTop} />
            <Stop offset="1" stopColor={tc.skyBottom} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#sky)" />
      </Svg></View>
      <NightPattern />
      <Decor width={sw} top={insets.top} />

      <ScrollView scrollEnabled={!fitsScreen} bounces={!fitsScreen} contentContainerStyle={{ paddingTop: insets.top + 10, paddingBottom: tabSpace, alignItems: "center" }} showsVerticalScrollIndicator={false}>
        <Text style={styles.title} accessibilityRole="header">Tasbeeh</Text>
        <View style={styles.modeSwitch} accessibilityRole="tablist">
          {[["fatima", "Tasbeeh-e-Fatima"], ["free", "Zikr counter"]].map(([m, label]) => (
            <PressableScale
              key={m}
              accessibilityRole="tab"
              accessibilityState={{ selected: t.mode === m }}
              onPress={() => update((s) => ({ ...s, tasbeeh: { ...s.tasbeeh, mode: m } }))}
              style={[styles.modeBtn, t.mode === m && styles.modeBtnOn]}
            >
              <Text style={[styles.modeText, { color: t.mode === m ? "#0B2230" : "#B9CBD3" }]}>{label}</Text>
            </PressableScale>
          ))}
        </View>

        {fatima ? (
          <View style={styles.chips}>
            {FATIMA_PHASES.map((p, i) => {
              const state_ = i < t.phase ? "done" : i === t.phase ? "now" : "next";
              return (
                <View key={p.id} style={[styles.chip, state_ === "now" ? styles.chipNow : state_ === "done" ? styles.chipDone : styles.chipNext]}>
                  <Text style={[styles.chipText, { color: state_ === "now" ? "#0B2230" : state_ === "done" ? gold.soft : "#B9CBD3" }]}>{p.label}</Text>
                  <Text style={[styles.chipSub, { color: state_ === "now" ? "#0B2230" : state_ === "done" ? gold.soft : "#B9CBD3" }]}>
                    {state_ === "done" ? "Done" : `${p.limit}x`}
                  </Text>
                </View>
              );
            })}
          </View>
        ) : (
          <View style={styles.freeBox}>
            <View style={styles.targetRow}>
              <PressableScale onPress={() => setPicker(true)} accessibilityLabel={`Choose zikr. Now: ${zikr.title}`} style={[styles.pickerBtn, styles.flex]}>
                <View style={styles.flex}>
                  <Text style={styles.pickerOver}>Your zikr · tap to change</Text>
                  <Text style={styles.pickerTitle} numberOfLines={1}>{zikr.title}</Text>
                  <Text style={styles.pickerLabel} numberOfLines={1}>{zikr.label}</Text>
                </View>
                <View style={{ transform: [{ rotate: "90deg" }] }}><ChevronIcon color={gold.soft} size={20} /></View>
              </PressableScale>
              <View style={styles.targetSwitch} accessibilityRole="radiogroup">
                {ROUND_SIZES.map((n) => (
                  <PressableScale
                    key={n}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: target === n }}
                    accessibilityLabel={`Round of ${n}`}
                    onPress={() => update((s) => ({ ...s, tasbeeh: { ...s.tasbeeh, target: n, freeCount: 0 } }))}
                    style={[styles.targetBtn, target === n && styles.targetOn]}
                  >
                    <Text style={[styles.targetText, { color: target === n ? "#0B2230" : "#D7E2E7" }]}>{n}</Text>
                  </PressableScale>
                ))}
              </View>
            </View>
            {tall ? <Text style={styles.howTo}>Choose a zikr, then tap the circle once each time you say it.</Text> : null}
          </View>
        )}

        <Animated.View key={arabic} entering={FadeIn.duration(300)} style={[styles.arabicBox, { height: fatima ? 104 : 128 }]}>
          <Text style={[styles.arabic, longText && styles.arabicLong]} adjustsFontSizeToFit minimumFontScale={0.6} numberOfLines={longText ? 2 : 1}>
            {arabic}
          </Text>
          <Text style={styles.meaning} numberOfLines={2}>{meaning}</Text>
        </Animated.View>

        <View style={{ width: ring, height: ring, marginTop: 8 }}>
          <Animated.View style={[StyleSheet.absoluteFill, glow]} pointerEvents="none">
            <Svg width={ring} height={ring}>
              <Defs>
                <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
                  <Stop offset="0" stopColor={gold.base} stopOpacity={0.35} />
                  <Stop offset="1" stopColor={gold.base} stopOpacity={0} />
                </RadialGradient>
              </Defs>
              <Circle cx={ring / 2} cy={ring / 2} r={ring / 2} fill="url(#glow)" />
            </Svg>
          </Animated.View>
          <Svg width={ring} height={ring} style={StyleSheet.absoluteFill} pointerEvents="none">
            {Array.from({ length: BEADS }).map((_, i) => {
              const a = ((-90 + (i * 360) / BEADS) * Math.PI) / 180;
              const on = i < lit;
              return (
                <Circle
                  key={i}
                  cx={ring / 2 + beadR * Math.cos(a)}
                  cy={ring / 2 + beadR * Math.sin(a)}
                  r={on ? ring * 0.019 : ring * 0.016}
                  fill={on ? "#F0CF7E" : "rgba(201,162,77,0.25)"}
                />
              );
            })}
            <Circle cx={ring / 2} cy={ring / 2} r={R} stroke="rgba(201,162,77,0.16)" strokeWidth={8} fill="none" />
            <ACircle
              cx={ring / 2}
              cy={ring / 2}
              r={R}
              stroke={gold.bright}
              strokeWidth={8}
              strokeLinecap="round"
              fill="none"
              strokeDasharray={`${C} ${C}`}
              animatedProps={arcProps}
              transform={`rotate(-90 ${ring / 2} ${ring / 2})`}
            />
          </Svg>
          <PressableScale
            onPress={onTap}
            haptic={false}
            scaleTo={0.94}
            accessibilityLabel={`Count. ${count} of ${limit}`}
            style={[styles.tapBtn, { width: ring * 0.6, height: ring * 0.6, borderRadius: ring * 0.3, left: ring * 0.2, top: ring * 0.2, backgroundColor: tc.button }]}
          >
            <Animated.Text style={[styles.count, { fontSize: ring * 0.23 }, countStyle]}>{count}</Animated.Text>
            <Text style={styles.of}>of {limit} · tap</Text>
          </PressableScale>
        </View>

        <View style={styles.bottomRow}>
          <PressableScale onPress={() => setConfirmReset(true)} style={styles.resetBtn} accessibilityLabel="Reset counter">
            <ResetIcon color={gold.soft} />
            <Text style={styles.resetText}>Reset</Text>
          </PressableScale>
          <View style={styles.stats}>
            <Text style={styles.statText}>Today <Text style={styles.statNum}>{state.today.rounds}</Text></Text>
            <Text style={styles.statText}>Streak <Text style={styles.statNum}>{streak} {streak === 1 ? "day" : "days"}</Text></Text>
          </View>
        </View>
      </ScrollView>

      <Modal transparent visible={done} animationType="fade" onRequestClose={() => setDone(false)}>
        <View style={styles.overlay}>
          <Animated.View entering={ZoomIn.springify().damping(14)} style={styles.card}>
            <StarMark color={gold.bright} />
            <Text style={styles.mashaallah}>{MASHAALLAH}</Text>
            <Text style={styles.cardTitle}>{fatima ? "Tasbeeh complete" : `${target} × ${zikr.label.split(",")[0]} complete`}</Text>
            <Text style={styles.cardText}>
              Round {state.today.rounds} done today. Your streak is {streak} {streak === 1 ? "day" : "days"}.
            </Text>
            <PressableScale onPress={() => setDone(false)} style={styles.cardBtn}>
              <Text style={styles.cardBtnText}>Alhamdulillah</Text>
            </PressableScale>
          </Animated.View>
        </View>
      </Modal>

      <Modal transparent visible={picker} animationType="slide" onRequestClose={() => setPicker(false)}>
        <View style={styles.sheetBackdrop}>
          <PressableScale haptic={false} scaleTo={1} accessibilityLabel="Close list" style={StyleSheet.absoluteFill} onPress={() => setPicker(false)} />
          <View style={[styles.sheet, { paddingBottom: insets.bottom + 16, maxHeight: sh * 0.8 }]}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Choose a zikr</Text>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 8 }}>
              {ZIKRS.map((z) => {
                const on = z.id === t.zikr;
                return (
                  <PressableScale
                    key={z.id}
                    accessibilityState={{ selected: on }}
                    accessibilityLabel={`${z.title}. ${z.label}. ${z.meaning}`}
                    onPress={() => {
                      update((s) => ({ ...s, tasbeeh: { ...s.tasbeeh, zikr: z.id, freeCount: 0 } }));
                      setPicker(false);
                    }}
                    style={[styles.zRow, on && styles.zRowOn]}
                  >
                    <Text style={[styles.zArabic, on && { color: gold.bright }]}>{z.arabic}</Text>
                    <Text style={styles.zTitle}>{z.title}</Text>
                    <Text style={styles.zLabel}>{z.label}</Text>
                    <Text style={styles.zMeaning}>{z.meaning}</Text>
                  </PressableScale>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal transparent visible={confirmReset} animationType="fade" onRequestClose={() => setConfirmReset(false)}>
        <View style={styles.overlay}>
          <Animated.View entering={ZoomIn.duration(200)} style={styles.card}>
            <Text style={styles.cardTitle}>Reset the counter?</Text>
            <Text style={styles.cardText}>Today's rounds and your streak stay saved.</Text>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <PressableScale onPress={() => setConfirmReset(false)} style={[styles.cardBtn, styles.cardBtnGhost]}>
                <Text style={[styles.cardBtnText, { color: "#F7F3E8" }]}>Cancel</Text>
              </PressableScale>
              <PressableScale
                onPress={() => {
                  update(resetCounter);
                  setConfirmReset(false);
                }}
                style={styles.cardBtn}
              >
                <Text style={styles.cardBtnText}>Reset</Text>
              </PressableScale>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

// Hanging lanterns at the screen edges, a crescent, and a mihrab arch
// framing the counter. Kept clear of the title and chips.
function Decor({ width, top }) {
  const archTop = top + 250;
  const lx = 34;
  const rx = width - 34;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="lamp" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#F6D98B" />
            <Stop offset="1" stopColor="#B9862F" />
          </LinearGradient>
        </Defs>
        <Path d={`M24 3000V${archTop + 150}a${width / 2 - 24} 170 0 0 1 ${width - 48} 0V3000`} fill="none" stroke={gold.base} strokeWidth={1.4} strokeOpacity={0.45} />
        <Path d={`M36 3000V${archTop + 154}a${width / 2 - 36} 160 0 0 1 ${width - 72} 0V3000`} fill="none" stroke={gold.base} strokeWidth={0.8} strokeOpacity={0.3} strokeDasharray="2 6" />
        <Line x1={lx} y1={0} x2={lx} y2={top + 34} stroke={gold.base} strokeOpacity={0.7} />
        <Path d={`M${lx} ${top + 34}l-9 9v15l9 9 9-9V${top + 43}z`} fill="url(#lamp)" stroke={gold.soft} />
        <Circle cx={lx} cy={top + 51} r={18} fill="#F6D98B" fillOpacity={0.16} />
        <Line x1={rx} y1={0} x2={rx} y2={top + 16} stroke={gold.base} strokeOpacity={0.7} />
        <Path d={`M${rx} ${top + 16}l-9 9v15l9 9 9-9V${top + 25}z`} fill="url(#lamp)" stroke={gold.soft} />
        <Circle cx={rx} cy={top + 33} r={18} fill="#F6D98B" fillOpacity={0.16} />
        <Path d={`M${width - 70} ${top + 6}a14 14 0 1 0 9 23 11.5 11.5 0 1 1-9-23z`} fill={gold.soft} fillOpacity={0.9} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  title: { fontFamily: fonts.display, fontSize: 26, color: "#F7F3E8" },
  modeSwitch: { flexDirection: "row", padding: 4, borderRadius: 22, backgroundColor: "rgba(255,255,255,0.06)", borderWidth: 1, borderColor: "rgba(201,162,77,0.35)", marginTop: 10 },
  modeBtn: { height: 36, paddingHorizontal: 16, borderRadius: 18, justifyContent: "center" },
  modeBtnOn: { backgroundColor: gold.base },
  modeText: { fontFamily: fonts.bodySemi, fontSize: 12 },
  chips: { flexDirection: "row", gap: 8, paddingHorizontal: 24, marginTop: 16, alignSelf: "stretch", maxWidth: 520, width: "100%" },
  chip: { flex: 1, height: 50, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  chipNow: { backgroundColor: gold.base },
  chipDone: { backgroundColor: "rgba(201,162,77,0.18)", borderWidth: 1, borderColor: "rgba(201,162,77,0.5)" },
  chipNext: { backgroundColor: "rgba(255,255,255,0.04)", borderWidth: 1, borderColor: "rgba(255,255,255,0.14)" },
  chipText: { fontFamily: fonts.bodySemi, fontSize: 12 },
  chipSub: { fontFamily: fonts.body, fontSize: 11 },
  freeBox: { alignSelf: "stretch", maxWidth: 520, width: "100%", paddingHorizontal: 24, marginTop: 14, gap: 8 },
  pickerBtn: { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 18, borderWidth: 1, borderColor: "rgba(201,162,77,0.55)", backgroundColor: "rgba(255,255,255,0.06)", paddingHorizontal: 16, paddingVertical: 10 },
  pickerOver: { fontFamily: fonts.bodySemi, fontSize: 10.5, letterSpacing: 0.8, textTransform: "uppercase", color: gold.soft },
  pickerTitle: { fontFamily: fonts.display, fontSize: 19, color: "#F7F3E8", marginTop: 1 },
  pickerLabel: { fontFamily: fonts.body, fontSize: 12, color: "#B9CBD3" },
  targetRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  howTo: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: "#B9CBD3", textAlign: "center" },
  targetSwitch: { flexDirection: "column", gap: 4, padding: 3, borderRadius: 16, backgroundColor: "rgba(255,255,255,0.06)", borderWidth: 1, borderColor: "rgba(201,162,77,0.35)" },
  targetBtn: { height: 28, minWidth: 48, paddingHorizontal: 10, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  targetOn: { backgroundColor: gold.base },
  targetText: { fontFamily: fonts.bodyBold, fontSize: 13 },
  sheetBackdrop: { flex: 1, backgroundColor: "rgba(4,14,20,0.6)", justifyContent: "flex-end" },
  sheet: { backgroundColor: "#0F2C3E", borderTopLeftRadius: 28, borderTopRightRadius: 28, borderWidth: 1, borderColor: "rgba(201,162,77,0.5)", paddingHorizontal: 18, paddingTop: 10, width: "100%", maxWidth: 620, alignSelf: "center" },
  sheetHandle: { width: 44, height: 5, borderRadius: 3, backgroundColor: "rgba(231,211,161,0.5)", alignSelf: "center", marginBottom: 10 },
  sheetTitle: { fontFamily: fonts.display, fontSize: 24, color: "#F7F3E8", marginBottom: 10 },
  zRow: { borderRadius: 18, borderWidth: 1, borderColor: "rgba(201,162,77,0.25)", backgroundColor: "rgba(255,255,255,0.04)", padding: 14, gap: 2 },
  zRowOn: { borderColor: gold.base, backgroundColor: "rgba(201,162,77,0.14)" },
  zArabic: { fontFamily: fonts.quran, fontSize: 22, lineHeight: 44, color: gold.soft, textAlign: "right", writingDirection: "rtl" },
  zTitle: { fontFamily: fonts.bodyBold, fontSize: 14, color: "#F7F3E8" },
  zLabel: { fontFamily: fonts.bodyMedium, fontSize: 12.5, color: "#D7E2E7" },
  zMeaning: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: "#9FB6C2" },
  arabicBox: { alignItems: "center", paddingHorizontal: 24, marginTop: 10, height: 104, justifyContent: "center" },
  arabic: { fontFamily: fonts.quran, fontSize: 38, lineHeight: 76, color: gold.bright, textAlign: "center", writingDirection: "rtl" },
  arabicLong: { fontSize: 27, lineHeight: 56 },
  meaning: { fontFamily: fonts.body, fontSize: 13, color: "#B9CBD3", textAlign: "center" },
  tapBtn: { position: "absolute", borderWidth: 2, borderColor: gold.soft, alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOpacity: 0.45, shadowRadius: 18, shadowOffset: { width: 0, height: 12 }, elevation: 12 },
  count: { fontFamily: fonts.display, color: "#F7F3E8" },
  of: { fontFamily: fonts.body, fontSize: 12, color: "#B9CBD3", marginTop: 2 },
  bottomRow: { flexDirection: "row", gap: 10, paddingHorizontal: 24, marginTop: 18, alignSelf: "stretch", maxWidth: 520, width: "100%" },
  resetBtn: { flex: 1, height: 46, borderRadius: 14, borderWidth: 1, borderColor: "rgba(201,162,77,0.45)", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  resetText: { fontFamily: fonts.bodyMedium, fontSize: 13, color: "#F7F3E8" },
  stats: { flex: 2, height: 46, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.05)", borderWidth: 1, borderColor: "rgba(201,162,77,0.3)", flexDirection: "row", alignItems: "center", justifyContent: "space-around" },
  statText: { fontFamily: fonts.body, fontSize: 12, color: "#B9CBD3" },
  statNum: { fontFamily: fonts.bodyBold, fontSize: 15, color: gold.bright },
  overlay: { flex: 1, backgroundColor: "rgba(4,14,20,0.7)", alignItems: "center", justifyContent: "center", padding: 24 },
  card: { width: "100%", maxWidth: 320, borderRadius: 28, backgroundColor: "#0F2C3E", borderWidth: 1.5, borderColor: gold.base, padding: 24, alignItems: "center", gap: 8 },
  mashaallah: { fontFamily: fonts.quran, fontSize: 30, lineHeight: 60, color: gold.bright },
  cardTitle: { fontFamily: fonts.display, fontSize: 24, color: "#F7F3E8", textAlign: "center" },
  cardText: { fontFamily: fonts.body, fontSize: 13, lineHeight: 20, color: "#B9CBD3", textAlign: "center", marginBottom: 6 },
  cardBtn: { height: 46, paddingHorizontal: 26, borderRadius: 14, backgroundColor: gold.base, alignItems: "center", justifyContent: "center" },
  cardBtnGhost: { backgroundColor: "transparent", borderWidth: 1, borderColor: "rgba(201,162,77,0.5)" },
  cardBtnText: { fontFamily: fonts.bodyBold, fontSize: 14, color: "#0B2230" },
});
