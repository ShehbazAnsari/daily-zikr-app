import React, { useEffect, useRef, useState } from "react";
import { AppState, Linking, Platform, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import Text from "../components/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import * as Location from "expo-location";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useApp } from "../state/AppState";
import { easeHeading, hasPlace, headingOf, isFacing, isWeak, letters, norm, qiblaBearing, qiblaFrom, qiblaKm, sunAt, sunUseful, turnTo, unwrap, windOf } from "../qibla";
import { declination } from "../data/declination";
import { countPulse } from "../feel";
import { BRIGHT, Dial, HALF, Kaaba, LETTER_R, Letter, Plate, RIM, Rose, Rug, SunMark, at } from "../components/QiblaArt";
import { BackIcon, CompassIcon, PinIcon } from "../components/Icons";
import { Circle, G, Path } from "react-native-svg";
import PressableScale from "../components/PressableScale";
import { Spinner } from "../components/Loader";
import FitText from "../components/FitText";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { t } from "../i18n";

const QUIET_MS = 4000; // no reading for this long: treat the phone as having no compass

// The compass. mode: "wait" (starting), "ask" (needs the location permission),
// "blocked" (refused: only the phone's settings can allow it), "hand" (no
// compass: the dial is turned with a finger), "live".
function useCompass(place) {
  const [mode, setMode] = useState(Platform.OS === "web" ? "hand" : "wait");
  const [heading, setHeading] = useState(null);
  const [weak, setWeak] = useState(false);
  const [spot, setSpot] = useState(null); // where the phone itself is; it stays on the phone
  const target = useRef(null);
  const cur = useRef(null);
  const sub = useRef(null);
  const alive = useRef(true);
  const starting = useRef(false);
  const east = place ? declination(place.lat, place.lon) : 0;
  const eastRef = useRef(east);
  eastRef.current = east;

  const begin = async (ask) => {
    if (Platform.OS === "web" || sub.current || starting.current) return;
    starting.current = true;
    try {
      let p = await Location.getForegroundPermissionsAsync();
      if (p.status !== "granted" && ask && p.canAskAgain) p = await Location.requestForegroundPermissionsAsync();
      if (!alive.current) return;
      if (p.status !== "granted") return setMode(p.canAskAgain ? "ask" : "blocked");
      setMode((m) => (m === "live" ? m : "wait"));
      Location.getLastKnownPositionAsync({ maxAge: 6 * 60 * 60 * 1000, requiredAccuracy: 5000 })
        .then((x) => x || Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low, mayShowUserSettingsDialog: false }))
        .then((x) => alive.current && x?.coords && setSpot({ lat: x.coords.latitude, lon: x.coords.longitude })).catch(() => {});
      const s = await Location.watchHeadingAsync((h) => {
        const deg = headingOf(h, eastRef.current);
        if (deg === null) return;
        target.current = deg;
        setWeak(isWeak(h.accuracy, Platform.OS === "ios"));
        setMode("live");
      }, () => alive.current && setMode("hand"));
      if (alive.current) sub.current = s;
      else s.remove();
    } catch {
      if (alive.current) setMode("hand");
    } finally {
      starting.current = false;
    }
  };

  useEffect(() => {
    alive.current = true;
    begin(false);
    // Back from the phone's settings, maybe with the permission now given.
    const app = AppState.addEventListener("change", (s) => s === "active" && begin(false));
    return () => {
      alive.current = false;
      app.remove();
      sub.current?.remove();
      sub.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (mode !== "wait") return undefined;
    const quiet = setTimeout(() => setMode((m) => (m === "wait" ? "hand" : m)), QUIET_MS);
    return () => clearTimeout(quiet);
  }, [mode]);

  useEffect(() => {
    if (mode !== "live") return undefined;
    const tick = setInterval(() => {
      if (target.current === null || cur.current === target.current) return;
      cur.current = easeHeading(cur.current, target.current);
      setHeading(cur.current);
    }, 80);
    return () => clearInterval(tick);
  }, [mode]);

  return { mode, heading, weak, begin, spot };
}

// Something that rides on the turning dial but stays upright.
function Rider({ deg, r, box, k, rot, children }) {
  const p = at(deg, r);
  const up = useAnimatedStyle(() => ({ transform: [{ rotate: `${-rot.value}deg` }] }));
  const s = box * k;
  return (
    <Animated.View style={[{ position: "absolute", width: s, height: s, left: (HALF + p.x) * k - s / 2, top: (HALF + p.y) * k - s / 2 }, up]}>
      <Dial size={s} half={box / 2}>{children}</Dial>
    </Animated.View>
  );
}

function QiblaDial({ size, bearing, sunAz, heading, on, turn, hand }) {
  const k = size / (HALF * 2);
  const rot = useSharedValue(heading === null ? 0 : -heading);
  const last = useRef(heading === null ? 0 : -heading);
  const from = useSharedValue(0);
  const grip = useSharedValue(0);

  useEffect(() => {
    if (heading === null) return;
    last.current = unwrap(last.current, norm(-heading));
    rot.value = withTiming(last.current, { duration: 110, easing: Easing.linear });
  }, [heading, rot]);

  const c = size / 2;
  const drag = Gesture.Pan()
    .enabled(hand)
    .minDistance(2)
    .onBegin((e) => {
      grip.value = (Math.atan2(e.y - c, e.x - c) * 180) / Math.PI;
      from.value = rot.value;
    })
    .onUpdate((e) => {
      const now = (Math.atan2(e.y - c, e.x - c) * 180) / Math.PI;
      const d = ((((now - grip.value) % 360) + 540) % 360) - 180;
      from.value += d;
      grip.value = now;
      rot.value = from.value;
    });

  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${rot.value}deg` }] }));
  const arc = !hand && turn !== null && Math.abs(turn) > 24;
  const s = Math.sign(turn || 1);
  const a0 = at(s * 7, 166);
  const a1 = at((turn || 0) - s * 13, 166);
  return (
    <GestureDetector gesture={drag}>
      <View style={{ width: size, height: size }} testID="qibla-dial" accessible accessibilityLabel={`${t("Qibla")}. ${t(windOf(bearing))}, ${Math.round(bearing)}°`}>
        <View style={StyleSheet.absoluteFill}><Dial size={size}><Plate id="qb" on={on} /></Dial></View>
        <Animated.View style={[StyleSheet.absoluteFill, spin]}>
          <Dial size={size}><Rose id="qb" bearing={bearing} /></Dial>
          {letters(bearing, sunAz).map(([a, l]) => <Rider key={l} deg={a} r={LETTER_R} box={34} k={k} rot={rot}><Letter a={l} /></Rider>)}
          {sunAz === null ? null : <Rider deg={sunAz} r={LETTER_R} box={36} k={k} rot={rot}><SunMark /></Rider>}
          <Rider deg={bearing} r={RIM} box={72} k={k} rot={rot}><Kaaba on={on} /></Rider>
        </Animated.View>
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <Dial size={size}>
            <Rug />
            {on ? null : <Path d="M-10 -180L0 -165L10 -180Z" fill={BRIGHT} />}
            {arc ? (
              <Path d={`M${a0.x.toFixed(1)} ${a0.y.toFixed(1)}A166 166 0 0 ${s > 0 ? 1 : 0} ${a1.x.toFixed(1)} ${a1.y.toFixed(1)}`} fill="none" stroke={BRIGHT} strokeWidth={2.4} strokeDasharray="1 7" strokeLinecap="round" />
            ) : null}
          </Dial>
        </View>
      </View>
    </GestureDetector>
  );
}

function Card({ icon, title, body, action, onPress }) {
  return (
    <View style={styles.card}>
      <View style={styles.cardRow}>
        <View style={styles.cardIcon}>{icon}</View>
        <View style={styles.flex}>
          {title ? <Text style={styles.cardTitle}>{title}</Text> : null}
          <Text style={styles.cardBody}>{body}</Text>
        </View>
      </View>
      {action ? (
        <PressableScale onPress={onPress} style={styles.button} accessibilityLabel={action}>
          <FitText style={styles.buttonText}>{action}</FitText>
        </PressableScale>
      ) : null}
    </View>
  );
}

const SunIconBig = () => <Dial size={34} half={17}><SunMark /></Dial>;
// A figure 8 on its side, drawn as the path the phone should take.
const EightIcon = () => (
  <Dial size={34} half={17}>
    <Path d="M0 0C4 -7 14 -7 14 0C14 7 4 7 0 0C-4 -7 -14 -7 -14 0C-14 7 -4 7 0 0Z" fill="none" stroke={BRIGHT} strokeWidth={2} />
    <G><Circle cx={14} cy={0} r={2.6} fill={BRIGHT} /></G>
  </Dial>
);

export default function QiblaScreen({ navigation }) {
  const { state, now } = useApp();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const saved = state.prayer;
  const placed = hasPlace(saved);
  const { mode, heading, weak, begin, spot } = useCompass(placed ? saved : null);
  const p = qiblaFrom(saved, spot);
  const bearing = placed ? qiblaBearing(p.lat, p.lon) : 0;
  const sun = placed ? sunAt(p.lat, p.lon, now) : null;
  const sunOn = !!sun && sunUseful(sun);
  const live = placed && mode === "live" && heading !== null;
  const turn = live ? turnTo(heading, bearing) : null;
  const was = useRef(false);
  const on = live && isFacing(turn, was.current);
  const quiet = state.feel?.haptic === "off";

  useEffect(() => {
    if (on && !was.current && !quiet) countPulse(true);
    was.current = on;
  }, [on, quiet]);

  const degrees = Math.max(1, Math.round(Math.abs(turn || 0)));
  const where = `${Math.round(bearing) % 360}° ${t(windOf(bearing))}`;
  const head = on ? t("Facing the Qibla") : live ? t(turn > 0 ? "Turn right {n}°" : "Turn left {n}°", { n: degrees }) : where;
  const under = on ? t("You can begin your prayer.") : live ? t("Hold your phone flat, like a tray") : mode === "wait" ? t("Getting the compass…") : "";
  const size = Math.round(Math.min(width, height * 0.47, 520));
  const pad = Math.max(20, (width - 560) / 2);

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <LinearGradient colors={on ? ["#1D1220", "#4A3320", "#1D1220"] : ["#150D1B", "#2C1938", "#150D1B"]} locations={[0, 0.48, 1]} style={StyleSheet.absoluteFill} />
      <View style={[styles.top, { paddingTop: insets.top + 12, paddingHorizontal: pad }]}>
        <PressableScale onPress={() => navigation.goBack()} accessibilityLabel={t("Back")} style={styles.back}><BackIcon color={gold.soft} /></PressableScale>
        <View style={styles.flex}>
          <FitText style={styles.title} accessibilityRole="header">{t("Qibla")}</FitText>
          {placed ? <FitText style={styles.sub} numberOfLines={2} minimumFontScale={0.85}>{[p.own ? t("My location") : p.place, t("{km} km to Makkah", { km: qiblaKm(p.lat, p.lon).toLocaleString("en-US") })].filter(Boolean).join(" · ")}</FitText> : null}
        </View>
        <FitText style={styles.arabic}>ٱلْقِبْلَة</FitText>
      </View>
      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 24 }]} showsVerticalScrollIndicator={false}>
        {placed ? (
          <>
            <View style={styles.big} accessibilityLiveRegion="polite">
              <FitText style={[styles.head, { width: width - 40 }]} minimumFontScale={0.5}>{head}</FitText>
              <View style={styles.underRow}>
                {mode === "wait" ? <Spinner size={20} color={BRIGHT} /> : null}
                <Text style={styles.under}>{under}</Text>
              </View>
            </View>
            <QiblaDial size={size} bearing={bearing} sunAz={sunOn ? sun.az : null} heading={live ? heading : null} on={on} turn={turn} hand={mode === "hand" || mode === "ask" || mode === "blocked"} />
            {live ? (
              <View style={styles.chips}>
                <View style={styles.chip}><View style={[styles.dot, { backgroundColor: weak ? "#F2A65A" : "#8FD6A4" }]} /><Text style={styles.chipText}>{t(weak ? "Compass: weak" : "Compass: ready")}</Text></View>
                <View style={styles.chip}><Text style={styles.chipText}>{`${t("Qibla")}: ${where}`}</Text></View>
                <View style={styles.chip}><Text style={styles.chipText}>{t("Phone: {n}°", { n: Math.round(heading) % 360 })}</Text></View>
              </View>
            ) : null}
            <View style={{ width: width - pad * 2, gap: 10 }}>
              {mode === "ask" || mode === "blocked" ? (
                <Card icon={<CompassIcon color={BRIGHT} />} body={t("Your phone's compass needs the location permission. Nothing leaves your phone.")} action={t("Turn on the compass")}
                  onPress={() => (mode === "blocked" ? Linking.openSettings().catch(() => {}) : begin(true))} />
              ) : null}
              {live ? <Card icon={<EightIcon />} body={t("Not exact? Take off a magnetic cover, step away from metal, and move the phone in a figure 8.")} /> : null}
              {live && sunOn ? <Card icon={<SunIconBig />} title={t("Check with the sun")} body={t("The real sun should be where the dial shows it.")} /> : null}
              {mode === "hand" ? (
                <Card icon={sunOn ? <SunIconBig /> : <CompassIcon color={BRIGHT} />} title={t("No compass here")}
                  body={t(sunOn ? "Turn the dial with your finger until its sun points at the real sun. Then face the Kaaba." : "Turn the dial with your finger until N points north. Then face the Kaaba.")} />
              ) : null}
            </View>
          </>
        ) : (
          <View style={{ width: width - pad * 2, marginTop: 30 }}>
            <Card icon={<PinIcon size={24} color={BRIGHT} />} body={t("Pick your city first, then the Qibla can be found.")} action={t("Set your city")} onPress={() => navigation.popTo("Prayer")} />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#150D1B" },
  flex: { flex: 1 },
  top: { flexDirection: "row", alignItems: "center", gap: 13 },
  back: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: "rgba(233,200,119,0.55)", alignItems: "center", justifyContent: "center" },
  title: { fontFamily: fonts.display, fontSize: 29, lineHeight: 36, color: "#FBF4E4" },
  sub: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18, color: "#CDBEDC" },
  arabic: { fontFamily: fonts.quran, fontSize: 23, lineHeight: 58, color: "#F6DE9A", maxWidth: "36%" },
  body: { flexGrow: 1, alignItems: "center", justifyContent: "space-evenly", gap: 12 },
  big: { alignItems: "center" },
  head: { fontFamily: fonts.display, fontSize: 38, lineHeight: 48, color: BRIGHT, textAlign: "center", fontVariant: ["lining-nums"] },
  underRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, minHeight: 21, paddingHorizontal: 20 },
  under: { fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: "#D9CCE4", textAlign: "center" },
  chips: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 10, paddingHorizontal: 16 },
  chip: { minHeight: 34, paddingHorizontal: 15, paddingVertical: 6, borderRadius: 17, borderWidth: 1, borderColor: "rgba(233,200,119,0.4)", backgroundColor: "rgba(255,255,255,0.05)", flexDirection: "row", alignItems: "center", gap: 7 },
  dot: { width: 9, height: 9, borderRadius: 5 },
  chipText: { fontFamily: fonts.bodySemi, fontSize: 13, color: "#FBF4E4", textAlign: "center" },
  card: { borderRadius: 20, borderWidth: 1, borderColor: "rgba(233,200,119,0.32)", backgroundColor: "rgba(255,255,255,0.05)", padding: 15, gap: 13 },
  cardRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  cardIcon: { width: 34, alignItems: "center" },
  cardTitle: { fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 20, color: "#FBF4E4" },
  cardBody: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: "#D9CCE4" },
  button: { minHeight: 48, borderRadius: 16, backgroundColor: gold.base, alignItems: "center", justifyContent: "center", paddingHorizontal: 14 },
  buttonText: { fontFamily: fonts.bodyBold, fontSize: 15, color: "#0B2230", textAlign: "center" },
});
