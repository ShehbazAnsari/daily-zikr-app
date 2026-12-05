import React, { useEffect, useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as Location from "expo-location";
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from "react-native-svg";
import { useApp } from "../state/AppState";
import { PRAYER_METHODS, setPrayerPlace } from "../state/logic";
import { CITIES } from "../data/cities";
import { compassName, fmtLeft, fmtTime, prayerStatus, qiblaBearing } from "../prayer";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { StarPattern } from "../components/Pattern";
import ScreenHeader from "../components/ScreenHeader";
import PressableScale from "../components/PressableScale";
import Sheet from "../components/Sheet";
import { Spinner } from "../components/Loader";
import { PinIcon } from "../components/Icons";

export default function PrayerScreen({ navigation }) {
  const { state, update, colors, night, now } = useApp();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const w = Math.min(width, 600);
  const p = state.prayer;
  const status = prayerStatus(p, now);
  const qibla = qiblaBearing(p);

  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [cities, setCities] = useState(false);
  const [methods, setMethods] = useState(false);
  const [heading, setHeading] = useState(null);

  // Live compass on phones that have one.
  useEffect(() => {
    if (Platform.OS === "web" || qibla === null) return undefined;
    let sub = null;
    let alive = true;
    Location.getForegroundPermissionsAsync()
      .then(({ status: st }) => {
        if (st !== "granted" || !alive) return;
        return Location.watchHeadingAsync((h) => setHeading(h.trueHeading >= 0 ? h.trueHeading : h.magHeading));
      })
      .then((s) => {
        sub = s || null;
        if (!alive && sub) sub.remove();
      })
      .catch(() => {});
    return () => {
      alive = false;
      if (sub) sub.remove();
    };
  }, [qibla]);

  const useMyLocation = async () => {
    setMsg("");
    setBusy(true);
    try {
      const { status: st } = await Location.requestForegroundPermissionsAsync();
      if (st !== "granted") {
        setMsg("Location is off for this app. Pick your city instead.");
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      update((s) => setPrayerPlace(s, pos.coords.latitude, pos.coords.longitude, "My location"));
    } catch {
      setMsg("Couldn't get your location. Pick your city instead.");
    } finally {
      setBusy(false);
    }
  };

  const placeLabel = p.place || (p.lat !== null ? `${Math.abs(p.lat).toFixed(2)}°${p.lat >= 0 ? "N" : "S"}, ${Math.abs(p.lon).toFixed(2)}°${p.lon >= 0 ? "E" : "W"}` : "");

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <StatusBar style="light" />
      <StarPattern color={colors.pattern} opacity={colors.patternOpacity} />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 30, alignItems: "center" }} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Prayer times" sub={placeLabel || "Set your location"} arabic="مَوَاقِيتُ ٱلصَّلَاةِ" onBack={() => navigation.goBack()} color={colors.band} />
        <View style={{ width: w, paddingHorizontal: 18, gap: 12, marginTop: -22 }}>
          {status === null ? (
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
              <Text style={[styles.h, { color: colors.ink }]}>Where are you?</Text>
              <Text style={[styles.body, { color: colors.sub }]}>
                Prayer times and the Qibla are worked out on your phone from your location. Nothing is sent anywhere.
              </Text>
              <PressableScale onPress={useMyLocation} disabled={busy} style={styles.primary} accessibilityLabel="Use my location">
                {busy ? <Spinner size={22} color="#0B2230" /> : <PinIcon color="#0B2230" />}
                <Text style={styles.primaryText}>{busy ? "Finding your location…" : "Use my location"}</Text>
              </PressableScale>
              <PressableScale onPress={() => setCities(true)} style={[styles.secondary, { borderColor: gold.base }]}>
                <Text style={[styles.secondaryText, { color: colors.ink }]}>Pick my city</Text>
              </PressableScale>
              {msg ? <Text style={styles.msg}>{msg}</Text> : null}
            </View>
          ) : (
            <>
              <View style={[styles.next, { backgroundColor: night ? "#123A31" : "#0F3D33" }]}>
                <Text style={styles.over}>Next prayer</Text>
                <View style={styles.nextRow}>
                  <Text style={styles.nextName}>{status.next.label}</Text>
                  <Text style={styles.nextAr}>{status.next.arabic}</Text>
                </View>
                <Text style={styles.nextTime}>{fmtTime(status.next.time)} · in {fmtLeft(status.minutesLeft)}</Text>
              </View>

              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder, paddingVertical: 6 }]}>
                {status.today.map((t, i) => {
                  const isNext = t.key === status.next.key && t.time.getDate() === status.next.time.getDate();
                  const isNow = status.current && t.key === status.current.key;
                  return (
                    <View key={t.key} style={[styles.row, i < status.today.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.rule }, isNext && styles.rowNext]}>
                      <View style={styles.flex}>
                        <Text style={[styles.rowName, { color: t.notPrayer ? colors.sub : colors.ink }]}>
                          {t.label}
                          {isNow ? <Text style={[styles.nowTag, { color: colors.goldText }]}>  · now</Text> : null}
                        </Text>
                      </View>
                      <Text style={[styles.rowAr, { color: colors.goldText }]}>{t.arabic}</Text>
                      <Text style={[styles.rowTime, { color: colors.ink }, isNext && { color: night ? gold.bright : "#0F3D33" }]}>{fmtTime(t.time)}</Text>
                    </View>
                  );
                })}
              </View>

              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder, alignItems: "center" }]}>
                <Text style={[styles.h, { color: colors.ink, alignSelf: "flex-start" }]}>Qibla</Text>
                <Compass bearing={qibla} heading={heading} night={night} ink={colors.ink} />
                <Text style={[styles.qiblaDeg, { color: colors.ink }]}>
                  {Math.round(qibla)}° from North ({compassName(qibla)})
                </Text>
                <Text style={[styles.body, { color: colors.sub, textAlign: "center" }]}>
                  {heading === null
                    ? "Hold your phone flat. Face North, then turn until you face the Kaaba mark."
                    : "Hold your phone flat and turn until the Kaaba is at the top. Keep away from metal and magnets."}
                </Text>
              </View>

              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
                <Text style={[styles.h, { color: colors.ink }]}>Settings</Text>
                <SettingRow label="Location" value={placeLabel} colors={colors} onPress={() => setCities(true)} />
                <SettingRow label="Calculation" value={PRAYER_METHODS[p.method]} colors={colors} onPress={() => setMethods(true)} />
                <Text style={[styles.label, { color: colors.goldText }]}>Asr time</Text>
                <View style={[styles.segment, { backgroundColor: colors.track }]}>
                  {[["Hanafi", "Hanafi (later)"], ["Shafi", "Shafi, Maliki, Hanbali"]].map(([k, label]) => (
                    <PressableScale
                      key={k}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: p.asr === k }}
                      onPress={() => update((s) => ({ ...s, prayer: { ...s.prayer, asr: k } }))}
                      style={[styles.segBtn, p.asr === k && { backgroundColor: night ? "#2F6656" : "#0F3D33" }]}
                    >
                      <Text style={[styles.segText, { color: p.asr === k ? "#F2E3B8" : colors.sub }]}>{label}</Text>
                    </PressableScale>
                  ))}
                </View>
                <PressableScale onPress={useMyLocation} disabled={busy} style={[styles.secondary, { borderColor: gold.base, marginTop: 6 }]}>
                  <Text style={[styles.secondaryText, { color: colors.ink }]}>{busy ? "Finding your location…" : "Update to my current location"}</Text>
                </PressableScale>
                {msg ? <Text style={styles.msg}>{msg}</Text> : null}
                <Text style={[styles.small, { color: colors.sub }]}>Times can differ by a few minutes from your local masjid. Follow your masjid's timetable where it differs.</Text>
              </View>
            </>
          )}
        </View>
      </ScrollView>

      <Sheet visible={cities} onClose={() => setCities(false)} title="Pick your city" subtitle="Times are shown in your phone's time zone">
        <ScrollView style={{ maxHeight: 460 }} contentContainerStyle={styles.cityGrid}>
          {CITIES.map((c) => (
            <PressableScale
              key={c.name}
              onPress={() => {
                update((s) => setPrayerPlace(s, c.lat, c.lon, c.name));
                setCities(false);
                setMsg("");
              }}
              style={[styles.city, p.place === c.name && styles.cityOn]}
            >
              <Text style={[styles.cityText, p.place === c.name && { color: "#0B2230" }]}>{c.name}</Text>
            </PressableScale>
          ))}
        </ScrollView>
      </Sheet>

      <Sheet visible={methods} onClose={() => setMethods(false)} title="Calculation method" subtitle="Karachi is used across India, Pakistan and Bangladesh">
        <ScrollView style={{ maxHeight: 460 }} contentContainerStyle={{ gap: 8, paddingBottom: 6 }}>
          {Object.entries(PRAYER_METHODS).map(([k, label]) => (
            <PressableScale
              key={k}
              onPress={() => {
                update((s) => ({ ...s, prayer: { ...s.prayer, method: k } }));
                setMethods(false);
              }}
              style={[styles.method, p.method === k && styles.cityOn]}
            >
              <Text style={[styles.cityText, p.method === k && { color: "#0B2230" }]}>{label}</Text>
            </PressableScale>
          ))}
        </ScrollView>
      </Sheet>
    </View>
  );
}

function SettingRow({ label, value, colors, onPress }) {
  return (
    <PressableScale onPress={onPress} accessibilityLabel={`${label}: ${value}. Tap to change`} style={[styles.setting, { borderColor: colors.rule }]}>
      <Text style={[styles.label, { color: colors.goldText }]}>{label}</Text>
      <Text style={[styles.settingValue, { color: colors.ink }]} numberOfLines={1}>{value}</Text>
      <Text style={[styles.change, { color: colors.goldText }]}>Change</Text>
    </PressableScale>
  );
}

// Compass dial. With a live heading the dial turns so that North points
// north; without one, North is drawn at the top.
function Compass({ bearing, heading, night, ink }) {
  const size = 220;
  const c = size / 2;
  const rot = heading === null ? 0 : -heading;
  const rad = ((bearing - 90) * Math.PI) / 180;
  const kx = c + (c - 30) * Math.cos(rad);
  const ky = c + (c - 30) * Math.sin(rad);
  const ring = night ? "#2C5247" : "#E2CF9F";
  return (
    <View style={{ width: size, height: size, marginVertical: 8 }} accessible accessibilityLabel={`Qibla is ${Math.round(bearing)} degrees from North`}>
      <Svg width={size} height={size}>
        <G rotation={rot} origin={`${c}, ${c}`}>
          <Circle cx={c} cy={c} r={c - 4} fill={night ? "#0C2620" : "#FBF6EC"} stroke={ring} strokeWidth={2} />
          {Array.from({ length: 36 }).map((_, i) => {
            const a = ((i * 10 - 90) * Math.PI) / 180;
            const long = i % 9 === 0;
            return (
              <Line
                key={i}
                x1={c + (c - 10) * Math.cos(a)}
                y1={c + (c - 10) * Math.sin(a)}
                x2={c + (c - (long ? 22 : 16)) * Math.cos(a)}
                y2={c + (c - (long ? 22 : 16)) * Math.sin(a)}
                stroke={ring}
                strokeWidth={long ? 2 : 1}
              />
            );
          })}
          <SvgText x={c} y={38} fill="#C0392B" fontSize={16} fontWeight="bold" textAnchor="middle">N</SvgText>
          <SvgText x={c} y={size - 26} fill={ink} fontSize={13} textAnchor="middle">S</SvgText>
          <SvgText x={size - 30} y={c + 5} fill={ink} fontSize={13} textAnchor="middle">E</SvgText>
          <SvgText x={30} y={c + 5} fill={ink} fontSize={13} textAnchor="middle">W</SvgText>
          <Line x1={c} y1={c} x2={kx} y2={ky} stroke={gold.base} strokeWidth={3} strokeLinecap="round" />
          <G x={kx - 12} y={ky - 12}>
            <Rect width={24} height={24} rx={3} fill="#1F1F1F" stroke={gold.base} strokeWidth={2} />
            <Rect y={6} width={24} height={4} fill={gold.base} />
          </G>
        </G>
        <Path d={`M${c} 6 l-8 14 h16 z`} fill={gold.base} />
        <Circle cx={c} cy={c} r={6} fill={gold.base} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { borderRadius: 22, borderWidth: 1, padding: 16, gap: 10 },
  h: { fontFamily: fonts.display, fontSize: 22 },
  body: { fontFamily: fonts.body, fontSize: 13.5, lineHeight: 20 },
  small: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17 },
  primary: { height: 50, borderRadius: 16, backgroundColor: gold.base, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  primaryText: { fontFamily: fonts.bodyBold, fontSize: 15, color: "#0B2230" },
  secondary: { height: 48, borderRadius: 16, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  secondaryText: { fontFamily: fonts.bodySemi, fontSize: 14 },
  msg: { fontFamily: fonts.bodyMedium, fontSize: 13, color: "#C0392B", textAlign: "center" },
  next: { borderRadius: 24, padding: 18, borderWidth: 1, borderColor: "rgba(201,162,77,0.6)" },
  over: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase", color: gold.soft },
  nextRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  nextName: { fontFamily: fonts.display, fontSize: 34, color: "#F7F3E8" },
  nextAr: { fontFamily: fonts.quran, fontSize: 26, lineHeight: 52, color: gold.base },
  nextTime: { fontFamily: fonts.bodyMedium, fontSize: 14, color: "#CFE0D8" },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10, paddingHorizontal: 4 },
  rowNext: { backgroundColor: "rgba(201,162,77,0.14)", borderRadius: 12, paddingHorizontal: 10 },
  rowName: { fontFamily: fonts.bodySemi, fontSize: 15 },
  nowTag: { fontFamily: fonts.bodySemi, fontSize: 12 },
  rowAr: { fontFamily: fonts.quran, fontSize: 17, lineHeight: 34 },
  rowTime: { fontFamily: fonts.bodyBold, fontSize: 15, minWidth: 82, textAlign: "right" },
  qiblaDeg: { fontFamily: fonts.display, fontSize: 22 },
  label: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase" },
  setting: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10, borderBottomWidth: 1 },
  settingValue: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 14 },
  change: { fontFamily: fonts.bodySemi, fontSize: 12 },
  segment: { flexDirection: "row", padding: 4, borderRadius: 16, gap: 4 },
  segBtn: { flex: 1, minHeight: 40, borderRadius: 12, alignItems: "center", justifyContent: "center", paddingHorizontal: 6 },
  segText: { fontFamily: fonts.bodySemi, fontSize: 12.5, textAlign: "center" },
  cityGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingBottom: 6 },
  city: { paddingHorizontal: 14, height: 42, borderRadius: 14, borderWidth: 1, borderColor: "rgba(201,162,77,0.4)", backgroundColor: "rgba(255,255,255,0.05)", justifyContent: "center" },
  cityOn: { backgroundColor: gold.bright, borderColor: gold.bright },
  cityText: { fontFamily: fonts.bodySemi, fontSize: 13.5, color: "#F7F3E8" },
  method: { height: 48, paddingHorizontal: 16, borderRadius: 14, borderWidth: 1, borderColor: "rgba(201,162,77,0.4)", backgroundColor: "rgba(255,255,255,0.05)", justifyContent: "center" },
});
