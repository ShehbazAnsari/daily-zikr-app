import React, { useRef } from "react";
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { useApp } from "../state/AppState";
import { countDua, isFavDua, toggleFavDua } from "../state/logic";
import { ADHKAR } from "../data/adhkar";
import { SUNNAH_TOPICS, sunnahTopic } from "../data/sunnah";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { StarPattern } from "../components/Pattern";
import ScreenHeader from "../components/ScreenHeader";
import PressableScale from "../components/PressableScale";
import { BedIcon, ChevronIcon } from "../components/Icons";
import Lux, { shade } from "../components/Lux";
import { DuaCard } from "./AdhkarScreen";
import { t } from "../i18n";

// Sunnah & duas: one topic at a time (eating, travel, sleep…). Chips along the
// top choose the topic; below it come its duas, which count and save like any
// adhkar, then its sunnahs, each with the hadith it comes from.
export default function SunnahScreen({ route, navigation }) {
  const { state, update, duas: colors, night } = useApp();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const w = Math.min(width, 640);
  const topic = sunnahTopic(route.params?.topic);
  const duas = ADHKAR[topic.set];
  const counts = state.adhkar.counts;
  const scroll = useRef(null);

  const choose = (key) => {
    navigation.setParams({ topic: key });
    scroll.current?.scrollTo({ y: 0, animated: true });
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <StatusBar style="light" />
      <StarPattern color={colors.pattern} opacity={colors.patternOpacity} />
      <ScrollView ref={scroll} contentContainerStyle={{ paddingBottom: insets.bottom + 30, alignItems: "center" }} showsVerticalScrollIndicator={false}>
        <ScreenHeader title={t("Sunnah & duas")} sub={t("Duas and sunnahs for every part of the day")} arabic="سُنَنٌ وَأَدْعِيَةٌ" onBack={() => navigation.goBack()} color={colors.band} />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ width, marginTop: -20, flexGrow: 0 }}
          contentContainerStyle={[styles.chips, { paddingHorizontal: Math.max(18, (width - w) / 2 + 18) }]}
          accessibilityRole="tablist"
        >
          {SUNNAH_TOPICS.map((x) => {
            const on = x.key === topic.key;
            return (
              <PressableScale
                key={x.key}
                onPress={() => choose(x.key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                style={[styles.chip, { backgroundColor: on ? colors.accent : colors.card, borderColor: on ? gold.base : colors.cardBorder }]}
              >
                <Text style={[styles.chipText, { color: on ? "#F2E3B8" : colors.ink }]}>{t(x.title)}</Text>
              </PressableScale>
            );
          })}
        </ScrollView>

        <View style={{ width: w, paddingHorizontal: 18, gap: 12, marginTop: 14 }}>
          <Animated.View key={topic.key} entering={FadeIn.duration(260)} style={[styles.hero, { backgroundColor: colors.hero }]}>
            <Lux from={shade(colors.hero, 0.14)} to={shade(colors.hero, -0.35)} frame="rgba(233,200,119,0.3)" radius={24} />
            <Text style={styles.heroAr}>{topic.arabic}</Text>
            <Text style={styles.heroTitle}>{t(topic.title)}</Text>
            <Text style={[styles.heroSub, { color: colors.heroSub }]}>{t(topic.sub)}</Text>
            <View style={styles.heroRule} />
            <Text style={styles.heroCount}>{t("{n} duas · {m} sunnahs", { n: duas.length, m: topic.sunnahs.length })}</Text>
          </Animated.View>

          <SectionLabel text={t("Duas")} colors={colors} />
          {duas.map((d, i) => (
            <DuaCard
              key={`${topic.set}-${d.id}`}
              d={d}
              i={i}
              n={counts[`${topic.set}:${d.id}`] || 0}
              fav={isFavDua(state, topic.set, d.id)}
              onFav={() => update((st) => toggleFavDua(st, topic.set, d.id))}
              colors={colors}
              night={night}
              ts={state.textScale}
              onCount={() => update((st) => countDua(st, topic.set, d.id, d.count))}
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
          <Animated.View key={`${topic.key}-s`} entering={FadeInDown.duration(320)} style={[styles.list, { backgroundColor: colors.card, borderColor: night ? colors.cardBorder : "#E6D3A3" }]}>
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
          </Animated.View>
        </View>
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

const styles = StyleSheet.create({
  flex: { flex: 1 },
  chips: { gap: 8, paddingVertical: 4 },
  chip: { height: 40, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  chipText: { fontFamily: fonts.bodySemi, fontSize: 13, textAlign: "center" },
  hero: { borderRadius: 24, padding: 20, alignItems: "center", gap: 4, overflow: "hidden" },
  heroAr: { fontFamily: fonts.quran, fontSize: 26, lineHeight: 50, color: gold.bright },
  heroTitle: { fontFamily: fonts.display, fontSize: 26, color: "#F7F3E8", textAlign: "center" },
  heroSub: { fontFamily: fonts.body, fontSize: 13, textAlign: "center" },
  heroRule: { width: 44, height: 1, backgroundColor: gold.base, opacity: 0.6, marginVertical: 6 },
  heroCount: { fontFamily: fonts.bodySemi, fontSize: 12, letterSpacing: 0.8, color: gold.soft },
  label: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 6 },
  labelText: { fontFamily: fonts.display, fontSize: 22 },
  labelLine: { flex: 1, height: 1, opacity: 0.5 },
  labelDot: { width: 7, height: 7, backgroundColor: gold.base, transform: [{ rotate: "45deg" }] },
  link: { flexDirection: "row", alignItems: "center", gap: 10, height: 52, borderRadius: 18, borderWidth: 1, paddingHorizontal: 16 },
  linkText: { flex: 1, fontFamily: fonts.bodySemi, fontSize: 14 },
  list: { borderRadius: 22, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 4, overflow: "hidden" },
  row: { flexDirection: "row", gap: 12, paddingVertical: 13 },
  diamond: { width: 8, height: 8, marginTop: 7, backgroundColor: gold.base, transform: [{ rotate: "45deg" }] },
  rowText: { fontFamily: fonts.body, fontSize: 14.5, lineHeight: 21 },
  rowSource: { fontFamily: fonts.bodySemi, fontSize: 11, marginTop: 4, letterSpacing: 0.3 },
});
