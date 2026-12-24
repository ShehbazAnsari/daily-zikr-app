import React, { useState } from "react";
import { ScrollView, TextInput, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as Location from "expo-location";
import { useApp } from "../state/AppState";
import { PRAYER_METHODS, setPrayed, setPrayerMethod, setPrayerPlace, visiblePrayStreak } from "../state/logic";
import { CITIES, regionDefaults, searchCities, whereIs } from "../data/cities";
import { findMe } from "../findMe";
import { fmtAt, fmtLeft, prayerStatus } from "../prayer";
import { DISMISS } from "../keys";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { Ornament } from "../components/Pattern";
import ScreenHeader from "../components/ScreenHeader";
import CardPhoto from "../components/CardPhoto";
import { prayerHeader, tilePhoto } from "../data/photos";
import PressableScale from "../components/PressableScale";
import ArtTile from "../components/ArtTile";
import { QiblaStill } from "../components/QiblaArt";
import { hasPlace, qiblaBearing, windOf } from "../qibla";

// "How to pray" wears the same colour as this screen's prayer card, so it belongs to the page.
const guideTone = (hero) => ({ bg: [shade(hero, 0.1), shade(hero, -0.4)], border: "rgba(201,162,77,0.6)", frame: "rgba(233,200,119,0.3)", ink: "#FBF4E4", sub: "rgba(251,244,228,0.85)" });
import Sheet, { SheetScroll } from "../components/Sheet";
import { Spinner } from "../components/Loader";
import { CheckIcon, FlameIcon, PinIcon } from "../components/Icons";
import { t } from "../i18n";
import { PrayerMonth, RamadanTracker } from "../components/PrayerTracker";
import { ramadanPhase } from "../ramadan";
import QazaCard from "../components/QazaCard";
import Tabs from "../components/Tabs";
import Lux, { shade } from "../components/Lux";
import FitText from "../components/FitText";

export default function PrayerScreen({ navigation }) {
  const { state, update, duas: colors, night, now } = useApp();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const w = Math.min(width, 600);
  const p = state.prayer;
  const status = prayerStatus(p, now);

  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [cities, setCities] = useState(false);
  const [query, setQuery] = useState("");
  const shown = searchCities(query);
  const [methods, setMethods] = useState(false);
  const [tab, setTab] = useState("today");

  const useMyLocation = async () => {
    setMsg("");
    setBusy(true);
    try {
      const me = await findMe(Location);
      if (me.why) {
        setMsg(me.why === "denied" ? t("Location is off for this app. Pick your city instead.") : me.why === "off" ? t("Location is switched off on this phone. Turn it on and try again.") : t("Couldn't get your location. Pick your city instead."));
        return;
      }
      const { lat, lon } = me;
      // Name the place and find its country from the nearest listed city.
      // Done on the phone, so the location is never sent anywhere.
      const { near, country, area } = whereIs(lat, lon);
      const name = near ? t("Near {city}", { city: near.name }) : t("My location");
      update((s) => setPrayerPlace(s, lat, lon, name, regionDefaults(country, area), { country }));
    } catch {
      setMsg(t("Couldn't get your location. Pick your city instead."));
    } finally {
      setBusy(false);
    }
  };

  const prayedCount = state.prayed.date === state.today.date ? state.prayed.done.filter(Boolean).length : 0;
  const qibla = hasPlace(p) ? qiblaBearing(p.lat, p.lon) : null;
  const qiblaLine = qibla === null ? t("Set your city") : `${Math.round(qibla) % 360}° ${t(windOf(qibla))}`;
  const prayStreak = visiblePrayStreak(state);
  const season = ramadanPhase(now, state.hijriOffset);
  const placeLabel = p.place || (p.lat !== null ? `${Math.abs(p.lat).toFixed(2)}°${p.lat >= 0 ? "N" : "S"}, ${Math.abs(p.lon).toFixed(2)}°${p.lon >= 0 ? "E" : "W"}` : "");

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <StatusBar style="light" />
      <Ornament color={colors.pattern} opacity={colors.patternOpacity} />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 30, alignItems: "center" }} showsVerticalScrollIndicator={false}>
        <ScreenHeader title={t("Prayer times")} sub={placeLabel || t("Set your place")} arabic="مَوَاقِيتُ ٱلصَّلَاةِ" onBack={() => navigation.goBack()} color={colors.band} bg={colors.bg} id="prayer" photo={prayerHeader(night)} />
        <View style={{ width: w, paddingHorizontal: 18, gap: 12, marginTop: 14 }}>
          <View style={styles.pair}>
          <View style={styles.flex}><ArtTile tone={guideTone(colors.hero)} height={150} onPress={() => navigation.navigate("NamazGuide")} label={`${t("How to pray")}. ${t("Every position, what to say and what it means")}`}
            photo={tilePhoto("guide", night)} titleLines={2} title={t("How to pray")} sub={t("Every position, what to say and what it means")} /></View>
          <View style={styles.flex}><ArtTile tone={guideTone(colors.hero)} height={150} onPress={() => navigation.navigate("Qibla")} label={`${t("Qibla")}. ${qiblaLine}`}
            art={({ w: tw, h: th }) => { const d = Math.min(tw, th) * 0.98; return <View style={{ position: "absolute", right: -d * 0.1, top: -d * 0.12 }}><QiblaStill id="qtile" size={d} bearing={qibla ?? 0} /></View>; }}
            title={t("Qibla")} sub={qiblaLine} /></View>
          </View>
          {status === null ? (
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
              <Text style={[styles.h, { color: colors.ink }]}>{t("Where are you?")}</Text>
              <Text style={[styles.body, { color: colors.sub }]}>
                {t("Prayer times are worked out on your phone for anywhere in the world. Your location is never sent anywhere.")}
              </Text>
              <PressableScale onPress={useMyLocation} disabled={busy} style={styles.primary} accessibilityLabel={t("Use my location")}>
                {busy ? <Spinner size={22} color="#0B2230" /> : <PinIcon color="#0B2230" />}
                <Text style={styles.primaryText}>{busy ? t("Finding your location…") : t("Use my location")}</Text>
              </PressableScale>
              <PressableScale onPress={() => setCities(true)} style={[styles.secondary, { borderColor: gold.base }]}>
                <Text style={[styles.secondaryText, { color: colors.ink }]}>{t("Pick my city")}</Text>
              </PressableScale>
              {busy ? <Text style={[styles.wait, { color: colors.sub }]}>{t("The first time can take up to half a minute.")}</Text> : null}
              {msg ? <Text style={styles.msg}>{msg}</Text> : null}
            </View>
          ) : (
            <>
              <View style={[styles.next, { backgroundColor: colors.hero }]}>
                <Lux from={shade(colors.hero, 0.12)} to={shade(colors.hero, -0.35)} frame="rgba(233,200,119,0.28)" radius={24} />
                <CardPhoto photo={prayerHeader(night)} color={shade(colors.hero, -0.2)} radius={24} strength={0.8} />
                <Text style={styles.over}>{t("Next prayer")}</Text>
                <View style={styles.nextRow}>
                  <Text style={styles.nextName}>{status.next.label}</Text>
                  <Text style={styles.nextAr}>{status.next.arabic}</Text>
                </View>
                <Text style={[styles.nextTime, { color: colors.heroSub }]}>{fmtAt(status.next.time, p)} · {t("in {time}", { time: fmtLeft(status.minutesLeft) })}</Text>
                <View style={styles.prayedRow}>
                  <Text style={[styles.nextTime, { color: colors.heroSub }]}>{t("{n}/5 prayed today", { n: prayedCount })}</Text>
                  {prayStreak > 0 ? (
                    <View style={styles.prayedStreak}>
                      <FlameIcon color={gold.base} />
                      <Text style={styles.prayedStreakText}>{t("{n}-day all five", { n: prayStreak })}</Text>
                    </View>
                  ) : null}
                </View>
              </View>

              <Tabs tabs={[
                { key: "today", label: t("Today") },
                { key: "tracker", label: t("Tracker") },
                { key: "qaza", label: t("Qaza") },
                { key: "settings", label: t("Settings") },
              ]} value={tab} onChange={setTab} dark={night} />

              {tab === "today" ? (
                <>
              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder, paddingVertical: 6 }]}>
                <Text style={[styles.small, { color: colors.sub, paddingHorizontal: 4, paddingTop: 6 }]}>{t("Tap the circle when you have prayed.")}</Text>
                {status.today.map((pt, i) => {
                  const pi = PRAYER_INDEX[pt.key];
                  const prayed = pi !== undefined && state.prayed.done[pi];
                  const isNext = pt.key === status.next.key && pt.time.getDate() === status.next.time.getDate();
                  const isNow = status.current && pt.key === status.current.key;
                  return (
                    <View key={pt.key} style={[styles.row, i < status.today.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.rule }, isNext && styles.rowNext]}>
                      {pi !== undefined ? (
                        <PressableScale
                          onPress={() => update((s) => setPrayed(s, pi, !prayed))}
                          accessibilityRole="checkbox"
                          accessibilityState={{ checked: prayed }}
                          accessibilityLabel={t("{name} prayed", { name: pt.label })}
                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                          style={[styles.tick, { borderColor: prayed ? gold.base : colors.cardBorder, backgroundColor: prayed ? gold.base : "transparent" }]}
                        >
                          {prayed ? <CheckIcon color="#0B2230" size={14} /> : null}
                        </PressableScale>
                      ) : (
                        <View style={styles.tickSpace} />
                      )}
                      <View style={styles.flex}>
                        <Text style={[styles.rowName, { color: pt.notPrayer ? colors.sub : colors.ink }]}>
                          {pt.label}
                          {isNow ? <Text style={[styles.nowTag, { color: colors.goldText }]}>  · {t("now")}</Text> : null}
                        </Text>
                      </View>
                      <Text style={[styles.rowAr, { color: colors.goldText }]}>{pt.arabic}</Text>
                      <Text style={[styles.rowTime, { color: colors.ink }, isNext && { color: night ? gold.bright : colors.accent }]}>{fmtAt(pt.time, p)}</Text>
                    </View>
                  );
                })}
              </View>

                </>
              ) : null}

              {tab === "tracker" ? (
                <>
              {season.phase === "ramadan" || season.phase === "eid" ? <RamadanTracker year={season.year} width={w} /> : null}
              <PrayerMonth colors={colors} night={night} width={w} />
                </>
              ) : null}

              {tab === "qaza" ? <QazaCard /> : null}

              {tab === "settings" ? (
              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
                <Text style={[styles.h, { color: colors.ink }]}>{t("Settings")}</Text>
                <SettingRow label={t("Location")} value={placeLabel} colors={colors} onPress={() => setCities(true)} />
                <PressableScale onPress={useMyLocation} disabled={busy} style={[styles.secondary, { borderColor: gold.base, marginTop: 6 }]}>
                  <Text style={[styles.secondaryText, { color: colors.ink }]}>{busy ? t("Finding your location…") : t("Update to my current location")}</Text>
                </PressableScale>
                {msg ? <Text style={styles.msg}>{msg}</Text> : null}
                <SettingRow label={t("Calculation")} value={`${t(PRAYER_METHODS[p.method]).replace(/\s*[(（].*$/, "")}${p.auto ? ` · ${t("auto")}` : ""}`} colors={colors} onPress={() => setMethods(true)} />
                <Text style={[styles.label, { color: colors.goldText }]}>{t("Asr time")}</Text>
                <View style={[styles.segment, { backgroundColor: colors.track }]}>
                  {[["Hanafi", t("Hanafi (later)")], ["Shafi", t("Shafi, Maliki, Hanbali")]].map(([k, label]) => (
                    <PressableScale
                      key={k}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: p.asr === k }}
                      onPress={() => update((s) => setPrayerMethod(s, s.prayer.method, k))}
                      style={[styles.segBtn, p.asr === k && { backgroundColor: colors.accent }]}
                    >
                      <FitText style={[styles.segText, { color: p.asr === k ? "#F2E3B8" : colors.sub }]} numberOfLines={1} minimumFontScale={0.6}>{label}</FitText>
                    </PressableScale>
                  ))}
                </View>
                <Text style={[styles.small, { color: colors.sub }]}>{t("Set for your place by itself. Change it only if your masjid prays Asr at the other time.")}</Text>
                {!p.auto ? (
                  <PressableScale
                    onPress={() => {
                      const city = CITIES.find((c) => c.name === p.place);
                      const at = city || whereIs(p.lat, p.lon);
                      update((s) => setPrayerPlace({ ...s, prayer: { ...s.prayer, auto: true } }, s.prayer.lat, s.prayer.lon, s.prayer.place, regionDefaults(at.country, at.area), { country: at.country, tz: s.prayer.tz }));
                    }}
                    style={[styles.secondary, { borderColor: gold.base }]}
                  >
                    <Text style={[styles.secondaryText, { color: colors.ink }]}>{t("Use the usual method for this place")}</Text>
                  </PressableScale>
                ) : null}
                <Text style={[styles.small, { color: colors.sub }]}>{t("Shown on the clock of the place you chose. Times can differ by a few minutes from your masjid; follow your masjid's timetable where they do.")}</Text>
              </View>
              ) : null}
            </>
          )}
        </View>
      </ScrollView>

      <Sheet tone="duas" visible={cities} onClose={() => setCities(false)} title={t("Pick your city")} subtitle={t("Times are shown on the city's own clock")}>
        <PressableScale
          onPress={() => {
            setCities(false);
            useMyLocation();
          }}
          disabled={busy}
          style={[styles.primary, { marginBottom: 12 }]}
          accessibilityLabel={t("Use my location")}
        >
          <PinIcon color="#0B2230" />
          <Text style={styles.primaryText}>{t("Use my location")}</Text>
        </PressableScale>
        <View style={styles.searchWrap}>
          <TextInput
          value={query}
          onChangeText={(t) => setQuery(t.slice(0, 40))}
          placeholder={t("Search your city")}
          placeholderTextColor="#B9A9C9"
          style={styles.search}
          autoCorrect={false}
          maxLength={40}
          accessibilityLabel={t("Search your city")}
          />
        </View>
        {/* A fixed height: the sheet must not jump while the list gets shorter as you type. */}
        <SheetScroll style={{ height: Math.min(340, Math.round(height * 0.42)), flexGrow: 0 }} contentContainerStyle={styles.cityGrid} keyboardShouldPersistTaps="handled" keyboardDismissMode={DISMISS}>
          {shown.length === 0 ? <Text style={styles.empty}>{t("Not in the list? Close this and tap “Use my location”.")}</Text> : null}
          {shown.map((c) => (
            <PressableScale
              key={c.name}
              onPress={() => {
                update((s) => setPrayerPlace(s, c.lat, c.lon, c.name, regionDefaults(c.country, c.area), { country: c.country, tz: c.tz }));
                setCities(false);
                setQuery("");
                setMsg("");
              }}
              style={[styles.city, p.place === c.name && styles.cityOn]}
            >
              <Text style={[styles.cityText, p.place === c.name && { color: "#0B2230" }]}>{c.name}</Text>
            </PressableScale>
          ))}
        </SheetScroll>
      </Sheet>

      <Sheet tone="duas" visible={methods} onClose={() => setMethods(false)} title={t("Calculation method")} subtitle={t("Chosen for your country automatically. Change it only if your masjid uses another.")}>
        <SheetScroll style={{ maxHeight: 460 }} contentContainerStyle={{ gap: 8, paddingBottom: 6 }}>
          {Object.entries(PRAYER_METHODS).map(([k, label]) => (
            <PressableScale
              key={k}
              onPress={() => {
                update((s) => setPrayerMethod(s, k, s.prayer.asr));
                setMethods(false);
              }}
              style={[styles.method, p.method === k && styles.cityOn]}
            >
              <Text style={[styles.cityText, p.method === k && { color: "#0B2230" }]}>{t(label)}</Text>
            </PressableScale>
          ))}
        </SheetScroll>
      </Sheet>
    </View>
  );
}

function SettingRow({ label, value, colors, onPress }) {
  return (
    <PressableScale onPress={onPress} accessibilityLabel={`${label}: ${value}. ${t("Tap to change")}`} style={[styles.setting, { borderColor: colors.rule }]}>
      <Text style={[styles.label, { color: colors.goldText }]}>{label}</Text>
      <FitText style={[styles.settingValue, { color: colors.ink }]} numberOfLines={1}>{value}</FitText>
      <Text style={[styles.change, { color: colors.goldText }]}>{t("Change")}</Text>
    </PressableScale>
  );
}

const PRAYER_INDEX = { fajr: 0, dhuhr: 1, asr: 2, maghrib: 3, isha: 4 };

const styles = StyleSheet.create({
  prayedRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.12)" },
  prayedStreak: { flexDirection: "row", alignItems: "center", gap: 5 },
  prayedStreakText: { fontFamily: fonts.bodySemi, fontSize: 12, color: gold.soft },
  tick: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  tickSpace: { width: 26 },
  flex: { flex: 1 },
  pair: { flexDirection: "row", gap: 12, alignItems: "stretch" },
  card: { borderRadius: 22, borderWidth: 1, padding: 16, gap: 10 },
  h: { fontFamily: fonts.display, fontSize: 22 },
  body: { fontFamily: fonts.body, fontSize: 13.5, lineHeight: 20 },
  small: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17 },
  primary: { height: 50, borderRadius: 16, backgroundColor: gold.base, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  primaryText: { fontFamily: fonts.bodyBold, fontSize: 15, color: "#0B2230" },
  secondary: { paddingHorizontal: 14, height: 48, borderRadius: 16, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  secondaryText: { textAlign: "center", fontFamily: fonts.bodySemi, fontSize: 14 },
  wait: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18, textAlign: "center" },
  msg: { fontFamily: fonts.bodyMedium, fontSize: 13, color: "#C0392B", textAlign: "center" },
  next: { overflow: "hidden", borderRadius: 22, paddingHorizontal: 16, paddingVertical: 12, borderWidth: 1, borderColor: "rgba(201,162,77,0.6)" },
  over: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase", color: gold.soft },
  nextRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  nextName: { fontFamily: fonts.display, fontSize: 26, color: "#F7F3E8" },
  nextAr: { fontFamily: fonts.quran, fontSize: 20, lineHeight: 50, color: "#F6DE9A", textShadowColor: "rgba(0,0,0,0.85)", textShadowRadius: 8, textShadowOffset: { width: 0, height: 1 } },
  nextTime: { fontFamily: fonts.bodyMedium, fontSize: 13, color: "#CFE0D8" },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10, paddingHorizontal: 4 },
  rowNext: { backgroundColor: "rgba(201,162,77,0.14)", borderRadius: 12, paddingHorizontal: 10 },
  rowName: { fontFamily: fonts.bodySemi, fontSize: 15 },
  nowTag: { fontFamily: fonts.bodySemi, fontSize: 12 },
  rowAr: { fontFamily: fonts.quran, fontSize: 17, lineHeight: 43 },
  rowTime: { fontFamily: fonts.bodyBold, fontSize: 15, minWidth: 82, textAlign: "right" },
  label: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase" },
  setting: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10, borderBottomWidth: 1 },
  settingValue: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 14 },
  change: { fontFamily: fonts.bodySemi, fontSize: 12 },
  segment: { flexDirection: "row", padding: 4, borderRadius: 16, gap: 4 },
  segBtn: { flex: 1, minHeight: 40, borderRadius: 12, alignItems: "center", justifyContent: "center", paddingHorizontal: 6 },
  segText: { fontFamily: fonts.bodySemi, fontSize: 12.5, textAlign: "center" },
  searchWrap: { flexShrink: 0, marginBottom: 10 },
  search: { height: 46, borderRadius: 14, borderWidth: 1, borderColor: "rgba(201,162,77,0.45)", paddingHorizontal: 14, color: "#F7F3E8", fontFamily: fonts.bodyMedium, fontSize: 16, backgroundColor: "rgba(255,255,255,0.06)" },
  empty: { fontFamily: fonts.body, fontSize: 13, color: "#CDBEDC", paddingVertical: 8 },
  cityGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingBottom: 6 },
  city: { paddingHorizontal: 14, height: 42, borderRadius: 14, borderWidth: 1, borderColor: "rgba(201,162,77,0.4)", backgroundColor: "rgba(255,255,255,0.05)", justifyContent: "center" },
  cityOn: { backgroundColor: gold.bright, borderColor: gold.bright },
  cityText: { fontFamily: fonts.bodySemi, fontSize: 13.5, color: "#F7F3E8" },
  method: { height: 48, paddingHorizontal: 16, borderRadius: 14, borderWidth: 1, borderColor: "rgba(201,162,77,0.4)", backgroundColor: "rgba(255,255,255,0.05)", justifyContent: "center" },
});
