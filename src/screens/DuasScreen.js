import React, { useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated from "react-native-reanimated";
import { rise } from "../motion";
import { useShown } from "../later";
import { useApp } from "../state/AppState";
import { ADHKAR, ADHKAR_SETS } from "../data/adhkar";
import { SUNNAH_TOPICS } from "../data/sunnah";
import { nameOfTheDay } from "../data/names";
import { fmtLeft, fmtAt, prayerStatus } from "../prayer";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { Ornament } from "../components/Pattern";
import ScreenHeader from "../components/ScreenHeader";
import CardPhoto from "../components/CardPhoto";
import { duasHeader, prayerHeader, tilePhoto } from "../data/photos";
import PressableScale from "../components/PressableScale";
import { ChevronIcon, ClockIcon, ShareIcon, StarMark } from "../components/Icons";
import ArtTile from "../components/ArtTile";
import { duasOrder, duasPeriod } from "../homeTiles";
import { dailyItem } from "../data/daily";
import { fmtMoney, zakatCalc } from "../zakat";
import { shareCard } from "../share";
import { toHijri } from "../hijri";
import { ramadanPhase, untilRamadan } from "../ramadan";
import Popup from "../components/Popup";
import { TAB_BAR_SPACE } from "../components/TabBar";
import { t } from "../i18n";
import Lux, { shade } from "../components/Lux";
import { favDuaItems } from "../state/logic";
import { deedsToday } from "../data/deeds";
import Svg, { Circle } from "react-native-svg";
import { FavStar } from "./AdhkarScreen";
import Sheet from "../components/Sheet";
import FitText from "../components/FitText";

export default function DuasScreen({ navigation }) {
  const { state, duas: colors, night, now } = useApp();
  const insets = useSafeAreaInsets();
  const shown = useShown(6);
  const { width } = useWindowDimensions();
  const w = Math.min(width, 560);
  const status = prayerStatus(state.prayer, now);
  const name = nameOfTheDay(now);

  const daily = dailyItem(now);
  const cardRef = useRef(null);
  const [ayahOpen, setAyahOpen] = useState(false);
  const friday = now.getDay() === 5;
  const hijri = toHijri(now, state.hijriOffset);
  const ramadanSub = hijri.month === 9 ? t("Day {n}: fasts, taraweeh and paras", { n: hijri.day }) : t("Fast tracker, qaza and a 30-day khatam");

  const deeds = deedsToday(state);
  const deedsDone = deeds.filter((d) => d.done).length;
  const saved = favDuaItems(state).length;
  const zr = zakatCalc(state.zakat);
  const zakatSub = zr.due ? t("{amount} due this year", { amount: fmtMoney(zr.zakat, state.zakat.currency) }) : t("Calculator for cash, gold and silver");

  const done = (set) => {
    const items = ADHKAR[set];
    const n = items.filter((d) => (state.adhkar.counts[`${set}:${d.id}`] || 0) >= d.count).length;
    return t("{n} of {m} done today", { n, m: items.length });
  };

  const sections = [
    { key: "morning", photo: "morning", art: null, tone: ["#E79A74", "#8E3F63"], title: ADHKAR_SETS.morning.title, sub: done("morning"), go: () => navigation.navigate("Adhkar", { set: "morning" }) },
    { key: "evening", photo: "evening", art: null, tone: ["#6A4488", "#22163C"], title: ADHKAR_SETS.evening.title, sub: done("evening"), go: () => navigation.navigate("Adhkar", { set: "evening" }) },
    { key: "sleep", photo: "sleep", art: null, tone: ["#24406A", "#0B1629"], title: ADHKAR_SETS.sleep.title, sub: "Ayat al-Kursi, 3 Quls, Mulk and more", go: () => navigation.navigate("Adhkar", { set: "sleep" }) },
    { key: "sunnah", photo: "wudu", art: null, tone: ["#1F6150", "#0B2D25"], title: "Sunnah & Duas", sub: t("{n} topics · eating, sleep, travel and more", { n: SUNNAH_TOPICS.length }), go: () => navigation.navigate("Sunnah") },
    { key: "names", photo: "names", art: null, tone: ["#6A1E30", "#2A0A13"], title: "99 Names of Allah", sub: `${t("Today")}: ${name.name}`, go: () => navigation.navigate("Names") },
    { key: "kids", photo: "kids", art: null, tone: ["#2C8C8C", "#123F4A"], title: ADHKAR_SETS.kids.title, sub: t("{n} short duas", { n: ADHKAR.kids.length }), go: () => navigation.navigate("Adhkar", { set: "kids" }) },
    { key: "family", photo: "family", art: null, tone: ["#8C5A3A", "#3A2216"], title: ADHKAR_SETS.family.title, sub: "For parents, spouse and children", go: () => navigation.navigate("Adhkar", { set: "family" }) },
    { key: "relief", photo: "relief", art: null, tone: ["#3E5C8A", "#141F3A"], title: ADHKAR_SETS.relief.title, sub: "Anxiety · Depression · Debt · Rizq · Enemies", go: () => navigation.navigate("Adhkar", { set: "relief" }) },
    { key: "namaz", photo: "namaz", art: null, tone: ["#1F6150", "#0B2D25"], title: "How to pray", sub: "Every position, what to say and what it means", go: () => navigation.navigate("NamazGuide") },
    { key: "ramadan", photo: "ramadan", art: null, tone: ["#4A2A6A", "#1A0E2C"], title: "Ramadan", sub: ramadanSub, go: () => navigation.navigate("Ramadan") },
    { key: "zakat", photo: "zakat", art: null, tone: ["#3F5A2A", "#16240E"], title: "Zakat", sub: zakatSub, go: () => navigation.navigate("Zakat") },
  ];
  // From 14 days before Ramadan until the end of Eid, Ramadan and Zakat come
  // first; the rest of the year they wait at the end.
  const season = ramadanPhase(now, state.hijriOffset).phase !== "none";
  // Outside the season (more than 14 days before Ramadan until after Eid) the
  // Ramadan tile rests: a tap only says how long until Ramadan.
  const [soon, setSoon] = useState(false);
  const until = season ? null : untilRamadan(now, state.hijriOffset);
  const ram = sections.find((x) => x.key === "ramadan");
  if (!season && until) {
    ram.rest = true;
    ram.sub = until.days === 1 ? t("Ramadan in 1 day") : t("Ramadan in {n} days", { n: until.days });
    ram.go = () => setSoon(true);
  }
  // Morning, evening or night decides which duas come first (see homeTiles.js).
  const tiles = duasOrder(duasPeriod(state, now), season).map((k) => sections.find((x) => x.key === k));

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <Ornament color={colors.pattern} opacity={colors.patternOpacity} />
      <ScrollView contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE + insets.bottom, alignItems: "center" }} showsVerticalScrollIndicator={false}>
        <ScreenHeader title={t("Duas")} sub={t("Prayer times, adhkar and the 99 Names")} arabic="أَدْعِيَة" color={colors.band} bg={colors.bg} id="duas" photo={duasHeader(night)} />
        <View style={{ width: w, paddingHorizontal: 20, gap: 12, marginTop: 14 }}>
          <Animated.View entering={rise()}>
            <PressableScale onPress={() => navigation.navigate("Prayer")} accessibilityLabel={status ? `${t("Next prayer")}: ${status.next.label}, ${fmtAt(status.next.time, state.prayer)}` : t("Set up prayer times")} style={[styles.prayer, { backgroundColor: colors.hero }]}>
              <Lux from={shade(colors.hero, 0.12)} to={shade(colors.hero, -0.35)} frame="rgba(233,200,119,0.28)" radius={24} />
              <CardPhoto photo={prayerHeader(night)} color={shade(colors.hero, -0.2)} radius={24} strength={0.8} />
              <View style={styles.prayerTop}>
                <ClockIcon color={gold.bright} size={22} />
                <Text style={styles.prayerOver}>{status ? t("Next prayer") : t("Prayer times")}</Text>
                <View style={styles.flex} />
                <ChevronIcon color={gold.soft} size={18} />
              </View>
              {status ? (
                <>
                  <View style={styles.nextRow}>
                    <Text style={styles.nextName}>{status.next.label}</Text>
                    <Text style={styles.nextAr}>{status.next.arabic}</Text>
                  </View>
                  <Text style={[styles.nextTime, { color: colors.heroSub }]}>{fmtAt(status.next.time, state.prayer)} · {t("in {time}", { time: fmtLeft(status.minutesLeft) })}</Text>
                  <View style={styles.mini}>
                    {status.today.filter((p) => !p.notPrayer).map((p) => (
                      <View key={p.key} style={[styles.miniCell, p.key === status.next.key && styles.miniOn]}>
                        <Text style={[styles.miniLabel, p.key === status.next.key && { color: "#0B2230" }]}>{p.label}</Text>
                        <Text style={[styles.miniTime, p.key === status.next.key && { color: "#0B2230" }]}>{fmtAt(p.time, state.prayer).replace(/ (AM|PM)/, "")}</Text>
                      </View>
                    ))}
                  </View>
                </>
              ) : (
                <>
                  <Text style={styles.nextName}>{t("Set up in one tap")}</Text>
                  <Text style={[styles.nextTime, { color: colors.heroSub }]}>{t("Correct times for any city in the world, worked out on your phone. No internet needed.")}</Text>
                </>
              )}
            </PressableScale>
          </Animated.View>

          {friday ? (
            <Animated.View entering={rise(1)}>
              <PressableScale onPress={() => navigation.navigate("Adhkar", { set: "friday" })} accessibilityLabel={t("Jumu'ah Mubarak. Surah Al-Kahf, salawat and the hour of acceptance")}
                style={[styles.friday, { backgroundColor: colors.card, borderColor: gold.base }]}>
                <Lux from={night ? shade(colors.card, 0.06) : "#FFFDF6"} to={night ? shade(colors.card, -0.2) : "#F8EED6"} frame="rgba(201,162,77,0.4)" radius={22} />
                <CardPhoto photo={tilePhoto("kahf", night)} color={night ? shade(colors.card, -0.1) : "#FBF3E1"} radius={22} />
                <View style={styles.flex}>
                  <Text style={[styles.dailyOver, { color: colors.goldText }]}>{t("Today is Friday")}</Text>
                  <Text style={[styles.fridayTitle, { color: colors.ink }]}>{t("Jumu'ah Mubarak")}</Text>
                  <Text style={[styles.cardSub, { color: colors.sub }]}>{t("Surah Al-Kahf, salawat on the Prophet ﷺ and the hour of acceptance")}</Text>
                </View>
                <Text style={[styles.fridayAr, { color: colors.arabic }]}>جُمُعَة</Text>
              </PressableScale>
            </Animated.View>
          ) : null}

          <Animated.View entering={rise(1)}>
            <PressableScale onPress={() => setAyahOpen(true)} accessibilityLabel={`${t("Ayah of the day")}. ${t(daily.meaning)}`}
              style={[styles.ayahRow, { backgroundColor: colors.hero }]}>
              <Lux from={shade(colors.hero, 0.1)} to={shade(colors.hero, -0.35)} frame="rgba(233,200,119,0.25)" radius={20} />
              <CardPhoto photo={tilePhoto("quran", night)} color={shade(colors.hero, -0.2)} radius={20} words={0.5} />
              <View><StarMark size={22} color={gold.bright} /></View>
              <View style={[styles.flex, { paddingRight: "14%" }]}>
                <Text style={styles.dailyOverLight}>{t("Ayah of the day")} · {daily.ref}</Text>
                <Text style={styles.ayahLine}>{t(daily.meaning)}</Text>
              </View>
              <View><ChevronIcon color={gold.soft} size={18} /></View>
            </PressableScale>
          </Animated.View>

          {saved ? (
            <Animated.View entering={rise(2)}>
              <PressableScale onPress={() => navigation.navigate("Adhkar", { set: "favs" })} accessibilityLabel={`${t("My duas")}. ${saved === 1 ? t("1 saved") : t("{n} saved", { n: saved })}`}
                style={[styles.favRow, { backgroundColor: colors.card, borderColor: gold.base + "AA" }]}>
                <Lux from={night ? shade(colors.card, 0.06) : "#FFFFFF"} to={night ? shade(colors.card, -0.2) : "#F6ECF9"} frame="rgba(201,162,77,0.32)" radius={22} />
                <View style={[styles.favIcon, { backgroundColor: colors.hero }]}><FavStar on size={20} color={gold.bright} /></View>
                <View style={styles.flex}>
                  <Text style={[styles.favTitle, { color: colors.ink }]}>{t("My duas")}</Text>
                  <Text style={[styles.cardSub, { color: colors.sub }]}>{saved === 1 ? t("1 saved") : t("{n} saved", { n: saved })}</Text>
                </View>
                <Text style={[styles.favAr, { color: colors.arabic }]}>أَدْعِيَتِي</Text>
                <View><ChevronIcon color={colors.goldText} size={18} /></View>
              </PressableScale>
            </Animated.View>
          ) : null}

          <Animated.View entering={rise(2)}>
            <PressableScale onPress={() => navigation.navigate("Deeds")} accessibilityLabel={`${t("Good Deeds")}. ${t("{n} of {m} done today", { n: deedsDone, m: deeds.length })}`} style={[styles.deeds, { backgroundColor: night ? "#123A2F" : "#1F5A47" }]}>
              <CardPhoto photo={tilePhoto("namaz_rug", night)} color={night ? "#123A2F" : "#1F5A47"} radius={22} strength={0.8} words={0.4} />
              <View pointerEvents="none" style={styles.deedsFrame} />
              <View style={styles.flex}>
                <Text style={styles.deedsTitle}>{t("Good Deeds")}</Text>
                <Text style={styles.deedsSub}>{t("{n} of {m} done today", { n: deedsDone, m: deeds.length })}</Text>
              </View>
              <DeedsRing n={deedsDone} of={deeds.length} />
            </PressableScale>
          </Animated.View>

          <View style={styles.grid}>
            {tiles.slice(0, shown).map((s, i) => {
              const tone = {
                bg: night ? [shade(s.tone[0], -0.18), shade(s.tone[1], -0.1)] : s.tone,
                border: "rgba(201,162,77,0.55)",
                frame: "rgba(233,200,119,0.28)",
                ink: "#FBF4E4",
                sub: "rgba(251,244,228,0.8)",
              };
              return (
                <Animated.View key={s.key} entering={rise(i + 1)} style={[styles.cell, i === tiles.length - 1 && tiles.length % 2 === 1 && styles.cellWide]}>
                  <ArtTile tone={tone} onPress={s.go} label={`${t(s.title)}. ${t(s.sub)}`} dim={s.rest}
                    photo={tilePhoto(s.photo, night)}
                    top={s.rest ? <View style={[styles.soonBadge, { borderColor: gold.soft }]}><Text style={[styles.soonText, { color: gold.soft }]}>{t("Soon")}</Text></View> : null}
                    title={t(s.title)} sub={t(s.sub)} />
                </Animated.View>
              );
            })}
          </View>
        </View>
      </ScrollView>
      <Sheet tone="duas" visible={ayahOpen} onClose={() => setAyahOpen(false)} title={t("Ayah of the day")} subtitle={daily.ref}>
        <View style={[styles.dailyWrap, { borderColor: gold.base + "99" }]}>
            <View ref={cardRef} collapsable={false} style={[styles.daily, { backgroundColor: colors.hero }]}>
            <Lux from={shade(colors.hero, 0.1)} to={shade(colors.hero, -0.35)} frame="rgba(233,200,119,0.25)" radius={22} />
            <View style={styles.dailyTop}>
              <StarMark size={20} color={gold.bright} />
              <Text style={styles.dailyOverLight}>{t("Ayah of the day")}</Text>
            </View>
            <Text style={[styles.dailyAr, { fontSize: 25 * state.textScale, lineHeight: 63 * state.textScale }]}>{daily.arabic}</Text>
            <Text style={[styles.dailyMeaning, { color: colors.heroSub, fontSize: 14.5 * state.textScale, lineHeight: 21 * state.textScale }]}>{t(daily.meaning)}</Text>
            <View style={styles.dailyFoot}>
              <Text style={styles.dailyRef}>{daily.ref}</Text>
              <Text style={styles.brand}>{t("Zahra")}</Text>
            </View>
          </View>
          <PressableScale
            onPress={() => shareCard(cardRef, `${daily.arabic}\n\n${t(daily.meaning)}\n— ${daily.ref}\n\n${t("Shared from Zahra")}`)}
            accessibilityLabel={t("Share the ayah of the day")}
            style={[styles.shareBtn, { backgroundColor: colors.card }]}
          >
            <ShareIcon color={colors.goldText} />
            <Text style={[styles.shareText, { color: colors.ink }]}>{t("Share")}</Text>
          </PressableScale>
          
        </View>
      </Sheet>
      {until ? (
        <Popup visible={soon} onClose={() => setSoon(false)} arabic="رَمَضَان" over={t("Ramadan {year}", { year: until.year })}
          big={until.days} bigSub={until.days === 1 ? t("day to go") : t("days to go")}
          body={t("The Ramadan tracker opens 14 days before, so you can get ready. Until then, make up any missed fasts.")}
          button={t("InshaAllah")}
          link={t("Fasts to make up (qaza)")} onLink={() => { setSoon(false); navigation.navigate("Ramadan", { tab: "qaza" }); }} />
      ) : null}
    </View>
  );
}

// How many of today's good deeds are done.
function DeedsRing({ n, of }) {
  const len = 2 * Math.PI * 24;
  return (
    <View style={styles.ring}>
      <Svg width={56} height={56} viewBox="-28 -28 56 56">
        <Circle r={24} fill="rgba(8,32,24,0.78)" stroke="rgba(255,255,255,0.25)" strokeWidth={4.5} />
        {n ? <Circle r={24} fill="none" stroke={gold.bright} strokeWidth={4.5} strokeLinecap="round" strokeDasharray={`${(len * n) / of} ${len}`} transform="rotate(-90)" /> : null}
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.ringMid]}><Text style={styles.ringN}>{n}</Text></View>
    </View>
  );
}

const styles = StyleSheet.create({
  deeds: { minHeight: 92, borderRadius: 22, borderWidth: 1.2, borderColor: "rgba(233,200,119,0.65)", overflow: "hidden", flexDirection: "row", alignItems: "center", paddingLeft: 17, paddingRight: 18, paddingVertical: 12, gap: 10 },
  deedsFrame: { position: "absolute", top: 5, left: 5, right: 5, bottom: 5, borderRadius: 17, borderWidth: 1, borderColor: "rgba(233,200,119,0.3)" },
  deedsTitle: { fontFamily: fonts.display, fontSize: 23, lineHeight: 28, color: "#FBF4E4" },
  deedsSub: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 17, color: "#DCEBE4" },
  ring: { width: 56, height: 56 },
  ringMid: { alignItems: "center", justifyContent: "center" },
  ringN: { fontFamily: fonts.display, fontSize: 21, color: "#FFFFFF", fontVariant: ["lining-nums"] },
  flex: { flex: 1 },
  prayer: { borderRadius: 24, padding: 16, overflow: "hidden", borderWidth: 1, borderColor: "rgba(201,162,77,0.6)", gap: 4, shadowColor: "#000", shadowOpacity: 0.18, shadowRadius: 14, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
  prayerTop: { flexDirection: "row", alignItems: "center", gap: 8 },
  prayerOver: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase", color: gold.soft },
  nextRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 4 },
  nextName: { fontFamily: fonts.display, fontSize: 28, color: "#F7F3E8" },
  nextAr: { fontFamily: fonts.quran, fontSize: 22, lineHeight: 55, color: "#F6DE9A", textShadowColor: "rgba(0,0,0,0.85)", textShadowRadius: 8, textShadowOffset: { width: 0, height: 1 } },
  nextTime: { fontFamily: fonts.bodyMedium, fontSize: 13, color: "#CFE0D8" },
  mini: { flexDirection: "row", gap: 6, marginTop: 10 },
  miniCell: { flex: 1, borderRadius: 12, paddingVertical: 6, alignItems: "center", backgroundColor: "rgba(255,255,255,0.07)" },
  miniOn: { backgroundColor: gold.bright },
  miniLabel: { fontFamily: fonts.bodySemi, fontSize: 10.5, color: "#DCCDE8" },
  miniTime: { fontFamily: fonts.bodyBold, fontSize: 12.5, color: "#F7F3E8" },
  friday: { overflow: "hidden", borderRadius: 22, borderWidth: 1.2, padding: 16, flexDirection: "row", alignItems: "center", gap: 10 },
  fridayTitle: { fontFamily: fonts.display, fontSize: 24 },
  fridayAr: { fontFamily: fonts.quran, fontSize: 26, lineHeight: 65 },
  ayahRow: { overflow: "hidden", borderRadius: 20, borderWidth: 1, borderColor: "rgba(201,162,77,0.6)", paddingVertical: 12, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", gap: 12 },
  ayahLine: { fontFamily: fonts.display, fontSize: 16, color: "#F7F3E8", marginTop: 1 },
  dailyWrap: { borderRadius: 24, borderWidth: 1, overflow: "hidden" },
  daily: { padding: 18, gap: 8, overflow: "hidden" },
  dailyTop: { flexDirection: "row", alignItems: "center", gap: 8 },
  dailyOver: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase" },
  dailyOverLight: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase", color: gold.soft },
  dailyAr: { fontFamily: fonts.quran, color: gold.bright, textAlign: "center", writingDirection: "rtl", marginTop: 4 },
  dailyMeaning: { fontFamily: fonts.display, textAlign: "center" },
  dailyFoot: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 4 },
  dailyRef: { fontFamily: fonts.bodySemi, fontSize: 12, color: gold.soft },
  brand: { fontFamily: fonts.display, fontSize: 15, color: "rgba(247,243,232,0.6)" },
  shareBtn: { height: 46, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  shareText: { fontFamily: fonts.bodySemi, fontSize: 14 },
  soonBadge: { alignSelf: "flex-start", borderWidth: 1, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  soonText: { fontFamily: fonts.bodySemi, fontSize: 10.5, letterSpacing: 0.5 },
  favRow: { overflow: "hidden", borderRadius: 22, borderWidth: 1.2, paddingVertical: 12, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", gap: 12 },
  favIcon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(233,200,119,0.6)" },
  favTitle: { fontFamily: fonts.display, fontSize: 20 },
  favAr: { fontFamily: fonts.quran, fontSize: 20, lineHeight: 50 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 12 },
  cell: { width: "48.3%" },
  cellWide: { width: "100%" },
  card: { borderRadius: 22, borderWidth: 1, padding: 14, height: 128, justifyContent: "space-between", overflow: "hidden" },
  cardTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  iconWrap: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(233,200,119,0.7)" },
  cardTitle: { fontFamily: fonts.display, fontSize: 18.5, lineHeight: 21 },
  cardSub: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16 },
});
