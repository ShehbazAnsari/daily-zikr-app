import React, { useEffect, useRef, useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import Animated, {
  Easing,
  FadeIn,
  ZoomIn,
  useReducedMotion,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Defs, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from "react-native-svg";
import { useApp } from "../state/AppState";
import { addCustom, freeProgress, localDate, removeCustom, resetCounter, setFeel, tap as tapLogic, tasbeehWeek, visibleStreak } from "../state/logic";
import { doneFeel, tapFeel } from "../feel";
import { BEADS as LOOP, FATIMA_PHASES, GOALS, MASHAALLAH, MAX_GOAL, ZIKRS as ZIKR_LIST, findZikr } from "../data/zikr";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { NightPattern } from "../components/Pattern";
import PressableScale from "../components/PressableScale";
import { ChevronIcon, FlameIcon, ResetIcon, StarMark } from "../components/Icons";
import Sheet from "../components/Sheet";
import { t } from "../i18n";
import FitText from "../components/FitText";

// Built-in zikr text is translated; a dua the user typed is shown as typed.
const tz = (text, z) => (z && z.custom ? text : t(text));

const ACircle = Animated.createAnimatedComponent(Circle);
const BEADS = 33;
const BTN = 0.66; // the tap circle's share of the ring: big enough to hit without looking

export default function TasbeehScreen() {
  const { state, update, tasbeehColors: tc } = useApp();
  // Day: a light dawn sky with indigo text; night: the starry sky as before.
  const day = !!tc.day;
  const D = day ? dayStyles : NONE;
  const doneInk = day ? gold.deep : gold.soft;
  const idleInk = day ? tc.sub : "#CAC6E2";
  const insets = useSafeAreaInsets();
  const { width: sw, height: sh } = useWindowDimensions();
  const tb = state.tasbeeh;
  const fatima = tb.mode === "fatima";
  const plainMode = tb.mode === "count"; // the simple counter for any dua
  const phase = FATIMA_PHASES[tb.phase];
  const zikr = findZikr(tb.zikr, state.customZikrs);

  const [flash, setFlash] = useState(null); // shows "33" for a moment before the next phase
  const [done, setDone] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [picker, setPicker] = useState(false);
  const [goalSheet, setGoalSheet] = useState(false);
  const [feelSheet, setFeelSheet] = useState(false);
  const feel = state.feel;
  const target = plainMode ? tb.plainTarget : tb.target;
  const fp = freeProgress(plainMode ? tb.plain : tb.freeCount, target, LOOP);
  const flashTimer = useRef(null);
  useEffect(() => () => clearTimeout(flashTimer.current), []);

  // Tasbeeh-e-Fatima fills the ring once per phase. The zikr counter works
  // like a real 33-bead tasbeeh: one bead lights per tap, and after 33 a new
  // loop starts; the gold ring shows progress towards the goal.
  const count = flash ?? (fatima ? tb.count : fp.count);
  const limit = fatima ? flash ?? phase.limit : target;
  const frac = fatima ? Math.min(1, count / limit) : Math.min(1, fp.progress);
  const lit = fatima ? Math.round(frac * BEADS) : fp.beads;
  const zikrTotal = plainMode ? tb.plainTotal : state.totals[zikr.id] || 0;

  // Ring geometry adapts to the screen.
  // The counter ring takes whatever height is left, so the whole screen
  // fits without scrolling on any phone.
  const tabSpace = 68 + Math.max(insets.bottom, 12) + 12;
  const tall = sh - insets.top - insets.bottom >= 760;
  const fixed = (fatima ? 392 : tall ? 454 : 412) + 42; // + the two-line mode buttons // + the row of dhikr choices // title, switch, chips or picker, Arabic, buttons
  // On tablets the ring grows with the screen (up to 460); phones keep 320.
  const big = Math.min(sw, sh) >= 600;
  const ring = Math.floor(Math.max(150, Math.min(big ? 480 : 336, sw - 54, sh - insets.top - tabSpace - fixed)));
  const fitsScreen = sh - insets.top - tabSpace - fixed >= 140;
  const R = ring * 0.39;
  const C = 2 * Math.PI * R;
  const beadR = ring * 0.47;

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
  // Every tap sends a soft gold ring out from the button, like a ripple of light.
  const ripple = useSharedValue(1);
  const rippleStyle = useAnimatedStyle(() => ({ opacity: 0.6 * (1 - ripple.value), transform: [{ scale: 1 + 0.42 * ripple.value }] }));

  const onTap = () => {
    tapFeel(feel);
    // A full loop of 33 beads (short of the goal) gets a firmer tick.
    const nextCount = (plainMode ? tb.plain : tb.freeCount) + 1;
    if (!fatima && nextCount % LOOP === 0 && (target === 0 || nextCount < target)) doneFeel(feel, false);
    bump.value = withSequence(withTiming(1.08, { duration: 70 }), withTiming(1, { duration: 160 }));
    ripple.value = 0;
    ripple.value = withTiming(1, { duration: 520 });
    update((s) => tapLogic(s).state);
  };

  // React to what the tap changed: a finished phase flashes its full count,
  // a finished round opens the celebration card.
  const prev = useRef({ phase: tb.phase, rounds: state.today.rounds, mode: tb.mode });
  useEffect(() => {
    const p = prev.current;
    const roundUp = state.today.rounds > p.rounds && p.mode === tb.mode;
    const phaseUp = fatima && p.mode === tb.mode && tb.phase === p.phase + 1;
    if (phaseUp || (roundUp && fatima)) {
      setFlash(FATIMA_PHASES[p.phase].limit);
      clearTimeout(flashTimer.current);
      flashTimer.current = setTimeout(() => setFlash(null), 450);
    }
    if (phaseUp || roundUp) doneFeel(state.feel, true);
    if (roundUp) setDone(true);
    prev.current = { phase: tb.phase, rounds: state.today.rounds, mode: tb.mode };
  }, [tb.phase, tb.mode, state.today.rounds, fatima]);

  const streak = visibleStreak(state);
  const week = tasbeehWeek(state, localDate());
  const todayTaps = week[6].n;
  const weekDays = week.filter((d) => d.r > 0 || d.n > 0).length;
  const still = useReducedMotion();
  const glowV = useSharedValue(0);
  useEffect(() => {
    if (still) return;
    glowV.value = withRepeat(withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [still, glowV]);
  const inviteGlow = useAnimatedStyle(() => ({ opacity: 0.25 + 0.65 * glowV.value }));
  const noArabic = plainMode || (!fatima && !zikr.arabic); // a personal dua typed without Arabic, or the plain counter
  const arabic = fatima ? phase.arabic : plainMode ? t("Counter") : zikr.arabic || zikr.title;
  const meaning = fatima ? t(phase.meaning) : plainMode ? t("Every tap is one more. Your count is kept for you.") : tz(zikr.meaning, zikr);
  const longText = arabic.length > 30;

  return (
    <View style={[styles.flex, { backgroundColor: tc.skyBottom }]}>
      <StatusBar style={day ? "dark" : "light"} />
      <View style={StyleSheet.absoluteFill} pointerEvents="none"><Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={tc.skyTop} />
            <Stop offset="1" stopColor={tc.skyBottom} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#sky)" />
      </Svg></View>
      <NightPattern opacity={day ? tc.pattern : 0.13} />
      <Decor width={sw} top={insets.top} day={day} />

      <ScrollView scrollEnabled={!fitsScreen} bounces={!fitsScreen} contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 10, paddingBottom: tabSpace, alignItems: "center" }} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, D.title]} accessibilityRole="header">{t("Tasbeeh")}</Text>
        <View style={styles.modeRow}>
        <View style={[styles.modeSwitch, D.panel]} accessibilityRole="tablist">
          {[
            ["fatima", t("Tasbeeh-e-Fatima"), "33 · 33 · 34"],
            ["free", t("Zikr counter"), t("{n} dhikr & your own duas", { n: ZIKR_LIST.length })],
            ["count", t("Counter"), t("Any dua, just count")],
          ].map(([m, label, sub]) => {
            const on = tb.mode === m;
            // While on Tasbeeh-e-Fatima, the Zikr counter glows softly, so
            // nobody misses that every other dhikr is one tap away.
            const invite = m === "free" && !on;
            return (
              <PressableScale
                key={m}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${label}. ${sub}`}
                onPress={() => update((s) => ({ ...s, tasbeeh: { ...s.tasbeeh, mode: m } }))}
                style={[styles.modeBtn, on && styles.modeBtnOn]}
              >
                {invite && !still ? <Animated.View pointerEvents="none" style={[styles.modeGlow, inviteGlow]} /> : null}
                <FitText style={[styles.modeText, { color: on ? "#141A3A" : invite ? gold.bright : day ? tc.sub : "#CAC6E2" }]} numberOfLines={1}>{label}</FitText>
                <FitText style={[styles.modeSub, { color: on ? "#3A2F14" : invite ? gold.soft : day ? tc.sub : "#A9A5C6" }]} numberOfLines={1}>{sub}</FitText>
              </PressableScale>
            );
          })}
        </View>
        </View>

        {fatima ? (
          <View style={styles.chips}>
            {FATIMA_PHASES.map((p, i) => {
              const state_ = i < tb.phase ? "done" : i === tb.phase ? "now" : "next";
              return (
                <View key={p.id} style={[styles.chip, state_ === "now" ? styles.chipNow : state_ === "done" ? styles.chipDone : [styles.chipNext, D.panel]]}>
                  <Text style={[styles.chipText, { color: state_ === "now" ? "#141A3A" : state_ === "done" ? doneInk : idleInk }]}>{p.label}</Text>
                  <Text style={[styles.chipSub, { color: state_ === "now" ? "#141A3A" : state_ === "done" ? doneInk : idleInk }]}>
                    {state_ === "done" ? t("Done") : `${p.limit}x`}
                  </Text>
                </View>
              );
            })}
          </View>
        ) : plainMode ? (
          <View style={styles.freeBox}>
            <View style={styles.targetRow}>
              <View style={[styles.pickerBtn, styles.flex, D.picker]}>
                <View style={styles.flex}>
                  <Text style={[styles.pickerOver, D.over]}>{t("Simple counter")}</Text>
                  <FitText style={[styles.pickerTitle, D.ink]} numberOfLines={1}>{t("Your daily dua")}</FitText>
                  <Text style={[styles.pickerLabel, D.sub]}>{t("Recite any dua you know by heart and tap once each time.")}</Text>
                </View>
              </View>
              <PressableScale onPress={() => setGoalSheet(true)} accessibilityLabel={`${t("Goal")}: ${target > 0 ? target : t("no limit")}. ${t("Tap to change")}`} style={[styles.goalBtn, D.panel]}>
                <Text style={[styles.pickerOver, D.over]}>{t("Goal")}</Text>
                <Text style={[styles.goalValue, D.ink]}>{target > 0 ? target.toLocaleString() : "∞"}</Text>
                <View style={{ transform: [{ rotate: "90deg" }] }}><ChevronIcon color={day ? gold.deep : gold.soft} size={14} /></View>
              </PressableScale>
            </View>
          </View>
        ) : (
          <View style={styles.freeBox}>
            <View style={styles.targetRow}>
              <PressableScale onPress={() => setPicker(true)} accessibilityLabel={`${t("Choose zikr")}. ${t("Now")}: ${tz(zikr.title, zikr)}`} style={[styles.pickerBtn, styles.flex, D.picker]}>
                <View style={styles.flex}>
                  <Text style={[styles.pickerOver, D.over]}>{zikr.custom ? t("Your dua") : t("Your zikr")}</Text>
                  <FitText style={[styles.pickerTitle, D.ink]} numberOfLines={1}>{tz(zikr.title, zikr)}</FitText>
                  <FitText style={[styles.pickerLabel, D.sub]} numberOfLines={1}>{zikr.label}</FitText>
                </View>
                <View style={styles.changePill}>
                  <Text style={styles.changeText}>{t("Change")}</Text>
                  <View style={{ transform: [{ rotate: "90deg" }] }}><ChevronIcon color="#141A3A" size={14} /></View>
                </View>
              </PressableScale>
              <PressableScale onPress={() => setGoalSheet(true)} accessibilityLabel={`${t("Goal")}: ${target > 0 ? target : t("no limit")}. ${t("Tap to change")}`} style={[styles.goalBtn, D.panel]}>
                <Text style={[styles.pickerOver, D.over]}>{t("Goal")}</Text>
                <Text style={[styles.goalValue, D.ink]}>{target > 0 ? target.toLocaleString() : "∞"}</Text>
                <View style={{ transform: [{ rotate: "90deg" }] }}><ChevronIcon color={day ? gold.deep : gold.soft} size={14} /></View>
              </PressableScale>
            </View>
            {tall ? <Text style={[styles.howTo, D.sub]}>{t("Tap the circle each time you say it. Every 33 taps the beads start a new loop.")}</Text> : null}
          </View>
        )}

        {/* The words, the ring and the buttons sit in the middle of the free space, so big screens look full. */}
        <View style={styles.middle}>
        <Animated.View key={arabic} entering={FadeIn.duration(300)} style={[styles.arabicBox, { height: fatima ? 104 : 136 }]}>
          <Text style={[styles.arabic, D.arabic, longText && styles.arabicLong, noArabic && styles.plainTitle, noArabic && D.ink]} adjustsFontSizeToFit minimumFontScale={0.6} numberOfLines={longText ? 2 : 1}>
            {arabic}
          </Text>
          <FitText style={[styles.meaning, D.sub]} numberOfLines={2}>{meaning}</FitText>
        </Animated.View>

        <View style={{ width: ring, height: ring, marginTop: 8 }}>
          <Mandala size={ring} color={day ? gold.deep : gold.bright} still={still} />
          {still ? null : MOTES.map((m, i) => <Mote key={i} {...m} ring={ring} color={day ? gold.base : "#F3D58A"} />)}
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
            <Defs>
              <RadialGradient id="beadGlow" cx="50%" cy="50%" r="50%">
                <Stop offset="0" stopColor="#FFF0C4" stopOpacity={0.9} />
                <Stop offset="1" stopColor="#FFF0C4" stopOpacity={0} />
              </RadialGradient>
            </Defs>
            {lit > 0 ? (
              <Circle
                cx={ring / 2 + beadR * Math.cos(((-90 + ((lit - 1) * 360) / BEADS) * Math.PI) / 180)}
                cy={ring / 2 + beadR * Math.sin(((-90 + ((lit - 1) * 360) / BEADS) * Math.PI) / 180)}
                r={ring * 0.045}
                fill="url(#beadGlow)"
              />
            ) : null}
            {Array.from({ length: BEADS }).map((_, i) => {
              const a = ((-90 + (i * 360) / BEADS) * Math.PI) / 180;
              const on = i < lit;
              return (
                <Circle
                  key={i}
                  cx={ring / 2 + beadR * Math.cos(a)}
                  cy={ring / 2 + beadR * Math.sin(a)}
                  r={on ? ring * 0.019 : ring * 0.016}
                  fill={on ? (day ? tc.beadOn : "#F0CF7E") : day ? tc.beadOff : "rgba(201,162,77,0.25)"}
                />
              );
            })}
            <Circle cx={ring / 2} cy={ring / 2} r={R} stroke={day ? tc.track : "rgba(201,162,77,0.16)"} strokeWidth={8} fill="none" />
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
          <Animated.View pointerEvents="none" style={[styles.ripple, { width: ring * BTN, height: ring * BTN, borderRadius: ring * BTN / 2, left: ring * (1 - BTN) / 2, top: ring * (1 - BTN) / 2 }, rippleStyle]} />
          <PressableScale
            onPress={onTap}
            haptic={false}
            scaleTo={0.94}
            accessibilityLabel={`${t("Count")}. ${count} / ${limit}`}
            style={[styles.tapBtn, { width: ring * BTN, height: ring * BTN, borderRadius: ring * BTN / 2, left: ring * (1 - BTN) / 2, top: ring * (1 - BTN) / 2, backgroundColor: tc.button }]}
          >
            <Pearl size={ring * BTN} base={tc.button} />
            <Animated.Text style={[styles.count, { fontSize: ring * 0.25 }, countStyle]}>{count}</Animated.Text>
            <Text style={styles.of}>{fatima ? `${t("of {n}", { n: limit })} · ${t("tap")}` : target > 0 ? t("of {n}", { n: target.toLocaleString() }) : t("no limit")}</Text>
            {!fatima && (target === 0 || target > LOOP) ? (
              <Text style={styles.loop}>{fp.loops ? t("loop {n} of {m}", { n: fp.loop, m: fp.loops }) : t("loop {n}", { n: fp.loop })}</Text>
            ) : null}
          </PressableScale>
        </View>

        {/* Reset and Sound & vibration sit either side of today's numbers, each with its name under it. */}
        <View style={styles.bottomRow}>
          <PressableScale onPress={() => setConfirmReset(true)} style={[styles.sideBtn, D.panel]} accessibilityLabel={t("Reset counter")}>
            <View style={[styles.sideIcon, { borderColor: day ? "rgba(169,131,58,0.55)" : "rgba(233,200,119,0.5)" }]}><ResetIcon size={18} color={day ? gold.deep : gold.soft} /></View>
            <FitText style={[styles.sideText, D.ink]} numberOfLines={1}>{t("Reset")}</FitText>
          </PressableScale>
          <View style={[styles.stats, D.panel]} accessible
            accessibilityLabel={`${fatima ? t("Today") : t("All time")} ${(fatima ? todayTaps : zikrTotal)}. ${t("This week")} ${weekDays}/7. ${t("Streak")} ${streak === 1 ? t("1 day") : t("{n} days", { n: streak })}.`}>
            <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
              <Defs>
                <LinearGradient id="statsBg" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor={day ? "#FFFFFF" : "#2A2F5C"} stopOpacity={day ? 0.85 : 0.9} />
                  <Stop offset="1" stopColor={day ? "#F6EBD2" : "#141A3A"} stopOpacity={day ? 0.85 : 0.9} />
                </LinearGradient>
              </Defs>
              <Rect x={0} y={0} width="100%" height="100%" rx={18} fill="url(#statsBg)" />
            </Svg>
            <View pointerEvents="none" style={[styles.statsFrame, { borderColor: day ? "rgba(169,131,58,0.35)" : "rgba(233,200,119,0.25)" }]} />
            <View style={styles.statCol}>
              <FitText style={[styles.statOver, D.over]} numberOfLines={1}>{fatima ? t("Today") : t("All time")}</FitText>
              <FitText style={[styles.statBig, D.num]} numberOfLines={1}>{(fatima ? todayTaps : zikrTotal).toLocaleString()}</FitText>
              <FitText style={[styles.statSmall, D.sub]} numberOfLines={1}>{fatima ? t("taps") : t("times")}</FitText>
            </View>
            <View style={[styles.statRule, { backgroundColor: day ? "rgba(169,131,58,0.3)" : "rgba(233,200,119,0.22)" }]} />
            <View style={styles.statCol}>
              <FitText style={[styles.statOver, D.over]} numberOfLines={1}>{t("Streak")}</FitText>
              <View style={styles.streakRow}>
                <FlameIcon size={15} color={day ? gold.deep : gold.bright} />
                <Text style={[styles.statBig, D.num]}>{streak}</Text>
              </View>
              <WeekStars week={week} day={day} small />
            </View>
          </View>
          <PressableScale onPress={() => setFeelSheet(true)} style={[styles.sideBtn, D.panel]} accessibilityLabel={t("Sound and vibration")}>
            <View style={[styles.sideIcon, { borderColor: day ? "rgba(169,131,58,0.55)" : "rgba(233,200,119,0.5)" }]}><FeelIcon feel={feel} size={19} color={day ? gold.deep : gold.soft} /></View>
            <FitText style={[styles.sideText, D.ink]} numberOfLines={1}>{feel.haptic !== "off" ? t("Vibration") : feel.sound !== "off" ? t("Sound") : t("Silent")}</FitText>
          </PressableScale>
        </View>
        </View>
      </ScrollView>

      <Modal transparent visible={done} animationType="fade" onRequestClose={() => setDone(false)}>
        <View style={styles.overlay}>
          <Animated.View entering={ZoomIn.springify().damping(14)} style={styles.card}>
            <StarMark color={gold.bright} />
            <Text style={styles.mashaallah}>{MASHAALLAH}</Text>
            <Text style={styles.cardTitle}>{fatima ? t("Tasbeeh complete") : `${target.toLocaleString()} × ${tz(zikr.title, zikr)}`}</Text>
            <Text style={styles.cardText}>
              {t("Round {n} done today. Your streak is {s} days.", { n: state.today.rounds, s: streak })}
            </Text>
            {fatima ? <Text style={styles.virtue}>{`${t("Tasbeeh Fatima: the Prophet ﷺ taught it to Fatimah and Ali for bedtime and said it is better for them than a servant.")} (Bukhari 3705)`}</Text> : null}
            <PressableScale onPress={() => setDone(false)} style={styles.cardBtn}>
              <Text style={styles.cardBtnText}>{t("Alhamdulillah")}</Text>
            </PressableScale>
          </Animated.View>
        </View>
      </Modal>

      <ZikrSheet
        visible={picker}
        onClose={() => setPicker(false)}
        state={state}
        update={update}
        onPicked={() => setPicker(false)}
      />
      <GoalSheet visible={goalSheet} onClose={() => setGoalSheet(false)} target={target} update={update} plain={plainMode} />
      <FeelSheet visible={feelSheet} onClose={() => setFeelSheet(false)} feel={feel} update={update} />

      <Modal transparent visible={confirmReset} animationType="fade" onRequestClose={() => setConfirmReset(false)}>
        <View style={styles.overlay}>
          <Animated.View entering={ZoomIn.duration(200)} style={styles.card}>
            <Text style={styles.cardTitle}>{t("Reset the counter?")}</Text>
            <Text style={styles.cardText}>{t("Today's rounds and your streak stay saved.")}</Text>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <PressableScale onPress={() => setConfirmReset(false)} style={[styles.cardBtn, styles.cardBtnGhost]}>
                <Text style={[styles.cardBtnText, { color: "#F7F3E8" }]}>{t("Cancel")}</Text>
              </PressableScale>
              <PressableScale
                onPress={() => {
                  update(resetCounter);
                  setConfirmReset(false);
                }}
                style={styles.cardBtn}
              >
                <Text style={styles.cardBtnText}>{t("Reset")}</Text>
              </PressableScale>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

// The list of zikr and duas, with the user's own duas on top.
function ZikrSheet({ visible, onClose, state, update, onPicked }) {
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ title: "", arabic: "", meaning: "" });
  const [error, setError] = useState("");
  const [confirmId, setConfirmId] = useState(null);
  const { height } = useWindowDimensions();
  const tb = state.tasbeeh;

  useEffect(() => {
    if (!visible) {
      setAdding(false);
      setError("");
      setConfirmId(null);
    }
  }, [visible]);

  const pick = (id) => {
    update((s) => ({ ...s, tasbeeh: { ...s.tasbeeh, mode: "free", zikr: id, freeCount: 0 } }));
    onPicked();
  };
  const save = () => {
    if (!form.title.trim()) {
      setError(t("Give your dua a name first."));
      return;
    }
    update((s) => addCustom(s, form));
    setForm({ title: "", arabic: "", meaning: "" });
    setAdding(false);
    onPicked();
  };

  const row = (z) => {
    const on = z.id === tb.zikr;
    const total = state.totals[z.id] || 0;
    return (
      <PressableScale
        key={z.id}
        scaleTo={0.98}
        accessibilityState={{ selected: on }}
        accessibilityLabel={`${tz(z.title, z)}. ${z.label}. ${tz(z.meaning, z)}${on ? `. ${t("Selected")}` : ""}`}
        onPress={() => pick(z.id)}
        style={[sheetStyles.row, on && sheetStyles.rowOn]}
      >
        <View style={sheetStyles.rowTop}>
          <View style={[sheetStyles.check, on && sheetStyles.checkOn]}>{on ? <Text style={sheetStyles.checkMark}>✓</Text> : null}</View>
          <View style={styles.flex}>
            <Text style={[sheetStyles.title, on && { color: gold.bright }]}>{tz(z.title, z)}</Text>
            <Text style={sheetStyles.label}>{z.label}</Text>
          </View>
          {total > 0 ? <Text style={sheetStyles.total}>{t("{n} said", { n: total.toLocaleString() })}</Text> : null}
        </View>
        {z.arabic ? <Text style={[sheetStyles.arabic, on && { color: gold.bright }]}>{z.arabic}</Text> : null}
        {z.meaning ? <Text style={sheetStyles.meaning}>{tz(z.meaning, z)}</Text> : null}
        {z.custom ? (
          <PressableScale
            haptic={false}
            accessibilityLabel={confirmId === z.id ? t("Tap again to remove") : `${t("Remove")} ${tz(z.title, z)}`}
            onPress={() => {
              if (confirmId === z.id) update((s) => removeCustom(s, z.id));
              else setConfirmId(z.id);
            }}
            style={sheetStyles.remove}
          >
            <Text style={sheetStyles.removeText}>{confirmId === z.id ? t("Tap again to remove") : t("Remove")}</Text>
          </PressableScale>
        ) : null}
      </PressableScale>
    );
  };

  return (
    <Sheet tone="tasbeeh"
      visible={visible}
      onClose={onClose}
      title={adding ? t("Add your own dua") : t("Choose a zikr")}
      subtitle={adding ? t("It stays on your phone only") : t("Drag down or tap outside to close")}
    >
      {adding ? (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 10, paddingBottom: 8 }}>
          <Text style={sheetStyles.fieldLabel}>{t("Name")}</Text>
          <TextInput
            value={form.title}
            onChangeText={(v) => {
              setForm((f) => ({ ...f, title: v }));
              if (error) setError("");
            }}
            placeholder={t("Dua for my parents")}
            placeholderTextColor="#8A84B3"
            maxLength={60}
            style={[sheetStyles.input, error ? { borderColor: "#E58A8A" } : null]}
          />
          {error ? <Text style={sheetStyles.error}>{error}</Text> : null}
          <Text style={sheetStyles.fieldLabel}>{t("Arabic (optional)")}</Text>
          <TextInput
            value={form.arabic}
            onChangeText={(v) => setForm((f) => ({ ...f, arabic: v }))}
            placeholder="رَبِّ ٱرْحَمْهُمَا"
            placeholderTextColor="#8A84B3"
            maxLength={300}
            multiline
            style={[sheetStyles.input, sheetStyles.inputArabic]}
          />
          <Text style={sheetStyles.fieldLabel}>{t("Meaning or note (optional)")}</Text>
          <TextInput
            value={form.meaning}
            onChangeText={(v) => setForm((f) => ({ ...f, meaning: v }))}
            placeholder={t("My Lord, have mercy on them")}
            placeholderTextColor="#8A84B3"
            maxLength={300}
            multiline
            style={[sheetStyles.input, { minHeight: 64 }]}
          />
          <View style={{ flexDirection: "row", gap: 10, marginTop: 4 }}>
            <PressableScale onPress={() => setAdding(false)} style={[sheetStyles.btn, sheetStyles.btnGhost]}>
              <Text style={[sheetStyles.btnText, { color: "#F7F3E8" }]}>{t("Back")}</Text>
            </PressableScale>
            <PressableScale onPress={save} style={[sheetStyles.btn, styles.flex]}>
              <Text style={sheetStyles.btnText}>{t("Save and start counting")}</Text>
            </PressableScale>
          </View>
        </ScrollView>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingBottom: 8 }} style={{ maxHeight: height * 0.66 }}>
          <PressableScale onPress={() => setAdding(true)} style={sheetStyles.add} accessibilityLabel={t("Add your own dua")}>
            <Text style={sheetStyles.addPlus}>+</Text>
            <View style={styles.flex}>
              <Text style={sheetStyles.addTitle}>{t("Add your own dua")}</Text>
              <Text style={sheetStyles.addSub}>{t("Count any personal dua or zikr")}</Text>
            </View>
          </PressableScale>
          {state.customZikrs.length ? <Text style={sheetStyles.section}>{t("Your duas")}</Text> : null}
          {state.customZikrs.map(row)}
          <Text style={sheetStyles.section}>{t("Zikr and duas")}</Text>
          {ZIKR_LIST.map(row)}
        </ScrollView>
      )}
    </Sheet>
  );
}

// Choose how many counts make one round, or count with no limit.
function GoalSheet({ visible, onClose, target, update, plain }) {
  const [custom, setCustom] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    if (!visible) {
      setCustom("");
      setError("");
    }
  }, [visible]);
  const choose = (n) => {
    update((s) => ({ ...s, tasbeeh: plain ? { ...s.tasbeeh, plainTarget: n, plain: 0 } : { ...s.tasbeeh, target: n, freeCount: 0 } }));
    onClose();
  };
  const setOwn = () => {
    const n = parseInt(custom, 10);
    if (!Number.isInteger(n) || n < 1 || n > MAX_GOAL) {
      setError(t("Enter a number from 1 to {max}.", { max: MAX_GOAL.toLocaleString() }));
      return;
    }
    choose(n);
  };
  return (
    <Sheet tone="tasbeeh" visible={visible} onClose={onClose} title={t("Set your goal")} subtitle={t("How many times you want to say it")}>
      <View style={sheetStyles.goalGrid}>
        {GOALS.map((n) => {
          const on = n === target;
          return (
            <PressableScale
              key={n}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={n > 0 ? t("{n} times", { n }) : t("No limit")}
              onPress={() => choose(n)}
              style={[sheetStyles.goal, on && sheetStyles.goalOn]}
            >
              <Text style={[sheetStyles.goalNum, on && { color: "#141A3A" }]}>{n > 0 ? n.toLocaleString() : "∞"}</Text>
              <Text style={[sheetStyles.goalSub, on && { color: "#141A3A" }]}>{n > 0 ? (Math.ceil(n / LOOP) === 1 ? t("1 loop") : t("{n} loops", { n: Math.ceil(n / LOOP) })) : t("no limit")}</Text>
            </PressableScale>
          );
        })}
      </View>
      <Text style={sheetStyles.fieldLabel}>{t("Or your own number")}</Text>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <TextInput
          value={custom}
          onChangeText={(v) => {
            setCustom(v.replace(/[^0-9]/g, "").slice(0, 6));
            if (error) setError("");
          }}
          keyboardType="number-pad"
          placeholder={t("e.g. 313")}
          placeholderTextColor="#8A84B3"
          style={[sheetStyles.input, styles.flex, error ? { borderColor: "#E58A8A" } : null]}
        />
        <PressableScale onPress={setOwn} style={sheetStyles.btn}>
          <Text style={sheetStyles.btnText}>{t("Set")}</Text>
        </PressableScale>
      </View>
      {error ? <Text style={sheetStyles.error}>{error}</Text> : null}
      <Text style={sheetStyles.note}>{t("The 33 beads light up one by one and start again for each loop. The gold ring fills up to your goal, and the counter keeps a total for every zikr.")}</Text>
    </Sheet>
  );
}

// A speaker when the beads make a sound, a buzzing phone when they only
// vibrate, and a quiet phone when both are off.
function FeelIcon({ feel, color, size = 22 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {feel.sound !== "off" ? (
        <>
          <Path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
          <Path d="M15.5 9a4 4 0 0 1 0 6" />
          <Path d="M18 6.5a7.5 7.5 0 0 1 0 11" />
        </>
      ) : (
        <>
          <Rect x={8} y={4} width={8} height={16} rx={2} />
          {feel.haptic !== "off" ? (
            <>
              <Path d="M4.5 9v6" />
              <Path d="M19.5 9v6" />
            </>
          ) : (
            <Path d="M4 4l16 16" />
          )}
        </>
      )}
    </Svg>
  );
}

// Choose how a tap feels: vibration strength and a bead sound. Picking an
// option plays it once so you can hear and feel it.
function FeelSheet({ visible, onClose, feel, update }) {
  const pick = (patch) => {
    const next = { ...feel, ...patch };
    update((s) => setFeel(s, patch));
    tapFeel(next);
  };
  const Group = ({ title, k, options }) => (
    <>
      <Text style={sheetStyles.fieldLabel}>{title}</Text>
      <View style={sheetStyles.feelRow}>
        {options.map(([v, label, sub]) => {
          const on = feel[k] === v;
          return (
            <PressableScale key={v} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`${title}: ${label}`}
              onPress={() => pick({ [k]: v })} style={[sheetStyles.feelOpt, on && sheetStyles.goalOn]}>
              <Text style={[sheetStyles.feelName, on && { color: "#141A3A" }]}>{label}</Text>
              <FitText style={[sheetStyles.goalSub, on && { color: "#141A3A" }]} numberOfLines={1}>{sub}</FitText>
            </PressableScale>
          );
        })}
      </View>
    </>
  );
  return (
    <Sheet tone="tasbeeh" visible={visible} onClose={onClose} title={t("Sound and vibration")} subtitle={t("How each tap feels")}>
      <Group title={t("Vibration")} k="haptic" options={[["off", t("Off"), t("silent")], ["light", t("Light"), t("soft tick")], ["strong", t("Strong"), t("firm knock")]]} />
      <Group title={t("Sound")} k="sound" options={[["off", t("Off"), t("silent")], ["soft", t("Tick"), t("counter click")], ["bead", t("Bead"), t("bead clack")]]} />
      <Text style={sheetStyles.note}>{t("Sounds follow your phone's silent switch. A finished round plays a soft chime when sound is on.")}</Text>
    </Sheet>
  );
}

// Hanging lanterns at the screen edges, a crescent, and a mihrab arch
// framing the counter. Kept clear of the title and chips.
function Decor({ width, top, day }) {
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
        {day ? (
          <>
            <Circle cx={width - 100} cy={top + 26} r={11} fill="#E9B949" />
            <Circle cx={width - 100} cy={top + 26} r={19} fill="#F6D98B" fillOpacity={0.35} />
          </>
        ) : (
          <Path d={`M${width - 70} ${top + 6}a14 14 0 1 0 9 23 11.5 11.5 0 1 1-9-23z`} fill={gold.soft} fillOpacity={0.9} />
        )}
      </Svg>
    </View>
  );
}

const NONE = {};
const DAY = { ink: "#1C2556", sub: "#59618E" };
const dayStyles = StyleSheet.create({
  title: { color: DAY.ink },
  ink: { color: DAY.ink },
  sub: { color: DAY.sub },
  over: { color: gold.deep },
  num: { color: gold.deep },
  arabic: { color: "#8A6A2B" },
  panel: { backgroundColor: "rgba(255,255,255,0.6)", borderColor: "rgba(169,131,58,0.5)" },
  picker: { backgroundColor: "rgba(255,255,255,0.75)" },
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  title: { fontFamily: fonts.display, fontSize: 26, color: "#F7F3E8" },
  modeRow: { flexDirection: "row", alignItems: "center", marginTop: 8, width: "100%", maxWidth: 560, paddingHorizontal: 16 },
  feelBtn: { width: 46, height: 46, borderRadius: 23, borderWidth: 1, borderColor: "rgba(201,162,77,0.45)", backgroundColor: "rgba(255,255,255,0.06)", alignItems: "center", justifyContent: "center" },
  modeSwitch: { flex: 1, flexDirection: "row", padding: 4, gap: 4, borderRadius: 24, backgroundColor: "rgba(255,255,255,0.06)", borderWidth: 1, borderColor: "rgba(201,162,77,0.35)" },
  modeBtn: { flex: 1, height: 48, maxWidth: 190, paddingHorizontal: 8, borderRadius: 20, justifyContent: "center", alignItems: "center" },
  modeGlow: { ...StyleSheet.absoluteFillObject, borderRadius: 20, borderWidth: 1.4, borderColor: gold.bright },
  modeSub: { fontFamily: fonts.bodyMedium, fontSize: 10, marginTop: 1 },
  modeBtnOn: { backgroundColor: gold.base },
  modeText: { fontFamily: fonts.bodySemi, fontSize: 12 },
  chips: { flexDirection: "row", gap: 8, paddingHorizontal: 24, marginTop: 16, alignSelf: "center", maxWidth: 560, width: "100%" },
  chip: { flex: 1, height: 50, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  chipNow: { backgroundColor: gold.base },
  chipDone: { backgroundColor: "rgba(201,162,77,0.18)", borderWidth: 1, borderColor: "rgba(201,162,77,0.5)" },
  chipNext: { backgroundColor: "rgba(255,255,255,0.04)", borderWidth: 1, borderColor: "rgba(255,255,255,0.14)" },
  chipText: { fontFamily: fonts.bodySemi, fontSize: 12, textAlign: "center" },
  chipSub: { fontFamily: fonts.body, fontSize: 11 },
  freeBox: { alignSelf: "center", maxWidth: 560, width: "100%", paddingHorizontal: 24, marginTop: 14, gap: 8 },
  pickerBtn: { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 18, borderWidth: 1.5, borderColor: gold.base, backgroundColor: "rgba(201,162,77,0.14)", paddingHorizontal: 14, paddingVertical: 10, shadowColor: gold.base, shadowOpacity: 0.35, shadowRadius: 12, shadowOffset: { width: 0, height: 0 }, elevation: 6 },
  changePill: { flexDirection: "row", alignItems: "center", gap: 1, backgroundColor: gold.base, borderRadius: 12, paddingLeft: 8, paddingRight: 4, height: 24 },
  changeText: { fontFamily: fonts.bodyBold, fontSize: 11, color: "#141A3A" },
  goalBtn: { width: 70, alignSelf: "stretch", borderRadius: 18, borderWidth: 1, borderColor: "rgba(201,162,77,0.55)", backgroundColor: "rgba(255,255,255,0.06)", alignItems: "center", justifyContent: "center", paddingVertical: 6 },
  goalValue: { fontFamily: fonts.display, fontSize: 22, color: "#F7F3E8", lineHeight: 26 },
  loop: { fontFamily: fonts.bodySemi, fontSize: 11, color: gold.soft, marginTop: 4, backgroundColor: "rgba(201,162,77,0.15)", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, overflow: "hidden" },
  pickerOver: { fontFamily: fonts.bodySemi, fontSize: 10.5, letterSpacing: 0.8, textTransform: "uppercase", color: gold.soft },
  pickerTitle: { fontFamily: fonts.display, fontSize: 17, color: "#F7F3E8", marginTop: 1 },
  pickerLabel: { fontFamily: fonts.body, fontSize: 12, color: "#CAC6E2" },
  targetRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  howTo: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: "#CAC6E2", textAlign: "center" },
  targetSwitch: { flexDirection: "column", gap: 4, padding: 3, borderRadius: 16, backgroundColor: "rgba(255,255,255,0.06)", borderWidth: 1, borderColor: "rgba(201,162,77,0.35)" },
  targetBtn: { height: 28, minWidth: 48, paddingHorizontal: 10, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  targetOn: { backgroundColor: gold.base },
  targetText: { fontFamily: fonts.bodyBold, fontSize: 13 },
  sheetBackdrop: { flex: 1, backgroundColor: "rgba(4,14,20,0.6)", justifyContent: "flex-end" },
  sheet: { backgroundColor: "#18214C", borderTopLeftRadius: 28, borderTopRightRadius: 28, borderWidth: 1, borderColor: "rgba(201,162,77,0.5)", paddingHorizontal: 18, paddingTop: 10, width: "100%", maxWidth: 620, alignSelf: "center" },
  sheetHandle: { width: 44, height: 5, borderRadius: 3, backgroundColor: "rgba(231,211,161,0.5)", alignSelf: "center", marginBottom: 10 },
  sheetTitle: { fontFamily: fonts.display, fontSize: 24, color: "#F7F3E8", marginBottom: 10 },
  zRow: { borderRadius: 18, borderWidth: 1, borderColor: "rgba(201,162,77,0.25)", backgroundColor: "rgba(255,255,255,0.04)", padding: 14, gap: 2 },
  zRowOn: { borderColor: gold.base, backgroundColor: "rgba(201,162,77,0.14)" },
  zArabic: { fontFamily: fonts.quran, fontSize: 22, lineHeight: 55, color: gold.soft, textAlign: "right", writingDirection: "rtl" },
  zTitle: { fontFamily: fonts.bodyBold, fontSize: 14, color: "#F7F3E8" },
  zLabel: { fontFamily: fonts.bodyMedium, fontSize: 12.5, color: "#E4E1F2" },
  zMeaning: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: "#ADA8D2" },
  middle: { flexGrow: 1, alignSelf: "stretch", alignItems: "center", justifyContent: "center" },
  arabicBox: { alignItems: "center", paddingHorizontal: 24, marginTop: 10, height: 104, justifyContent: "center" },
  arabic: { fontFamily: fonts.quran, fontSize: 38, lineHeight: 95, color: gold.bright, textAlign: "center", writingDirection: "rtl" },
  arabicLong: { fontSize: 26, lineHeight: 64 },
  plainTitle: { fontFamily: fonts.display, fontSize: 30, lineHeight: 38, writingDirection: "ltr" },
  meaning: { fontFamily: fonts.body, fontSize: 13, color: "#CAC6E2", textAlign: "center" },
  ripple: { position: "absolute", borderWidth: 2, borderColor: gold.bright },
  virtue: { fontFamily: fonts.display, fontSize: 15, lineHeight: 21, color: "#E8D6B0", textAlign: "center", fontStyle: "italic" },
  tapBtn: { overflow: "hidden", position: "absolute", borderWidth: 2, borderColor: gold.soft, alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOpacity: 0.45, shadowRadius: 18, shadowOffset: { width: 0, height: 12 }, elevation: 12 },
  count: { fontFamily: fonts.display, color: "#F7F3E8" },
  of: { fontFamily: fonts.body, fontSize: 12, color: "#CAC6E2", marginTop: 2 },
  bottomRow: { flexDirection: "row", alignItems: "stretch", gap: 8, paddingHorizontal: 16, marginTop: 16, alignSelf: "center", maxWidth: 560, width: "100%" },
  sideBtn: { width: 68, height: 72, borderRadius: 18, borderWidth: 1, borderColor: "rgba(201,162,77,0.45)", backgroundColor: "rgba(255,255,255,0.06)", alignItems: "center", justifyContent: "center", gap: 4 },
  sideIcon: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  sideText: { fontFamily: fonts.bodySemi, fontSize: 10.5, color: "#F7F3E8", textAlign: "center" },
  stats: { flex: 1, height: 72, borderRadius: 18, borderWidth: 1, borderColor: "rgba(201,162,77,0.45)", flexDirection: "row", alignItems: "center", paddingHorizontal: 6, overflow: "hidden" },
  statsFrame: { position: "absolute", top: 3, left: 3, right: 3, bottom: 3, borderRadius: 15, borderWidth: 1 },
  statCol: { flex: 1, alignItems: "center", gap: 1 },
  weekCol: { alignItems: "center", gap: 3, paddingHorizontal: 4 },
  statRule: { width: 1, height: 40 },
  statOver: { fontFamily: fonts.bodySemi, fontSize: 9.5, letterSpacing: 0.6, color: gold.soft, textTransform: "uppercase", textAlign: "center" },
  statBig: { fontFamily: fonts.display, fontSize: 22, lineHeight: 26, color: gold.bright, textAlign: "center" },
  statSmall: { fontFamily: fonts.body, fontSize: 10.5, color: "#CAC6E2", textAlign: "center" },
  streakRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  overlay: { flex: 1, backgroundColor: "rgba(4,14,20,0.7)", alignItems: "center", justifyContent: "center", padding: 24 },
  card: { width: "100%", maxWidth: 320, borderRadius: 28, backgroundColor: "#18214C", borderWidth: 1.5, borderColor: gold.base, padding: 24, alignItems: "center", gap: 8 },
  mashaallah: { fontFamily: fonts.quran, fontSize: 30, lineHeight: 75, color: gold.bright },
  cardTitle: { fontFamily: fonts.display, fontSize: 24, color: "#F7F3E8", textAlign: "center" },
  cardText: { fontFamily: fonts.body, fontSize: 13, lineHeight: 20, color: "#CAC6E2", textAlign: "center", marginBottom: 6 },
  cardBtn: { height: 46, paddingHorizontal: 26, borderRadius: 14, backgroundColor: gold.base, alignItems: "center", justifyContent: "center" },
  cardBtnGhost: { backgroundColor: "transparent", borderWidth: 1, borderColor: "rgba(201,162,77,0.5)" },
  cardBtnText: { fontFamily: fonts.bodyBold, fontSize: 14, color: "#141A3A" },
});

const sheetStyles = StyleSheet.create({
  section: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase", color: gold.soft, marginTop: 6 },
  row: { borderRadius: 20, borderWidth: 1, borderColor: "rgba(201,162,77,0.22)", backgroundColor: "rgba(255,255,255,0.045)", padding: 14, gap: 6 },
  rowOn: { borderColor: gold.bright, borderWidth: 1.5, backgroundColor: "rgba(201,162,77,0.16)" },
  rowTop: { flexDirection: "row", alignItems: "center", gap: 10 },
  check: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderColor: "rgba(231,211,161,0.5)", alignItems: "center", justifyContent: "center" },
  checkOn: { backgroundColor: gold.bright, borderColor: gold.bright },
  checkMark: { color: "#141A3A", fontFamily: fonts.bodyBold, fontSize: 13, lineHeight: 16 },
  title: { fontFamily: fonts.display, fontSize: 19, color: "#F7F3E8" },
  label: { fontFamily: fonts.bodyMedium, fontSize: 12.5, color: "#E4E1F2" },
  total: { fontFamily: fonts.bodySemi, fontSize: 11, color: gold.soft, backgroundColor: "rgba(201,162,77,0.15)", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, overflow: "hidden" },
  arabic: { fontFamily: fonts.quran, fontSize: 22, lineHeight: 55, color: gold.soft, textAlign: "right", writingDirection: "rtl" },
  meaning: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18, color: "#B8B3D6" },
  remove: { alignSelf: "flex-start", paddingVertical: 4, paddingHorizontal: 10, borderRadius: 10, borderWidth: 1, borderColor: "rgba(229,138,138,0.6)" },
  removeText: { fontFamily: fonts.bodySemi, fontSize: 11.5, color: "#F0A8A8" },
  add: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 20, borderWidth: 1.5, borderStyle: "dashed", borderColor: gold.base, padding: 14 },
  addPlus: { width: 36, height: 36, borderRadius: 18, backgroundColor: gold.base, color: "#141A3A", textAlign: "center", lineHeight: 36, fontFamily: fonts.bodyBold, fontSize: 22, overflow: "hidden" },
  addTitle: { fontFamily: fonts.bodyBold, fontSize: 14, color: "#F7F3E8" },
  addSub: { fontFamily: fonts.body, fontSize: 12, color: "#B8B3D6" },
  fieldLabel: { fontFamily: fonts.bodySemi, fontSize: 12, color: gold.soft, marginTop: 4 },
  input: { minHeight: 48, borderRadius: 14, borderWidth: 1, borderColor: "rgba(201,162,77,0.45)", backgroundColor: "rgba(255,255,255,0.06)", color: "#F7F3E8", paddingHorizontal: 14, paddingVertical: 10, fontFamily: fonts.body, fontSize: 16 },
  inputArabic: { fontFamily: fonts.quran, fontSize: 20, textAlign: "right", writingDirection: "rtl", minHeight: 56 },
  error: { fontFamily: fonts.body, fontSize: 13, color: "#F0A8A8" },
  btn: { height: 48, paddingHorizontal: 20, borderRadius: 14, backgroundColor: gold.base, alignItems: "center", justifyContent: "center" },
  btnGhost: { backgroundColor: "transparent", borderWidth: 1, borderColor: "rgba(201,162,77,0.5)" },
  btnText: { fontFamily: fonts.bodyBold, fontSize: 14, color: "#141A3A", textAlign: "center" },
  goalGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 6 },
  goal: { width: "31%", flexGrow: 1, height: 70, borderRadius: 18, borderWidth: 1, borderColor: "rgba(201,162,77,0.4)", backgroundColor: "rgba(255,255,255,0.05)", alignItems: "center", justifyContent: "center" },
  goalOn: { backgroundColor: gold.bright, borderColor: gold.bright },
  feelRow: { flexDirection: "row", gap: 8, marginBottom: 8 },
  feelOpt: { flex: 1, height: 62, borderRadius: 18, borderWidth: 1, borderColor: "rgba(201,162,77,0.4)", backgroundColor: "rgba(255,255,255,0.05)", alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  feelName: { fontFamily: fonts.display, fontSize: 19, color: "#F7F3E8" },
  goalNum: { fontFamily: fonts.display, fontSize: 26, color: "#F7F3E8" },
  goalSub: { fontFamily: fonts.body, fontSize: 11, color: "#B8B3D6" },
  note: { fontFamily: fonts.body, fontSize: 12, lineHeight: 18, color: "#B8B3D6", marginTop: 12, marginBottom: 4 },
});

// The counter button as a pearl of light: deep in colour at the edge, lit at
// the centre, a gold rim and a quiet ring of eight-point stars inside it.
function Pearl({ size, base }) {
  const c = size / 2;
  const star = (x, y, r) => {
    const pts = [];
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI / 8) * i - Math.PI / 2;
      const rr = i % 2 ? r * 0.55 : r;
      pts.push(`${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)}`);
    }
    return `M${pts.join("L")}Z`;
  };
  return (
    <Svg width={size} height={size} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <RadialGradient id="pearl" cx="42%" cy="35%" r="70%">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.28} />
          <Stop offset="0.45" stopColor={base} stopOpacity={1} />
          <Stop offset="1" stopColor="#000000" stopOpacity={0.35} />
        </RadialGradient>
      </Defs>
      <Circle cx={c} cy={c} r={c} fill={base} />
      <Circle cx={c} cy={c} r={c} fill="url(#pearl)" />
      <Circle cx={c} cy={c} r={c * 0.86} fill="none" stroke={gold.base} strokeOpacity={0.35} strokeWidth={1} />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
        return <Path key={i} d={star(c + c * 0.86 * Math.cos(a), c + c * 0.86 * Math.sin(a), c * 0.05)} fill={gold.bright} fillOpacity={0.7} />;
      })}
      <Path d={`M${c * 0.45} ${c * 0.55}A${c * 0.75} ${c * 0.75} 0 0 1 ${c * 1.2} ${c * 0.28}`} stroke="#FFFFFF" strokeOpacity={0.22} strokeWidth={c * 0.06} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

// A slow-turning eight-point star rosette behind the ring, like the
// ceiling of a masjid. One full turn takes two minutes.
function Mandala({ size, color, still }) {
  const turn = useSharedValue(0);
  useEffect(() => {
    if (still) return;
    turn.value = withRepeat(withTiming(360, { duration: 120000, easing: Easing.linear }), -1, false);
  }, [still, turn]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));
  const c = size / 2;
  const square = (r, rot) => {
    const pts = [0, 1, 2, 3].map((i) => {
      const a = ((rot + i * 90) * Math.PI) / 180;
      return `${(c + r * Math.cos(a)).toFixed(1)} ${(c + r * Math.sin(a)).toFixed(1)}`;
    });
    return `M${pts.join("L")}Z`;
  };
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      <Svg width={size} height={size}>
        {[0.5, 0.36].map((k, i) => (
          <React.Fragment key={k}>
            <Path d={square(size * k, 45)} fill="none" stroke={color} strokeOpacity={i ? 0.14 : 0.1} strokeWidth={1} />
            <Path d={square(size * k, 0)} fill="none" stroke={color} strokeOpacity={i ? 0.14 : 0.1} strokeWidth={1} />
          </React.Fragment>
        ))}
        <Circle cx={c} cy={c} r={size * 0.43} fill="none" stroke={color} strokeOpacity={0.08} strokeWidth={1} strokeDasharray="2 6" />
      </Svg>
    </Animated.View>
  );
}

// Specks of light that rise slowly around the ring and fade, like noor.
const MOTES = [
  { x: 0.12, size: 3, delay: 0, dur: 7000 },
  { x: 0.27, size: 2, delay: 2600, dur: 8200 },
  { x: 0.44, size: 2.5, delay: 5200, dur: 7600 },
  { x: 0.6, size: 2, delay: 1300, dur: 9000 },
  { x: 0.76, size: 3, delay: 3900, dur: 7200 },
  { x: 0.9, size: 2, delay: 6400, dur: 8600 },
];
function Mote({ x, size, delay, dur, ring, color }) {
  const v = useSharedValue(0);
  useEffect(() => {
    const id = setTimeout(() => {
      v.value = withRepeat(withTiming(1, { duration: dur, easing: Easing.linear }), -1, false);
    }, delay);
    return () => clearTimeout(id);
  }, [v, delay, dur]);
  const style = useAnimatedStyle(() => ({
    opacity: v.value < 0.15 ? v.value / 0.15 : 1 - (v.value - 0.15) / 0.85,
    transform: [{ translateY: -v.value * ring * 0.8 }],
  }));
  return (
    <Animated.View pointerEvents="none"
      style={[{ position: "absolute", left: x * ring, top: ring * 0.9, width: size * 2, height: size * 2, borderRadius: size, backgroundColor: color, shadowColor: color, shadowOpacity: 0.9, shadowRadius: 4 }, style]} />
  );
}

// The week of light: seven stars, oldest on the left. A full star for a day
// with a finished round, a soft one for a day with some tasbeeh, a ring around today.
function WeekStars({ week, day, small }) {
  const lit = day ? gold.deep : gold.bright;
  const star = (cx, cy, r) => {
    const pts = [];
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI / 8) * i - Math.PI / 2;
      const rr = i % 2 ? r * 0.55 : r;
      pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`);
    }
    return `M${pts.join("L")}Z`;
  };
  const W = small ? 84 : 126;
  const step = W / 7;
  return (
    <Svg width={W} height={small ? 14 : 24}>
      {week.map((d, i) => {
        const cx = step * i + step / 2;
        return (
          <React.Fragment key={d.date}>
            {d.isToday ? <Circle cx={cx} cy={small ? 7 : 12} r={small ? 6.5 : 9.5} fill="none" stroke={lit} strokeOpacity={0.6} strokeWidth={1} /> : null}
            <Path d={star(cx, small ? 7 : 12, small ? 4.6 : 7)} fill={d.r > 0 ? lit : d.n > 0 ? lit : "none"} fillOpacity={d.r > 0 ? 1 : 0.35} stroke={lit} strokeOpacity={0.55} strokeWidth={0.8} />
          </React.Fragment>
        );
      })}
    </Svg>
  );
}
