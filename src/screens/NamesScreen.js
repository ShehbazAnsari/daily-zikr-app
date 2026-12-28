import React, { memo, useState } from "react";
import { ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import Text from "../components/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useShown } from "../later";
import { useLook } from "../state/AppState";
import { NAMES, nameOfTheDay } from "../data/names";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { Ornament } from "../components/Pattern";
import ScreenHeader from "../components/ScreenHeader";
import CardPhoto from "../components/CardPhoto";
import { homeHeader, tilePhoto } from "../data/photos";
import PressableScale from "../components/PressableScale";
import PressableStill from "../components/PressableStill";
import Sheet from "../components/Sheet";
import { isRTL, t } from "../i18n";
import { allahLabel, callLabel } from "../i18n/names";
import FitText from "../components/FitText";

const toArabicDigits = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);

export default function NamesScreen({ navigation }) {
  const { duas: colors, night, now, lang } = useLook();
  const insets = useSafeAreaInsets();
  const shown = useShown(12, undefined, 9, NAMES.length);
  const { width } = useWindowDimensions();
  const w = Math.min(width, 640);
  const cols = w >= 520 ? 4 : 3;
  const gap = 10;
  const cellW = Math.floor((w - 36 - gap * (cols - 1)) / cols);
  const today = nameOfTheDay(now);
  const [open, setOpen] = useState(null);
  // The names, and Previous and Next, run the way the app's own language is read.
  const row = { flexDirection: isRTL() ? "row-reverse" : "row" };

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <StatusBar style="light" />
      <Ornament color={colors.pattern} opacity={colors.patternOpacity} />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 30, alignItems: "center" }} showsVerticalScrollIndicator={false}>
        <ScreenHeader title={t("99 Names of Allah")} sub={t("Al-Asma ul-Husna")} arabic="ٱلْأَسْمَاءُ ٱلْحُسْنَىٰ" onBack={() => navigation.goBack()} color={colors.band} bg={colors.bg} id="names" photo={homeHeader(now, night)} />
        <View style={{ width: w, paddingHorizontal: 18, gap: 14, marginTop: 14 }}>
          <PressableStill onPress={() => setOpen(today)} accessibilityLabel={`${t("Name of the day")}: ${allahLabel(today.n)}, ${t(today.meaning)}`} style={[styles.today, { backgroundColor: colors.hero }]}>
            <CardPhoto photo={tilePhoto("names", true)} color={night ? "#241336" : "#3A2152"} radius={22} words={0.5} />
            <View pointerEvents="none" style={styles.todayFrame} />
            <Text style={styles.todayOver}>{t("Name of the day")} · {t("{n} of 99", { n: today.n })}</Text>
            <Text style={styles.todayAr}>{today.arabic}</Text>
            {isRTL() ? null : <Text style={styles.todayName}>{allahLabel(today.n)}</Text>}
            <Text style={[styles.todayMeaning, { color: colors.heroSub }]}>{t(today.meaning)}</Text>
          </PressableStill>

          <Text style={[styles.lead, { color: colors.sub }]}>
            {t("The Prophet ﷺ said: Allah has ninety-nine names; whoever learns them by heart will enter Paradise. (Bukhari, Muslim)")}
          </Text>

          <View style={[styles.grid, row, { gap }]} accessibilityLabel={isRTL() ? t("Names, read from right to left") : undefined}>
            {NAMES.slice(0, shown).map((n) => (
              <NameCell key={n.n} n={n} width={cellW} colors={colors} today={n.n === today.n} lang={lang} onPress={setOpen} />
            ))}
          </View>
        </View>
      </ScrollView>

      <Sheet tone="duas" visible={!!open} onClose={() => setOpen(null)} title={open ? allahLabel(open.n) : ""} subtitle={open ? t("Name {n} of 99", { n: open.n }) : ""} maxHeight={0.7}>
        {open ? (
          <View style={styles.detail}>
            <Text style={styles.detailAr}>{open.arabic}</Text>
            <Text style={styles.detailMeaning}>{t(open.meaning)}</Text>
            <Text style={styles.detailCall}>
              {t("Call on Allah by this name in your duas: “Ya {name}”.", { name: callLabel(open.n) })}
            </Text>
            <View style={[styles.navRow, row]}>
              <PressableScale onPress={() => setOpen(NAMES[(open.n - 2 + 99) % 99])} style={styles.navBtn} accessibilityLabel={t("Previous name")}>
                <Text style={styles.navText}>{isRTL() ? t("Previous ›") : `‹ ${t("Previous")}`}</Text>
              </PressableScale>
              <PressableScale onPress={() => setOpen(NAMES[open.n % 99])} style={[styles.navBtn, styles.navNext]} accessibilityLabel={t("Next name")}>
                <Text style={[styles.navText, { color: "#0B2230" }]}>{isRTL() ? t("‹ Next") : `${t("Next")} ›`}</Text>
              </PressableScale>
            </View>
          </View>
        ) : null}
      </Sheet>
    </View>
  );
}

// Its own part: opening a name does not draw the other ninety-eight again.
const NameCell = memo(function NameCell({ n, width, colors, today, onPress }) {
  return (
    <PressableStill onPress={() => onPress(n)} accessibilityLabel={`${n.n}. ${allahLabel(n.n)}, ${t(n.meaning)}`}
      style={[styles.cell, { width, backgroundColor: colors.tile, borderColor: today ? gold.base : colors.cardBorder }]}>
      <Text style={[styles.num, { color: colors.goldText }]}>{toArabicDigits(n.n)}</Text>
      <FitText style={[styles.cellAr, { color: colors.arabic }]} numberOfLines={1} minimumFontScale={0.4}>{n.arabic}</FitText>
      {isRTL() ? null : <FitText style={[styles.cellName, { color: colors.ink }]} numberOfLines={1} minimumFontScale={0.5}>{allahLabel(n.n)}</FitText>}
      <FitText style={[styles.cellMeaning, { color: colors.sub }]} numberOfLines={3} minimumFontScale={0.7}>{t(n.meaning)}</FitText>
    </PressableStill>
  );
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  todayFrame: { position: "absolute", top: 5, left: 5, right: 5, bottom: 5, borderRadius: 19, borderWidth: 1, borderColor: "rgba(233,200,119,0.28)" },
  today: { overflow: "hidden", borderRadius: 24, padding: 18, alignItems: "center", borderWidth: 1, borderColor: "rgba(201,162,77,0.6)", gap: 2 },
  todayOver: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase", color: gold.soft },
  todayAr: { fontFamily: fonts.quran, fontSize: 40, lineHeight: 100, color: gold.bright },
  todayName: { fontFamily: fonts.display, fontSize: 26, color: "#F7F3E8" },
  todayMeaning: { fontFamily: fonts.bodyMedium, fontSize: 14, color: "#CFE0D8", textAlign: "center" },
  lead: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18, textAlign: "center", paddingHorizontal: 8 },
  grid: { flexWrap: "wrap" },
  cell: { borderRadius: 18, borderWidth: 1, paddingVertical: 10, paddingHorizontal: 8, alignItems: "center", height: 174 },
  num: { fontFamily: fonts.quran, fontSize: 13, lineHeight: 33 },
  cellAr: { fontFamily: fonts.quran, fontSize: 22, lineHeight: 55 },
  cellName: { fontFamily: fonts.bodyBold, fontSize: 12.5 },
  cellMeaning: { fontFamily: fonts.body, fontSize: 11, lineHeight: 15, textAlign: "center", marginTop: 2 },
  detail: { alignItems: "center", gap: 8, paddingBottom: 6 },
  detailAr: { fontFamily: fonts.quran, fontSize: 52, lineHeight: 130, color: gold.bright },
  detailMeaning: { fontFamily: fonts.display, fontSize: 24, color: "#F7F3E8", textAlign: "center" },
  detailCall: { fontFamily: fonts.body, fontSize: 13.5, lineHeight: 20, color: "#CDBEDC", textAlign: "center" },
  navRow: { flexDirection: "row", gap: 10, alignSelf: "stretch", marginTop: 10 },
  navBtn: { flex: 1, height: 48, borderRadius: 14, borderWidth: 1, borderColor: "rgba(201,162,77,0.5)", alignItems: "center", justifyContent: "center" },
  navNext: { backgroundColor: gold.base, borderColor: gold.base },
  navText: { fontFamily: fonts.bodyBold, fontSize: 14, color: "#F7F3E8" },
});
