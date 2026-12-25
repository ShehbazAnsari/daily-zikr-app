import React, { memo, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from "react-native";
import { useIsFocused } from "@react-navigation/native";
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
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, RadialGradient, Rect, Stop } from "react-native-svg";
import { LinearGradient as Fill } from "expo-linear-gradient";
import { Image } from "expo-image";
import { useApp } from "../state/AppState";
import { addCustom, freeProgress, localDate, removeCustom, resetCounter, setFeel, tap as tapLogic, tasbeehWeek, visibleStreak } from "../state/logic";
import { doneFeel, readySound, tapFeel } from "../feel";
import { BEADS as LOOP, FATIMA_PHASES, GOALS, MASHAALLAH, MAX_GOAL, ZIKRS as ZIKR_LIST, findZikr } from "../data/zikr";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import PressableScale from "../components/PressableScale";
import { makeFingers } from "../fingers";
import { ChevronIcon, ResetIcon, SpeakerIcon, StarMark, VibrateIcon } from "../components/Icons";
import Sheet, { SheetScroll } from "../components/Sheet";
import { t } from "../i18n";
import FeelSheet from "../components/FeelSheet";
import FitText from "../components/FitText";
import TapHint from "../components/TapHint";
import BeadMala, { LAYER_TOP, STRING_Y } from "../components/BeadMala";
import { PerchBird, WeatherFront, useClock, useWeather } from "../components/Weather";
import { darkSky, openSky } from "../weather";
import { fatimaPart, nearGoal } from "../heartPath";
import BeadSheet from "../components/BeadSheet";
import TasbeehSky from "../components/TasbeehSky";
import { SCENES, beadById, sceneById } from "../data/beads";
import { NEXT_ON } from "../next";
import { NEXT_ART } from "../data/nextPieces";
import { HeartScene, HeartSky, RoseScene, WithHeart, WithRose, gardenBox, heartBox, useSceneMove } from "../components/NextScenes";

// Built-in zikr text is translated; a dua the user typed is shown as typed.
const tz = (text, z) => (z && z.custom ? text : t(text));

const ACircle = Animated.createAnimatedComponent(Circle);

// A tap changes one number. Everything that stays the same is kept from the
// last drawing (useMemo / memo below), so fast counting stays smooth on any phone:
// a closed panel is not drawn at all, the beads and the glow move by themselves.
const whileOpen = (C) => memo(C, (a, b) => !a.visible && !b.visible);

const FATIMA_LIMITS = FATIMA_PHASES.map((p) => p.limit);
const EDGE = 16; // px at each side where a touch may be the phone's back gesture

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
  const [beadSheet, setBeadSheet] = useState(false);
  const mala = useRef(null); // pulled by one bead on every tap
  const ripple = useRef(null);
  const still = useReducedMotion();
  // Day or night follows the app's look (Auto by the clock): the "Auto" stone
  // and the "Your beads" scene change with it.
  const night = !day;
  const bead = useMemo(() => beadById(tb.bead, night), [tb.bead, night]);
  const scene = useMemo(() => sceneById(tb.scene, undefined, { bead: bead.id, night }), [tb.scene, bead.id, night]);
  const wx = useWeather(scene.weather, still);
  const rainClock = useClock(!!wx && !still);
  const bird = useRef(null);
  const front = useRef(null);
  const scenePart = useRef(null); // the heart or the rose, when that is the scene
  const focused = useIsFocused();
  const feel = state.feel;
  const lang = state.lang;
  useEffect(() => readySound(feel.sound), [feel.sound]);
  const target = plainMode ? tb.plainTarget : tb.target;
  const fp = freeProgress(plainMode ? tb.plain : tb.freeCount, target, LOOP);
  const flashTimer = useRef(null);
  useEffect(() => () => clearTimeout(flashTimer.current), []);

  // Tasbeeh-e-Fatima fills the ring once per phase. The zikr counter works
  // like a real 33-bead tasbeeh: one bead lights per tap, and after 33 a new
  // loop starts; the gold ring shows progress towards the goal.
  const count = flash ?? (fatima ? tb.count : fp.count);
  const limit = fatima ? flash ?? phase.limit : target;
  // The heart and the rose go once through the whole Tasbeeh-e-Fatima, and stay full after it
  // until the next tap (the counter itself is back at 0 by then).
  const whole = useRef({ rounds: state.today.rounds, full: false });
  const rounds = state.today.rounds;
  if (rounds > whole.current.rounds && fatima && tb.phase === 0 && tb.count === 0) whole.current.full = true;
  if (!fatima || tb.count > 0 || tb.phase > 0) whole.current.full = false;
  whole.current.rounds = rounds;
  const own = fatima && !!scene.next;
  const frac = own ? (whole.current.full ? 1 : fatimaPart(tb.phase, tb.count, FATIMA_LIMITS)) : fatima ? Math.min(1, count / limit) : Math.min(1, fp.progress);
  const nearly = !!scene.next && nearGoal(frac, fatima ? 100 : target || LOOP);

  // The screen is laid out on a 390-wide design and scaled to fit, so it
  // looks the same on small phones, big phones and tablets. The title, tabs
  // and count stay at the top; the bead string, the tap button and the
  // buttons stay at the bottom; extra height goes in between. The bead string
  // always runs across the whole screen.
  const tabSpace = 68 + Math.max(insets.bottom, 12) + 12;
  const S = Math.max(0.55, Math.min(1.6, sw / 390, (sh - insets.top - tabSpace) / 714));
  const fl = (sw - 390 * S) / 2; // where the design's left edge sits
  const topY = insets.top - 38 * S;
  const botY = Math.max(topY, sh - tabSpace - 752 * S);
  const X = (x) => fl + x * S;
  const T = (y) => topY + y * S;
  const B = (y) => botY + y * S;
  const perchY = B(STRING_Y) - (bead.imam[1] * 0.5 - 13) * S; // the top of the tassel
  // The heart and the rose stand where the beads and the button are in the other scenes,
  // with the goal ring around them; all the rest of the screen is the same.
  const free = B(682) - T(286);
  const midY = scene.next ? T(286) + free / 2 : B(575);
  const garden = scene.next === "rose" ? gardenBox(sw, sh, X(195), midY + 14 * S) : null;
  const R = garden ? garden.r + 14 * S : scene.next ? Math.min(free / 2 - 6 * S, 178 * S, sw / 2 - 14) : 103 * S; // the gold goal ring
  const ringY = garden ? midY + 14 * S : midY;
  const ring = 2 * R + 8 * S;
  const OnIt = garden ? WithRose : WithHeart; // the bird moves with what it sits on
  const goalPerch = garden ? garden.perch : scene.next ? heartBox(X(195), ringY, R).perch : null;
  const C = 2 * Math.PI * R;
  const disc = 200 * S;

  // Light words on a dark sky, dark words on a light one.
  const topLight = !!scene.topDark || (!!wx && darkSky(wx.sky));
  const lowLight = !!scene.lowDark;
  const inkT = topLight ? "#FFF8E7" : "#1C2556";
  const inkL = lowLight ? "#FFF8E7" : "#1C2556";
  // The glass bars at the top take the stone's colours, so they sit in the scene.
  const tint = (hex, a) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;
  const glassT = topLight
    ? { backgroundColor: tint(bead.bottom, 0.38), borderWidth: 1, borderColor: tint(bead.glow, 0.6) }
    : { backgroundColor: "rgba(255,252,243,0.72)", borderWidth: 1, borderColor: tint(bead.top, 0.7) };
  const gem = [bead.top, bead.bottom];
  const glassL = lowLight ? styles.glassDark : styles.glassLight;
  const shadowT = topLight ? styles.shadowDark : styles.shadowLight;

  const progress = useSharedValue(frac);
  useEffect(() => {
    progress.value = withTiming(frac, { duration: 320 });
  }, [frac, progress]);
  const arcProps = useAnimatedProps(() => ({ strokeDashoffset: C * (1 - progress.value) }));


  const move = useSceneMove(still || !scene.next);
  const ownSky = useMemo(() => (scene.next === "heart" ? <HeartSky width={sw} height={sh} night={night} p={progress} cx={X(195)} cy={ringY} r={R} />
    : scene.next === "rose" ? <RoseScene ref={scenePart} width={sw} height={sh} cx={X(195)} cy={ringY} night={night} p={progress} still={still} move={move} /> : null),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [scene.next, sw, sh, night, ringY, R, still, move]);
  const ownHeart = useMemo(() => (scene.next === "heart" ? <HeartScene ref={scenePart} cx={X(195)} cy={ringY} r={R} cloudTop={T(214)} cloudW={158 * S} night={night} p={progress} still={still} move={move} /> : null),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [scene.next, sw, sh, night, ringY, R, still, move]);

  const bump = useSharedValue(1);
  const countStyle = useAnimatedStyle(() => ({ transform: [{ scale: bump.value }] }));
  // Every tap sends a soft glow out from where the finger touched.
  const addRipple = (x, y) => ripple.current?.at(x, y);

  const onTap = () => {
    tapFeel(feel);
    // A full loop of 33 beads (short of the goal) gets a firmer tick.
    const nextCount = (plainMode ? tb.plain : tb.freeCount) + 1;
    if (!fatima && nextCount % LOOP === 0 && (target === 0 || nextCount < target)) doneFeel(feel, false);
    bump.value = withSequence(withTiming(1.08, { duration: 70 }), withTiming(1, { duration: 160 }));
    mala.current?.pull();
    bird.current?.scare();
    front.current?.shake();
    scenePart.current?.tap();
    update((s) => tapLogic(s).state);
  };

  // Every finger counts once, the moment it lands (see fingers.js). The very edge
  // of the screen is left out: there the phone's own back gesture begins.
  const fingers = useRef(null);
  if (!fingers.current) fingers.current = makeFingers();
  const onFingers = (e) => {
    fingers.current.down(e.nativeEvent).forEach((f) => {
      if (f.pageX < EDGE || f.pageX > sw - EDGE) return;
      addRipple(f.pageX, f.pageY - zoneTop);
      onTap();
    });
  };
  const offFingers = (e) => fingers.current.up(e.nativeEvent);
  const touch = { onTouchStart: onFingers, onTouchEnd: offFingers, onTouchCancel: offFingers };
  const onPress = () => {
    if (!fingers.current.press()) return;
    addRipple(X(195), ringY - zoneTop);
    onTap();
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

  const week = tasbeehWeek(state, localDate());
  const todayTaps = week[6].n;
  const streak = visibleStreak(state);
  const glowV = useSharedValue(0);
  useEffect(() => {
    if (still) return;
    glowV.value = withRepeat(withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [still, glowV]);
  const inviteGlow = useAnimatedStyle(() => ({ opacity: 0.25 + 0.65 * glowV.value }));

  const ofText = fatima ? t("of {n}", { n: limit }) : target > 0 ? t("of {n}", { n: target.toLocaleString() }) : t("no limit");
  const infoLine = fatima
    ? `${t("Streak")}: ${streak === 1 ? t("1 day") : t("{n} days", { n: streak })}`
    : target === 0 && fp.count < LOOP
      ? t("No goal set")
      : fp.loops ? t("loop {n} of {m}", { n: fp.loop, m: fp.loops }) : t("loop {n}", { n: fp.loop });
  const sceneName = tb.scene === "weather" ? t("Auto") : tb.scene === "beads" || tb.scene === "auto" ? t(NEXT_ON ? "Your beads" : "Auto") : t((SCENES.find((x) => x.id === tb.scene) || scene).name);
  const beadName = tb.bead === "auto" ? `${t("Auto")} (${t(bead.name)})` : t(bead.name);
  // the heart and the rose have no beads, so the button names only the scene
  const lookName = scene.next ? sceneName : `${beadName} · ${sceneName}`;
  const goalLabel = `${t("Goal")} ${target > 0 ? target.toLocaleString() : "∞"}`;
  const goalA11y = `${t("Goal")}: ${target > 0 ? target : t("no limit")}. ${t("Tap to change")}`;
  const zoneTop = T(214);
  const zoneH = B(754) - zoneTop;

  const tabs = useMemo(() => (
    <View style={[styles.zTabs, glassT, { left: X(18), width: 354 * S, top: T(104), height: 46 * S, borderRadius: 23 * S, padding: 4 * S, gap: 4 * S }]} accessibilityRole="tablist">
        {[
          ["count", t("Counter"), t("Any dua, just count")],
          ["fatima", t("Tasbeeh-e-Fatima"), "33 · 33 · 34"],
          ["free", t("Zikr counter"), t("{n} dhikr & your own duas", { n: ZIKR_LIST.length })],
        ].map(([m, label, sub]) => {
          const on = tb.mode === m;
          const invite = m === "free" && !on;
          return (
            <PressableScale
              key={m}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${label}. ${sub}`}
              onPress={() => update((s) => ({ ...s, tasbeeh: { ...s.tasbeeh, mode: m } }))}
              style={[styles.zTab, { flex: m === "fatima" ? 1.35 : 1, borderRadius: 19 * S }]}
            >
              {on ? <Fill colors={gem} style={[StyleSheet.absoluteFill, { borderRadius: 19 * S }]} /> : null}
              {invite && !still ? <Animated.View pointerEvents="none" style={[styles.modeGlow, { borderColor: bead.glow }, inviteGlow]} /> : null}
              <FitText style={[styles.zTabText, { fontSize: 13 * S, color: on ? bead.ink : inkT }]} numberOfLines={1}>{label}</FitText>
            </PressableScale>
          );
        })}
      </View>
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [tb.mode, still, S, fl, topY, botY, bead, topLight, lowLight, lang]);
  const strip = useMemo(() => (
    <View style={[styles.zStrip, glassT, { left: X(18), width: 354 * S, top: T(158), minHeight: 50 * S, borderRadius: 16 * S, paddingLeft: 14 * S, paddingRight: 10 * S, paddingVertical: 7 * S }]}>
        {fatima ? (
          <View style={[styles.row, { gap: 6 * S, flex: 1 }]}>
            {FATIMA_PHASES.map((p, i) => {
              const act = i === tb.phase;
              const doneP = i < tb.phase;
              return (
                <View key={p.id} style={[styles.zPhase, { borderRadius: 11 * S, paddingVertical: 3 * S }, act ? null : doneP ? { backgroundColor: tint(bead.glow, 0.22) } : styles.zPhaseNext]}>
                  {act ? <Fill colors={gem} style={[StyleSheet.absoluteFill, { borderRadius: 11 * S }]} /> : null}
                  <Text style={[styles.zPhaseAr, { fontSize: 14 * S, lineHeight: 35 * S, marginVertical: -7 * S, color: act ? bead.ink : inkT }]} numberOfLines={1} adjustsFontSizeToFit>{p.arabic}</Text>
                  <Text style={[styles.zPhaseSub, { fontSize: 10.5 * S, color: act ? bead.ink : inkT }]} numberOfLines={1} adjustsFontSizeToFit>
                    {doneP ? `${t("Done")} ✓` : `${p.limit}x`}
                  </Text>
                </View>
              );
            })}
          </View>
        ) : plainMode ? (
          <View style={[styles.row, styles.between, { flex: 1 }]}>
            <View style={styles.flex}>
              <FitText style={[styles.zStripTitle, { fontSize: 14 * S, color: inkT }]} numberOfLines={1}>{t("Simple counter")}</FitText>
              <FitText style={[styles.zStripSub, { fontSize: 11 * S, color: inkT }]} numberOfLines={1}>{t("Recite any dua and tap once each time")}</FitText>
            </View>
            <Chip bead={bead} S={S} label={goalLabel} a11y={goalA11y} onPress={() => setGoalSheet(true)} arrow />
          </View>
        ) : (
          <View style={[styles.row, styles.between, { flex: 1, gap: 6 * S }]}>
            <View style={styles.flex}>
              {zikr.arabic ? (
                <Text style={[styles.zZikrAr, { fontSize: 18 * S, lineHeight: 45 * S, marginVertical: -9 * S, color: inkT }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5}>{zikr.arabic}</Text>
              ) : null}
              <FitText style={[styles.zStripSub, { fontSize: 11 * S, color: inkT }]} numberOfLines={1}>{tz(zikr.title, zikr)}</FitText>
            </View>
            <Chip bead={bead} S={S} label={goalLabel} a11y={goalA11y} onPress={() => setGoalSheet(true)} arrow />
            <Chip bead={bead} S={S} label={t("Change")} a11y={`${t("Choose zikr")}. ${t("Now")}: ${tz(zikr.title, zikr)}`} onPress={() => setPicker(true)} />
          </View>
        )}
      </View>
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [tb.mode, tb.phase, zikr, goalLabel, S, fl, topY, botY, bead, topLight, lowLight, lang]);
  const goalRing = useMemo(() => (
    <View pointerEvents="none" style={[styles.abs, { left: X(195) - ring / 2, top: ringY - ring / 2, width: ring, height: ring }]}>
        <Svg width={ring} height={ring}>
          <Defs>
            <LinearGradient id={`ringG-${bead.id}${scene.next || ""}`} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={scene.next ? gold.bright : bead.glow} />
              <Stop offset="1" stopColor={scene.next ? gold.deep : bead.top} />
            </LinearGradient>
          </Defs>
          <Circle cx={ring / 2} cy={ring / 2} r={R} stroke={lowLight ? "rgba(255,255,255,0.18)" : "rgba(28,37,86,0.12)"} strokeWidth={3.5 * S} fill="none" />
          <ACircle cx={ring / 2} cy={ring / 2} r={R} stroke={`url(#ringG-${bead.id}${scene.next || ""})`} strokeWidth={3.5 * S} strokeLinecap="round" fill="none"
            strokeDasharray={`${C} ${C}`} animatedProps={arcProps} transform={`rotate(-90 ${ring / 2} ${ring / 2})`} />
        </Svg>
      </View>
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [arcProps, scene.next, ring, ringY, S, fl, topY, botY, bead, topLight, lowLight, lang]);
  const controls = useMemo(() => (
    <View style={[styles.row, styles.abs, { left: X(18), width: 354 * S, top: B(690), height: 58 * S, gap: 8 * S }]}>
        <PressableScale onPress={() => setConfirmReset(true)} style={[styles.zCtrl, glassL, { width: 66 * S, borderRadius: 20 * S }]} accessibilityLabel={t("Reset counter")}>
          <ResetIcon size={20 * S} color={inkL} />
          <FitText style={[styles.zCtrlText, { fontSize: 11.5 * S, color: inkL }]} numberOfLines={1} minimumFontScale={0.6}>{t("Reset")}</FitText>
        </PressableScale>
        <PressableScale onPress={() => setBeadSheet(true)} style={[styles.zBeads, glassL, { borderRadius: 20 * S, paddingLeft: 8 * S, paddingRight: 10 * S, gap: 8 * S }]}
          accessibilityLabel={`${t("Beads & scenes")}: ${lookName}. ${t("Choose your beads and scenes")}`}>
          <Image source={scene.next ? NEXT_ART.icons[scene.next] : bead.bead} style={{ width: 34 * S, height: 34 * S }} contentFit="contain" />
          <View style={styles.flex}>
            <FitText style={[styles.zBeadsTitle, { fontSize: 13.5 * S, color: inkL }]} numberOfLines={1} minimumFontScale={0.6}>{t("Beads & scenes")}</FitText>
            <FitText style={[styles.zBeadsSub, { fontSize: 11 * S, color: inkL }]} numberOfLines={1} minimumFontScale={0.5}>{lookName}</FitText>
          </View>
          <View style={{ transform: [{ rotate: "-90deg" }] }}><ChevronIcon color={inkL} size={14 * S} /></View>
        </PressableScale>
        {/* Sound and vibration, each with its picture and On or Off under it. */}
        <PressableScale onPress={() => setFeelSheet(true)} style={[styles.zCtrl, glassL, { width: 100 * S, borderRadius: 20 * S, flexDirection: "row", gap: 0, paddingHorizontal: 5 * S }]}
          accessibilityLabel={`${t("Sound and vibration")}. ${t("Sound")}: ${feel.sound !== "off" ? t("On") : t("Off")}. ${t("Vibration")}: ${feel.haptic !== "off" ? t("On") : t("Off")}`}>
          {[[SpeakerIcon, feel.sound !== "off"], [VibrateIcon, feel.haptic !== "off"]].map(([Icon, on], i) => (
            <View key={i} style={[styles.zFeel, i ? { borderLeftWidth: 1, borderLeftColor: inkL + "33" } : null, !on && { opacity: 0.62 }]}>
              <Icon size={20 * S} color={inkL} off={!on} />
              <FitText style={[styles.zCtrlText, { fontSize: 11 * S, lineHeight: 15 * S, color: inkL, textAlign: "center" }]} numberOfLines={1} minimumFontScale={0.5}>{on ? t("On") : t("Off")}</FitText>
            </View>
          ))}
        </PressableScale>
      </View>
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [feel, lookName, scene.next, S, fl, topY, botY, bead, topLight, lowLight, lang]);

  return (
    <View style={[styles.flex, { backgroundColor: scene.tile[scene.tile.length - 1] }]}>
      <StatusBar style={topLight ? "light" : "dark"} />
      <TasbeehSky width={sw} height={sh} scene={scene} still={still} weather={wx}>
        {ownSky}
      </TasbeehSky>

      {/* Tap anywhere in the middle of the screen to count; a soft glow spreads from the finger. */}
      <Pressable
        accessible={false}
        importantForAccessibility="no"
        {...touch}
        onPress={onPress}
        style={[styles.zone, { top: zoneTop, height: zoneH, width: sw }]}
      >
        {still ? null : <Ripples ref={ripple} size={340 * S} color={bead.glow} edge={bead.top} />}
      </Pressable>

      <Text style={[styles.zHead, shadowT, { top: T(46), left: X(0), width: 390 * S, fontSize: 34 * S, lineHeight: 40 * S, color: inkT }]} accessibilityRole="header">
        {t("Tasbeeh")}
      </Text>

      {tabs}

      {strip}

      {/* The count sits top left, far from the thumb, and never on the tap button. */}
      <View pointerEvents="none" style={[styles.zCount, { left: X(22), top: T(236), width: 150 * S }]}
        accessible accessibilityLiveRegion="polite" accessibilityLabel={`${count} ${ofText}`}>
        <Animated.Text style={[styles.zCountNum, shadowT, { fontSize: 60 * S, lineHeight: 64 * S, color: inkT }, countStyle]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.45}>
          {count.toLocaleString()}
        </Animated.Text>
        <Text style={[styles.zOf, shadowT, { fontSize: 15 * S, color: inkT }]} numberOfLines={1} adjustsFontSizeToFit>{ofText}</Text>
      </View>
      <View pointerEvents="none" style={[styles.zInfo, { left: X(390 - 22 - 120), top: T(240), width: 120 * S }]}
        accessible accessibilityLabel={`${t("Counted today")} ${todayTaps}. ${infoLine}`}>
        <Text style={[styles.zInfoSmall, shadowT, { fontSize: 11.5 * S, color: inkT }]} numberOfLines={1} adjustsFontSizeToFit>{t("Today")}</Text>
        <Text style={[styles.zInfoBig, shadowT, { fontSize: 19 * S, lineHeight: 24 * S, color: inkT }]} numberOfLines={1} adjustsFontSizeToFit>{todayTaps.toLocaleString()}</Text>
        <Text style={[styles.zInfoSmall, shadowT, { fontSize: 11.5 * S, color: inkT, marginTop: 6 * S }]} numberOfLines={1} adjustsFontSizeToFit>{infoLine}</Text>
      </View>

      {ownHeart}
      {scene.next ? null : <View pointerEvents="none" style={[styles.abs, { left: 0, top: B(LAYER_TOP) }]}>
        <BeadMala ref={mala} scale={S} width={sw} bead={bead} still={still} day={scene.photo ? !night : !lowLight} sky={wx ? wx.sky : undefined} />
      </View>}
      {/* The weather in front of the beads, and by day a bird that comes to sit on the tassel. */}
      {wx && !still ? <WeatherFront ref={front} width={sw} height={sh} sky={wx.sky} clock={rainClock} scale={S} stringTop={botY} perch={perchY - 6 * S} /> : null}
      {wx && !still && !night ? <PerchBird ref={bird} x={sw / 2} y={perchY} scale={S} open={openSky(wx.sky) && focused} onLand={(dir) => mala.current?.nudge(dir)} /> : null}

      {/* Near the goal a bird comes to sit on the heart or the rose, and flies off when it starts again. */}
      {scene.next && !still ? <OnIt cx={X(195)} cy={ringY} r={garden ? garden.r : R} move={move}><PerchBird key={`${scene.next}${night}`} goal night={night} x={goalPerch[0]} y={goalPerch[1]} scale={1.5 * S} open={nearly && focused} /></OnIt> : null}

      {/* The tap button: a soft glowing gem in the stone's colours, with the gold goal ring around it. */}
      {goalRing}
      <PressableScale
        {...touch}
        onPress={onPress}
        haptic={false}
        scaleTo={0.94}
        accessibilityLabel={`${t("Count")}. ${count} ${ofText}`}
        style={scene.next ? [styles.abs, { left: X(195) - R, top: ringY - R, width: 2 * R, height: 2 * R, borderRadius: R }] : [styles.abs, { left: X(95), top: B(475), width: disc, height: disc, borderRadius: disc / 2 }]}
      >
        {scene.next ? null : <GemButton size={disc} bead={bead} S={S} lang={lang} />}
      </PressableScale>
      {/* First visit: a hand shows where to tap, until the first tap. */}
      {(state.tasbeehTotal || 0) === 0 && count === 0 ? (
        <View pointerEvents="none" style={[styles.abs, { left: X(135), top: ringY - 60 * S, width: 120 * S, height: 120 * S }]}>
          <TapHint size={120 * S} />
        </View>
      ) : null}

      {/* Reset, Beads & scenes and Vibration, in one row at the bottom. */}
      {controls}

      <OpenBeadSheet
        visible={beadSheet}
        night={night}
        onClose={() => setBeadSheet(false)}
        bead={tb.bead}
        scene={tb.scene}
        onBead={(id) => update((s) => ({ ...s, tasbeeh: { ...s.tasbeeh, bead: id } }))}
        onScene={(id) => update((s) => ({ ...s, tasbeeh: { ...s.tasbeeh, scene: id } }))}
      />

      <Modal transparent visible={done} animationType="fade" onRequestClose={() => setDone(false)}>
        <View style={styles.overlay}>
          <Animated.View entering={ZoomIn.springify().damping(14)} style={styles.card}>
            <StarMark color={gold.bright} />
            <Text style={styles.mashaallah}>{MASHAALLAH}</Text>
            <Text style={styles.cardTitle}>{fatima ? t("Tasbeeh complete") : `${target.toLocaleString()} × ${tz(zikr.title, zikr)}`}</Text>
            <Text style={styles.cardText}>
              {t("Round {n} done today.", { n: state.today.rounds })}
            </Text>
            {fatima ? <Text style={styles.virtue}>{`${t("Tasbeeh Fatima: the Prophet ﷺ taught it to Fatimah and Ali for bedtime and said it is better for them than a servant.")} (Bukhari 3705)`}</Text> : null}
            <PressableScale onPress={() => setDone(false)} style={styles.cardBtn}>
              <Text style={styles.cardBtnText}>{t("Alhamdulillah")}</Text>
            </PressableScale>
          </Animated.View>
        </View>
      </Modal>

      <OpenZikrSheet
        visible={picker}
        onClose={() => setPicker(false)}
        state={state}
        update={update}
        onPicked={() => setPicker(false)}
      />
      <OpenGoalSheet visible={goalSheet} onClose={() => setGoalSheet(false)} target={target} update={update} plain={plainMode} />
      <OpenFeelSheet visible={feelSheet} onClose={() => setFeelSheet(false)} feel={feel} update={update} />

      <Modal transparent visible={confirmReset} animationType="fade" onRequestClose={() => setConfirmReset(false)}>
        <View style={styles.overlay}>
          <Animated.View entering={ZoomIn.duration(200)} style={styles.card}>
            <Text style={styles.cardTitle}>{t("Reset the counter?")}</Text>
            <Text style={styles.cardText}>{t("Your count today stays saved.")}</Text>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <PressableScale onPress={() => setConfirmReset(false)} style={[styles.cardBtn, styles.cardBtnGhost]}>
                <Text style={[styles.cardBtnText, { color: "#F7F3E8" }]}>{t("Cancel")}</Text>
              </PressableScale>
              <PressableScale
                onPress={() => {
                  whole.current.full = false;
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
        <SheetScroll keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 10, paddingBottom: 8 }}>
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
        </SheetScroll>
      ) : (
        <SheetScroll showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingBottom: 8 }} style={{ maxHeight: height * 0.66 }}>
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
        </SheetScroll>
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
      <Text style={sheetStyles.note}>{t("Every tap moves one bead along the string. The gold ring round the button fills up to your goal.")}</Text>
    </Sheet>
  );
}

// A speaker when the beads make a sound, a buzzing phone when they only
// vibrate, and a quiet phone when both are off.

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
  abs: { position: "absolute" },
  row: { flexDirection: "row", alignItems: "center" },
  between: { justifyContent: "space-between" },
  center: { alignItems: "center", justifyContent: "center" },
  zone: { position: "absolute", left: 0, overflow: "hidden" },
  glassDark: { backgroundColor: "rgba(14,20,54,0.42)", borderWidth: 1, borderColor: "rgba(233,200,119,0.45)" },
  glassLight: { backgroundColor: "rgba(255,252,243,0.78)", borderWidth: 1, borderColor: "rgba(201,162,77,0.55)" },
  shadowDark: { textShadowColor: "rgba(10,14,40,0.45)", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 8 },
  shadowLight: { textShadowColor: "rgba(255,250,235,0.7)", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 6 },
  zHead: { position: "absolute", textAlign: "center", fontFamily: fonts.display },
  zTabs: { position: "absolute", flexDirection: "row" },
  zTab: { alignItems: "center", justifyContent: "center", overflow: "hidden", paddingHorizontal: 4 },
  zTabText: { fontFamily: fonts.bodyBold, textAlign: "center" },
  zStrip: { position: "absolute", flexDirection: "row", alignItems: "center" },
  zStripTitle: { fontFamily: fonts.bodyBold },
  zStripSub: { fontFamily: fonts.bodySemi, opacity: 0.85 },
  zZikrAr: { fontFamily: fonts.quran, textAlign: "left", writingDirection: "rtl" },
  zPhase: { flex: 1, alignItems: "center", overflow: "hidden", paddingHorizontal: 4 },
  zPhaseDone: { backgroundColor: "rgba(201,162,77,0.22)" },
  zPhaseNext: { opacity: 0.75 },
  zPhaseAr: { fontFamily: fonts.quran, textAlign: "center" },
  zPhaseSub: { fontFamily: fonts.bodyBold, opacity: 0.85 },
  zChip: { flexDirection: "row", alignItems: "center", overflow: "hidden", borderWidth: 1, borderColor: "#C9A24D", flexShrink: 0 },
  zChipText: { fontFamily: fonts.bodyBold, color: "#1C2556" },
  zCount: { position: "absolute" },
  zCountNum: { textAlign: "left", fontFamily: fonts.display, fontVariant: ["tabular-nums"] },
  zOf: { fontFamily: fonts.bodyBold, opacity: 0.9, marginTop: -2, textAlign: "left" },
  zInfo: { position: "absolute", alignItems: "flex-end" },
  zInfoSmall: { fontFamily: fonts.bodySemi, opacity: 0.85, textAlign: "right" },
  zInfoBig: { fontFamily: fonts.bodyBold, textAlign: "right" },
  zTap: { fontFamily: fonts.bodyBold, textShadowColor: "rgba(0,0,0,0.3)", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 },
  zCtrl: { height: "100%", alignItems: "center", justifyContent: "center", gap: 3 },
  zFeel: { flex: 1, alignItems: "center", justifyContent: "center", gap: 3, paddingHorizontal: 2 },
  zCtrlText: { fontFamily: fonts.bodyBold },
  zBeads: { flex: 1, height: "100%", flexDirection: "row", alignItems: "center" },
  zBeadsTitle: { fontFamily: fonts.bodyBold },
  zBeadsSub: { fontFamily: fonts.body, opacity: 0.85 },
  flex: { flex: 1 },
  title: { fontFamily: fonts.display, fontSize: 26, color: "#F7F3E8" },
  titleRow: { alignSelf: "stretch", height: 40, alignItems: "center", justifyContent: "center" },
  // The bead picker sits by the title, clear of the lantern on the right.
  beadPill: { position: "absolute", right: 52, top: 3, height: 34, flexDirection: "row", alignItems: "center", gap: 5, paddingLeft: 4, paddingRight: 11, borderRadius: 17, borderWidth: 1, borderColor: "rgba(233,200,119,0.6)", backgroundColor: "rgba(20,26,58,0.55)" },
  beadPillDay: { backgroundColor: "rgba(255,252,243,0.92)", borderColor: "#D9BE7E" },
  beadPillImg: { width: 26, height: 26 },
  beadPillText: { fontFamily: fonts.bodySemi, fontSize: 12.5, color: "#F7F3E8" },
  countBox: { position: "absolute", left: 0, right: 0, alignItems: "center", justifyContent: "center", paddingHorizontal: "24%" },
  btnWrap: { position: "absolute" },
  tapWord: { fontFamily: fonts.display, letterSpacing: 1.5, textShadowColor: "rgba(0,0,0,0.25)", textShadowRadius: 3, textShadowOffset: { width: 0, height: 1 } },
  modeRow: { flexDirection: "row", alignItems: "center", marginTop: 8, width: "100%", maxWidth: 560, paddingHorizontal: 16 },
  feelBtn: { width: 46, height: 46, borderRadius: 23, borderWidth: 1, borderColor: "rgba(201,162,77,0.45)", backgroundColor: "rgba(255,255,255,0.06)", alignItems: "center", justifyContent: "center" },
  modeSwitch: { flex: 1, flexDirection: "row", padding: 4, gap: 4, borderRadius: 24, backgroundColor: "rgba(255,255,255,0.06)", borderWidth: 1, borderColor: "rgba(201,162,77,0.35)" },
  modeBtn: { flex: 1, height: 48, maxWidth: 190, paddingHorizontal: 8, borderRadius: 20, justifyContent: "center", alignItems: "center" },
  modeGlow: { ...StyleSheet.absoluteFillObject, borderRadius: 19, borderWidth: 1.4, borderColor: gold.bright },
  modeSub: { fontFamily: fonts.bodyMedium, fontSize: 10, marginTop: 1 },
  modeBtnOn: { backgroundColor: gold.base },
  modeText: { fontFamily: fonts.bodySemi, fontSize: 12 },
  chips: { flexDirection: "row", gap: 8, paddingHorizontal: 24, marginTop: 16, alignSelf: "center", maxWidth: 560, width: "100%" },
  chip: { flex: 1, height: 50, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  chipNow: { backgroundColor: gold.base },
  // Solid, so the twinkling stars behind never sit on the letters.
  chipDone: { backgroundColor: "#2E2C45", borderWidth: 1, borderColor: "rgba(201,162,77,0.5)" },
  chipDoneDay: { backgroundColor: "#F3E9CF" },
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
  arabicBox: { alignItems: "center", paddingHorizontal: 24, marginTop: 2, height: 70, justifyContent: "center", overflow: "visible" },
  arabic: { fontFamily: fonts.quran, fontSize: 28, lineHeight: 70, marginTop: -8, marginBottom: -10, color: gold.bright, textAlign: "center", writingDirection: "rtl" },
  arabicLong: { fontSize: 22, lineHeight: 55 },
  plainTitle: { fontFamily: fonts.display, fontSize: 30, lineHeight: 38, writingDirection: "ltr" },
  meaning: { fontFamily: fonts.body, fontSize: 13, color: "#CAC6E2", textAlign: "center" },
  ripple: { position: "absolute", borderWidth: 2, borderColor: gold.bright },
  virtue: { fontFamily: fonts.display, fontSize: 15, lineHeight: 21, color: "#E8D6B0", textAlign: "center", fontStyle: "italic" },
  tapBtn: { position: "absolute", alignItems: "center", justifyContent: "center", shadowOpacity: 0.55, shadowRadius: 16, shadowOffset: { width: 0, height: 10 }, elevation: 12 },
  count: { fontFamily: fonts.display, color: "#F7F3E8", textAlign: "center" },
  of: { fontFamily: fonts.bodyMedium, fontSize: 13.5, color: "#CAC6E2", marginTop: 1 },
  bottomRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 46, marginTop: 14, alignSelf: "center", maxWidth: 560, width: "100%" },
  sideBtn: { width: 54, height: 60, borderRadius: 16, borderWidth: 1, borderColor: "rgba(201,162,77,0.45)", backgroundColor: "rgba(255,255,255,0.06)", alignItems: "center", justifyContent: "center", gap: 4 },
  sideIcon: { width: 28, height: 28, borderRadius: 14, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  sideText: { fontFamily: fonts.bodySemi, fontSize: 9.5, color: "#F7F3E8", textAlign: "center" },
  stats: { flex: 1, height: 60, borderRadius: 16, borderWidth: 1, borderColor: "rgba(201,162,77,0.45)", flexDirection: "row", alignItems: "center", paddingHorizontal: 6, overflow: "hidden" },
  statsFrame: { position: "absolute", top: 3, left: 3, right: 3, bottom: 3, borderRadius: 13, borderWidth: 1 },
  statCol: { flex: 1, alignItems: "center", gap: 1 },
  statLine: { width: 1, height: 34 },
  weekCol: { alignItems: "center", gap: 3, paddingHorizontal: 4 },
  statOver: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.2, color: gold.soft, textAlign: "center" },
  statBig: { fontFamily: fonts.display, fontSize: 24, lineHeight: 28, color: gold.bright, textAlign: "center" },
  statSmall: { fontFamily: fonts.body, fontSize: 10.5, color: "#CAC6E2", textAlign: "center" },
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
  goalNum: { fontFamily: fonts.display, fontSize: 26, color: "#F7F3E8" },
  goalSub: { fontFamily: fonts.body, fontSize: 11, color: "#B8B3D6" },
  note: { fontFamily: fonts.body, fontSize: 12, lineHeight: 18, color: "#B8B3D6", marginTop: 12, marginBottom: 4 },
});

// The tap button: a soft gem in the chosen stone's colours that fades into
// the scene, with light falling from the top. No hard rim, so it feels part
// of the background.
const GemButton = memo(function GemButton({ size, bead, S }) {
  const c = size / 2;
  const g = size * 0.9; // the gem itself; the rest is its glow
  const id = `gem-${bead.id}`;
  return (
    <View style={[StyleSheet.absoluteFill, styles.center]} pointerEvents="none">
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
            <Stop offset="0.55" stopColor={bead.glow} stopOpacity={0.34} />
            <Stop offset="1" stopColor={bead.glow} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={id} cx="50%" cy="42%" r="50%" fx="50%" fy="42%">
            <Stop offset="0" stopColor={bead.top} stopOpacity={0.86} />
            <Stop offset="0.34" stopColor={bead.top} stopOpacity={0.76} />
            <Stop offset="0.73" stopColor={bead.bottom} stopOpacity={0.66} />
            <Stop offset="0.93" stopColor={bead.bottom} stopOpacity={0.36} />
            <Stop offset="1" stopColor={bead.bottom} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={`${id}-hi`} cx="50%" cy="30%" r="50%">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.42} />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={c} cy={c} r={c} fill={`url(#${id}-glow)`} />
        <Circle cx={c} cy={c} r={g / 2} fill={`url(#${id})`} />
        <Circle cx={c} cy={c} r={g * 0.36} fill="none" stroke="#FFFFFF" strokeOpacity={0.3} strokeWidth={1.5} />
        <Circle cx={c} cy={c} r={g * 0.47} fill="none" stroke={bead.glow} strokeOpacity={0.55} strokeWidth={1.2} />
        <Ellipse cx={c} cy={c - g * 0.21} rx={g * 0.29} ry={g * 0.145} fill={`url(#${id}-hi)`} />
      </Svg>
      <Text style={[styles.zTap, { color: bead.ink, fontSize: 17 * S, letterSpacing: 4 * S, marginTop: 2 * S }]}>{t("Tap").toUpperCase()}</Text>
    </View>
  );
});

// A small gold pill, like "Goal 100" or "Change".
function Chip({ S, label, a11y, onPress, arrow, bead }) {
  return (
    <PressableScale onPress={onPress} accessibilityLabel={a11y} style={[styles.zChip, { height: 34 * S, borderRadius: 17 * S, paddingHorizontal: 12 * S, gap: 5 * S, borderColor: bead.glow }]}>
      <Fill colors={[bead.top, bead.bottom]} style={[StyleSheet.absoluteFill, { borderRadius: 17 * S }]} />
      <Text style={[styles.zChipText, { fontSize: 13 * S, color: bead.ink }]} numberOfLines={1} adjustsFontSizeToFit>{label}</Text>
      {arrow ? <View style={{ transform: [{ rotate: "90deg" }] }}><ChevronIcon color={bead.ink} size={12 * S} /></View> : null}
    </PressableScale>
  );
}

// One soft glow that spreads out from a tap and fades.
// Each ripple has its own gradient id: on the web the first gradient with an
// id wins, so a shared id kept the first stone's colour after a change.
// The glow of a tap. Four are always there, unseen, and take turns: a tap only
// moves and lights the next one, on the UI thread.
const RIPPLES = [0, 1, 2, 3];
const Ripples = memo(function Ripples({ ref, size, color, edge }) {
  const all = useRef([]);
  const turn = useRef(0);
  useImperativeHandle(ref, () => ({
    at: (x, y) => {
      all.current[turn.current]?.(x, y);
      turn.current = (turn.current + 1) % RIPPLES.length;
    },
  }), []);
  return RIPPLES.map((i) => <Ripple key={i} id={i} start={(f) => { all.current[i] = f; }} size={size} color={color} edge={edge} />);
});
function Ripple({ id, start, size, color, edge }) {
  const v = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  useEffect(() => {
    start((px, py) => {
      x.value = px;
      y.value = py;
      v.value = 0;
      v.value = withTiming(1, { duration: 750, easing: Easing.out(Easing.quad) });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const style = useAnimatedStyle(() => ({ opacity: 0.9 * (1 - v.value), transform: [{ translateX: x.value - size / 2 }, { translateY: y.value - size / 2 }, { scale: 0.25 + 0.85 * v.value }] }));
  return (
    <Animated.View pointerEvents="none" style={[styles.abs, { left: 0, top: 0, width: size, height: size }, style]}>
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id={`rip-${id}`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={0.42} />
            <Stop offset="0.57" stopColor={edge} stopOpacity={0.2} />
            <Stop offset="1" stopColor={edge} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={`url(#rip-${id})`} />
      </Svg>
    </Animated.View>
  );
}

const OpenBeadSheet = whileOpen(BeadSheet);
const OpenFeelSheet = whileOpen(FeelSheet);
const OpenZikrSheet = whileOpen(ZikrSheet);
const OpenGoalSheet = whileOpen(GoalSheet);
