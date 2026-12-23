// How much of the Quran has been read: the card on the Quran tab, the cells in the
// reader, and the panel where a para, a surah or all of it goes back to 0.
import React, { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { LAST_PAGE, hasRead, paraPages, paraPart, readProgress, surahPages, surahPart } from "../quranRead";
import { markPagesRead, resetQuran, unreadPages } from "../state/logic";
import { JUZ, SURAH_LIST } from "../data/quran";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { t } from "../i18n";
import FitText from "./FitText";
import PressableScale from "./PressableScale";
import Sheet, { SheetList } from "./Sheet";
import Tabs from "./Tabs";
import { CheckIcon, ChevronIcon, ResetIcon } from "./Icons";

// One cell for each page of a para, right to left like the mushaf.
export function PageCells({ read, range: [a, b], here, night }) {
  return (
    <View style={styles.cells} pointerEvents="none">
      {Array.from({ length: b - a + 1 }, (_, i) => (
        <View key={i} style={[styles.cell, { backgroundColor: hasRead(read, a + i) ? gold.base : night ? "#4A2E28" : "#EADBBB" }, a + i === here && { borderWidth: 1.5, borderColor: night ? "#F3D58A" : "#5A1420", height: 11 }]} />
      ))}
    </View>
  );
}

const useTone = (night) => night
  ? { card: "#221012", line: "#4D3320", ink: "#F4E9D3", sub: "#BFA98A", gold: "#E2C26F", track: "#3A2420" }
  : { card: "#FFFBF0", line: "#E2C98E", ink: "#3E0D16", sub: "#6E5A3E", gold: "#8A6A2B", track: "#EEE1C4" };

// The card: the percent, the pages, thirty paras, and the way to the panel.
export function ProgressCard({ read, here, night, onManage, onAgain }) {
  const c = useTone(night);
  const p = useMemo(() => readProgress(read), [read]);
  const words = t("{n} of {m} pages read", { n: p.done, m: p.of });
  return (
    <View style={[styles.card, { backgroundColor: c.card, borderColor: c.line }]}>
      <View style={styles.top}>
        <View style={styles.flex}>
          <Text style={[styles.over, { color: c.gold }]}>{t("Quran progress")}</Text>
          <FitText style={[styles.words, { color: c.ink }]} numberOfLines={1} minimumFontScale={0.7}>{p.complete ? t("Quran complete. MashaAllah!") : words}</FitText>
        </View>
        <Text style={[styles.big, { color: c.gold }]}>{`${p.percent}%`}</Text>
      </View>
      <View style={styles.paras} accessible accessibilityLabel={`${t("Quran progress")} ${p.percent}%. ${words}`}>
        {p.paras.map((f, i) => (
          <View key={i} style={[styles.para, { backgroundColor: c.track }, i === here - 1 && { borderWidth: 1.2, borderColor: c.gold }]}>
            {f > 0 ? <View style={[styles.paraFill, { width: `${Math.max(34, Math.round(f * 100))}%` }]} /> : null}
          </View>
        ))}
      </View>
      <View style={styles.actions}>
        {p.complete ? (
          <PressableScale onPress={onAgain} style={[styles.pill, { backgroundColor: gold.bright, borderColor: gold.bright }]}>
            <Text style={[styles.pillText, { color: "#2A0A10" }]}>{t("Start again")}</Text>
          </PressableScale>
        ) : null}
        <PressableScale onPress={onManage} style={[styles.pill, styles.flex, { borderColor: c.line }]} accessibilityLabel={t("Progress and reset")}>
          <FitText style={[styles.pillText, styles.shrink, { color: c.ink }]} numberOfLines={1} minimumFontScale={0.7}>{t("Progress and reset")}</FitText>
          <ChevronIcon size={16} color={c.gold} />
        </PressableScale>
      </View>
    </View>
  );
}

const ROW = 66;

// Every para and surah with what is read of it: open it, tick it, or clear it.
export function ProgressSheet({ visible, onClose, read, update, onOpen, start = 0 }) {
  const [tab, setTab] = useState("juz");
  const [ask, setAsk] = useState(null); // { title, text, run }
  const all = useMemo(() => readProgress(read), [read]);
  const close = () => { setAsk(null); onClose(); };
  const items = tab === "juz" ? JUZ : SURAH_LIST;
  const pagesOf = tab === "juz" ? paraPages : surahPages;
  const partOf = tab === "juz" ? paraPart : surahPart;
  const askReset = (name, [a, b], n) => setAsk({ title: t("Reset {name}?", { name }), text: t("{n} pages will be counted as not read.", { n }), run: () => update((s) => unreadPages(s, a, b)) });
  const askAll = () => setAsk({ title: t("Reset the whole Quran?"), text: t("All progress goes back to 0 and your place goes to the start."), run: () => update(resetQuran) });
  return (
    <Sheet tone="mushaf" visible={visible} onClose={close} title={t("Quran progress")} subtitle={t("A page counts once you have read it and turned to the next.")} maxHeight={0.9}>
      <View style={styles.sum}>
        <Text style={styles.sumBig}>{`${all.percent}%`}</Text>
        <FitText style={[styles.sumText, styles.flex]} numberOfLines={2} minimumFontScale={0.75}>{t("{n} of {m} pages read", { n: all.done, m: all.of })}</FitText>
        <PressableScale onPress={askAll} disabled={!all.done} style={[styles.resetAll, !all.done && styles.off]} accessibilityLabel={t("Reset the whole Quran?")}>
          <ResetIcon size={15} color="#F3D58A" />
          <FitText style={[styles.resetAllText, styles.shrink]} numberOfLines={1} minimumFontScale={0.6}>{t("Reset")}</FitText>
        </PressableScale>
      </View>
      <Tabs dark value={tab} onChange={(k) => { setTab(k); setAsk(null); }} tabs={[{ key: "juz", label: t("Para") }, { key: "surah", label: t("Surah") }]} style={styles.tabs} />
      <SheetList
        key={tab}
        data={items}
        extraData={read}
        keyExtractor={(x) => `${tab}${x.n}`}
        style={styles.list}
        initialScrollIndex={tab === "juz" ? Math.max(0, Math.min(items.length - 1, start - 1)) : 0}
        getItemLayout={(_, i) => ({ length: ROW, offset: ROW * i, index: i })}
        initialNumToRender={9}
        windowSize={5}
        renderItem={({ item: x }) => {
          const range = pagesOf(x.n);
          const p = partOf(read, x.n);
          const name = tab === "juz" ? `${t("Para {n}", { n: x.n })} · ${x.name}` : x.name;
          const full = p.done === p.of;
          return (
            <View style={styles.row}>
              <PressableScale style={styles.rowMain} onPress={() => { close(); onOpen(firstUnread(read, range)); }}
                accessibilityLabel={`${name}. ${t("{n} of {m} pages read", { n: p.done, m: p.of })}`}>
                <View style={[styles.num, full && { backgroundColor: gold.bright }]}>
                  {full ? <CheckIcon size={16} color="#2A0A10" /> : <Text style={styles.numText}>{x.n}</Text>}
                </View>
                <View style={styles.flex}>
                  <FitText style={styles.name} numberOfLines={1} minimumFontScale={0.65}>{x.name}</FitText>
                  <View style={styles.bar}><View style={[styles.barFill, { width: `${p.done ? Math.max(3, Math.round(p.share * 100)) : 0}%` }]} /></View>
                  <FitText style={styles.meta} numberOfLines={1} minimumFontScale={0.65}>{t("{n} of {m} pages read", { n: p.done, m: p.of })}</FitText>
                </View>
              </PressableScale>
              <PressableScale disabled={full} onPress={() => { setAsk(null); update((s) => markPagesRead(s, range[0], range[1])); }} style={[styles.act, full && styles.off]} accessibilityLabel={`${t("Mark as read")}: ${name}`}>
                <CheckIcon size={18} color="#F3D58A" />
              </PressableScale>
              <PressableScale disabled={!p.done} onPress={() => askReset(name, range, p.done)} style={[styles.act, !p.done && styles.off]} accessibilityLabel={`${t("Reset")}: ${name}`}>
                <ResetIcon size={18} color="#F3D58A" />
              </PressableScale>
            </View>
          );
        }}
      />
      {ask ? (
        <View style={styles.ask} accessibilityLiveRegion="polite">
          <Text style={styles.askTitle}>{ask.title}</Text>
          <Text style={styles.askText}>{ask.text}</Text>
          <View style={styles.askRow}>
            <PressableScale onPress={() => setAsk(null)} style={[styles.askBtn, styles.askGhost]}><Text style={[styles.askBtnText, { color: "#F7EEDB" }]}>{t("Cancel")}</Text></PressableScale>
            <PressableScale onPress={() => { ask.run(); setAsk(null); }} style={styles.askBtn}><Text style={styles.askBtnText}>{t("Reset")}</Text></PressableScale>
          </View>
        </View>
      ) : null}
    </Sheet>
  );
}

// Where to open a para or surah: at its first page not read yet.
export function firstUnread(read, [a, b]) {
  for (let p = a; p <= b; p++) if (!hasRead(read, p)) return p;
  return Math.min(a, LAST_PAGE);
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  shrink: { flexShrink: 1 },
  off: { opacity: 0.3 },
  cells: { flexDirection: "row-reverse", alignItems: "center", gap: 2, height: 12 },
  cell: { flex: 1, height: 7, borderRadius: 2 },
  card: { borderRadius: 20, borderWidth: 1, padding: 14, gap: 10 },
  top: { flexDirection: "row", alignItems: "center", gap: 10 },
  over: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase" },
  words: { fontFamily: fonts.bodyMedium, fontSize: 14, marginTop: 3 },
  big: { fontFamily: fonts.display, fontSize: 32, lineHeight: 38 },
  paras: { flexDirection: "row-reverse", gap: 2.5 },
  para: { flex: 1, height: 11, borderRadius: 3, overflow: "hidden", flexDirection: "row-reverse" },
  paraFill: { height: "100%", backgroundColor: gold.base },
  actions: { flexDirection: "row", gap: 8 },
  pill: { minHeight: 40, borderRadius: 20, borderWidth: 1, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  pillText: { fontFamily: fonts.bodySemi, fontSize: 13.5, textAlign: "center" },
  sum: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 10 },
  sumBig: { fontFamily: fonts.display, fontSize: 32, lineHeight: 38, color: "#F3D58A" },
  sumText: { fontFamily: fonts.bodyMedium, fontSize: 13.5, lineHeight: 18, color: "#F2E3B8" },
  resetAll: { minHeight: 40, maxWidth: "42%", borderRadius: 20, borderWidth: 1, borderColor: "rgba(233,200,119,0.6)", paddingHorizontal: 14, flexDirection: "row", alignItems: "center", gap: 6 },
  resetAllText: { fontFamily: fonts.bodySemi, fontSize: 13, color: "#F2E3B8" },
  tabs: { marginBottom: 10 },
  list: { maxHeight: 460 },
  row: { height: ROW - 6, marginBottom: 6, flexDirection: "row", alignItems: "center", gap: 4, paddingLeft: 10, paddingRight: 4, borderRadius: 16, backgroundColor: "rgba(255,255,255,0.06)" },
  rowMain: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10, height: "100%" },
  num: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, borderColor: "#E9C877", alignItems: "center", justifyContent: "center" },
  numText: { fontFamily: fonts.bodySemi, fontSize: 12, color: "#E9C877", textAlign: "center" },
  name: { fontFamily: fonts.display, fontSize: 16.5, lineHeight: 20, color: "#F7EEDB" },
  bar: { height: 5, borderRadius: 3, marginTop: 3, backgroundColor: "rgba(233,200,119,0.18)", overflow: "hidden", flexDirection: "row-reverse" },
  barFill: { height: 5, borderRadius: 3, backgroundColor: gold.bright },
  meta: { fontFamily: fonts.body, fontSize: 11.5, lineHeight: 15, color: "#D9C6A3", marginTop: 2 },
  act: { width: 42, height: 44, alignItems: "center", justifyContent: "center" },
  ask: { marginTop: 10, padding: 14, borderRadius: 18, borderWidth: 1, borderColor: "#E9C877", backgroundColor: "rgba(0,0,0,0.3)", gap: 4 },
  askTitle: { fontFamily: fonts.display, fontSize: 19, color: "#F7EEDB" },
  askText: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: "#E8D6B0" },
  askRow: { flexDirection: "row", gap: 10, marginTop: 8 },
  askBtn: { flex: 1, minHeight: 44, borderRadius: 22, backgroundColor: gold.bright, alignItems: "center", justifyContent: "center" },
  askGhost: { backgroundColor: "transparent", borderWidth: 1, borderColor: "rgba(233,200,119,0.6)" },
  askBtnText: { fontFamily: fonts.bodyBold, fontSize: 14, color: "#2A0A10", textAlign: "center" },
});
