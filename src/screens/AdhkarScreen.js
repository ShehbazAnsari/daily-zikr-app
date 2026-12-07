import React from "react";
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useApp } from "../state/AppState";
import { countDua } from "../state/logic";
import { ADHKAR, ADHKAR_SETS } from "../data/adhkar";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { StarPattern } from "../components/Pattern";
import ScreenHeader from "../components/ScreenHeader";
import PressableScale from "../components/PressableScale";
import { CheckIcon } from "../components/Icons";
import { t } from "../i18n";

const SETS = Object.keys(ADHKAR);

export default function AdhkarScreen({ route, navigation }) {
  const { state, update, duas: colors, night } = useApp();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const w = Math.min(width, 640);
  const set = SETS.includes(route.params?.set) ? route.params.set : "morning";
  const info = ADHKAR_SETS[set];
  const items = ADHKAR[set];
  const counts = state.adhkar.counts;
  const doneCount = items.filter((d) => (counts[`${set}:${d.id}`] || 0) >= d.count).length;

  const switchSet = (s) => navigation.setParams({ set: s });

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <StatusBar style="light" />
      <StarPattern color={colors.pattern} opacity={colors.patternOpacity} />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 30, alignItems: "center" }} showsVerticalScrollIndicator={false}>
        <ScreenHeader title={t(info.title)} sub={t(info.sub)} arabic={info.arabic} onBack={() => navigation.goBack()} color={colors.band} />
        <View style={{ width: w, paddingHorizontal: 18, gap: 12, marginTop: -22 }}>
          {set === "morning" || set === "evening" ? (
            <View style={[styles.switch, { backgroundColor: colors.card, borderColor: colors.cardBorder }]} accessibilityRole="tablist">
              {["morning", "evening"].map((s) => (
                <PressableScale
                  key={s}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: set === s }}
                  onPress={() => switchSet(s)}
                  style={[styles.switchBtn, set === s && { backgroundColor: colors.accent }]}
                >
                  <Text style={[styles.switchText, { color: set === s ? "#F2E3B8" : colors.sub }]}>{s === "morning" ? t("Morning") : t("Evening")}</Text>
                </PressableScale>
              ))}
            </View>
          ) : null}

          <View style={[styles.progress, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <Text style={[styles.progressText, { color: colors.ink }]}>
              {doneCount === items.length ? t("All done today. May Allah accept it.") : t("{n} of {m} done today", { n: doneCount, m: items.length })}
            </Text>
            <View style={[styles.track, { backgroundColor: colors.track }]}>
              <View style={[styles.fill, { width: `${Math.round((doneCount / items.length) * 100)}%` }]} />
            </View>
            <Text style={[styles.tip, { color: colors.sub }]}>{t("Tap the counter on each card as you say it.")}</Text>
          </View>

          {items.map((d, i) => (
            <DuaCard
              key={`${set}-${d.id}`}
              d={d}
              i={i}
              n={counts[`${set}:${d.id}`] || 0}
              colors={colors}
              night={night}
              ts={state.textScale}
              onCount={() => update((s) => countDua(s, set, d.id, d.count))}
              onOpen={
                d.open
                  ? () => (d.open.surah ? navigation.navigate("Reader", { surah: d.open.surah }) : navigation.navigate("Main", { screen: d.open.tab }))
                  : null
              }
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function DuaCard({ d, i, n, colors, night, onCount, onOpen, ts = 1 }) {
  const done = n >= d.count;
  const pop = useSharedValue(1);
  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));
  const press = () => {
    if (done) return;
    Haptics.impactAsync(n + 1 === d.count ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    pop.value = withSequence(withTiming(1.12, { duration: 80 }), withTiming(1, { duration: 160 }));
    onCount();
  };
  return (
    <Animated.View entering={FadeInDown.delay(Math.min(i, 6) * 40).duration(320)}>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: done ? gold.base : colors.cardBorder }, done && styles.cardDone]}>
        <View style={styles.cardTop}>
          <Text style={[styles.title, { color: colors.ink }]}>{t(d.title)}</Text>
          <Text style={[styles.source, { color: colors.goldText, borderColor: colors.cardBorder }]}>{d.source}</Text>
        </View>
        {d.arabic ? <Text style={[styles.arabic, { color: colors.arabic, fontSize: 24 * ts, lineHeight: 52 * ts }]}>{d.arabic}</Text> : null}
        {d.translit ? <Text style={[styles.translit, { color: colors.goldText, fontSize: 13 * ts, lineHeight: 19 * ts }]}>{d.id === "sleep-sunnah" ? t(d.translit) : d.translit}</Text> : null}
        <Text style={[styles.meaning, { color: colors.sub, fontSize: 13.5 * ts, lineHeight: 20 * ts }]}>{t(d.meaning)}</Text>
        {d.note ? <Text style={[styles.note, { color: colors.sub }]}>{t(d.note)}</Text> : null}
        <View style={styles.actions}>
          {onOpen ? (
            <PressableScale onPress={onOpen} style={[styles.openBtn, { borderColor: gold.base }]}>
              <Text style={[styles.openText, { color: colors.ink }]}>{d.open.surah ? t("Open Surah Mulk") : t("Open Tasbeeh")}</Text>
            </PressableScale>
          ) : (
            <View style={styles.flex} />
          )}
          <Animated.View style={popStyle}>
            <PressableScale
              onPress={press}
              haptic={false}
              accessibilityLabel={done ? `${t(d.title)}, ${t("done")}` : `${t("Count")} ${t(d.title)}. ${n} / ${d.count}`}
              style={[styles.counter, done ? styles.counterDone : { backgroundColor: colors.accent }]}
            >
              {done ? <CheckIcon color="#0B2230" /> : null}
              <Text style={[styles.counterText, done && { color: "#0B2230" }]}>
                {done ? t("Done") : d.count === 1 ? t("Tap when said") : `${n} / ${d.count}`}
              </Text>
            </PressableScale>
          </Animated.View>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  switch: { flexDirection: "row", padding: 4, borderRadius: 18, borderWidth: 1, gap: 4 },
  switchBtn: { flex: 1, height: 40, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  switchText: { fontFamily: fonts.bodySemi, fontSize: 13 },
  progress: { borderRadius: 20, borderWidth: 1, padding: 14, gap: 8 },
  progressText: { fontFamily: fonts.display, fontSize: 19 },
  track: { height: 7, borderRadius: 4, overflow: "hidden" },
  fill: { height: 7, borderRadius: 4, backgroundColor: gold.base },
  tip: { fontFamily: fonts.body, fontSize: 12 },
  card: { borderRadius: 22, borderWidth: 1, padding: 16, gap: 8 },
  cardDone: { borderWidth: 1.5 },
  cardTop: { flexDirection: "row", alignItems: "flex-start", gap: 10, justifyContent: "space-between" },
  title: { fontFamily: fonts.display, fontSize: 20, flex: 1 },
  source: { fontFamily: fonts.bodySemi, fontSize: 10.5, borderWidth: 1, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, overflow: "hidden", maxWidth: "50%" },
  arabic: { fontFamily: fonts.quran, fontSize: 24, lineHeight: 52, textAlign: "right", writingDirection: "rtl" },
  translit: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 19, fontStyle: "italic" },
  meaning: { fontFamily: fonts.body, fontSize: 13.5, lineHeight: 20 },
  note: { fontFamily: fonts.bodyMedium, fontSize: 12.5, lineHeight: 18 },
  actions: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 4 },
  openBtn: { height: 40, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1, alignItems: "center", justifyContent: "center", flex: 1 },
  openText: { fontFamily: fonts.bodySemi, fontSize: 13 },
  counter: { minWidth: 120, height: 44, paddingHorizontal: 16, borderRadius: 16, flexDirection: "row", gap: 6, alignItems: "center", justifyContent: "center" },
  counterDone: { backgroundColor: gold.bright },
  counterText: { fontFamily: fonts.bodyBold, fontSize: 14, color: "#F2E3B8" },
});
