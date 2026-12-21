// The Home card in Ramadan (and for the three days of Eid). It takes the
// place of the reading card and carries it inside, so Home keeps
// "Your sections" and the streak: the time to iftar or sehri, a tick for
// today's fast and today's juz, the dua of the moment, and Continue reading.
import React, { useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle, Path } from "react-native-svg";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { fmtTime, fmtLeft } from "../prayer";
import { RAMADAN_DUAS } from "../ramadan";
import { shareCard } from "../share";
import PressableScale from "./PressableScale";
import Sheet from "./Sheet";
import { BookIcon, CheckIcon, ChevronIcon, ShareIcon } from "./Icons";
import { t } from "../i18n";
import FitText from "./FitText";

const BG = ["#134A3D", "#0C2F35", "#161A3C"];
const INK = "#F7F3E8";
const SUB = "#BFD3CB";

const NightArt = () => (
  <Svg width={150} height={130} viewBox="0 0 150 130" fill="none" stroke={gold.base} strokeWidth={1.1} strokeOpacity={0.4}>
    <Path d="M104 18a34 34 0 1 0 22 54 28 28 0 1 1-22-54z" />
    <Path d="M70 0v22M63 22h14M60 30h20l3 6v24l-3 6H60l-3-6V36z" />
    <Path d="M70 36v24M62 48h16" />
    {[[30, 30], [140, 104], [18, 92], [128, 10]].map(([x, y]) => (
      <Circle key={`${x}${y}`} cx={x} cy={y} r={1.6} fill={gold.base} fillOpacity={0.6} />
    ))}
  </Svg>
);

function Pill({ on, label, onPress, a11y, h }) {
  return (
    <PressableScale onPress={onPress} accessibilityLabel={a11y} accessibilityState={{ checked: on }} style={[styles.pill, { height: h, borderRadius: h / 2 }, on ? styles.pillOn : styles.pillOff]}>
      <View style={[styles.box, on ? { backgroundColor: "#1D1031", borderColor: "#1D1031" } : { borderColor: gold.soft }]}>
        {on ? <CheckIcon size={11} color={gold.bright} /> : null}
      </View>
      <FitText style={[styles.pillText, { color: on ? "#1D1031" : INK }]} numberOfLines={1}>{label}</FitText>
    </PressableScale>
  );
}

// Continue reading, kept inside the card as a glass strip with a gold line
// showing how far the surah is read.
function Reading({ reading, h }) {
  return (
    <PressableScale onPress={reading.onPress} accessibilityLabel={reading.a11y} style={[styles.reading, { height: h }]}>
      <View style={[styles.readIcon, { width: h - 14, height: h - 14, borderRadius: (h - 14) / 2 }]}>
        <BookIcon color={gold.bright} size={Math.round(h * 0.4)} width={1.6} />
      </View>
      <View style={styles.flex}>
        <Text style={styles.readOver}>{reading.over}</Text>
        <FitText style={styles.readTitle} numberOfLines={1}>{reading.title}</FitText>
      </View>
      <ChevronIcon color={gold.soft} size={18} />
      <View style={styles.readTrack} pointerEvents="none">
        <View style={[styles.readFill, { width: `${Math.max(4, Math.round(reading.pct * 100))}%` }]} />
      </View>
    </PressableScale>
  );
}

function Shell({ h, children, onPress, a11y, cardRef, onShare }) {
  return (
    <View ref={cardRef} collapsable={false} style={[styles.card, { height: h }]}>
      <LinearGradient colors={BG} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={["rgba(233,200,119,0.18)", "rgba(233,200,119,0)"]} start={{ x: 0, y: 0 }} end={{ x: 0.6, y: 0.5 }} style={StyleSheet.absoluteFill} />
      <View style={styles.art} pointerEvents="none"><NightArt /></View>
      <PressableScale onPress={onPress} accessibilityLabel={a11y} style={StyleSheet.absoluteFill} scaleTo={1} />
      {children}
      <PressableScale onPress={onShare} accessibilityLabel={t("Share")} style={styles.share}>
        <ShareIcon size={16} color={gold.soft} />
      </PressableScale>
    </View>
  );
}

export function DuaSheet({ visible, onClose, first }) {
  // The dua asked for, then the iftar (or Qadr) dua.
  const pick = RAMADAN_DUAS[first] ? first : "iftar";
  const list = [RAMADAN_DUAS[pick], pick === "iftar" ? RAMADAN_DUAS.qadr : RAMADAN_DUAS.iftar];
  return (
    <Sheet tone="quran" visible={visible} onClose={onClose} title={t("Duas of Ramadan")} subtitle={t("Say them with a present heart")}>
      {list.map((d, i) => (
        <View key={d.ref} style={[styles.sheetDua, i > 0 && { borderTopWidth: 1, borderTopColor: "rgba(201,162,77,0.3)" }]}>
          <Text style={styles.sheetTitle}>{t(d.title)}</Text>
          <Text style={styles.sheetArabic}>{d.arabic}</Text>
          <Text style={styles.sheetTranslit}>{d.translit}</Text>
          <Text style={styles.sheetMeaning}>{t(d.meaning)}</Text>
          <Text style={styles.sheetRef}>{d.ref}</Text>
        </View>
      ))}
    </Sheet>
  );
}

export function RamadanCard({ r, h, f, reading, onOpen, onFast, onJuz, onCity }) {
  const ref = useRef(null);
  const [dua, setDua] = useState(false);
  const c = r.clock;
  const compact = h < 180;
  const qadr = r.qadrNight;

  let big = t("Ramadan Mubarak");
  let sub = null;
  if (c) {
    if (c.stage === "sehri") big = t("Sehri ends in {time}", { time: fmtLeft(c.minutesLeft) });
    else if (c.stage === "fasting") big = t("Iftar in {time}", { time: fmtLeft(c.minutesLeft) });
    else big = qadr ? (r.oddNight ? t("Laylatul Qadr may be tonight") : t("The last ten nights")) : t("Taraweeh tonight");
    sub = c.stage === "night" ? `${t("Sehri ends")} ${fmtTime(c.sehri)}` : `${t("Sehri")} ${fmtTime(c.sehri)} · ${t("Iftar")} ${fmtTime(c.iftar)}`;
  }
  const share = () =>
    shareCard(ref, `${t("Day {n} of Ramadan", { n: r.day })} 🌙${r.fasting ? ` ${t("I'm fasting today.")}` : ""}${r.paras ? ` ${t("{n}/30 paras read.", { n: r.paras })}` : ""}\n\n${t("Tracking my fasts, paras and duas with Zahra.")}`);

  return (
    <>
      <Shell h={h} cardRef={ref} onPress={onOpen} onShare={share} a11y={`${t("Day {n} of Ramadan", { n: r.day })}. ${big}. ${t("Open Ramadan")}`}>
        <View style={[styles.inner, compact && { paddingVertical: 11 }]} pointerEvents="box-none">
          <View pointerEvents="none">
            <Text style={styles.over}>{`${t("Ramadan")} ${r.day} · ${r.year} ${t("AH")}`}</Text>
            <FitText style={[styles.big, { fontSize: (compact ? 21 : 24) * Math.min(Math.max(f, 0.9), 1) }]} numberOfLines={1}>{big}</FitText>
          </View>
          <View style={styles.subRow} pointerEvents="box-none">
            {sub ? (
              <FitText style={[styles.sub, styles.flex]} numberOfLines={1} pointerEvents="none">{sub}</FitText>
            ) : (
              <PressableScale onPress={onCity} accessibilityLabel={t("Set your city for sehri and iftar times")} style={styles.flex}>
                <FitText style={[styles.sub, { color: gold.soft }]} numberOfLines={1}>{t("Set city for sehri & iftar ›")}</FitText>
              </PressableScale>
            )}
            <PressableScale onPress={() => setDua(true)} accessibilityLabel={qadr ? t("Dua for Laylatul Qadr") : t("Dua at iftar")} style={styles.duaChip}>
              <Text style={styles.duaChipText}>{qadr ? t("Qadr dua") : t("Iftar dua")}</Text>
            </PressableScale>
          </View>
          <View style={styles.pills}>
            <Pill h={compact ? 30 : 34} on={r.fasting} label={t("Fasting today")} onPress={onFast} a11y={t("I'm fasting today")} />
            <Pill h={compact ? 30 : 34} on={r.parasToday > 0} label={t("Quran · {n}/30 paras", { n: r.paras })} onPress={onJuz} a11y={`${t("Quran in Ramadan")}: ${t("Quran · {n}/30 paras", { n: r.paras })}`} />
          </View>
          <Reading reading={reading} h={compact ? 42 : 48} />
        </View>
      </Shell>
      <DuaSheet visible={dua} onClose={() => setDua(false)} first={qadr ? "qadr" : "iftar"} />
    </>
  );
}

// The takbeer split where it naturally pauses, for two calm lines.
const TAKBEER_LINES = (() => {
  const a = RAMADAN_DUAS.takbeer.arabic;
  const i = a.indexOf(" وَاللَّهُ");
  return i > 0 ? [a.slice(0, i), a.slice(i + 1)] : [a];
})();

export function EidCard({ e, h, f, fasted, reading, onOpen }) {
  const ref = useRef(null);
  const [room, setRoom] = useState(0);
  const compact = h < 180;
  const share = () => shareCard(ref, `${t("Eid Mubarak")} 🌙 Taqabbal Allahu minna wa minkum.\n\n${RAMADAN_DUAS.takbeer.arabic}`);
  return (
    <Shell h={h} cardRef={ref} onPress={onOpen} onShare={share} a11y={`${t("Eid Mubarak")}. ${e.day} ${t("Shawwal")}. ${t("Open Ramadan summary")}`}>
      <View style={[styles.inner, compact && { paddingVertical: 11 }]} pointerEvents="box-none">
        <View pointerEvents="none">
          <Text style={styles.over}>{`${e.day} ${t("Shawwal")} ${e.year} · ${t("Eid al-Fitr")}`}</Text>
          <Text style={[styles.big, { fontSize: (compact ? 22 : 26) * Math.min(Math.max(f, 0.9), 1) }]}>{t("Eid Mubarak")}</Text>
          <FitText style={[styles.sub, { marginLeft: 4 }]} numberOfLines={1}>
            {fasted ? t("You fasted {n} of 30 · Six Shawwal fasts next", { n: fasted }) : "Taqabbal Allahu minna wa minkum"}
          </FitText>
        </View>
        {/* The takbeer gets only the room left between the title and the
            reading row: two lines when there is space, else one line that
            shrinks to fit. It never pushes the reading row out of the card. */}
        <View style={styles.flex} pointerEvents="none" onLayout={(ev) => setRoom(ev.nativeEvent.layout.height)}>
          {room > 0 ? (() => {
            const two = room >= 2 * 2.5 * 13;
            const lines = two ? TAKBEER_LINES : [RAMADAN_DUAS.takbeer.arabic];
            const fs = Math.max(11, Math.min(16, room / (2.5 * lines.length)));
            return (
              <View style={{ flex: 1, justifyContent: "center" }}>
                {lines.map((l, i) => (
                  <FitText key={i} style={[styles.takbeer, { fontSize: fs, lineHeight: fs * 2.5 }]} numberOfLines={1} minimumFontScale={0.5}>{l}</FitText>
                ))}
              </View>
            );
          })() : null}
        </View>
        <Reading reading={reading} h={compact ? 42 : 48} />
      </View>
    </Shell>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { borderRadius: 26, borderWidth: 1, borderColor: "rgba(233,200,119,0.65)", overflow: "hidden", shadowColor: "#0A241D", shadowOpacity: 0.35, shadowRadius: 18, shadowOffset: { width: 0, height: 12 }, elevation: 10, backgroundColor: BG[1] },
  art: { position: "absolute", right: -16, top: -10 },
  inner: { flex: 1, paddingHorizontal: 14, paddingTop: 14, paddingBottom: 12, justifyContent: "space-between" },
  over: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 1.2, textTransform: "uppercase", color: gold.bright, marginLeft: 4, marginRight: 44 },
  big: { fontFamily: fonts.displaySemi, color: INK, marginTop: 1, marginRight: 44, marginLeft: 4 },
  subRow: { flexDirection: "row", alignItems: "center", gap: 10, marginLeft: 4 },
  sub: { fontFamily: fonts.body, fontSize: 12.5, color: SUB },
  duaChip: { height: 24, paddingHorizontal: 10, borderRadius: 12, borderWidth: 1, borderColor: "rgba(233,200,119,0.7)", backgroundColor: "rgba(233,200,119,0.12)", justifyContent: "center" },
  duaChipText: { fontFamily: fonts.bodySemi, fontSize: 11, color: gold.bright },
  pills: { flexDirection: "row", gap: 8 },
  pill: { flex: 1, paddingHorizontal: 10, flexDirection: "row", alignItems: "center", gap: 7, borderWidth: 1 },
  pillOff: { borderColor: "rgba(231,211,161,0.45)", backgroundColor: "rgba(255,255,255,0.07)" },
  pillOn: { borderColor: gold.bright, backgroundColor: gold.bright },
  box: { width: 16, height: 16, borderRadius: 5, borderWidth: 1.4, alignItems: "center", justifyContent: "center" },
  pillText: { flex: 1, fontFamily: fonts.bodySemi, fontSize: 12 },
  reading: { flexDirection: "row", alignItems: "center", gap: 10, paddingLeft: 7, paddingRight: 10, borderRadius: 16, borderWidth: 1, borderColor: "rgba(233,200,119,0.35)", backgroundColor: "rgba(247,243,232,0.08)", overflow: "hidden" },
  readIcon: { borderWidth: 1, borderColor: "rgba(233,200,119,0.6)", backgroundColor: "rgba(15,61,51,0.9)", alignItems: "center", justifyContent: "center" },
  readOver: { fontFamily: fonts.bodySemi, fontSize: 9.5, letterSpacing: 1, textTransform: "uppercase", color: gold.soft },
  readTitle: { fontFamily: fonts.displaySemi, fontSize: 16, color: INK, marginTop: 1 },
  readTrack: { position: "absolute", left: 0, right: 0, bottom: 0, height: 2.5, backgroundColor: "rgba(233,200,119,0.15)" },
  readFill: { height: 2.5, backgroundColor: gold.bright },
  takbeer: { fontFamily: fonts.quran, fontSize: 16, lineHeight: 40, color: INK, textAlign: "center", writingDirection: "rtl" },
  share: { position: "absolute", top: 10, right: 10, width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: "rgba(201,162,77,0.55)", backgroundColor: "rgba(0,0,0,0.18)", alignItems: "center", justifyContent: "center" },
  sheetDua: { paddingVertical: 14, gap: 6 },
  sheetTitle: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: gold.bright },
  sheetArabic: { fontFamily: fonts.quran, fontSize: 24, lineHeight: 60, color: INK, textAlign: "right", writingDirection: "rtl" },
  sheetTranslit: { fontFamily: fonts.body, fontSize: 13, fontStyle: "italic", color: "#E7E1D0" },
  sheetMeaning: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: SUB },
  sheetRef: { fontFamily: fonts.bodySemi, fontSize: 12, color: gold.soft },
});
