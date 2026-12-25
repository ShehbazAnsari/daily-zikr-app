import React, { memo, useEffect, useMemo, useRef, useState } from "react";
import { Modal, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path } from "react-native-svg";
import Animated, { Easing, FadeIn, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";
import { sceneById } from "../data/beads";
import { FIXED } from "../weather";
import { nearGoal } from "../heartPath";
import { fonts } from "../theme/fonts";
import { isRTL, t } from "../i18n";
import BeadMala, { LAYER_TOP, STRING_Y } from "./BeadMala";
import FitText from "./FitText";
import { HeartScene, HeartSky, RoseScene, WithHeart, WithRose, gardenBox, heartBox, useSceneMove } from "./NextScenes";
import PressableScale from "./PressableScale";
import TasbeehSky from "./TasbeehSky";
import { PerchBird, WeatherFront, useClock } from "./Weather";

// A tap on a "Coming soon" scene plays it over the whole screen for about ten seconds: the scene
// itself, not a film, so it is sharp on every phone. It counts to 33 by itself; the cross, or the
// phone's back, closes it.
const GOAL = 33;
const START = 700; // the pictures come first
const DEMO = {
  heart: { step: 205, text: "Every dhikr washes the dark heart a little, until flowers open on it." },
  rose: { step: 205, text: "Every tap brings rain, and a dry valley turns into a garden." },
  falls: { step: 205, text: "Count beside a real waterfall, with a bird on your tasbeeh." },
  rainfall: { step: 270, text: "Real drops run down your beads and splash at every tap." },
  snowfall: { step: 270, text: "Snow settles on your beads and falls at every tap." },
};
// Time at the end for the bird: at the waterfall it comes only when the count is over and the
// tassel hangs still, so that it never sits on a swinging one.
const AFTER = { heart: 2000, rose: 2000, falls: 3000 };
export const demoSeconds = (id) => (START + DEMO[id].step * GOAL + (AFTER[id] || 0)) / 1000;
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
  const secs = demoSeconds(scene.id);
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
        <Text style={[styles.text, isRTL() && styles.right, { fontSize: 15.5 * S, lineHeight: 22 * S }]}>{t(DEMO[scene.id].text)}</Text>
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
  const [near, setNear] = useState(false);
  const move = useSceneMove(still || !(heart || rose));
  const part = useRef(null);
  const mala = useRef(null);
  const front = useRef(null);
  const num = useRef(null);
  const weather = FIXED[id] || null;
  const clock = useClock(!!weather && !still);
  const home = useMemo(() => sceneById("beads", undefined, { bead: bead.id, night }), [bead.id, night]);
  useEffect(() => {
    if (still) return undefined;
    let n = 0;
    let timer = setTimeout(function next() {
      n += 1;
      num.current?.(n);
      p.value = withTiming(n / GOAL, { duration: 260 });
      part.current?.tap();
      mala.current?.pull();
      front.current?.shake();
      if (weather ? n === GOAL : nearGoal(n / GOAL, GOAL)) setNear(true);
      if (n < GOAL) timer = setTimeout(next, DEMO[id].step);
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
  const perch = heart ? heartBox(cx, cy, R).perch : garden ? garden.perch : null;
  const strTop = y0 + (y1 - y0) * 0.74 - STRING_Y * S; // the design's top line, so that the beads hang in the middle
  const tasselTop = strTop + (STRING_Y - bead.imam[1] * 0.5 + 13) * S;
  const OnIt = garden ? WithRose : WithHeart; // the bird moves with what it sits on
  const ink = light ? "#FFF8E7" : "#1C2556";
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {heart ? <HeartSky width={w} height={h} night={night} p={p} cx={cx} cy={cy} r={R} /> : rose
        ? <RoseScene ref={part} width={w} height={h} cx={cx} cy={cy} night={night} p={p} still={still} move={move} />
        : <TasbeehSky width={w} height={h} scene={home} still={still} weather={weather} />}
      {heart ? <HeartScene ref={part} cx={cx} cy={cy} r={R} cloudTop={cloudTop} cloudW={cloudW} night={night} p={p} still={still} move={move} /> : null}
      {weather ? (
        <>
          <View style={[styles.abs, { left: 0, top: strTop + LAYER_TOP * S }]}>
            <BeadMala ref={mala} scale={S} width={w} bead={bead} still={still} day={!night} sky={weather.sky} />
          </View>
          {still ? null : <WeatherFront ref={front} width={w} height={h} sky={weather.sky} clock={clock} scale={S} stringTop={strTop} perch={tasselTop - 6 * S} />}
        </>
      ) : null}
      {still || id === "rainfall" || id === "snowfall" ? null : perch ? (
        <OnIt cx={cx} cy={cy} r={garden ? garden.r : R} move={move}><PerchBird goal night={night} x={perch[0]} y={perch[1]} scale={1.5 * S} open={near} /></OnIt>
      ) : <PerchBird goal night={night} x={cx} y={tasselTop} scale={1.1 * S} open={near} onLand={(dir) => mala.current?.nudge(dir)} />}
      <Count set={num} still={still} S={S} top={y0} ink={ink} />
    </View>
  );
});

function Count({ set, still, S, top, ink }) {
  const [n, setN] = useState(still ? GOAL : 0);
  useEffect(() => { set.current = setN; return () => { set.current = null; }; }, [set]);
  return (
    <View style={[styles.abs, { left: 22 * S, top }]}>
      <Text style={[styles.num, { fontSize: 50 * S, lineHeight: 56 * S, color: ink }]}>{n}</Text>
      <Text style={[styles.of, { fontSize: 14 * S, color: ink }]}>{t("of {n}", { n: GOAL })}</Text>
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
  num: { fontFamily: fonts.display },
  of: { fontFamily: fonts.bodySemi, marginTop: -2 },
});
