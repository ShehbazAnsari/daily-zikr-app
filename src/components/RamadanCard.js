// The Home card in Ramadan (and for the three days of Eid). It takes the
// place of the reading card and carries it inside, so Home keeps
// "Your sections" and the streak: the time to iftar or sehri, a tick for
// today's fast and today's juz, the dua of the moment, and Continue reading.
import React, { useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import Text from "./Text";
import { Image } from "expo-image";
import { CARD_PHOTO } from "../data/photos";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { fmtAt, fmtLeft } from "../prayer";
import { RAMADAN_DUAS } from "../ramadan";
import { shareCard } from "../share";
import PressableScale from "./PressableScale";
import PressableStill from "./PressableStill";
import Sheet from "./Sheet";
import { BookIcon, CheckIcon, ChevronIcon, ShareIcon } from "./Icons";
import { t } from "../i18n";
import { refLabel } from "../i18n/names";
import FitText from "./FitText";

const INK = "#F7F3E8"; // on the duas sheet
const SUB = "#BFD3CB";

// Each card has its own look by day and at night, in the colours of its photo.
const DARK = { ink: "#FBF4E4", over: "#F0D386", sub: "#D3DED8", line: "rgba(233,200,119,0.45)", glass: "rgba(255,255,255,0.09)", chip: "rgba(8,28,30,0.72)", on: gold.bright, onInk: "#12241F", tick: "#12241F", tickInk: gold.bright, icon: "rgba(0,0,0,0.28)", iconInk: gold.bright, track: "rgba(233,200,119,0.18)", border: "rgba(233,200,119,0.65)" };
const LIGHT = { ink: "#17332B", over: "#84631C", sub: "#5F5A45", line: "rgba(176,133,46,0.5)", glass: "rgba(255,255,255,0.72)", chip: "rgba(255,252,243,0.9)", on: "#0F3D33", onInk: "#F6E7BD", tick: gold.bright, tickInk: "#0F3D33", icon: "#0F3D33", iconInk: gold.bright, track: "rgba(176,133,46,0.2)", border: "#DDBF78" };
const LOOK = {
  ramadan: {
    day: { ...LIGHT, bg: "#FBF3E1" },
    night: { ...DARK, bg: "#0C3034" },
  },
  eid: {
    day: { ...LIGHT, bg: "#F8F6E9" },
    night: { ...DARK, sub: "#E2D3EA", chip: "rgba(34,16,58,0.75)", onInk: "#2A1540", bg: "#45224F" },
  },
};

// The three buttons share the row by the length of their words.
const share3 = (label) => [...label].length + 7;

function Pill({ c, on, label, onPress, a11y, h, grow = 1 }) {
  return (
    <PressableScale onPress={onPress} accessibilityLabel={a11y} accessibilityState={{ checked: on }} style={[styles.pill, { height: h, borderRadius: h / 2, flex: grow }, { borderColor: on ? gold.bright : c.line, backgroundColor: on ? c.on : c.glass }]}>
      <View style={[styles.box, on ? { backgroundColor: c.tick, borderColor: c.tick } : { borderColor: c.over }]}>
        {on ? <CheckIcon size={11} color={c.tickInk} /> : null}
      </View>
      <FitText style={[styles.pillText, { color: on ? c.onInk : c.ink }]} numberOfLines={1} minimumFontScale={0.5}>{label}</FitText>
    </PressableScale>
  );
}

// Continue reading, kept inside the card as a glass strip with a gold line
// showing how far the surah is read.
function Reading({ c, reading, h }) {
  return (
    <PressableStill onPress={reading.onPress} accessibilityLabel={reading.a11y} style={[styles.reading, { height: h, borderColor: c.line, backgroundColor: c.glass }]}>
      <View style={[styles.readIcon, { width: h - 14, height: h - 14, borderRadius: (h - 14) / 2, backgroundColor: c.icon }]}>
        <BookIcon color={c.iconInk} size={Math.round(h * 0.4)} width={1.6} />
      </View>
      <View style={styles.flex}>
        <FitText style={[styles.readOver, { color: c.over }]} minimumFontScale={0.7}>{reading.over}</FitText>
        <FitText style={[styles.readTitle, { color: c.ink }]} numberOfLines={1} minimumFontScale={0.6}>{reading.title}</FitText>
      </View>
      <ChevronIcon color={c.over} size={18} />
      <View style={[styles.readTrack, { backgroundColor: c.track }]} pointerEvents="none">
        <View style={[styles.readFill, { width: `${Math.max(4, Math.round(reading.pct * 100))}%` }]} />
      </View>
    </PressableStill>
  );
}

function Shell({ c, photo, h, children, onPress, a11y, cardRef, onShare }) {
  return (
    <View ref={cardRef} collapsable={false} style={[styles.card, { height: h, borderColor: c.border, backgroundColor: c.bg }]}>
      {/* One wide picture made for the card: the masjid whole at the top right, its sky carried on under the words. */}
      <Image source={photo} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top right" transition={0} />
      <View style={[styles.frame, { borderColor: c.line }]} pointerEvents="none" />
      <PressableScale onPress={onPress} accessibilityLabel={a11y} style={StyleSheet.absoluteFill} scaleTo={1} />
      {children}
      <ShareButton c={c} onPress={onShare} />
    </View>
  );
}

const ShareButton = ({ c, onPress }) => (
  <PressableScale onPress={onPress} accessibilityLabel={t("Share")} hitSlop={{ top: 10, bottom: 10, left: 4, right: 10 }} style={[styles.share, { borderColor: c.line, backgroundColor: c.chip }]}>
    <ShareIcon size={14} color={c.over} />
  </PressableScale>
);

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
          <Text style={styles.sheetRef}>{refLabel(d.ref)}</Text>
        </View>
      ))}
    </Sheet>
  );
}

export function RamadanCard({ night, place, r, h, f, reading, onOpen, onFast, onJuz, onCity }) {
  const ref = useRef(null);
  const [dua, setDua] = useState(false);
  const c = r.clock;
  const look = LOOK.ramadan[night ? "night" : "day"];
  const compact = h < 180;
  const qadr = r.qadrNight;

  let big = t("Ramadan Mubarak");
  let sub = null;
  if (c) {
    if (c.stage === "sehri") big = t("Sehri ends in {time}", { time: fmtLeft(c.minutesLeft) });
    else if (c.stage === "fasting") big = t("Iftar in {time}", { time: fmtLeft(c.minutesLeft) });
    else big = qadr ? (r.oddNight ? t("Laylatul Qadr may be tonight") : t("The last ten nights")) : t("Taraweeh tonight");
    sub = c.stage === "night" ? `${t("Sehri ends")} ${fmtAt(c.sehri, place)}` : `${t("Sehri")} ${fmtAt(c.sehri, place)} · ${t("Iftar")} ${fmtAt(c.iftar, place)}`;
  }
  const fastLabel = t("Fasting today");
  const parasLabel = `${t("Quran")} · ${r.paras}/30`;
  const duaLabel = qadr ? t("Qadr dua") : t("Iftar dua");
  const two = !compact && big.length > 20; // a long line (Urdu, or the night of Qadr) takes two
  const share = () =>
    shareCard(ref, `${t("Day {n} of Ramadan", { n: r.day })} 🌙${r.fasting ? ` ${t("I'm fasting today.")}` : ""}${r.paras ? ` ${t("{n}/30 paras read.", { n: r.paras })}` : ""}\n\n${t("Tracking my fasts, paras and duas with Zahra.")}`);

  return (
    <>
      <Shell c={look} photo={CARD_PHOTO.ramadan[night ? "night" : "day"]} h={h} cardRef={ref} onPress={onOpen} onShare={share} a11y={`${t("Day {n} of Ramadan", { n: r.day })}. ${big}. ${t("Open Ramadan")}`}>
        <View style={[styles.inner, compact && { paddingVertical: 11 }]} pointerEvents="box-none">
          <View pointerEvents="none">
            <FitText style={[styles.over, { color: look.over }]} minimumFontScale={0.7}>{`${t("Ramadan")} ${r.day} · ${r.year} ${t("AH")}`}</FitText>
            <FitText style={[styles.big, { color: look.ink, fontSize: (compact ? 21 : two ? 19 : 26) * Math.min(Math.max(f, 0.9), 1.2) }]} numberOfLines={two ? 2 : 1} minimumFontScale={0.55}>{big}</FitText>
          </View>
          <View style={styles.subRow} pointerEvents="box-none">
            {sub ? (
              <FitText style={[styles.sub, styles.flex, { color: look.sub }]} numberOfLines={1} minimumFontScale={0.6} pointerEvents="none">{sub}</FitText>
            ) : (
              <PressableScale onPress={onCity} accessibilityLabel={t("Set your city for sehri and iftar times")} style={styles.flex}>
                <FitText style={[styles.sub, { color: look.over }]} numberOfLines={1}>{t("Set city for sehri & Iftar ›")}</FitText>
              </PressableScale>
            )}
          </View>
          <View style={styles.pills}>
            <Pill c={look} h={compact ? 30 : 34} grow={share3(fastLabel)} on={r.fasting} label={fastLabel} onPress={onFast} a11y={t("I'm fasting today")} />
            <Pill c={look} h={compact ? 30 : 34} grow={share3(parasLabel)} on={r.parasToday > 0} label={parasLabel} onPress={onJuz} a11y={`${t("Quran in Ramadan")}: ${t("Quran · {n}/30 paras", { n: r.paras })}`} />
            {/* A plain button with its name on it, in the same glass as the two beside it. */}
            <PressableScale onPress={() => setDua(true)} accessibilityLabel={qadr ? t("Dua for Laylatul Qadr") : t("Dua at iftar")}
              style={[styles.duaBtn, { flex: share3(duaLabel) - 4, height: compact ? 30 : 34, borderColor: look.line, backgroundColor: look.glass }]}>
              <FitText style={[styles.duaText, { color: look.ink }]} minimumFontScale={0.5}>{duaLabel}</FitText>
            </PressableScale>
          </View>
          <Reading c={look} reading={reading} h={compact ? 42 : 48} />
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

export function EidCard({ night, e, h, f, fasted, reading, onOpen }) {
  const ref = useRef(null);
  const [room, setRoom] = useState(0);
  const look = LOOK.eid[night ? "night" : "day"];
  const compact = h < 180;
  const share = () => shareCard(ref, `${t("Eid Mubarak")} 🌙 Taqabbal Allahu minna wa minkum.\n\n${RAMADAN_DUAS.takbeer.arabic}`);
  return (
    <Shell c={look} photo={CARD_PHOTO.eid[night ? "night" : "day"]} h={h} cardRef={ref} onPress={onOpen} onShare={share} a11y={`${t("Eid Mubarak")}. ${e.day} ${t("Shawwal")}. ${t("Open Ramadan summary")}`}>
      <View style={[styles.inner, compact && { paddingVertical: 11 }]} pointerEvents="box-none">
        <View pointerEvents="none">
          <FitText style={[styles.over, { color: look.over }]} minimumFontScale={0.7}>{`${e.day} ${t("Shawwal")} ${e.year} · ${t("Eid al-Fitr")}`}</FitText>
          <FitText style={[styles.big, { color: look.ink, fontSize: (compact ? 24 : 32) * Math.min(Math.max(f, 0.9), 1.2) }]} minimumFontScale={0.55}>{t("Eid Mubarak")}</FitText>
        </View>
        <View style={styles.subRow} pointerEvents="box-none">
          <FitText style={[styles.sub, styles.flex, { color: look.sub }]} numberOfLines={1} minimumFontScale={0.65}>
            {fasted ? t("You fasted {n} of 30 · Six Shawwal fasts next", { n: fasted }) : "Taqabbal Allahu minna wa minkum"}
          </FitText>
        </View>
        {/* The takbeer gets only the room left between the title and the
            reading row: two lines when there is space, else one line that
            shrinks to fit. It never pushes the reading row out of the card. */}
        <View style={styles.flex} pointerEvents="none" onLayout={(ev) => setRoom(ev.nativeEvent.layout.height)}>
          {room > 0 ? (() => {
            const two = room >= 2 * 2.5 * 17;
            const lines = two ? TAKBEER_LINES : [RAMADAN_DUAS.takbeer.arabic];
            const fs = Math.max(11, Math.min(two ? 22 : 17, room / (2.5 * lines.length)));
            return (
              <View style={{ flex: 1, justifyContent: "flex-end" }}>
                {lines.map((l, i) => (
                  <FitText key={i} style={[styles.takbeer, { color: night ? "#F6DE9A" : "#6B4E12", fontSize: fs, lineHeight: fs * 2.5 }]} numberOfLines={1} minimumFontScale={0.5}>{l}</FitText>
                ))}
              </View>
            );
          })() : null}
        </View>
        <Reading c={look} reading={reading} h={compact ? 42 : 48} />
      </View>
    </Shell>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { borderRadius: 26, borderWidth: 1, overflow: "hidden", shadowColor: "#0A241D", shadowOpacity: 0.28, shadowRadius: 16, shadowOffset: { width: 0, height: 10 }, elevation: 8 },
  frame: { position: "absolute", top: 5, left: 5, right: 5, bottom: 5, borderRadius: 21, borderWidth: 1, opacity: 0.55 },
  inner: { flex: 1, paddingHorizontal: 14, paddingTop: 14, paddingBottom: 12, justifyContent: "space-between" },
  over: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 1.2, textTransform: "uppercase", marginLeft: 4, marginRight: "40%" },
  big: { fontFamily: fonts.display, fontVariant: ["lining-nums"], marginTop: 1, marginRight: "38%", marginLeft: 4 },
  subRow: { flexDirection: "row", alignItems: "center", gap: 10, marginLeft: 4, marginRight: "36%" },
  sub: { fontFamily: fonts.body, fontSize: 12.5, color: SUB },
  duaBtn: { borderRadius: 17, borderWidth: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 8 },
  duaText: { fontFamily: fonts.bodySemi, fontSize: 12, textAlign: "center" },
  pills: { flexDirection: "row", gap: 6 },
  pill: { paddingHorizontal: 8, flexDirection: "row", alignItems: "center", gap: 5, borderWidth: 1 },
  box: { width: 16, height: 16, borderRadius: 5, borderWidth: 1.4, alignItems: "center", justifyContent: "center" },
  pillText: { flex: 1, fontFamily: fonts.bodySemi, fontSize: 12 },
  reading: { flexDirection: "row", alignItems: "center", gap: 10, paddingLeft: 7, paddingRight: 10, borderRadius: 16, borderWidth: 1, borderColor: "rgba(233,200,119,0.35)", backgroundColor: "rgba(247,243,232,0.08)", overflow: "hidden" },
  readIcon: { borderWidth: 1, borderColor: "rgba(233,200,119,0.6)", backgroundColor: "rgba(15,61,51,0.9)", alignItems: "center", justifyContent: "center" },
  readOver: { fontFamily: fonts.bodySemi, fontSize: 9.5, letterSpacing: 1, textTransform: "uppercase", color: gold.soft },
  readTitle: { fontFamily: fonts.displaySemi, fontVariant: ["lining-nums"], fontSize: 16, marginTop: 1 },
  readTrack: { position: "absolute", left: 0, right: 0, bottom: 0, height: 2.5, backgroundColor: "rgba(233,200,119,0.15)" },
  readFill: { height: 2.5, backgroundColor: gold.bright },
  takbeer: { fontFamily: fonts.quran, fontSize: 16, lineHeight: 40, color: INK, textAlign: "center", writingDirection: "rtl" },
  share: { position: "absolute", top: 13, right: 13, width: 28, height: 28, borderRadius: 14, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  sheetDua: { paddingVertical: 14, gap: 6 },
  sheetTitle: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: gold.bright },
  sheetArabic: { fontFamily: fonts.quran, fontSize: 24, lineHeight: 60, color: INK, textAlign: "right", writingDirection: "rtl" },
  sheetTranslit: { fontFamily: fonts.body, fontSize: 13, fontStyle: "italic", color: "#E7E1D0" },
  sheetMeaning: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: SUB },
  sheetRef: { fontFamily: fonts.bodySemi, fontSize: 12, color: gold.soft },
});
