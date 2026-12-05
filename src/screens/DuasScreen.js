import React from "react";
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useApp } from "../state/AppState";
import { ADHKAR, ADHKAR_SETS } from "../data/adhkar";
import { nameOfTheDay } from "../data/names";
import { fmtLeft, fmtTime, prayerStatus } from "../prayer";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { StarPattern } from "../components/Pattern";
import ScreenHeader from "../components/ScreenHeader";
import PressableScale from "../components/PressableScale";
import { BedIcon, ChevronIcon, ChildIcon, ClockIcon, CompassIcon, NamesIcon, SunriseIcon, SunsetIcon } from "../components/Icons";
import { TAB_BAR_SPACE } from "../components/TabBar";

export default function DuasScreen({ navigation }) {
  const { state, duas: colors, night, now } = useApp();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const w = Math.min(width, 560);
  const status = prayerStatus(state.prayer, now);
  const name = nameOfTheDay(now);
  const hour = now.getHours();
  const eveningFirst = hour >= 15 || hour < 4;

  const done = (set) => {
    const items = ADHKAR[set];
    const n = items.filter((d) => (state.adhkar.counts[`${set}:${d.id}`] || 0) >= d.count).length;
    return `${n} of ${items.length} done today`;
  };

  const sections = [
    { key: "morning", icon: SunriseIcon, title: ADHKAR_SETS.morning.title, sub: done("morning"), go: () => navigation.navigate("Adhkar", { set: "morning" }) },
    { key: "evening", icon: SunsetIcon, title: ADHKAR_SETS.evening.title, sub: done("evening"), go: () => navigation.navigate("Adhkar", { set: "evening" }) },
    { key: "sleep", icon: BedIcon, title: ADHKAR_SETS.sleep.title, sub: "Ayat al-Kursi, 3 Quls, Mulk and more", go: () => navigation.navigate("Adhkar", { set: "sleep" }) },
    { key: "names", icon: NamesIcon, title: "99 Names of Allah", sub: `Today: ${name.name}`, go: () => navigation.navigate("Names") },
    { key: "kids", icon: ChildIcon, title: ADHKAR_SETS.kids.title, sub: `${ADHKAR.kids.length} short duas`, go: () => navigation.navigate("Adhkar", { set: "kids" }) },
    { key: "qibla", icon: CompassIcon, title: "Qibla direction", sub: status ? "Find the Kaaba's direction" : "Needs your location once", go: () => navigation.navigate("Prayer", { focus: "qibla" }) },
  ];
  if (eveningFirst) [sections[0], sections[1]] = [sections[1], sections[0]];

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <StarPattern color={colors.pattern} opacity={colors.patternOpacity} />
      <ScrollView contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE + insets.bottom, alignItems: "center" }} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Duas" sub="Prayer, adhkar and the 99 Names" arabic="أَدْعِيَة" color={colors.band} />
        <View style={{ width: w, paddingHorizontal: 20, gap: 12, marginTop: -24 }}>
          <Animated.View entering={FadeInDown.duration(340)}>
            <PressableScale onPress={() => navigation.navigate("Prayer")} accessibilityLabel={status ? `Next prayer ${status.next.label} at ${fmtTime(status.next.time)}` : "Set up prayer times"} style={[styles.prayer, { backgroundColor: colors.hero }]}>
              <View style={styles.prayerTop}>
                <ClockIcon color={gold.bright} size={22} />
                <Text style={styles.prayerOver}>{status ? "Next prayer" : "Prayer times"}</Text>
                <View style={styles.flex} />
                <ChevronIcon color={gold.soft} size={18} />
              </View>
              {status ? (
                <>
                  <View style={styles.nextRow}>
                    <Text style={styles.nextName}>{status.next.label}</Text>
                    <Text style={styles.nextAr}>{status.next.arabic}</Text>
                  </View>
                  <Text style={[styles.nextTime, { color: colors.heroSub }]}>{fmtTime(status.next.time)} · in {fmtLeft(status.minutesLeft)}</Text>
                  <View style={styles.mini}>
                    {status.today.filter((p) => !p.notPrayer).map((p) => (
                      <View key={p.key} style={[styles.miniCell, p.key === status.next.key && styles.miniOn]}>
                        <Text style={[styles.miniLabel, p.key === status.next.key && { color: "#0B2230" }]}>{p.label}</Text>
                        <Text style={[styles.miniTime, p.key === status.next.key && { color: "#0B2230" }]}>{fmtTime(p.time).replace(/ (AM|PM)/, "")}</Text>
                      </View>
                    ))}
                  </View>
                </>
              ) : (
                <>
                  <Text style={styles.nextName}>Set up in one tap</Text>
                  <Text style={[styles.nextTime, { color: colors.heroSub }]}>Times for your city and the Qibla, worked out on your phone. No internet needed.</Text>
                </>
              )}
            </PressableScale>
          </Animated.View>

          <View style={styles.grid}>
            {sections.map((s, i) => {
              const Icon = s.icon;
              return (
                <Animated.View key={s.key} entering={FadeInDown.delay(50 * (i + 1)).duration(340)} style={styles.cell}>
                  <PressableScale onPress={s.go} accessibilityLabel={`${s.title}. ${s.sub}`} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
                    <View style={[styles.iconWrap, { backgroundColor: colors.iconBg }]}>
                      <Icon color={colors.iconInk} />
                    </View>
                    <Text style={[styles.cardTitle, { color: colors.ink }]} numberOfLines={2}>{s.title}</Text>
                    <View style={styles.flex} />
                    <Text style={[styles.cardSub, { color: colors.sub }]} numberOfLines={2}>{s.sub}</Text>
                  </PressableScale>
                </Animated.View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  prayer: { borderRadius: 24, padding: 16, borderWidth: 1, borderColor: "rgba(201,162,77,0.6)", gap: 4, shadowColor: "#000", shadowOpacity: 0.18, shadowRadius: 14, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
  prayerTop: { flexDirection: "row", alignItems: "center", gap: 8 },
  prayerOver: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase", color: gold.soft },
  nextRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 4 },
  nextName: { fontFamily: fonts.display, fontSize: 28, color: "#F7F3E8" },
  nextAr: { fontFamily: fonts.quran, fontSize: 22, lineHeight: 44, color: gold.base },
  nextTime: { fontFamily: fonts.bodyMedium, fontSize: 13, color: "#CFE0D8" },
  mini: { flexDirection: "row", gap: 6, marginTop: 10 },
  miniCell: { flex: 1, borderRadius: 12, paddingVertical: 6, alignItems: "center", backgroundColor: "rgba(255,255,255,0.07)" },
  miniOn: { backgroundColor: gold.bright },
  miniLabel: { fontFamily: fonts.bodySemi, fontSize: 10.5, color: "#DCCDE8" },
  miniTime: { fontFamily: fonts.bodyBold, fontSize: 12.5, color: "#F7F3E8" },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 12 },
  cell: { width: "48.3%" },
  card: { borderRadius: 22, borderWidth: 1, padding: 14, height: 156, gap: 6 },
  iconWrap: { width: 46, height: 46, borderRadius: 14, alignItems: "center", justifyContent: "center", marginBottom: 2 },
  cardTitle: { fontFamily: fonts.display, fontSize: 18.5, lineHeight: 21 },
  cardSub: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16 },
});
