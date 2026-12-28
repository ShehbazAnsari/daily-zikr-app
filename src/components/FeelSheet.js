// How a tasbeeh tap feels: the vibration, drawn as the wave it makes, and the
// sound, each with a picture of what makes it. Picking one plays it once.
import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Text from "./Text";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path } from "react-native-svg";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import { setFeel } from "../state/logic";
import { keepOnly, readySamples, tapFeel } from "../feel";
import { SOUND_PHOTO } from "../data/photos";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { t } from "../i18n";
import FitText from "./FitText";
import PressableScale from "./PressableScale";
import Sheet, { SheetScroll } from "./Sheet";
import Tabs from "./Tabs";
import GoldSwitch from "./GoldSwitch";
import { SpeakerIcon, VibrateIcon } from "./Icons";

// id (as saved), name, what it sounds like.
export const SOUND_CARDS = [
  ["misbaha", "Sukoon", "beads on a cord"],
  ["wood", "Zaytoon", "olive wood"],
  ["stone", "Aqeeq", "aqeeq clink"],
  ["water", "Shabnam", "soft drop"],
  ["bead", "Moti", "bead clack"],
  ["soft", "Lamha", "counter click"],
  ["steel", "Steel", "two steel beads touch"],
  ["crystal", "Billor", "clear crystal"],
];
const WAVES = [
  ["light", "Gentle", "soft tick", 6] /* not "Light": some languages read that as brightness */,
  ["strong", "Strong", "firm knock", 14],
];
const DARK = "#1B1740";

// A pulse that swells in the middle and dies away.
function wavePath(w, h, amp) {
  const mid = h / 2;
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
        <View><Svg width={104} height={44}><Path d={wavePath(104, 44, amp)} fill="none" stroke={ink} strokeWidth={amp > 10 ? 2.2 : 1.6} strokeLinecap="round" strokeLinejoin="round" /></Svg></View>
        <FitText style={[styles.waveName, { color: on ? DARK : "#FBF4E4" }]} numberOfLines={1}>{name}</FitText>
        <FitText style={[styles.sub, { textAlign: "center", color: on ? "#4A3A12" : "#C6C0E2" }]} numberOfLines={1}>{sub}</FitText>
      </PressableScale>
    </Animated.View>
  );
}

// A small picture with its name under it: six fit without scrolling.
function SoundCard({ id, name, sub, on, onPress, width, height }) {
  const r = useSharedValue(1); // 0 to 1: a gold ring opening from the picture
  const ring = useAnimatedStyle(() => ({ opacity: (1 - r.value) * 0.9, transform: [{ scale: 0.25 + r.value * 1.5 }] }));
  const press = () => {
    onPress();
    r.value = 0;
    r.value = withTiming(1, { duration: 620, easing: Easing.out(Easing.cubic) });
  };
  return (
    <PressableScale accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`${t("Sound")}: ${name}, ${sub}`} onPress={press} style={{ width }}>
      <View style={[styles.pic, { height, borderColor: on ? "#F3D58A" : "rgba(233,200,119,0.32)", borderWidth: on ? 2 : 1 }]}>
        <Image source={SOUND_PHOTO[id]} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="right" transition={0} />
        <Animated.View pointerEvents="none" style={[styles.ring, { left: width / 2 - 34, top: height / 2 - 34 }, ring]} />
        {on ? (
          <View style={styles.check}>
            <Svg width={12} height={12}><Path d="M2 6.4L4.8 9.2L10 3.2" fill="none" stroke={DARK} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
          </View>
        ) : null}
      </View>
      <FitText style={[styles.soundName, on && { color: "#F3D58A" }]} numberOfLines={1} minimumFontScale={0.6}>{name}</FitText>
      <FitText style={[styles.sub, styles.mid]} numberOfLines={1} minimumFontScale={0.6}>{sub}</FitText>
    </PressableScale>
  );
}

// Is it on? One row that says it in words, with a picture and a switch.
function OnOff({ Icon, label, on, onChange }) {
  return (
    <View style={[styles.onOff, on && styles.onOffLit]}>
      <View style={[styles.disc, on && { backgroundColor: gold.bright, borderColor: gold.bright }]}><Icon size={20} color={on ? DARK : "#C6C0E2"} off={!on} /></View>
      <FitText style={[styles.onOffText, styles.flex]} numberOfLines={1} minimumFontScale={0.6}>{`${label}: ${on ? t("On") : t("Off")}`}</FitText>
      <GoldSwitch value={on} onValueChange={onChange} accessibilityLabel={label} track="rgba(255,255,255,0.16)" />
    </View>
  );
}

export default function FeelSheet({ visible, onClose, feel, update }) {
  const { width } = useWindowDimensions();
  const inner = Math.min(width, 620) - 39;
  const cardW = Math.floor((inner - 20) / 3);
  const picH = Math.min(96, Math.round(cardW * 0.62));
  const [tab, setTab] = useState("sound");
  // Turned off and on again, the last choice comes back.
  const last = useRef({ sound: "misbaha", haptic: "light" });
  if (feel.sound !== "off") last.current.sound = feel.sound;
  if (feel.haptic !== "off") last.current.haptic = feel.haptic;
  const pick = (patch) => {
    update((s) => setFeel(s, patch));
    tapFeel({ sound: "off", haptic: "off", ...patch }); // only what was picked is played
  };
  useEffect(() => {
    if (visible) readySamples(SOUND_CARDS.map(([id]) => id));
    else keepOnly(feel.sound);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);
  const loud = feel.sound !== "off";
  const buzzes = feel.haptic !== "off";
  return (
    <Sheet tone="tasbeeh" visible={visible} onClose={onClose} title={t("Sound and vibration")} subtitle={t("Tap one to hear and feel it")} maxHeight={0.9}>
      <SheetScroll showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 6 }}>
        <Tabs dark value={tab} onChange={setTab} tabs={[{ key: "sound", label: t("Sound") }, { key: "vibration", label: t("Vibration") }]} />
        {/* Both parts are as tall as each other, so the panel stays still when you switch. */}
        <View style={{ minHeight: Math.ceil(SOUND_CARDS.length / 3) * (picH + 48) + 122 }}>
          {tab === "sound" ? (
            <>
              <OnOff Icon={SpeakerIcon} label={t("Sound")} on={loud} onChange={(v) => pick({ sound: v ? last.current.sound : "off" })} />
              <View style={[styles.grid, !loud && styles.dim]}>
                {SOUND_CARDS.map(([id, name, sub]) => <SoundCard key={id} id={id} name={t(name)} sub={t(sub)} on={feel.sound === id} width={cardW} height={picH} onPress={() => pick({ sound: id })} />)}
              </View>
              <Text style={styles.note}>{t("Sounds follow your phone's silent switch. A finished round plays a soft chime when sound is on.")}</Text>
            </>
          ) : (
            <>
              <OnOff Icon={VibrateIcon} label={t("Vibration")} on={buzzes} onChange={(v) => pick({ haptic: v ? last.current.haptic : "off" })} />
              <View style={[styles.row, !buzzes && styles.dim]}>
                {WAVES.map(([v, name, sub, amp]) => <WaveCard key={v} on={feel.haptic === v} name={t(name)} sub={t(sub)} amp={amp} onPress={() => pick({ haptic: v })} />)}
              </View>
            </>
          )}
        </View>
      </SheetScroll>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  mid: { textAlign: "center", color: "#C6C0E2" },
  dim: { opacity: 0.72 },
  onOff: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 12, marginBottom: 12, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 18, borderWidth: 1, borderColor: "rgba(233,200,119,0.24)", backgroundColor: "rgba(255,255,255,0.05)" },
  onOffLit: { borderColor: "rgba(243,213,138,0.6)", backgroundColor: "rgba(243,213,138,0.1)" },
  onOffText: { fontFamily: fonts.bodySemi, fontSize: 15, color: "#FBF4E4", textAlign: "left" },
  disc: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: "rgba(233,200,119,0.3)", alignItems: "center", justifyContent: "center" },
  row: { flexDirection: "row", gap: 10 },
  wave: { height: 158, borderRadius: 20, borderWidth: 1, overflow: "hidden", alignItems: "center", justifyContent: "center", paddingHorizontal: 8 },
  inner: { position: "absolute", top: 4, left: 4, right: 4, bottom: 4, borderRadius: 15, borderWidth: 1 },
  waveName: { fontFamily: fonts.display, fontSize: 19, lineHeight: 24, textAlign: "center" },
  sub: { fontFamily: fonts.body, fontSize: 11.5, lineHeight: 15 },
  grid: { flexDirection: "row", flexWrap: "wrap", columnGap: 10, rowGap: 10 },
  pic: { borderRadius: 16, overflow: "hidden", backgroundColor: "#141035" },
  soundName: { fontFamily: fonts.display, fontSize: 17, lineHeight: 21, color: "#FBF4E4", textAlign: "center", marginTop: 3 },
  ring: { position: "absolute", width: 68, height: 68, borderRadius: 34, borderWidth: 2, borderColor: "#F3D58A" },
  check: { position: "absolute", top: 5, right: 5, width: 20, height: 20, borderRadius: 10, backgroundColor: "#F3D58A", alignItems: "center", justifyContent: "center" },
  note: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: "#C6C0E2", marginTop: 10 },
});
