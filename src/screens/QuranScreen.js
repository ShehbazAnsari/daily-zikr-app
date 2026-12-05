import React from "react";
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useApp } from "../state/AppState";
import { DAILY_IDS, MOTHER_IDS, SURAHS } from "../data/surahs";
import { fonts } from "../theme/fonts";
import { gold, surahColors } from "../theme/colors";
import { HeaderBand, StarPattern } from "../components/Pattern";
import PressableScale from "../components/PressableScale";
import { TAB_BAR_SPACE } from "../components/TabBar";

const MAX_W = 560;

export default function QuranScreen({ navigation }) {
  const { state, colors, night } = useApp();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const w = Math.min(width, MAX_W);
  const bandH = 140 + insets.top;

  const row = (id, i) => {
    const s = SURAHS[id];
    const sc = surahColors[id][night ? "night" : "day"];
    const saved = state.pages[id];
    const total = s.pages.length;
    const meta = `${s.note} · ${total} ${total === 1 ? "page" : "pages"}${saved > 0 ? ` · on page ${saved + 1}` : ""}`;
    return (
      <Animated.View key={id} entering={FadeInDown.delay(40 * i).duration(340)}>
        <PressableScale
          onPress={() => navigation.navigate("Reader", { surah: id })}
          accessibilityLabel={`${s.name}. ${meta}`}
          style={[styles.row, { backgroundColor: colors.card, borderColor: sc.accent + (night ? "88" : "66") }]}
        >
          <View style={[styles.badge, { backgroundColor: sc.tint, borderColor: sc.accent }]}>
            <Text style={[styles.badgeText, { color: sc.accent }]}>{s.number}</Text>
          </View>
          <View style={styles.flex}>
            <Text style={[styles.name, { color: colors.ink }]}>{s.name}</Text>
            <Text style={[styles.meta, { color: colors.sub }]} numberOfLines={2}>{meta}</Text>
          </View>
          <Text style={[styles.arabic, { color: sc.accent }]}>{s.arabic}</Text>
        </PressableScale>
      </Animated.View>
    );
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <StarPattern color={colors.pattern} opacity={colors.patternOpacity} />
      <ScrollView contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE + insets.bottom, alignItems: "center" }} showsVerticalScrollIndicator={false}>
        <View style={{ width, height: bandH }}>
          <HeaderBand width={width} height={bandH} color={colors.band} />
          <View style={[styles.header, { paddingTop: insets.top + 18, width: w, alignSelf: "center" }]}>
            <Text style={styles.title} accessibilityRole="header">Quran</Text>
            <Text style={styles.titleAr}>ٱلْقُرْءَانُ ٱلْكَرِيمُ</Text>
          </View>
        </View>
        <View style={{ width: w, paddingHorizontal: 20, gap: 10, marginTop: 8 }}>
          <Text style={[styles.group, { color: colors.goldText }]}>Daily</Text>
          {DAILY_IDS.map(row)}
          <Text style={[styles.group, { color: colors.goldText, marginTop: 10 }]}>For expecting mothers</Text>
          {MOTHER_IDS.map((id, i) => row(id, i + 2))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { paddingHorizontal: 20, flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" },
  title: { fontFamily: fonts.display, fontSize: 34, color: "#F7F3E8" },
  titleAr: { fontFamily: fonts.quran, fontSize: 24, lineHeight: 46, color: gold.base },
  group: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase" },
  row: { minHeight: 76, borderRadius: 20, borderWidth: 1.2, paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 14 },
  badge: { width: 46, height: 46, borderRadius: 14, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  badgeText: { fontFamily: fonts.quran, fontSize: 17, lineHeight: 30 },
  name: { fontFamily: fonts.display, fontSize: 19 },
  meta: { fontFamily: fonts.body, fontSize: 12, marginTop: 2 },
  arabic: { fontFamily: fonts.quran, fontSize: 21, lineHeight: 40 },
});
