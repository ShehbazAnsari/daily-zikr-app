import React, { memo, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { Modal, StyleSheet, View, useWindowDimensions } from "react-native";
import Text from "./Text";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle, Path } from "react-native-svg";
import Animated, { Easing, FadeIn, cancelAnimation, useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import { sceneById } from "../data/beads";
import { FIXED } from "../weather";
import { fonts } from "../theme/fonts";
import { isRTL, t } from "../i18n";
import BeadMala, { LAYER_TOP, STRING_Y } from "./BeadMala";
import FitText from "./FitText";
import GemButton from "./GemButton";
import { HeartScene, HeartSky, RoseScene, gardenBox, useSceneMove } from "./NextScenes";
import PressableScale from "./PressableScale";
import { Hand } from "./TapHint";
import TasbeehSky from "./TasbeehSky";
import { WeatherFront, useClock } from "./Weather";

// A tap on a "Coming soon" scene plays it over the whole screen for about ten seconds: the scene
// itself, not a film, so it is sharp on every phone. A hand taps it eleven times, slowly enough to
// be seen as taps; the cross, or the phone's back, closes it. No bird comes here: its flight made
// the demo stutter on phones.
const GOAL = 11;
const START = 700; // the pictures come first
const STEP = 720; // from one tap to the next: a whole heartbeat fits in
const REST = 1100; // the finished scene, for a moment
const TEXT = {
  heart: "Every dhikr washes the dark heart a little, until flowers open on it.",
  rose: "Every tap brings rain, and a dry valley turns into a garden.",
  falls: "Count beside a real waterfall.",
  rainfall: "Real drops run down your beads and splash at every tap.",
  snowfall: "Snow settles on your beads and falls at every tap.",
};
const SECS = (START + STEP * GOAL + REST) / 1000;
const INK = "#1B1740";

export default function SceneDemo({ scene, bead, night, onClose }) {
  return (
    <Modal visible animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <StatusBar style={night || scene.id === "rainfall" ? "light" : "dark"} />
      <Stage scene={scene} bead={bead} night={night} onClose={onClose} />
    </Modal>
  );
}

function Stage({ scene, bead, night, onClose }) {
  const win = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [size, setSize] = useState({ w: win.width, h: win.height });
  const [run, setRun] = useState(0); // "Watch again" starts a new one
  const [over, setOver] = useState(false);
  const still = useReducedMotion();
  const secs = SECS;
  useEffect(() => {
    if (still) { setOver(true); return undefined; }
    setOver(false);
    const timer = setTimeout(() => setOver(true), secs * 1000);
    return () => clearTimeout(timer);
  }, [run, secs, still]);
  const { w, h } = size;
  const S = Math.max(0.62, Math.min(1.5, w / 390, h / 760));
  const light = night || scene.id === "rainfall";
  return (
    <View style={styles.all} onLayout={(e) => { const { width, height } = e.nativeEvent.layout; if (width > 0 && (Math.abs(width - w) > 1 || Math.abs(height - h) > 1)) setSize({ w: width, h: height }); }}>
      <Play key={`${run}-${Math.round(w)}x${Math.round(h)}`} id={scene.id} bead={bead} night={night} still={still} w={w} h={h} S={S} top={insets.top} bottom={insets.bottom} light={light} />

      <View style={[styles.bar, { top: insets.top + 10 }]}>
        <View style={styles.plus} accessible accessibilityLabel="Zahra Plus">
          <Star size={13} />
          <Text style={styles.plusText}>Zahra Plus</Text>
        </View>
        <PressableScale onPress={onClose} accessibilityLabel={t("Close")} hitSlop={10} style={styles.close}>
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.6} strokeLinecap="round"><Path d="M6 6l12 12M18 6L6 18" /></Svg>
        </PressableScale>
      </View>

      <LinearGradient pointerEvents="none" colors={["rgba(12,12,34,0)", "rgba(12,12,34,0.66)", "rgba(12,12,34,0.9)"]} locations={[0, 0.42, 1]} style={[styles.low, { height: 270 * S + insets.bottom }]} />
      <View style={[styles.words, { bottom: insets.bottom + 18 }]}>
        <View style={[styles.head, isRTL() && { flexDirection: "row-reverse" }]}>
          <FitText style={[styles.name, { fontSize: 27 * S, lineHeight: 35 * S }]} numberOfLines={1} minimumFontScale={0.6}>{t(scene.name)}</FitText>
          <View style={styles.soon}><Text style={styles.soonText}>{t("Coming soon")}</Text></View>
        </View>
        <Text style={[styles.text, isRTL() && styles.right, { fontSize: 15.5 * S, lineHeight: 22 * S }]}>{t(TEXT[scene.id])}</Text>
        <Text style={[styles.note, isRTL() && styles.right, { fontSize: 12.5 * S, lineHeight: 18 * S }]}>{t("This scene is coming in Zahra Plus. Dhikr, Quran and prayer always stay free.")}</Text>
        {over && !still ? (
          <Animated.View entering={FadeIn.duration(300)} style={styles.againBox}>
            <PressableScale onPress={() => setRun((n) => n + 1)} style={styles.again}>
              <Text style={styles.againText}>{t("Watch again")}</Text>
            </PressableScale>
          </Animated.View>
        ) : <Line key={run} secs={secs} still={still} />}
      </View>
    </View>
  );
}

function Star({ size }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M12 1.5l2.7 7.8 7.8 2.7-7.8 2.7L12 22.5l-2.7-7.8L1.5 12l7.8-2.7z" fill={INK} /></Svg>;
}

// How much of the demo has gone by.
function Line({ secs, still }) {
  const v = useSharedValue(0);
  useEffect(() => {
    if (!still) v.value = withTiming(1, { duration: secs * 1000, easing: Easing.linear });
    return () => cancelAnimation(v);
  }, [secs, still, v]);
  const style = useAnimatedStyle(() => ({ transform: [{ scaleX: v.value }] }));
  return <View style={styles.lineBox}><View style={styles.line}><Animated.View style={[styles.lineOn, style]} /></View></View>;
}

// The scene, counting by itself. Only the number is drawn again at each count.
const Play = memo(function Play({ id, bead, night, still, w, h, S, top, bottom, light }) {
  const heart = id === "heart";
  const rose = id === "rose";
  const p = useSharedValue(still ? 1 : 0);
  const move = useSceneMove(still || !(heart || rose));
  const part = useRef(null);
  const mala = useRef(null);
  const front = useRef(null);
  const num = useRef(null);
  const spot = useRef(null);
  const weather = FIXED[id] || null;
  const clock = useClock(!!weather && !still);
  const home = useMemo(() => sceneById("beads", undefined, { bead: bead.id, night }), [bead.id, night]);
  useEffect(() => {
    if (still) return undefined;
    let n = 0;
    let timer = setTimeout(function next() {
      // first the finger comes down, then the scene answers
      spot.current?.tap();
      timer = setTimeout(() => {
        n += 1;
        num.current?.(n);
        p.value = withTiming(n / GOAL, { duration: 480, easing: Easing.out(Easing.quad) });
        part.current?.tap();
        mala.current?.pull();
        front.current?.shake();
        if (n < GOAL) timer = setTimeout(next, STEP - DOWN);
      }, DOWN);
    }, START);
    return () => clearTimeout(timer);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const cx = w / 2;
  const y0 = top + 62 * S; // under the bar
  const y1 = h - bottom - 208 * S; // over the words
  const cloudW = 158 * S;
  const cloudTop = y0;
  const from = heart ? y0 + 66 * S : y0;
  const R = heart ? Math.min((y1 - from) / 2, 178 * S, cx - 14) : 0;
  const cy = heart ? (from + y1) / 2 : y0 + (y1 - y0) * 0.56;
  const garden = rose ? gardenBox(w, h, cx, cy) : null;
  // where the finger taps: on the heart or the rose, as in the scene itself, or on the tap button under the beads
  const disc = 150 * S;
  const ringR = heart ? R : garden ? garden.r + 14 * S : disc * 0.515;
  const ringY = heart ? cy : garden ? cy + 14 * S : y1 - ringR - 34 * S;
  const strTop = ringY - 136 * S - STRING_Y * S; // the design's top line
  const tasselTop = strTop + (STRING_Y - bead.imam[1] * 0.5 + 13) * S;
  const ink = light ? "#FFF8E7" : "#1C2556";
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {heart ? <HeartSky width={w} height={h} night={night} p={p} cx={cx} cy={cy} r={R} /> : rose
        ? <RoseScene ref={part} width={w} height={h} cx={cx} cy={cy} night={night} p={p} still={still} move={move} />
        : <TasbeehSky width={w} height={h} scene={home} still={still} weather={weather} birds={false} />}
      {heart ? <HeartScene ref={part} cx={cx} cy={cy} r={R} cloudTop={cloudTop} cloudW={cloudW} night={night} p={p} still={still} move={move} /> : null}
      {weather ? (
        <>
          <View style={[styles.abs, { left: 0, top: strTop + LAYER_TOP * S }]}>
            <BeadMala ref={mala} scale={S} width={w} bead={bead} still={still} day={!night} sky={weather.sky} />
          </View>
          {still ? null : <WeatherFront ref={front} width={w} height={h} sky={weather.sky} clock={clock} scale={S} stringTop={strTop} perch={tasselTop - 6 * S} />}
        </>
      ) : null}
      <TapSpot ref={spot} cx={cx} cy={ringY} r={ringR} p={p} S={S} light={light} still={still} bead={weather ? bead : null} disc={disc} />
      <Count set={num} still={still} S={S} top={y0} ink={ink} />
    </View>
  );
});

// The tap circle, as on the Tasbeeh page: the gold ring fills up to the goal, and a hand presses.
// Around the fingertip a circle closes and a ring spreads, so that it reads as a tap.
const DOWN = 100;
const ACircle = Animated.createAnimatedComponent(Circle);
const TapSpot = memo(function TapSpot({ ref, cx, cy, r, p, S, light, still, bead, disc }) {
  const press = useSharedValue(0);
  const wave = useSharedValue(1);
  useImperativeHandle(ref, () => ({
    tap() {
      press.value = withSequence(withTiming(1, { duration: DOWN, easing: Easing.out(Easing.quad) }), withTiming(1, { duration: 110 }), withTiming(0, { duration: 260, easing: Easing.inOut(Easing.quad) }));
      wave.value = withSequence(withTiming(0, { duration: 0 }), withTiming(0, { duration: DOWN }), withTiming(1, { duration: 480, easing: Easing.out(Easing.quad) }));
    },
  }), [press, wave]);
  const line = 4 * S;
  const box = 2 * r + 2 * line;
  const C = 2 * Math.PI * r;
  const arc = useAnimatedProps(() => ({ strokeDashoffset: C * (1 - p.value) }));
  // the fingertip: on the button's middle, or low on the heart or the rose
  const x = cx + (bead ? 12 : 26) * S;
  const y = cy + (bead ? 33 * S : r * 0.3);
  const hand = 62 * S;
  const spot = 78 * S;
  const button = useAnimatedStyle(() => ({ transform: [{ scale: 1 - 0.08 * press.value }] }));
  const finger = useAnimatedStyle(() => ({ transform: [{ translateX: 12 * S * (1 - press.value) }, { translateY: 16 * S * (1 - press.value) }, { scale: 1.08 - 0.14 * press.value }] }));
  const under = useAnimatedStyle(() => ({ opacity: press.value, transform: [{ scale: 1.25 - 0.35 * press.value }] }));
  const ring = useAnimatedStyle(() => ({ opacity: wave.value === 0 ? 0 : 0.95 * (1 - wave.value), transform: [{ scale: 0.8 + 1.3 * wave.value }] }));
  const at = { left: x - spot / 2, top: y - spot / 2, width: spot, height: spot, borderRadius: spot / 2 };
  return (
    <>
      <View style={[styles.abs, { left: cx - box / 2, top: cy - box / 2 }]}>
        <Svg width={box} height={box}>
          <Circle cx={box / 2} cy={box / 2} r={r} stroke={light ? "rgba(255,255,255,0.28)" : "rgba(28,37,86,0.18)"} strokeWidth={line} fill="none" />
          <ACircle cx={box / 2} cy={box / 2} r={r} stroke={light ? "#F3D58A" : "#C08F35"} strokeWidth={line} strokeLinecap="round" fill="none"
            strokeDasharray={`${C} ${C}`} animatedProps={arc} transform={`rotate(-90 ${box / 2} ${box / 2})`} />
        </Svg>
      </View>
      {bead ? <Animated.View style={[styles.abs, { left: cx - disc / 2, top: cy - disc / 2, width: disc, height: disc }, button]}><GemButton size={disc} bead={bead} S={S * 0.82} /></Animated.View> : null}
      {still ? null : (
        <>
          <Animated.View style={[styles.touch, at, { borderWidth: 2.5 * S }, under]} />
          <Animated.View style={[styles.touch, at, { borderWidth: 3 * S, backgroundColor: "transparent" }, ring]} />
          <Animated.View style={[styles.abs, { left: x - hand * 0.475, top: y - hand * 0.06, width: hand, height: hand * 1.2, transformOrigin: "47% 6%" }, finger]}><Hand size={hand} /></Animated.View>
        </>
      )}
    </>
  );
});

function Count({ set, still, S, top, ink }) {
  const [n, setN] = useState(still ? GOAL : 0);
  useEffect(() => { set.current = setN; return () => { set.current = null; }; }, [set]);
  const v = useSharedValue(0); // the number jumps a little at every tap
  useEffect(() => { if (!still && n) v.value = withSequence(withTiming(1, { duration: 90 }), withTiming(0, { duration: 260 })); }, [n, still, v]);
  const pop = useAnimatedStyle(() => ({ transform: [{ scale: 1 + 0.16 * v.value }] }));
  return (
    <View style={[styles.abs, { left: 20 * S, top }]}>
      <Animated.Text style={[styles.num, { fontSize: 82 * S, lineHeight: 90 * S, color: ink }, pop]}>{n}</Animated.Text>
      <Text style={[styles.of, { fontSize: 18 * S, color: ink }]}>{t("of {n}", { n: GOAL })}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: "absolute" },
  all: { flex: 1, backgroundColor: "#12133A", overflow: "hidden" },
  bar: { position: "absolute", left: 16, right: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  plus: { flexDirection: "row", alignItems: "center", gap: 6, height: 32, paddingHorizontal: 13, borderRadius: 16, backgroundColor: "#F3D58A" },
  plusText: { fontFamily: fonts.bodyBold, fontSize: 14, color: INK },
  close: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(20,20,52,0.72)", borderWidth: 1.5, borderColor: "rgba(255,255,255,0.7)" },
  low: { position: "absolute", left: 0, right: 0, bottom: 0 },
  words: { position: "absolute", left: 22, right: 22, alignSelf: "center" },
  head: { flexDirection: "row", alignItems: "center", gap: 10 },
  name: { fontFamily: fonts.display, color: "#FFFFFF", flexShrink: 1 },
  soon: { borderRadius: 11, paddingHorizontal: 10, paddingVertical: 2, backgroundColor: "#F3D58A" },
  soonText: { fontFamily: fonts.bodySemi, fontSize: 12, lineHeight: 18, color: INK },
  text: { fontFamily: fonts.bodySemi, color: "#FFFFFF", marginTop: 6 },
  note: { fontFamily: fonts.body, color: "#E3DEF2", marginTop: 6 },
  right: { textAlign: "right", writingDirection: "rtl" },
  againBox: { height: 44, marginTop: 10, alignItems: "center" },
  again: { minWidth: 160, height: 44, paddingHorizontal: 24, borderRadius: 22, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: "#F3D58A", backgroundColor: "rgba(20,20,52,0.6)" },
  againText: { fontFamily: fonts.bodySemi, fontSize: 15, color: "#F3D58A" },
  lineBox: { height: 44, marginTop: 10, justifyContent: "center" },
  line: { height: 4, borderRadius: 2, overflow: "hidden", backgroundColor: "rgba(255,255,255,0.25)" },
  lineOn: { height: 4, borderRadius: 2, backgroundColor: "#F3D58A", transformOrigin: "left" },
  num: { fontFamily: fonts.bodyBold, letterSpacing: -2, transformOrigin: "left center" },
  touch: { position: "absolute", borderColor: "#FFF0C4", backgroundColor: "rgba(255,244,214,0.34)" },
  of: { fontFamily: fonts.bodySemi, marginTop: -2 },
});
