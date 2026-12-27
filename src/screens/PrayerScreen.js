import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, TextInput, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as Location from "expo-location";
import { HoldWhileAway, useApp } from "../state/AppState";
import { PRAYER_METHODS, setPrayed, setPrayerMethod, setPrayerPlace, setRest as setRestLook, visiblePrayStreak } from "../state/logic";
import { CITIES, regionDefaults, searchCities, whereIs } from "../data/cities";
import { findMe } from "../findMe";
import { fmtAt, fmtLeft, prayerStatus } from "../prayer";
import { DISMISS } from "../keys";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { Ornament } from "../components/Pattern";
import ScreenHeader from "../components/ScreenHeader";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import { FLOWERS, GLOW, useHeld } from "../held";
import { useShown } from "../later";
import { Drop, RestCard, RestChip, RestSheet } from "../components/RestDays";
import GoldSwitch from "../components/GoldSwitch";
import { prayerHeader, tilePhoto } from "../data/photos";
import PressableScale from "../components/PressableScale";
import ArtTile from "../components/ArtTile";
import { QiblaStill } from "../components/QiblaArt";
import { hasPlace, qiblaBearing, qiblaKm, windOf } from "../qibla";

// "How to pray" wears the same colour as this screen's prayer card, so it belongs to the page.
const guideTone = (hero) => ({ bg: [shade(hero, 0.1), shade(hero, -0.4)], border: "rgba(201,162,77,0.6)", frame: "rgba(233,200,119,0.3)", ink: "#FBF4E4", sub: "rgba(251,244,228,0.85)" });
import Sheet, { SheetScroll } from "../components/Sheet";
import { Spinner } from "../components/Loader";
import { CheckIcon, ChevronIcon, FlameIcon, PinIcon } from "../components/Icons";
import { t } from "../i18n";
import { PrayerMonth, RamadanTracker } from "../components/PrayerTracker";
import { ramadanPhase } from "../ramadan";
import QazaCard from "../components/QazaCard";
import Tabs from "../components/Tabs";
import { shade } from "../components/Lux";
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
  const [methods, setMethods] = useState(false);
  const [tab, setTab] = useState("today");
  const [rest, setRest] = useState(false);
  const resting = !!state.rest.since;
  const second = useShown(0, 0) > 0; // the top of the page is up first, today's list right behind it
  const below = useShown(0) > 0; // the month, below the fold, is added once the page has arrived
  // The other two tabs are made ready in the quiet after that, and a tab that has been
  // made stays, so changing tabs only shows what is already there.
  const rested = useShown(0, 700) > 0;
  const scroller = useRef(null);
  const listY = useRef(0);
  const bodyY = useRef(0);
  const [glow, setGlow] = useState(0); // the next prayer's row, lit after its tile is tapped
  useEffect(() => {
    if (!glow) return undefined;
    const id = setTimeout(() => setGlow(0), 1800);
    return () => clearTimeout(id);
  }, [glow]);
  const toQibla = useCallback(() => navigation.navigate("Qibla"), [navigation]);
  const toGuide = useCallback(() => navigation.navigate("NamazGuide"), [navigation]);
  const toList = useCallback(() => {
    setTab("today");
    setGlow((g) => g + 1);
    scroller.current?.scrollTo({ y: Math.max(0, listY.current - insets.top - 10), animated: true });
  }, [insets.top]);
  // The line for sisters is there on the first visit only.
  useEffect(() => () => update((st) => (st.rest.tip ? st : setRestLook(st, { tip: true }))), [update]);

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

  const pickCity = useCallback((c) => {
    update((s) => setPrayerPlace(s, c.lat, c.lon, c.name, regionDefaults(c.country, c.area), { country: c.country, tz: c.tz }));
    setCities(false);
    setQuery("");
    setMsg("");
  }, [update]);

  const prayedCount = state.prayed.date === state.today.date ? state.prayed.done.filter(Boolean).length : 0;
  const qibla = hasPlace(p) ? qiblaBearing(p.lat, p.lon) : null;
  const qiblaLine = qibla === null ? t("Set your city") : `${Math.round(qibla) % 360}° ${t(windOf(qibla))}`;
  const prayStreak = visiblePrayStreak(state);
  const season = ramadanPhase(now, state.hijriOffset);
  const placeLabel = p.place || (p.lat !== null ? `${Math.abs(p.lat).toFixed(2)}°${p.lat >= 0 ? "N" : "S"}, ${Math.abs(p.lon).toFixed(2)}°${p.lon >= 0 ? "E" : "W"}` : "");

  const header = useMemo(() => (
    <ScreenHeader title={t("Prayer times")} sub={placeLabel || t("Set your place")} arabic="مَوَاقِيتُ ٱلصَّلَاةِ" onBack={() => navigation.goBack()} color={colors.band} bg={colors.bg} id="prayer" photo={prayerHeader(night)} />
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [placeLabel, colors, night, state.lang, navigation]);
  const toggle = useCallback((i, on) => update((s) => setPrayed(s, i, on)), [update]);

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <StatusBar style="light" />
      <Ornament color={colors.pattern} opacity={colors.patternOpacity} />
      <ScrollView ref={scroller} contentContainerStyle={{ paddingBottom: insets.bottom + 30, alignItems: "center" }} showsVerticalScrollIndicator={false}>
        {header}
        <View onLayout={(e) => { bodyY.current = e.nativeEvent.layout.y; }} style={{ width: w, paddingHorizontal: 18, gap: 12, marginTop: 14 }}>
          <QiblaTile width={w - 36} bearing={qibla} line={qiblaLine} km={hasPlace(p) ? qiblaKm(p.lat, p.lon) : null} night={night} lang={state.lang} onPress={toQibla} />
          <View style={styles.pair}>
            {status ? <View style={styles.flex}><NextTile onPress={toList} status={status} place={p} night={night} hero={colors.hero} done={prayedCount} resting={!!state.rest.since} streak={prayStreak} /></View> : null}
            <View style={styles.flex}><GuideTile hero={colors.hero} night={night} lang={state.lang} onPress={toGuide} /></View>
          </View>
          {!second ? null : status === null ? (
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
              <View onLayout={(e) => { listY.current = bodyY.current + e.nativeEvent.layout.y; }}><Tabs tabs={[
                { key: "today", label: t("Namaz") },
                { key: "qaza", label: t("Qaza") },
                { key: "settings", label: t("Settings") },
              ]} value={tab} onChange={setTab} dark={night} /></View>

              <View style={tab === "today" ? styles.part : styles.gone}>
              <View style={[styles.card, styles.today, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
                {resting ? <RestCard night={night} onEnd={() => setRest(true)} /> : (
                  <View style={styles.todayHead}>
                    <View style={styles.flex}>
                      <Text style={[styles.h, { color: colors.ink }]}>{t("Today")}</Text>
                      <Text style={[styles.small, { color: colors.sub }]}>{state.rest.hide || state.rest.tip ? t("Tap the circle when you have prayed.") : t("For sisters: pause namaz on your days")}</Text>
                    </View>
                    {state.rest.hide ? null : <RestChip night={night} onPress={() => setRest(true)} />}
                  </View>
                )}
                {status.today.map((pt, i) => {
                  const pi = PRAYER_INDEX[pt.key];
                  const prayed = pi !== undefined && state.prayed.done[pi];
                  const isNext = pt.key === status.next.key && pt.time.getDate() === status.next.time.getDate();
                  const isNow = status.current && pt.key === status.current.key;
                  return <TodayRow key={pt.key} pi={pi} label={pt.label} arabic={pt.arabic} time={fmtAt(pt.time, p)} notPrayer={!!pt.notPrayer} prayed={prayed} isNext={isNext} isNow={!!isNow}
                    lit={isNext && glow > 0} resting={resting} night={night} colors={colors} lang={state.lang} onToggle={toggle} />;
                })}
              </View>

              {below && (season.phase === "ramadan" || season.phase === "eid") ? <RamadanTracker year={season.year} width={w} /> : null}
              {below ? <PrayerMonth colors={colors} night={night} width={w} /> : null}
              </View>

              {rested || tab === "qaza" ? <View style={tab === "qaza" ? null : styles.gone}><HoldWhileAway active={tab === "qaza"}><QazaCard /></HoldWhileAway></View> : null}

              {rested || tab === "settings" ? (
              <View style={[styles.card, tab !== "settings" && styles.gone, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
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
                <View style={[styles.setting, { borderBottomWidth: 0, borderTopWidth: 1, borderColor: colors.rule }]}>
                  <Drop size={20} />
                  <Text style={[styles.settingValue, { color: colors.ink }]}>{t("Show the Rest Days button")}</Text>
                  <GoldSwitch value={!state.rest.hide} onValueChange={(v) => update((st) => setRestLook(st, { hide: !v }))} accessibilityLabel={t("Show the Rest Days button")} />
                </View>
              </View>
              ) : null}
            </>
          )}
        </View>
      </ScrollView>

      <RestSheet visible={rest} onClose={() => setRest(false)} night={night} />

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
          <CityList query={query} place={p.place} onPick={pickCity} />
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

// One prayer of today: only the one that is ticked is drawn again.
const TodayRow = memo(function TodayRow({ pi, label, arabic, time, notPrayer, prayed, isNext, isNow, lit, resting, night, colors, onToggle }) {
  return (
    <View style={[styles.row, { borderTopWidth: 1, borderTopColor: colors.rule }, isNow && !resting && { backgroundColor: night ? "rgba(233,200,119,0.12)" : "#FBF3DF" }, lit && { backgroundColor: night ? "rgba(233,200,119,0.34)" : "#F3DDA0" }, resting && styles.faint]}>
      {pi !== undefined && resting && !prayed ? <View style={styles.dropCell}><Drop size={23} soft /></View> : pi !== undefined ? (
        <PressableScale
          onPress={() => onToggle(pi, !prayed)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: prayed }}
          accessibilityLabel={t("{name} prayed", { name: label })}
          hitSlop={{ top: 12, bottom: 12, left: 16, right: 16 }}
          style={[styles.tick, { borderColor: prayed ? gold.base : night ? "#7A6896" : "#C9B9DA", backgroundColor: prayed ? gold.base : "transparent" }]}
        >
          {prayed ? <CheckIcon color="#0B2230" size={14} /> : null}
        </PressableScale>
      ) : (
        <View style={styles.tickSpace} />
      )}
      <View style={styles.flex}>
        <Text style={[styles.rowName, { color: notPrayer ? colors.sub : colors.ink }]}>
          {label}
          {isNow ? <Text style={[styles.nowTag, { color: colors.goldText }]}>  · {t("now")}</Text> : null}
        </Text>
      </View>
      <Text style={[styles.rowAr, { color: colors.goldText }]}>{arabic}</Text>
      <Text style={[styles.rowTime, { color: colors.ink }, isNext && { color: night ? gold.bright : colors.accent }]}>{time}</Text>
    </View>
  );
});

// The cities, the first screenful at once and the rest a moment later: with all of them
// at once the sheet opened late.
const CityList = memo(function CityList({ query, place, onPick }) {
  const room = useShown(24, 320);
  const found = useMemo(() => searchCities(query), [query]);
  if (!found.length) return <Text style={styles.empty}>{t("Not in the list? Close this and tap “Use my location”.")}</Text>;
  return found.slice(0, room).map((c) => (
    <Pressable key={c.name} accessibilityRole="button" onPress={() => onPick(c)} style={({ pressed }) => [styles.city, place === c.name && styles.cityOn, pressed && { opacity: 0.6 }]}>
      <Text style={[styles.cityText, place === c.name && { color: "#0B2230" }]}>{c.name}</Text>
    </Pressable>
  ));
});

// The three tiles are drawn again only when what they show changes, not each time a
// prayer is ticked. `lang` is there so a new language redraws them.
const GuideTile = memo(function GuideTile({ hero, night, onPress }) {
  const tone = useMemo(() => guideTone(hero), [hero]);
  const sub = t("Every position, what to say and what it means");
  return <ArtTile tone={tone} height={158} onPress={onPress} label={`${t("How to pray")}. ${sub}`} photo={tilePhoto("guide", night)} titleLines={2} title={t("How to pray")} sub={sub} />;
});

// The Qibla, across the page: its direction, the way to Makkah and the dial.
const QiblaTile = memo(function QiblaTile({ bearing, line, km, night, width, onPress }) {
  const d = Math.round(Math.min(196, width * 0.555)); // the words keep the left half on a narrow phone too
  const glow = useHeld(GLOW);
  const flowers = useHeld(FLOWERS);
  return (
    <PressableScale onPress={onPress} accessibilityLabel={`${t("Qibla")}. ${line}`} style={styles.qibla}>
      <LinearGradient colors={night ? ["#160D22", "#271642", "#3A2360"] : ["#2A1740", "#43265F", "#5B3A7C"]} start={{ x: 0, y: 0.2 }} end={{ x: 1, y: 0.8 }} style={StyleSheet.absoluteFill} />
      <Image source={flowers} style={styles.qiblaFlowers} contentFit="cover" transition={0} />
      <Image source={glow} tintColor={gold.bright} style={styles.qiblaGlow} contentFit="fill" transition={0} />
      <View style={{ position: "absolute", right: -d * 0.1, top: (126 - d) / 2 }} pointerEvents="none"><QiblaStill size={d} bearing={bearing ?? 0} /></View>
      <View pointerEvents="none" style={styles.goldFrame} />
      <View style={styles.qiblaWords}>
        <View style={styles.qiblaTop}>
          <FitText style={styles.qiblaName} numberOfLines={1} minimumFontScale={0.6}>{t("Qibla")}</FitText>
          <Text style={styles.qiblaAr}>ٱلْقِبْلَة</Text>
        </View>
        <FitText style={styles.qiblaLine} numberOfLines={2} minimumFontScale={0.75}>{km === null ? line : `${line} · ${t("{km} km to Makkah", { km: km.toLocaleString("en-US") })}`}</FitText>
        <LinearGradient colors={["#F6DFA6", "#E0B95F"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.qiblaBtn}>
          <Text style={styles.qiblaBtnText}>{t("Open compass")}</Text>
        </LinearGradient>
      </View>
    </PressableScale>
  );
});

// The next prayer, the same size as "How to pray" beside it. A tap goes down to today's
// times and lights its row.
function NextTile({ onPress, status, place, night, hero, done, resting, streak }) {
  const pic = useHeld(prayerHeader(night));
  const c = shade(hero, -0.3);
  const time = fmtAt(status.next.time, place);
  const left = t("in {time}", { time: fmtLeft(status.minutesLeft) });
  return (
    <PressableScale onPress={onPress} style={[styles.next, { backgroundColor: c }]} accessibilityLabel={`${t("Next prayer")}: ${status.next.label}, ${time}, ${left}. ${t("{n}/5 prayed today", { n: done })}`}>
      <Image source={pic} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="right" transition={0} />
      <LinearGradient colors={[c + "B0", c + "20", c + "EE"]} locations={[0, 0.4, 1]} style={StyleSheet.absoluteFill} />
      <View pointerEvents="none" style={styles.goldFrame} />
      <View style={styles.overRow}>
        <FitText style={[styles.over, styles.flex]} numberOfLines={1} minimumFontScale={0.7}>{t("Next prayer")}</FitText>
        <View style={styles.down}><ChevronIcon color={gold.bright} size={16} /></View>
      </View>
      <View>
        <View style={styles.nextRow}>
          <FitText style={[styles.nextName, styles.flex]} numberOfLines={1} minimumFontScale={0.6}>{status.next.label}</FitText>
          <Text style={styles.nextAr}>{status.next.arabic}</Text>
        </View>
        <FitText style={styles.nextTime} numberOfLines={2} minimumFontScale={0.75}><Text style={styles.nextClock}>{time}</Text> · {left}</FitText>
        {resting ? null : (
          <View style={styles.dots}>
            {[0, 1, 2, 3, 4].map((i) => <View key={i} style={[styles.dot, i < done && styles.dotOn]} />)}
            <Text style={styles.dotText}>{done}/5</Text>
            {streak > 0 ? <><FlameIcon color={gold.bright} /><Text style={styles.dotText}>{streak}</Text></> : null}
          </View>
        )}
      </View>
    </PressableScale>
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
  tick: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  tickSpace: { width: 26 },
  flex: { flex: 1 },
  part: { gap: 12 },
  gone: { display: "none" },
  overRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  down: { transform: [{ rotate: "90deg" }] },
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
  qibla: { height: 128, borderRadius: 22, borderWidth: 1.2, borderColor: "rgba(233,200,119,0.75)", overflow: "hidden", justifyContent: "center" },
  qiblaFlowers: { position: "absolute", left: 0, right: 0, top: -120, height: 420, opacity: 0.16 },
  qiblaGlow: { position: "absolute", right: -30, top: -56, width: 240, height: 240, opacity: 0.35 },
  goldFrame: { position: "absolute", top: 5, left: 5, right: 5, bottom: 5, borderRadius: 17, borderWidth: 1, borderColor: "rgba(233,200,119,0.36)" },
  qiblaWords: { width: "50%", paddingLeft: 18, alignItems: "flex-start" },
  qiblaTop: { flexDirection: "row", alignItems: "center", gap: 8, height: 34, maxWidth: "100%" },
  qiblaName: { fontFamily: fonts.display, fontSize: 26, lineHeight: 32, color: "#FBF4E4", flexShrink: 1 },
  qiblaAr: { fontFamily: fonts.quran, fontSize: 17, lineHeight: 44, color: "#F0D79C" },
  qiblaLine: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 16, color: "#EFE6F6", marginTop: 1 },
  qiblaBtn: { marginTop: 8, height: 32, borderRadius: 16, paddingHorizontal: 14, alignItems: "center", justifyContent: "center", maxWidth: "100%" },
  qiblaBtnText: { fontFamily: fonts.bodyBold, fontSize: 12.5, color: "#2A1740" },
  next: { flex: 1, minHeight: 158, overflow: "hidden", borderRadius: 22, padding: 14, borderWidth: 1.2, borderColor: "rgba(233,200,119,0.65)", justifyContent: "space-between" },
  over: { fontFamily: fonts.bodyBold, fontSize: 10.5, letterSpacing: 0.9, textTransform: "uppercase", color: "#F0D79C", textShadowColor: "rgba(0,0,0,0.7)", textShadowRadius: 6, textShadowOffset: { width: 0, height: 1 } },
  nextRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 6, height: 36 },
  nextName: { fontFamily: fonts.display, fontSize: 25, lineHeight: 30, color: "#FBF4E4", textShadowColor: "rgba(0,0,0,0.7)", textShadowRadius: 6, textShadowOffset: { width: 0, height: 1 } },
  nextAr: { fontFamily: fonts.quran, fontSize: 18, lineHeight: 45, color: "#F6DE9A", textShadowColor: "rgba(0,0,0,0.9)", textShadowRadius: 8, textShadowOffset: { width: 0, height: 1 } },
  nextTime: { fontFamily: fonts.bodyMedium, fontSize: 12.5, lineHeight: 17, color: "#F3ECF8", textShadowColor: "rgba(0,0,0,0.8)", textShadowRadius: 6, textShadowOffset: { width: 0, height: 1 } },
  nextClock: { fontFamily: fonts.bodyBold },
  dots: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 7 },
  dot: { width: 8, height: 8, borderRadius: 4, borderWidth: 1.2, borderColor: "rgba(240,215,156,0.85)" },
  dotOn: { backgroundColor: gold.bright, borderColor: gold.bright },
  dotText: { fontFamily: fonts.bodySemi, fontSize: 11.5, color: "#F3ECF8", marginLeft: 2 },
  today: { padding: 0, gap: 0, overflow: "hidden" },
  todayHead: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10, paddingLeft: 16, paddingRight: 10 },
  faint: { opacity: 0.72 },
  dropCell: { width: 26, alignItems: "center" },
  row: { flexDirection: "row", alignItems: "center", gap: 12, height: 50, paddingHorizontal: 16 },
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
