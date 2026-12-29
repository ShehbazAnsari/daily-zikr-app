// How much of the Quran has been read: the card on the Quran tab, the cells in the
// reader, and the panel where a para, a surah or all of it goes back to 0.
import React, { useMemo, useState } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Text from "./Text";
import Svg, { Circle } from "react-native-svg";
import { LinearGradient } from "expo-linear-gradient";
import Lux from "./Lux";
import ParaFlower from "./ParaFlower";
import { LAST_PAGE, hasRead, paraPages, paraPart, readProgress, surahPages, surahPart } from "../quranRead";
import { markPagesRead, resetQuran, unreadPages } from "../state/logic";
import { JUZ, SURAH_LIST } from "../data/quran";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { t } from "../i18n";
import { paraLabel, surahLabel } from "../i18n/names";
import FitText from "./FitText";
import PressableScale from "./PressableScale";
import Sheet, { SheetList } from "./Sheet";
import Tabs from "./Tabs";
import { CheckIcon, ResetIcon } from "./Icons";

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
  ? { from: "#2E1417", to: "#1A0A0C", line: "#5A3E26", frame: "rgba(233,200,119,0.28)", ink: "#F4E9D3", sub: "#CDB892", gold: "#E9C877" }
  : { from: "#FFFDF6", to: "#F7E7C2", line: "#E2C98E", frame: "rgba(184,137,62,0.4)", ink: "#3E0D16", sub: "#6E5A3E", gold: "#8A6A2B" };

// The card: the flower of thirty paras, what is read in words, and the way to the panel.
export function ProgressCard({ read, here, night, onManage, onAgain }) {
  const c = useTone(night);
  const { width } = useWindowDimensions();
  const p = useMemo(() => readProgress(read), [read]);
  const words = t("{n} of {m} pages read", { n: p.done, m: p.of });
  return (
    <View style={[styles.card, { borderColor: c.line }]}>
      <Lux from={c.from} to={c.to} frame={c.frame} radius={24} />
      <View accessible accessibilityLabel={`${t("Quran progress")} ${p.percent}%. ${words}`}>
        <ParaFlower paras={p.paras} percent={p.percent} here={here} size={width < 350 ? 116 : 138} night={night} />
      </View>
      <View style={styles.side}>
        <FitText style={[styles.head, { color: c.ink }]} numberOfLines={2} minimumFontScale={0.6}>{p.complete ? t("Quran complete. MashaAllah!") : t("Quran progress")}</FitText>
        <View style={styles.rule}><View style={[styles.gem, { backgroundColor: c.gold }]} /><View style={[styles.ruleLine, { backgroundColor: c.gold }]} /></View>
        <FitText style={[styles.words, { color: c.sub }]} numberOfLines={2} minimumFontScale={0.75}>{words}</FitText>
        <FitText style={[styles.words, { color: c.gold }]} numberOfLines={1} minimumFontScale={0.7}>{`${p.paras.filter((f) => f === 1).length} / 30 ${t("paras")}`}</FitText>
        {p.complete ? (
          <PressableScale onPress={onAgain} style={styles.pill}>
            <LinearGradient colors={["#F8E3A6", "#D2A851"]} style={StyleSheet.absoluteFill} />
            <FitText style={[styles.pillText, styles.shrink]} numberOfLines={1} minimumFontScale={0.6}>{t("Start again")}</FitText>
          </PressableScale>
        ) : null}
        <PressableScale onPress={onManage} style={[styles.pill, p.complete && { borderWidth: 1, borderColor: c.line }]} accessibilityLabel={t("Progress and reset")}>
          {p.complete ? null : <LinearGradient colors={["#F8E3A6", "#D2A851"]} style={StyleSheet.absoluteFill} />}
          <FitText style={[styles.pillText, styles.shrink, p.complete && { color: c.ink }]} numberOfLines={2} minimumFontScale={0.7}>{t("Progress and reset")}</FitText>
        </PressableScale>
      </View>
    </View>
  );
}

// A para's or surah's number, with a gold ring that closes as it is read.
function RingBadge({ n, share }) {
  const r = 18.5;
  const len = 2 * Math.PI * r;
  const full = share >= 1;
  return (
    <View style={styles.badge}>
      <Svg width={42} height={42} style={StyleSheet.absoluteFill}>
        <Circle cx={21} cy={21} r={r} fill={full ? "#E9C877" : "rgba(233,200,119,0.08)"} stroke="rgba(233,200,119,0.28)" strokeWidth={3} />
        {share > 0 ? <Circle cx={21} cy={21} r={r} fill="none" stroke="#F3D58A" strokeWidth={3} strokeLinecap="round" strokeDasharray={`${len * Math.max(0.04, share)} ${len}`} transform="rotate(-90 21 21)" /> : null}
      </Svg>
      {full ? <View><CheckIcon size={18} color="#2A0A10" /></View> : <Text style={styles.numText}>{n}</Text>}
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
        <ParaFlower paras={all.paras} percent={all.percent} here={start} size={112} night />
        <View style={styles.side}>
          <FitText style={styles.sumText} numberOfLines={2} minimumFontScale={0.75}>{t("{n} of {m} pages read", { n: all.done, m: all.of })}</FitText>
          <FitText style={[styles.sumText, { color: "#E9C877" }]} numberOfLines={1} minimumFontScale={0.7}>{`${all.paras.filter((f) => f === 1).length} / 30 ${t("paras")}`}</FitText>
          <PressableScale onPress={askAll} disabled={!all.done} style={[styles.resetAll, !all.done && styles.off]} accessibilityLabel={t("Reset the whole Quran?")}>
            <ResetIcon size={15} color="#F3D58A" />
            <FitText style={[styles.resetAllText, styles.shrink]} numberOfLines={1} minimumFontScale={0.6}>{t("Reset")}</FitText>
          </PressableScale>
        </View>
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
          const name = tab === "juz" ? `${t("Para {n}", { n: x.n })} · ${paraLabel(x.n)}` : surahLabel(x.n);
          const full = p.done === p.of;
          return (
            <View style={styles.row}>
              <PressableScale style={styles.rowMain} onPress={() => { close(); onOpen(firstUnread(read, range)); }}
                accessibilityLabel={`${name}. ${t("{n} of {m} pages read", { n: p.done, m: p.of })}`}>
                <RingBadge n={x.n} share={p.share} />
                <View style={styles.flex}>
                  <FitText style={styles.name} numberOfLines={1} minimumFontScale={0.65}>{tab === "juz" ? paraLabel(x.n) : surahLabel(x.n)}</FitText>
                  <FitText style={styles.meta} numberOfLines={1} minimumFontScale={0.65}>{t("{n} of {m} pages read", { n: p.done, m: p.of })}</FitText>
                </View>
              </PressableScale>
              <PressableScale hitSlop={4} disabled={full} onPress={() => { setAsk(null); update((s) => markPagesRead(s, range[0], range[1])); }} style={[styles.act, full && styles.off]} accessibilityLabel={`${t("Mark as read")}: ${name}`}>
                <CheckIcon size={16} color="#F3D58A" />
              </PressableScale>
              <PressableScale hitSlop={4} disabled={!p.done} onPress={() => askReset(name, range, p.done)} style={[styles.act, !p.done && styles.off]} accessibilityLabel={`${t("Reset")}: ${name}`}>
                <ResetIcon size={16} color="#F3D58A" />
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
  card: { borderRadius: 24, borderWidth: 1.2, overflow: "hidden", padding: 14, flexDirection: "row", alignItems: "center", gap: 14 },
  side: { flex: 1, alignItems: "flex-start", gap: 5 },
  head: { fontFamily: fonts.display, fontSize: 21, lineHeight: 26, textAlign: "left" },
  rule: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "stretch" },
  ruleLine: { flex: 1, height: 1, opacity: 0.35 },
  gem: { width: 6, height: 6, transform: [{ rotate: "45deg" }] },
  words: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 18, textAlign: "left" },
  pill: { alignSelf: "stretch", minHeight: 42, paddingVertical: 5, marginTop: 4, borderRadius: 20, overflow: "hidden", paddingHorizontal: 12, flexDirection: "row", alignItems: "center", justifyContent: "center" },
  pillText: { fontFamily: fonts.bodyBold, fontSize: 13, lineHeight: 16, color: "#2A0A10", textAlign: "center" },
  sum: { flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 12 },
  sumText: { fontFamily: fonts.bodyMedium, fontSize: 14, lineHeight: 19, color: "#F2E3B8", textAlign: "left" },
  resetAll: { minHeight: 38, marginTop: 3, borderRadius: 19, borderWidth: 1, borderColor: "rgba(233,200,119,0.6)", backgroundColor: "rgba(233,200,119,0.08)", paddingHorizontal: 16, flexDirection: "row", alignItems: "center", gap: 6 },
  resetAllText: { fontFamily: fonts.bodySemi, fontSize: 13, color: "#F2E3B8" },
  badge: { width: 42, height: 42, alignItems: "center", justifyContent: "center" },
  act: { width: 38, height: 38, marginLeft: 4, borderRadius: 19, borderWidth: 1, borderColor: "rgba(233,200,119,0.4)", backgroundColor: "rgba(233,200,119,0.07)", alignItems: "center", justifyContent: "center" },
  tabs: { marginBottom: 10 },
  list: { maxHeight: 460 },
  row: { height: ROW - 6, marginBottom: 6, flexDirection: "row", alignItems: "center", gap: 4, paddingLeft: 10, paddingRight: 8, borderRadius: 18, borderWidth: 1, borderColor: "rgba(233,200,119,0.16)", backgroundColor: "rgba(255,255,255,0.05)" },
  rowMain: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10, height: "100%" },
  numText: { fontFamily: fonts.bodySemi, fontSize: 12, color: "#E9C877", textAlign: "center" },
  name: { fontFamily: fonts.display, fontSize: 16.5, lineHeight: 20, color: "#F7EEDB" },
  meta: { fontFamily: fonts.body, fontSize: 11.5, lineHeight: 15, color: "#D9C6A3", marginTop: 2 },
  ask: { marginTop: 10, padding: 14, borderRadius: 18, borderWidth: 1, borderColor: "#E9C877", backgroundColor: "rgba(0,0,0,0.3)", gap: 4 },
  askTitle: { fontFamily: fonts.display, fontSize: 19, color: "#F7EEDB" },
  askText: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: "#E8D6B0" },
  askRow: { flexDirection: "row", gap: 10, marginTop: 8 },
  askBtn: { flex: 1, minHeight: 44, borderRadius: 22, backgroundColor: gold.bright, alignItems: "center", justifyContent: "center" },
  askGhost: { backgroundColor: "transparent", borderWidth: 1, borderColor: "rgba(233,200,119,0.6)" },
  askBtnText: { fontFamily: fonts.bodyBold, fontSize: 14, color: "#2A0A10", textAlign: "center" },
});
