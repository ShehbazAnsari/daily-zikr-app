import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import Animated from "react-native-reanimated";
import { rise } from "../motion";
import { useShown } from "../later";
import { useApp } from "../state/AppState";
import { FARD_RAKAHS, NAMAZ_STEPS } from "../data/namaz";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { Ornament } from "../components/Pattern";
import ScreenHeader from "../components/ScreenHeader";
import { prayerHeader } from "../data/photos";
import PressableScale from "../components/PressableScale";
import PrayerPose from "../components/PrayerPose";
import Lux, { shade } from "../components/Lux";
import { ChevronIcon } from "../components/Icons";
import FitText from "../components/FitText";
import Tabs from "../components/Tabs";
import { t } from "../i18n";

// How to pray, step by step: the position (with a small drawing), what to
// do, the Arabic, how to say it, what it means and where it comes from.
// The guide in two parts: the prayer itself, and what to say after it.
const AFTER = NAMAZ_STEPS.findIndex((s) => s.section);
const PARTS = { how: NAMAZ_STEPS.slice(0, AFTER), after: NAMAZ_STEPS.slice(AFTER) };

export default function NamazGuideScreen({ navigation }) {
  const { state, duas: colors, night } = useApp();
  const insets = useSafeAreaInsets();
  const shown = useShown(4);
  const { width } = useWindowDimensions();
  const w = Math.min(width, 640);
  const ts = state.textScale || 1;
  const [tab, setTab] = useState("how");

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <StatusBar style="light" />
      <Ornament color={colors.pattern} opacity={colors.patternOpacity} />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 30, alignItems: "center" }} showsVerticalScrollIndicator={false}>
        <ScreenHeader title={t("How to pray")} sub={t("Every position, what to say and what it means")} arabic="صِفَةُ ٱلصَّلَاةِ" onBack={() => navigation.goBack()} color={colors.band} bg={colors.bg} id="guide" photo={prayerHeader(night)} />
        <View style={{ width: w, paddingHorizontal: 18, gap: 12, marginTop: 14 }}>
          <Tabs dark={night} value={tab} onChange={setTab} tabs={[{ key: "how", label: t("How to pray") }, { key: "after", label: t("After namaz") }]} />
          {tab === "how" ? (
          <Animated.View entering={rise()} style={[styles.hero, { backgroundColor: colors.hero }]}>
            <Lux from={shade(colors.hero, 0.12)} to={shade(colors.hero, -0.35)} frame="rgba(233,200,119,0.3)" radius={22} />
            <Text style={styles.heroOver}>{t("Fard rak'ahs")}</Text>
            <View style={styles.rakahs}>
              {FARD_RAKAHS.map((p) => (
                <View key={p.key} style={styles.rakah} accessible accessibilityLabel={`${t(p.name)}: ${p.rakahs}`}>
                  <Text style={styles.rakahNum}>{p.rakahs}</Text>
                  <FitText style={styles.rakahName} numberOfLines={1}>{t(p.name)}</FitText>
                </View>
              ))}
            </View>
            <Text style={styles.heroNote}>{t("One rak'ah is: standing with Al-Fatihah, one ruku and two sajdahs. Below is a 2 rak'ah prayer, like the fard of Fajr.")}</Text>
          </Animated.View>
          ) : null}

          {PARTS[tab].slice(0, shown).map((s, i) => (
            <React.Fragment key={s.id}>
            {s.section ? (
              <View style={styles.section} accessibilityRole="header">
                <View style={styles.sectionDot} />
                <Text style={[styles.sectionText, { color: colors.ink }]}>{t(s.section)}</Text>
                <View style={[styles.sectionLine, { backgroundColor: gold.base }]} />
              </View>
            ) : null}
            <Animated.View entering={i < 4 ? rise(i) : undefined} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
              <View style={styles.top}>
                <View style={[styles.poseBox, { borderColor: colors.cardBorder }]}>
                  <PrayerPose pose={s.pose} color={colors.goldText} size={44} />
                  <View style={[styles.num, { backgroundColor: colors.accent }]}>
                    <Text style={styles.numText}>{i + 1}</Text>
                  </View>
                </View>
                <View style={styles.flex}>
                  <Text style={[styles.title, { color: colors.ink }]} accessibilityRole="header">{t(s.title)}</Text>
                  <Text style={[styles.how, { color: colors.sub, fontSize: 13.5 * ts, lineHeight: 20 * ts }]}>{t(s.how)}</Text>
                </View>
              </View>
              {s.arabic ? (
                <Text style={[styles.arabic, { color: colors.goldText, fontSize: 24 * ts, lineHeight: 62 * ts }]}>{s.arabic}</Text>
              ) : null}
              {s.translit ? <Text style={[styles.translit, { color: colors.goldText, fontSize: 13 * ts, lineHeight: 19 * ts }]}>{s.translit}</Text> : null}
              <Text style={[styles.meaning, { color: colors.ink, fontSize: 13.5 * ts, lineHeight: 20 * ts }]}>{t(s.meaning)}</Text>
              {s.note ? <Text style={[styles.note, { color: colors.sub }]}>{t(s.note)}</Text> : null}
              <View style={styles.foot}>
                <View style={[styles.src, { borderColor: colors.cardBorder }]}>
                  <Text style={[styles.srcText, { color: colors.goldText }]}>{s.source}</Text>
                </View>
                {s.count ? <Text style={[styles.count, { color: colors.goldText }]}>× {s.count}</Text> : null}
              </View>
              {s.open ? (
                <PressableScale onPress={() => navigation.popTo("Main", { screen: s.open.tab })} style={[styles.openBtn, { backgroundColor: colors.accent }]} accessibilityRole="button">
                  <Text style={styles.openText}>{t("Open Tasbeeh")}</Text>
                  <ChevronIcon color="#F2E3B8" size={16} />
                </PressableScale>
              ) : null}
            </Animated.View>
            </React.Fragment>
          ))}

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <Text style={[styles.note, { color: colors.sub, marginTop: 0 }]}>{t("Small details, like where the hands rest or raising them, differ between the schools. Follow what your local Alim teaches.")}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 14 },
  sectionDot: { width: 8, height: 8, backgroundColor: gold.base, transform: [{ rotate: "45deg" }] },
  sectionText: { fontFamily: fonts.display, fontSize: 22 },
  sectionLine: { flex: 1, height: 1, opacity: 0.5 },
  flex: { flex: 1 },
  hero: { borderRadius: 22, padding: 18, overflow: "hidden", gap: 10 },
  heroOver: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 1, color: gold.soft, textTransform: "uppercase" },
  rakahs: { flexDirection: "row", gap: 8 },
  rakah: { flex: 1, alignItems: "center", paddingVertical: 8, borderRadius: 14, borderWidth: 1, borderColor: "rgba(233,200,119,0.35)", backgroundColor: "rgba(0,0,0,0.18)" },
  rakahNum: { fontFamily: fonts.display, fontSize: 26, lineHeight: 30, color: gold.bright },
  rakahName: { fontFamily: fonts.bodySemi, fontSize: 11.5, color: "#F3ECD9" },
  heroNote: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18, color: "#E7DCC2" },
  card: { borderRadius: 20, borderWidth: 1, padding: 16 },
  top: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  poseBox: { width: 62, height: 70, borderRadius: 16, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  num: { position: "absolute", top: -6, left: -6, minWidth: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center", paddingHorizontal: 5 },
  numText: { fontFamily: fonts.bodySemi, fontSize: 12, color: "#F2E3B8" },
  title: { fontFamily: fonts.display, fontSize: 21, lineHeight: 26 },
  how: { fontFamily: fonts.body, marginTop: 4 },
  arabic: { fontFamily: fonts.quran, textAlign: "center", writingDirection: "rtl", marginTop: 4 },
  translit: { fontFamily: fonts.body, fontStyle: "italic", textAlign: "center", marginTop: 2 },
  meaning: { fontFamily: fonts.body, marginTop: 8 },
  note: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18, marginTop: 8 },
  foot: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 10 },
  src: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  srcText: { fontFamily: fonts.bodySemi, fontSize: 11.5 },
  count: { fontFamily: fonts.display, fontSize: 20 },
  openBtn: { marginTop: 12, height: 46, borderRadius: 23, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  openText: { fontFamily: fonts.bodySemi, fontSize: 14.5, color: "#F2E3B8", textAlign: "center" },
});
