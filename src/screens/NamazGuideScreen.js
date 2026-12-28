import React, { useState } from "react";
import { ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import Text from "../components/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useShown } from "../later";
import { useApp } from "../state/AppState";
import { FARD_RAKAHS, NAMAZ_STEPS } from "../data/namaz";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { Ornament } from "../components/Pattern";
import ScreenHeader from "../components/ScreenHeader";
import { prayerHeader } from "../data/photos";
import PressableScale from "../components/PressableScale";
import PrayerPicture from "../components/PrayerPicture";
import Lux, { shade } from "../components/Lux";
import { ChevronIcon } from "../components/Icons";
import FitText from "../components/FitText";
import Tabs from "../components/Tabs";
import { t } from "../i18n";
import { refLabel } from "../i18n/names";

// How to pray, step by step: the position (with a small drawing), what to
// do, the Arabic, how to say it, what it means and where it comes from.
// The guide in two parts: the prayer itself, and what to say after it.
const AFTER = NAMAZ_STEPS.findIndex((s) => s.section);
const PARTS = { how: NAMAZ_STEPS.slice(0, AFTER), after: NAMAZ_STEPS.slice(AFTER) };

export default function NamazGuideScreen({ navigation }) {
  const { state, update, duas: colors, night } = useApp();
  const insets = useSafeAreaInsets();
  const shown = useShown(2, undefined, 2, NAMAZ_STEPS.length);
  const { width } = useWindowDimensions();
  const w = Math.min(width, 640);
  const ts = state.textScale || 1;
  const [tab, setTab] = useState("how");
  const who = state.guideFor;
  const deep = night ? "#160D2C" : "#2A1740"; // the pictures melt into this on the left

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <StatusBar style="light" />
      <Ornament color={colors.pattern} opacity={colors.patternOpacity} />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 30, alignItems: "center" }} showsVerticalScrollIndicator={false}>
        <ScreenHeader title={t("How to pray")} sub={t("Every position, what to say and what it means")} arabic="صِفَةُ ٱلصَّلَاةِ" onBack={() => navigation.goBack()} color={colors.band} bg={colors.bg} id="guide" photo={prayerHeader(night)} />
        <View style={{ width: w, paddingHorizontal: 18, gap: 12, marginTop: 14 }}>
          <Tabs dark={night} value={tab} onChange={setTab} tabs={[{ key: "how", label: t("How to pray") }, { key: "after", label: t("After namaz") }]} />
          <View style={styles.who} accessibilityRole="radiogroup">
            {[["m", t("For men")], ["w", t("For women")]].map(([k, label]) => (
              <PressableScale key={k} onPress={() => update((s) => ({ ...s, guideFor: k }))} accessibilityRole="radio" accessibilityState={{ checked: who === k }} accessibilityLabel={label}
                style={[styles.whoBtn, { borderColor: who === k ? gold.base : colors.cardBorder, backgroundColor: who === k ? (night ? "rgba(233,200,119,0.18)" : "#FBF0D2") : colors.card }]}>
                <FitText style={[styles.whoText, { color: who === k ? colors.goldText : colors.sub }]} numberOfLines={1} minimumFontScale={0.7}>{label}</FitText>
              </PressableScale>
            ))}
          </View>
          {tab === "how" ? (
          <View style={[styles.hero, { backgroundColor: colors.hero }]}>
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
          </View>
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
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
              <View style={styles.pic}>
                <PrayerPicture pose={s.pose} who={who} night={night} width={w - 38} color={deep} />
                <View style={styles.picWords}>
                  <View style={styles.num}><Text style={styles.numText}>{i + 1}</Text></View>
                  <Text style={styles.title} accessibilityRole="header">{t(s.title)}</Text>
                </View>
              </View>
              <View style={styles.words}>
              <Text style={[styles.how, { color: colors.sub, fontSize: 13.5 * ts, lineHeight: 20 * ts }]}>{t(s.how)}</Text>
              {s.arabic ? (
                <Text style={[styles.arabic, { color: colors.goldText, fontSize: 24 * ts, lineHeight: 62 * ts }]}>{s.arabic}</Text>
              ) : null}
              {s.translit ? <Text style={[styles.translit, { color: colors.goldText, fontSize: 13 * ts, lineHeight: 19 * ts }]}>{s.translit}</Text> : null}
              <Text style={[styles.meaning, { color: colors.ink, fontSize: 13.5 * ts, lineHeight: 20 * ts }]}>{t(s.meaning)}</Text>
              {s.note ? <Text style={[styles.note, { color: colors.sub }]}>{t(s.note)}</Text> : null}
              <View style={styles.foot}>
                <View style={[styles.src, { borderColor: colors.cardBorder }]}>
                  <Text style={[styles.srcText, { color: colors.goldText }]}>{refLabel(s.source)}</Text>
                </View>
                {s.count ? <Text style={[styles.count, { color: colors.goldText }]}>× {s.count}</Text> : null}
              </View>
              {s.open ? (
                <PressableScale onPress={() => navigation.popTo("Main", { screen: s.open.tab })} style={[styles.openBtn, { backgroundColor: colors.accent }]} accessibilityRole="button">
                  <Text style={styles.openText}>{t("Open Tasbeeh")}</Text>
                  <ChevronIcon color="#F2E3B8" size={16} />
                </PressableScale>
              ) : null}
              </View>
            </View>
            </React.Fragment>
          ))}

          <View style={[styles.card, { padding: 16, backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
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
  card: { borderRadius: 22, borderWidth: 1, overflow: "hidden" },
  who: { flexDirection: "row", gap: 10 },
  whoBtn: { flex: 1, height: 42, borderRadius: 21, borderWidth: 1.2, alignItems: "center", justifyContent: "center", paddingHorizontal: 10 },
  whoText: { fontFamily: fonts.bodySemi, fontSize: 13.5 },
  pic: { borderBottomWidth: 1.2, borderBottomColor: "rgba(233,200,119,0.6)" },
  picWords: { position: "absolute", left: 16, top: 0, bottom: 0, width: "41%", justifyContent: "center", alignItems: "flex-start", gap: 8 },
  words: { padding: 16, paddingTop: 12 },
  num: { minWidth: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", paddingHorizontal: 6, backgroundColor: gold.bright },
  numText: { fontFamily: fonts.bodyBold, fontSize: 14.5, color: "#2A1740" },
  title: { fontFamily: fonts.display, fontSize: 21, lineHeight: 25, color: "#FBF4E4", textShadowColor: "rgba(0,0,0,0.6)", textShadowRadius: 6, textShadowOffset: { width: 0, height: 1 } },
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
