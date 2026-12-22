import React, { useMemo, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import Sheet, { SheetList } from "./Sheet";
import FitText from "./FitText";
import PressableScale from "./PressableScale";
import { JUZ, SURAH_LIST } from "../data/quran";
import { JUZ_START, SURAH_START, juzAt, pageNo, surahsOn } from "../data/mushaf";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { t } from "../i18n";

const ROW_H = 58;

// Jump to any surah or para of the full Quran. A long list, so it is a
// virtualised list with fixed rows: it opens at once and scrolls smoothly.
export default function QuranIndex({ mode, onClose, onPick, current = 0 }) {
  const [tab, setTab] = useState(mode || "surah");
  const [query, setQuery] = useState("");
  const shown = mode ? tab : null;
  React.useEffect(() => {
    if (mode) {
      setTab(mode);
      setQuery("");
    }
  }, [mode]);

  const q = query.trim().toLowerCase().replace(/[-']/g, "");
  const surahs = useMemo(
    () => (q ? SURAH_LIST.filter((x) => x.name.toLowerCase().replace(/[-']/g, "").includes(q) || String(x.n) === q || t(x.meaning).toLowerCase().includes(q)) : SURAH_LIST),
    [q]
  );
  const here = surahsOn(current);
  const hereJuz = juzAt(current);
  const items = shown === "juz" ? JUZ : surahs;
  const startIndex = shown === "juz" ? hereJuz - 1 : q ? 0 : Math.max(0, here[0] - 1);

  return (
    <Sheet tone="mushaf" visible={!!mode} onClose={onClose} title={t("Go to")} subtitle={t("Quran Majeed")} maxHeight={0.9}>
      <View style={styles.tabs}>
        {[["surah", t("Surah")], ["juz", t("Juz (Para)")]].map(([k, label]) => (
          <PressableScale key={k} accessibilityRole="tab" accessibilityState={{ selected: tab === k }} onPress={() => setTab(k)} style={[styles.tab, tab === k && styles.tabOn]}>
            <Text style={[styles.tabText, { color: tab === k ? "#2A0A10" : "#F2E3B8" }]}>{label}</Text>
          </PressableScale>
        ))}
      </View>
      {shown === "surah" ? (
        <TextInput
          value={query}
          onChangeText={(v) => setQuery(v.slice(0, 30))}
          placeholder={t("Search by name, meaning or number")}
          placeholderTextColor="#C9B48E"
          style={styles.search}
          accessibilityLabel={t("Search surahs")}
          autoCorrect={false}
        />
      ) : null}
      {shown ? (
        <SheetList
          key={shown}
          data={items}
          keyExtractor={(x) => `${shown}${x.n}`}
          style={styles.list}
          initialScrollIndex={Math.min(startIndex, Math.max(0, items.length - 1))}
          getItemLayout={(_, i) => ({ length: ROW_H, offset: ROW_H * i, index: i })}
          initialNumToRender={14}
          windowSize={7}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item: x }) => {
            const page = shown === "juz" ? JUZ_START[x.n - 1] : SURAH_START[x.n - 1];
            const on = shown === "juz" ? x.n === hereJuz : here.includes(x.n);
            const name = shown === "juz" ? x.name : x.name;
            const meta = shown === "juz"
              ? t("From {name}", { name: `${SURAH_LIST[x.surah - 1].name} ${x.surah}:${x.ayah}` })
              : `${t(x.meaning)} · ${t("{n} ayahs", { n: x.ayahs })}`;
            return (
              <PressableScale
                haptic
                onPress={() => onPick(page)}
                accessibilityLabel={`${shown === "juz" ? t("Juz {n}", { n: x.n }) : x.n}. ${name}. ${meta}. ${t("Page {n}", { n: pageNo(page) })}`}
                style={[styles.row, on && styles.rowOn]}
              >
                <View style={[styles.num, on && { backgroundColor: gold.base }]}>
                  <Text style={[styles.numText, on && { color: "#2A0A10" }]}>{x.n}</Text>
                </View>
                <View style={styles.flex}>
                  <FitText style={styles.name} numberOfLines={1}>{name}</FitText>
                  <FitText style={styles.meta} numberOfLines={1}>{meta}</FitText>
                </View>
                {shown === "surah" ? <Text style={styles.ar}>{x.arabic}</Text> : null}
                <Text style={styles.page}>{pageNo(page)}</Text>
              </PressableScale>
            );
          }}
          ListEmptyComponent={<Text style={[styles.meta, { textAlign: "center", marginTop: 20 }]}>{t("No surah matches “{q}”.", { q: query })}</Text>}
        />
      ) : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tabs: { flexDirection: "row", gap: 8, marginBottom: 10 },
  tab: { flex: 1, minHeight: 38, borderRadius: 19, borderWidth: 1, borderColor: "rgba(233,200,119,0.55)", alignItems: "center", justifyContent: "center", paddingHorizontal: 6 },
  tabOn: { backgroundColor: "#E9C877", borderColor: "#E9C877" },
  tabText: { fontFamily: fonts.bodySemi, fontSize: 13.5, textAlign: "center" },
  search: { height: 42, borderRadius: 14, borderWidth: 1, borderColor: "rgba(233,200,119,0.45)", paddingHorizontal: 14, color: "#F7EEDB", fontFamily: fonts.body, fontSize: 16, marginBottom: 8, backgroundColor: "rgba(0,0,0,0.18)" },
  list: { maxHeight: 520 },
  row: { height: ROW_H - 6, marginBottom: 6, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 12, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.06)" },
  rowOn: { backgroundColor: "rgba(233,200,119,0.16)", borderWidth: 1, borderColor: "rgba(233,200,119,0.55)" },
  num: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, borderColor: "#E9C877", alignItems: "center", justifyContent: "center" },
  numText: { fontFamily: fonts.bodySemi, fontSize: 12, color: "#E9C877", textAlign: "center" },
  name: { fontFamily: fonts.display, fontSize: 17, color: "#F7EEDB" },
  meta: { fontFamily: fonts.body, fontSize: 11.5, color: "#D9C6A3" },
  ar: { fontFamily: fonts.quran, fontSize: 18, color: "#E9C877", lineHeight: 45 },
  page: { fontFamily: fonts.bodySemi, fontSize: 12, color: "#E9C877", minWidth: 28, textAlign: "right" },
});
