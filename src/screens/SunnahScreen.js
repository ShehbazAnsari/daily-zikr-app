import React, { useCallback, useEffect, useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useShown } from "../later";
import { useApp } from "../state/AppState";
import { countDua, isFavDua, toggleFavDua } from "../state/logic";
import { ADHKAR } from "../data/adhkar";
import { SUNNAH_TOPICS, sunnahTopic } from "../data/sunnah";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { Ornament } from "../components/Pattern";
import ScreenHeader from "../components/ScreenHeader";
import PressableScale from "../components/PressableScale";
import { BedIcon, ChevronIcon } from "../components/Icons";
import Lux, { shade } from "../components/Lux";
import ArtTile from "../components/ArtTile";
import { tilePhoto, duasHeader } from "../data/photos";
import { DuaCard } from "./AdhkarScreen";
import { t } from "../i18n";

// Sunnah & Duas opens on a grid of every topic (eating, travel, sleep…), each a
// big picture tile with its Arabic name and how many duas and sunnahs it holds,
// so nothing hides off screen. A tap opens the topic: its duas, which count and
// save like any adhkar, then its sunnahs, each with the hadith it comes from.
// At the end of a topic, the next one is one tap away.
export default function SunnahScreen({ route, navigation, onInner }) {
  const { state, update, duas: colors, night } = useApp();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const w = Math.min(width, 640);
  const [picked, setPicked] = useState(route.params?.topic || null);
  const topic = sunnahTopic(picked);
  const duas = ADHKAR[topic.set];
  const counts = state.adhkar.counts;
  const scroll = useRef(null);
  const shown = useShown(10, undefined, 3, SUNNAH_TOPICS.length);
  const onFav = useCallback((s, d) => update((st) => toggleFavDua(st, s, d.id)), [update]);
  const onCount = useCallback((s, d) => update((st) => countDua(st, s, d.id, d.count)), [update]);

  const choose = (key) => {
    setPicked(key);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };
  // Back from a topic goes to the grid, unless the topic was opened directly.
  const back = () => (picked && !route.params?.topic ? choose(null) : navigation.goBack());
  // The phone's back button and the swipe back do the same: from an open topic
  // they return to the topic grid, and only leave Sunnah & Duas from the grid.
  const open = useRef(picked);
  open.current = picked;
  useEffect(
    () =>
      navigation.addListener("beforeRemove", (e) => {
        if (!open.current || route.params?.topic) return;
        e.preventDefault();
        choose(null);
      }),
    [navigation, route.params?.topic]
  );
  // iPhone's own swipe back cannot be held, so it waits until the grid is showing.
  useEffect(() => {
    const inside = !!picked && !route.params?.topic;
    navigation.setOptions({ gestureEnabled: !inside });
    onInner?.(inside); // meanwhile our own swipe takes the finger back to the grid
  }, [navigation, picked, route.params?.topic, onInner]);
  const at = SUNNAH_TOPICS.findIndex((x) => x.key === topic.key);
  const next = SUNNAH_TOPICS[(at + 1) % SUNNAH_TOPICS.length];

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <StatusBar style="light" />
      <Ornament color={colors.pattern} opacity={colors.patternOpacity} />
      <ScrollView ref={scroll} contentContainerStyle={{ paddingBottom: insets.bottom + 30, alignItems: "center" }} showsVerticalScrollIndicator={false}>
        <ScreenHeader title={t("Sunnah & Duas")} sub={t("Duas and sunnahs for every part of the day")} arabic="سُنَنٌ وَأَدْعِيَةٌ" onBack={back} color={colors.band} bg={colors.bg} id="sunnah" photo={duasHeader(night)} />

        {!picked ? (
          <View style={{ width: w, paddingHorizontal: 18, marginTop: 10 }}>
            <Text style={[styles.intro, { color: colors.sub }]}>{t("Choose a part of your day to see its duas and sunnahs.")}</Text>
            <View style={styles.grid}>
              {SUNNAH_TOPICS.slice(0, shown).map((x, i) => {
                const base = TOPIC_TONES[i % TOPIC_TONES.length];
                const tone = { bg: night ? [shade(base[0], -0.18), shade(base[1], -0.1)] : base, border: "rgba(201,162,77,0.55)", frame: "rgba(233,200,119,0.28)", ink: "#FBF4E4", sub: "rgba(251,244,228,0.82)" };
                const sub = t("{n} duas · {m} sunnahs", { n: ADHKAR[x.set].length, m: x.sunnahs.length });
                return (
                  <View key={x.key} style={[styles.cell, i === SUNNAH_TOPICS.length - 1 && SUNNAH_TOPICS.length % 2 === 1 && styles.cellWide]}>
                    <ArtTile tone={tone} height={124} onPress={() => choose(x.key)} label={`${t(x.title)}. ${sub}`}
                      photo={tilePhoto(TOPIC_PHOTO[x.key], night)}
                      top={<Text style={styles.tileAr}>{x.arabic}</Text>}
                      title={t(x.title)} sub={sub} />
                  </View>
                );
              })}
            </View>
          </View>
        ) : (
        <View style={{ width: w, paddingHorizontal: 18, gap: 12, marginTop: 14 }}>
          <View style={[styles.hero, { backgroundColor: colors.hero }]}>
            <Lux from={shade(colors.hero, 0.14)} to={shade(colors.hero, -0.35)} frame="rgba(233,200,119,0.3)" radius={24} />
            <Text style={styles.heroAr}>{topic.arabic}</Text>
            <Text style={styles.heroTitle}>{t(topic.title)}</Text>
            <Text style={[styles.heroSub, { color: colors.heroSub }]}>{t(topic.sub)}</Text>
            <View style={styles.heroRule} />
            <Text style={styles.heroCount}>{t("{n} duas · {m} sunnahs", { n: duas.length, m: topic.sunnahs.length })}</Text>
          </View>

          <SectionLabel text={t("Duas")} colors={colors} />
          {duas.map((d, i) => (
            <DuaCard
              key={`${topic.set}-${d.id}`}
              d={d}
              i={i}
              n={counts[`${topic.set}:${d.id}`] || 0}
              fav={isFavDua(state, topic.set, d.id)}
              set={topic.set}
              onFav={onFav}
              colors={colors}
              night={night}
              ts={state.textScale}
              onCount={onCount}
              lang={state.lang}
              onOpen={null}
            />
          ))}
          {topic.key === "sleep" ? (
            <PressableScale onPress={() => navigation.navigate("Adhkar", { set: "sleep" })} accessibilityRole="button" style={[styles.link, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
              <BedIcon color={gold.base} size={22} />
              <Text style={[styles.linkText, { color: colors.ink }]}>{t("Full bedtime adhkar")}</Text>
              <ChevronIcon color={gold.base} size={18} />
            </PressableScale>
          ) : null}

          <SectionLabel text={t("Sunnahs")} colors={colors} />
          <View style={[styles.list, { backgroundColor: colors.card, borderColor: night ? colors.cardBorder : "#E6D3A3" }]}>
            <Lux from={night ? shade(colors.card, 0.05) : "#FFFFFF"} to={night ? shade(colors.card, -0.18) : "#F7F0F9"} frame={night ? "rgba(201,162,77,0.18)" : "rgba(201,162,77,0.28)"} radius={22} />
            {topic.sunnahs.map((s, i) => (
              <View key={i} style={[styles.row, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.cardBorder }]}>
                <View style={styles.diamond} />
                <View style={styles.flex}>
                  <Text style={[styles.rowText, { color: colors.ink, fontSize: 14.5 * state.textScale, lineHeight: 21 * state.textScale }]}>{t(s.text)}</Text>
                  <Text style={[styles.rowSource, { color: colors.goldText }]}>{s.source}</Text>
                </View>
              </View>
            ))}
          </View>

          <PressableScale onPress={() => choose(next.key)} accessibilityRole="button" accessibilityLabel={`${t("Next topic")}: ${t(next.title)}`} style={[styles.link, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <View style={styles.flex}>
              <Text style={[styles.nextOver, { color: colors.goldText }]}>{t("Next topic")}</Text>
              <Text style={[styles.linkText, { color: colors.ink }]}>{t(next.title)}</Text>
            </View>
            <ChevronIcon color={gold.base} size={18} />
          </PressableScale>
          <PressableScale onPress={() => choose(null)} accessibilityRole="button" style={[styles.allBtn, { borderColor: gold.base }]}>
            <Text style={[styles.allText, { color: colors.ink }]}>{t("All topics")}</Text>
          </PressableScale>
        </View>
        )}
      </ScrollView>
    </View>
  );
}

function SectionLabel({ text, colors }) {
  return (
    <View style={styles.label}>
      <Text style={[styles.labelText, { color: colors.ink }]}>{text}</Text>
      <View style={[styles.labelLine, { backgroundColor: gold.base }]} />
      <View style={styles.labelDot} />
    </View>
  );
}

// A drawn picture for the topics that have one; the rest show their Arabic name large.
// A real picture for every topic, day and night where it has both.
const TOPIC_PHOTO = { eat: "s_eat", dawat: "s_dawat", sleep: "sleep", toilet: "s_toilet", clothes: "s_clothes", travel: "s_travel", home: "family", masjid: "s_masjid", wudu: "wudu", sneeze: "s_sneeze", salam: "s_salam" };
const TOPIC_TONES = [
  ["#1F6150", "#0B2D25"], ["#8C5A3A", "#3A2216"], ["#24406A", "#0B1629"], ["#2C6E6E", "#0F3236"],
  ["#6A1E30", "#2A0A13"], ["#6A4488", "#22163C"], ["#3F5A2A", "#16240E"], ["#1C2E5E", "#0A1230"],
  ["#2C8C8C", "#123F4A"], ["#8E3F63", "#3A1428"], ["#4A3219", "#1E140A"],
];

const styles = StyleSheet.create({
  intro: { fontFamily: fonts.body, fontSize: 13.5, lineHeight: 19, textAlign: "center", marginBottom: 12 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 12 },
  cell: { width: "48.5%" },
  cellWide: { width: "100%" },
  tileAr: { fontFamily: fonts.quran, fontSize: 17, lineHeight: 44, marginTop: -12, marginBottom: -12, color: "#F2D58A", textAlign: "left", alignSelf: "flex-start", textShadowColor: "rgba(0,0,0,0.75)", textShadowRadius: 7, textShadowOffset: { width: 0, height: 1 } },
  nextOver: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.6 },
  allBtn: { height: 48, borderRadius: 24, borderWidth: 1, alignItems: "center", justifyContent: "center", alignSelf: "stretch" },
  allText: { fontFamily: fonts.bodySemi, fontSize: 14, textAlign: "center" },
  flex: { flex: 1 },
  hero: { borderRadius: 24, padding: 20, alignItems: "center", gap: 4, overflow: "hidden" },
  heroAr: { fontFamily: fonts.quran, fontSize: 26, lineHeight: 65, color: gold.bright },
  heroTitle: { fontFamily: fonts.display, fontSize: 26, color: "#F7F3E8", textAlign: "center" },
  heroSub: { fontFamily: fonts.body, fontSize: 13, textAlign: "center" },
  heroRule: { width: 44, height: 1, backgroundColor: gold.base, opacity: 0.6, marginVertical: 6 },
  heroCount: { fontFamily: fonts.bodySemi, fontSize: 12, letterSpacing: 0.8, color: gold.soft },
  label: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 6 },
  labelText: { fontFamily: fonts.display, fontSize: 22 },
  labelLine: { flex: 1, height: 1, opacity: 0.5 },
  labelDot: { width: 7, height: 7, backgroundColor: gold.base, transform: [{ rotate: "45deg" }] },
  link: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 52, paddingVertical: 8, borderRadius: 18, borderWidth: 1, paddingHorizontal: 16 },
  linkText: { flex: 1, fontFamily: fonts.bodySemi, fontSize: 14 },
  list: { borderRadius: 22, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 4, overflow: "hidden" },
  row: { flexDirection: "row", gap: 12, paddingVertical: 13 },
  diamond: { width: 8, height: 8, marginTop: 7, backgroundColor: gold.base, transform: [{ rotate: "45deg" }] },
  rowText: { fontFamily: fonts.body, fontSize: 14.5, lineHeight: 21 },
  rowSource: { fontFamily: fonts.bodySemi, fontSize: 11, marginTop: 4, letterSpacing: 0.3 },
});
