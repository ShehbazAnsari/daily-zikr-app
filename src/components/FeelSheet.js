// How a tasbeeh tap feels: the vibration, drawn as the wave it makes, and the
// sound, each with a picture of what makes it. Picking one plays it once.
import React from "react";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path } from "react-native-svg";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import { setFeel } from "../state/logic";
import { tapFeel } from "../feel";
import { SOUND_PHOTO } from "../data/photos";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { t } from "../i18n";
import FitText from "./FitText";
import PressableScale from "./PressableScale";
import Sheet, { SheetScroll } from "./Sheet";

// id (as saved), name, what it sounds like.
export const SOUND_CARDS = [
  ["misbaha", "Sukoon", "beads on a cord"],
  ["wood", "Zaytoon", "olive wood"],
  ["stone", "Aqeeq", "aqeeq clink"],
  ["water", "Shabnam", "soft drop"],
  ["bead", "Moti", "bead clack"],
  ["soft", "Lamha", "counter click"],
];
const WAVES = [
  ["off", "Off", "silent", 0],
  ["light", "Gentle", "soft tick", 6] /* not "Light": some languages read that as brightness */,
  ["strong", "Strong", "firm knock", 14],
];
const DARK = "#1B1740";

// A pulse that swells in the middle and dies away; a flat line for off.
function wavePath(w, h, amp) {
  const mid = h / 2;
  if (!amp) return `M0 ${mid}H${w}`;
  const p = [];
  for (let x = 0; x <= w; x += 1.5) {
    const u = (x / w) * 2 - 1;
    p.push(`${x.toFixed(1)} ${(mid - amp * Math.exp(-5 * u * u) * Math.sin(u * 19)).toFixed(1)}`);
  }
  return `M${p.join("L")}`;
}

function WaveCard({ on, name, sub, amp, onPress }) {
  const x = useSharedValue(0);
  const shake = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const press = () => {
    onPress();
    if (!amp) return;
    const d = amp > 10 ? 4 : 1.6;
    const step = { duration: 38 };
    x.value = withSequence(withTiming(-d, step), withTiming(d, step), withTiming(-d * 0.7, step), withTiming(d * 0.5, step), withTiming(0, step));
  };
  const ink = on ? DARK : "#F0D188";
  return (
    <Animated.View style={[styles.flex, shake]}>
      <PressableScale accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`${t("Vibration")}: ${name}, ${sub}`} onPress={press}
        style={[styles.wave, { borderColor: on ? "#FBE9B7" : "rgba(233,200,119,0.32)" }]}>
        <LinearGradient colors={on ? ["#F8E3A6", "#D2A851"] : ["rgba(255,255,255,0.09)", "rgba(255,255,255,0.02)"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        <View pointerEvents="none" style={[styles.inner, { borderColor: on ? "rgba(27,23,64,0.2)" : "rgba(233,200,119,0.16)" }]} />
        <View><Svg width={72} height={32}><Path d={wavePath(72, 32, amp)} fill="none" stroke={ink} strokeWidth={amp > 10 ? 2.2 : 1.6} strokeLinecap="round" strokeLinejoin="round" /></Svg></View>
        <FitText style={[styles.waveName, { color: on ? DARK : "#FBF4E4" }]} numberOfLines={1}>{name}</FitText>
        <FitText style={[styles.sub, { textAlign: "center", color: on ? "#4A3A12" : "#C6C0E2" }]} numberOfLines={1}>{sub}</FitText>
      </PressableScale>
    </Animated.View>
  );
}

function SoundCard({ id, name, sub, on, onPress, width }) {
  const r = useSharedValue(1); // 0 to 1: a gold ring opening from the picture
  const ring = useAnimatedStyle(() => ({ opacity: (1 - r.value) * 0.9, transform: [{ scale: 0.25 + r.value * 1.5 }] }));
  const press = () => {
    onPress();
    r.value = 0;
    r.value = withTiming(1, { duration: 620, easing: Easing.out(Easing.cubic) });
  };
  return (
    <PressableScale accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`${t("Sound")}: ${name}, ${sub}`} onPress={press}
      style={[styles.sound, { width, borderColor: on ? "#F3D58A" : "rgba(233,200,119,0.32)", borderWidth: on ? 2 : 1 }]}>
      <Image source={SOUND_PHOTO[id]} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="right" transition={0} />
      <LinearGradient colors={["rgba(17,14,48,0.95)", "rgba(17,14,48,0.8)", "rgba(17,14,48,0)"]} locations={[0, 0.46, 0.8]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
      <Animated.View pointerEvents="none" style={[styles.ring, ring]} />
      <View pointerEvents="none" style={[styles.inner, { borderColor: on ? "rgba(243,213,138,0.55)" : "rgba(233,200,119,0.18)" }]} />
      <View style={styles.soundWords}>
        <FitText style={styles.soundName} numberOfLines={1}>{name}</FitText>
        <FitText style={[styles.sub, { color: "#E6DDF2", textAlign: "left" }]} numberOfLines={2}>{sub}</FitText>
      </View>
      {on ? (
        <View style={styles.check}>
          <Svg width={12} height={12}><Path d="M2 6.4L4.8 9.2L10 3.2" fill="none" stroke={DARK} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </View>
      ) : null}
    </PressableScale>
  );
}

const Head = ({ children, right }) => (
  <View style={styles.head}>
    <View style={styles.headGem} />
    <Text style={styles.headText}>{children}</Text>
    <View style={styles.headLine} />
    {right}
  </View>
);

export default function FeelSheet({ visible, onClose, feel, update }) {
  const { width } = useWindowDimensions();
  const inner = Math.min(width, 620) - 39;
  const cols = inner > 500 ? 3 : 2;
  const cardW = Math.floor((inner - 10 * (cols - 1)) / cols);
  const pick = (patch) => {
    update((s) => setFeel(s, patch));
    tapFeel({ ...feel, ...patch });
  };
  const silent = feel.sound === "off";
  return (
    <Sheet tone="tasbeeh" visible={visible} onClose={onClose} title={t("Sound and vibration")} subtitle={t("Tap one to hear and feel it")} maxHeight={0.9}>
      <SheetScroll showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 6 }}>
        <Head>{t("Vibration")}</Head>
        <View style={styles.row}>
          {WAVES.map(([v, name, sub, amp]) => <WaveCard key={v} on={feel.haptic === v} name={t(name)} sub={t(sub)} amp={amp} onPress={() => pick({ haptic: v })} />)}
        </View>
        <Head right={(
          <PressableScale accessibilityRole="radio" accessibilityState={{ checked: silent }} accessibilityLabel={`${t("Sound")}: ${t("Off")}`} hitSlop={8} onPress={() => pick({ sound: "off" })}
            style={[styles.off, silent && { backgroundColor: gold.bright, borderColor: gold.bright }]}>
            <Text style={[styles.offText, silent && { color: DARK }]}>{t("Off")}</Text>
          </PressableScale>
        )}>{t("Sound")}</Head>
        <View style={styles.grid}>
          {SOUND_CARDS.map(([id, name, sub]) => <SoundCard key={id} id={id} name={t(name)} sub={t(sub)} on={feel.sound === id} width={cardW} onPress={() => pick({ sound: id })} />)}
        </View>
        <Text style={styles.note}>{t("Sounds follow your phone's silent switch. A finished round plays a soft chime when sound is on.")}</Text>
      </SheetScroll>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  head: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 36, marginTop: 4, marginBottom: 6 },
  headGem: { width: 7, height: 7, backgroundColor: "#E9C877", transform: [{ rotate: "45deg" }], marginLeft: 2 },
  headText: { fontFamily: fonts.display, fontSize: 19, color: "#F3D58A" },
  headLine: { flex: 1, height: 1, backgroundColor: "rgba(233,200,119,0.28)" },
  row: { flexDirection: "row", gap: 10, marginBottom: 8 },
  wave: { height: 106, borderRadius: 20, borderWidth: 1, overflow: "hidden", alignItems: "center", justifyContent: "center", paddingHorizontal: 8 },
  inner: { position: "absolute", top: 4, left: 4, right: 4, bottom: 4, borderRadius: 15, borderWidth: 1 },
  waveName: { fontFamily: fonts.display, fontSize: 19, lineHeight: 24, textAlign: "center" },
  sub: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  sound: { height: 96, borderRadius: 20, overflow: "hidden", justifyContent: "center", backgroundColor: "#141035" },
  soundWords: { width: "60%", paddingLeft: 14 },
  soundName: { fontFamily: fonts.display, fontSize: 22, lineHeight: 28, color: "#FBF4E4", textAlign: "left" },
  ring: { position: "absolute", right: -6, top: 4, width: 88, height: 88, borderRadius: 44, borderWidth: 2, borderColor: "#F3D58A" },
  check: { position: "absolute", top: 9, right: 9, width: 22, height: 22, borderRadius: 11, backgroundColor: "#F3D58A", alignItems: "center", justifyContent: "center" },
  off: { minHeight: 32, minWidth: 58, borderRadius: 16, borderWidth: 1, borderColor: "rgba(233,200,119,0.5)", alignItems: "center", justifyContent: "center", paddingHorizontal: 14 },
  offText: { fontFamily: fonts.bodySemi, fontSize: 13, color: "#F3D58A" },
  note: { fontFamily: fonts.body, fontSize: 12, lineHeight: 18, color: "#C6C0E2", marginTop: 12 },
});
