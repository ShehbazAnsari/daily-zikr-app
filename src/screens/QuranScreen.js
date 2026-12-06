import React, { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useApp } from "../state/AppState";
import { DAILY_IDS, MOTHER_IDS, SURAHS } from "../data/surahs";
import { fonts } from "../theme/fonts";
import { gold, surahColors } from "../theme/colors";
import { HeaderBand, StarPattern } from "../components/Pattern";
import PressableScale from "../components/PressableScale";
import { TAB_BAR_SPACE } from "../components/TabBar";
import Sheet from "../components/Sheet";
import { JUZ, SURAH_LIST } from "../data/quran";

const MAX_W = 560;

export default function QuranScreen({ navigation }) {
  const { state, colors, night } = useApp();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const w = Math.min(width, MAX_W);
  const bandH = 140 + insets.top;

  const [part, setPart] = useState("selected");
  const [list, setList] = useState("surah");
  const [query, setQuery] = useState("");
  const [soon, setSoon] = useState(null);
  const q = query.trim().toLowerCase();
  const surahs = useMemo(
    () => (q ? SURAH_LIST.filter((x) => x.name.toLowerCase().replace(/[-']/g, "").includes(q.replace(/[-']/g, "")) || String(x.n) === q || x.meaning.toLowerCase().includes(q)) : SURAH_LIST),
    [q]
  );

  const today = state.habit.date === state.today.date;
  const mins = today ? Math.floor(state.habit.seconds / 60) : 0;
  const todayH = today ? state.habit.hasanat : 0;

  const row = (id, i) => {
    const s = SURAHS[id];
    const sc = surahColors[id][night ? "night" : "day"];
    const saved = state.pages[id];
    const total = s.pages.length;
    const meta = `${s.note} · ${total} ${total === 1 ? "page" : "pages"}`;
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
            <View style={styles.progRow}>
              <View style={[styles.prog, { backgroundColor: sc.accent + "26" }]}>
                <View style={[styles.progFill, { width: `${Math.round(((saved + 1) / total) * 100)}%`, backgroundColor: sc.accent }]} />
              </View>
              <Text style={[styles.progText, { color: sc.accent }]}>{saved + 1}/{total}</Text>
            </View>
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
            <Text style={styles.titleAr}>اَلْقُرْاٰنُ الْكَرِيْمُ</Text>
          </View>
        </View>
        <View style={{ width: w, paddingHorizontal: 20, gap: 10, marginTop: 8 }}>
          <View style={[styles.stats, { backgroundColor: colors.card, borderColor: colors.cardBorder }]} accessible accessibilityLabel={`Today: ${mins} minutes read, about ${fmtNum(todayH)} hasanat. ${fmtNum(state.hasanatTotal)} in all.`}>
            <Stat value={`${mins}m`} label="read today" colors={colors} />
            <View style={[styles.statRule, { backgroundColor: colors.rule }]} />
            <Stat value={`≈${fmtNum(todayH)}`} label="hasanat today" colors={colors} />
            <View style={[styles.statRule, { backgroundColor: colors.rule }]} />
            <Stat value={fmtNum(state.hasanatTotal)} label="in all" colors={colors} />
          </View>
          <Segment
            value={part}
            onChange={setPart}
            options={[["selected", "Selected surahs"], ["full", "Full Quran"]]}
            colors={colors}
            night={night}
          />
          {part === "selected" ? (
            <>
              <Text style={[styles.group, { color: colors.goldText }]}>Daily</Text>
              {DAILY_IDS.map(row)}
              <Text style={[styles.group, { color: colors.goldText, marginTop: 10 }]}>For expecting mothers</Text>
              {MOTHER_IDS.map((id, i) => row(id, i + 2))}
            </>
          ) : (
            <>
              <View style={[styles.soonCard, { borderColor: gold.base + "88", backgroundColor: night ? "#123A31" : "#0F3D33" }]}>
                <Text style={styles.soonOver}>Coming soon</Text>
                <Text style={styles.soonTitle}>The full Quran, in the same script</Text>
                <Text style={styles.soonBody}>
                  All 114 surahs with their own bookmarks, “continue where you stopped” and khatam progress. The pages are being prepared.
                </Text>
              </View>
              <Segment value={list} onChange={setList} options={[["surah", "Surah"], ["juz", "Juz (Para)"]]} colors={colors} night={night} small />
              {list === "surah" ? (
                <>
                  <TextInput
                    value={query}
                    onChangeText={(t) => setQuery(t.slice(0, 30))}
                    placeholder="Search by name, meaning or number"
                    placeholderTextColor={colors.sub}
                    style={[styles.search, { color: colors.ink, borderColor: colors.cardBorder, backgroundColor: colors.card }]}
                    accessibilityLabel="Search surahs"
                    autoCorrect={false}
                  />
                  {surahs.map((x) => (
                    <PressableScale
                      key={x.n}
                      onPress={() => setSoon({ title: x.name, sub: `${x.meaning} · ${x.ayahs} ayahs · ${x.place}` })}
                      accessibilityLabel={`${x.n}. ${x.name}, ${x.meaning}, ${x.ayahs} ayahs, ${x.place}`}
                      style={[styles.qRow, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}
                    >
                      <View style={[styles.num, { borderColor: gold.base }]}>
                        <Text style={[styles.numText, { color: colors.goldText }]}>{x.n}</Text>
                      </View>
                      <View style={styles.flex}>
                        <Text style={[styles.qName, { color: colors.ink }]}>{x.name}</Text>
                        <Text style={[styles.meta, { color: colors.sub }]}>{`${x.meaning} · ${x.ayahs} ayahs · ${x.place}`}</Text>
                      </View>
                      <Text style={[styles.qArabic, { color: colors.goldText }]}>{x.arabic}</Text>
                    </PressableScale>
                  ))}
                  {surahs.length === 0 ? <Text style={[styles.meta, { color: colors.sub, textAlign: "center" }]}>No surah matches “{query}”.</Text> : null}
                </>
              ) : (
                JUZ.map((j) => (
                  <PressableScale
                    key={j.n}
                    onPress={() => setSoon({ title: `Juz ${j.n} · ${j.name}`, sub: `Starts at ${SURAH_LIST[j.surah - 1].name} ${j.surah}:${j.ayah}` })}
                    accessibilityLabel={`Juz ${j.n}, ${j.name}, starts at ${SURAH_LIST[j.surah - 1].name} ${j.surah}:${j.ayah}`}
                    style={[styles.qRow, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}
                  >
                    <View style={[styles.num, { borderColor: gold.base }]}>
                      <Text style={[styles.numText, { color: colors.goldText }]}>{j.n}</Text>
                    </View>
                    <View style={styles.flex}>
                      <Text style={[styles.qName, { color: colors.ink }]}>{j.name}</Text>
                      <Text style={[styles.meta, { color: colors.sub }]}>{`From ${SURAH_LIST[j.surah - 1].name} ${j.surah}:${j.ayah}`}</Text>
                    </View>
                  </PressableScale>
                ))
              )}
            </>
          )}
        </View>
      </ScrollView>
      <Sheet tone="quran" visible={!!soon} onClose={() => setSoon(null)} title={soon ? soon.title : ""} subtitle={soon ? soon.sub : ""}>
        <Text style={styles.sheetText}>
          The full Quran pages are being added in the same script as the selected surahs. This will open here soon, in sha Allah.
        </Text>
        <PressableScale onPress={() => setSoon(null)} style={styles.sheetBtn} accessibilityLabel="OK">
          <Text style={styles.sheetBtnText}>OK</Text>
        </PressableScale>
      </Sheet>
    </View>
  );
}

const fmtNum = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e4 ? `${Math.round(n / 1e3)}k` : n.toLocaleString("en-US"));

function Stat({ value, label, colors }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, { color: colors.ink }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.sub }]}>{label}</Text>
    </View>
  );
}

function Segment({ value, onChange, options, colors, night, small }) {
  return (
    <View style={[styles.segment, { backgroundColor: colors.track }, small && { alignSelf: "stretch" }]} accessibilityRole="tablist">
      {options.map(([k, label]) => (
        <PressableScale
          key={k}
          onPress={() => onChange(k)}
          accessibilityRole="tab"
          accessibilityState={{ selected: value === k }}
          style={[styles.segBtn, small && { minHeight: 36 }, value === k && { backgroundColor: night ? "#2F6656" : "#0F3D33" }]}
        >
          <Text style={[styles.segText, { color: value === k ? "#F2E3B8" : colors.sub }]}>{label}</Text>
        </PressableScale>
      ))}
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
  stats: { flexDirection: "row", alignItems: "center", borderRadius: 20, borderWidth: 1, paddingVertical: 12, paddingHorizontal: 8 },
  stat: { flex: 1, alignItems: "center" },
  statValue: { fontFamily: fonts.display, fontSize: 22 },
  statLabel: { fontFamily: fonts.body, fontSize: 11 },
  statRule: { width: 1, height: 30 },
  progRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 },
  prog: { flex: 1, height: 5, borderRadius: 3, overflow: "hidden", flexDirection: "row-reverse" },
  progFill: { height: "100%", borderRadius: 3 },
  progText: { fontFamily: fonts.bodySemi, fontSize: 11, minWidth: 34, textAlign: "right" },
  segment: { flexDirection: "row", padding: 4, borderRadius: 16, gap: 4 },
  segBtn: { flex: 1, minHeight: 42, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  segText: { fontFamily: fonts.bodySemi, fontSize: 13 },
  soonCard: { borderRadius: 22, borderWidth: 1, padding: 18, gap: 6 },
  soonOver: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase", color: gold.soft },
  soonTitle: { fontFamily: fonts.display, fontSize: 24, color: "#F7F3E8" },
  soonBody: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: "#CFE0D8" },
  search: { height: 46, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, fontFamily: fonts.bodyMedium, fontSize: 14 },
  qRow: { minHeight: 64, borderRadius: 18, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10, flexDirection: "row", alignItems: "center", gap: 12 },
  num: { width: 38, height: 38, borderRadius: 12, borderWidth: 1, alignItems: "center", justifyContent: "center", transform: [{ rotate: "45deg" }] },
  numText: { fontFamily: fonts.bodyBold, fontSize: 13, transform: [{ rotate: "-45deg" }] },
  qName: { fontFamily: fonts.display, fontSize: 18 },
  qArabic: { fontFamily: fonts.quran, fontSize: 19, lineHeight: 38 },
  sheetText: { fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: "#DCEBE5", marginBottom: 14 },
  sheetBtn: { height: 48, borderRadius: 16, backgroundColor: gold.base, alignItems: "center", justifyContent: "center", marginBottom: 6 },
  sheetBtnText: { fontFamily: fonts.bodyBold, fontSize: 15, color: "#0B2230" },
});
