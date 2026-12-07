// The Home card in Ramadan (and for the three days of Eid). It takes the
// place of "Continue reading" and is the one thing to look at all month:
// the time to iftar or sehri, a tick for today's fast and today's juz, and
// the dua of the moment.
import React, { useRef } from "react";
import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle, Path } from "react-native-svg";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { fmtTime, fmtLeft } from "../prayer";
import { JUZ } from "../data/quran";
import { RAMADAN_DUAS } from "../ramadan";
import { shareCard } from "../share";
import PressableScale from "./PressableScale";
import { CheckIcon, ShareIcon } from "./Icons";

const BG = ["#0F3D33", "#0C2C35", "#161A3C"];
const INK = "#F7F3E8";
const SUB = "#BFD3CB";

const NightArt = () => (
  <Svg width={150} height={130} viewBox="0 0 150 130" fill="none" stroke={gold.base} strokeWidth={1.1} strokeOpacity={0.45}>
    <Path d="M104 18a34 34 0 1 0 22 54 28 28 0 1 1-22-54z" />
    <Path d="M70 0v22M63 22h14M60 30h20l3 6v24l-3 6H60l-3-6V36z" />
    <Path d="M70 36v24M62 48h16" />
    {[[30, 30], [140, 104], [18, 92], [128, 10]].map(([x, y]) => (
      <Circle key={`${x}${y}`} cx={x} cy={y} r={1.6} fill={gold.base} fillOpacity={0.6} />
    ))}
  </Svg>
);

function Pill({ on, label, onPress, a11y }) {
  return (
    <PressableScale onPress={onPress} accessibilityLabel={a11y} accessibilityState={{ checked: on }} style={[styles.pill, on ? styles.pillOn : styles.pillOff]}>
      <View style={[styles.box, on ? { backgroundColor: "#1D1031", borderColor: "#1D1031" } : { borderColor: gold.soft }]}>
        {on ? <CheckIcon size={11} color={gold.bright} /> : null}
      </View>
      <Text style={[styles.pillText, { color: on ? "#1D1031" : INK }]} numberOfLines={1}>{label}</Text>
    </PressableScale>
  );
}

function Shell({ h, children, onPress, a11y, cardRef, onShare }) {
  return (
    <View ref={cardRef} collapsable={false} style={[styles.card, { height: h }]}>
      <LinearGradient colors={BG} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={styles.art} pointerEvents="none"><NightArt /></View>
      <PressableScale onPress={onPress} accessibilityLabel={a11y} style={StyleSheet.absoluteFill} scaleTo={1} />
      {children}
      <PressableScale onPress={onShare} accessibilityLabel="Share" style={styles.share}>
        <ShareIcon size={16} color={gold.soft} />
      </PressableScale>
    </View>
  );
}

export function RamadanCard({ r, h, w, f, onOpen, onFast, onJuz, onCity }) {
  const ref = useRef(null);
  const c = r.clock;
  const juz = JUZ[r.day - 1];
  const showDua = h >= 168;
  const qadr = r.qadrNight;
  const dua = qadr ? RAMADAN_DUAS.qadr : RAMADAN_DUAS.iftar;
  // One line of Arabic beside the label: size it to the card's width so the
  // whole dua shows (the web preview cannot shrink text by itself).
  const duaSize = Math.max(12, Math.min(18, ((w - 40 - 36 - 96) / dua.arabic.length) * 2.05));

  let big = "Ramadan Mubarak";
  let sub = null;
  if (c) {
    if (c.stage === "sehri") big = `Sehri ends in ${fmtLeft(c.minutesLeft)}`;
    else if (c.stage === "fasting") big = `Iftar in ${fmtLeft(c.minutesLeft)}`;
    else big = qadr ? (r.oddNight ? "Laylatul Qadr may be tonight" : "The last ten nights") : "Taraweeh tonight";
    sub = c.stage === "night" ? `Iftar was ${fmtTime(c.iftar)} · Sehri ends ${fmtTime(c.sehri)}` : `Sehri ends ${fmtTime(c.sehri)} · Iftar ${fmtTime(c.iftar)}`;
  }
  const share = () =>
    shareCard(ref, `Day ${r.day} of Ramadan 🌙${r.fasting ? " I'm fasting today." : ""}${r.juzRead ? ` Read Juz ${r.day} today.` : ""}\n\nTracking my fasts, juz and duas with Barakah.`);

  return (
    <Shell h={h} cardRef={ref} onPress={onOpen} onShare={share} a11y={`Ramadan day ${r.day}. ${big}. Open Ramadan`}>
      <View style={styles.inner} pointerEvents="box-none">
        <View pointerEvents="none">
          <Text style={styles.over}>{`Ramadan ${r.day} · ${r.year} AH`}</Text>
          <Text style={[styles.big, { fontSize: 23 * Math.min(f, 1) }]} numberOfLines={1} adjustsFontSizeToFit>{big}</Text>
        </View>
        {sub ? (
          <Text style={styles.sub} numberOfLines={1} pointerEvents="none">{sub}</Text>
        ) : (
          <PressableScale onPress={onCity} accessibilityLabel="Set your city for sehri and iftar times">
            <Text style={[styles.sub, { color: gold.soft }]} numberOfLines={1}>Set your city for sehri & iftar times ›</Text>
          </PressableScale>
        )}
        <View style={styles.pills}>
          <Pill on={r.fasting} label={r.fasting ? "Fasting today" : "I'm fasting today"} onPress={onFast} a11y="I'm fasting today" />
          <Pill on={r.juzRead} label={r.juzRead ? `Juz ${r.day} read` : `Read Juz ${r.day}`} onPress={onJuz} a11y={`Juz ${r.day}${juz ? `, ${juz.name}` : ""}: read today`} />
        </View>
        {showDua ? (
          <View style={styles.dua} pointerEvents="none">
            <Text style={styles.duaLabel} numberOfLines={1}>{qadr ? "Qadr dua" : "At iftar"}</Text>
            <Text style={[styles.duaArabic, { fontSize: duaSize }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>{dua.arabic}</Text>
          </View>
        ) : null}
      </View>
    </Shell>
  );
}

export function EidCard({ e, h, f, fasted, onOpen }) {
  const ref = useRef(null);
  const share = () => shareCard(ref, `Eid Mubarak 🌙 Taqabbal Allahu minna wa minkum.\n\n${RAMADAN_DUAS.takbeer.arabic}`);
  return (
    <Shell h={h} cardRef={ref} onPress={onOpen} onShare={share} a11y={`Eid Mubarak. ${e.day} Shawwal. Open Ramadan summary`}>
      <View style={styles.inner} pointerEvents="none">
        <View>
          <Text style={styles.over}>{`${e.day} Shawwal ${e.year} · Eid al-Fitr`}</Text>
          <Text style={[styles.big, { fontSize: 26 * Math.min(f, 1) }]}>Eid Mubarak</Text>
          <Text style={styles.sub} numberOfLines={1}>Taqabbal Allahu minna wa minkum</Text>
        </View>
        <Text style={styles.takbeer} numberOfLines={h >= 168 ? 2 : 1} adjustsFontSizeToFit minimumFontScale={0.6}>{RAMADAN_DUAS.takbeer.arabic}</Text>
        <Text style={[styles.sub, { color: gold.soft }]} numberOfLines={1}>
          {fasted ? `You fasted ${fasted} of 30 · Six Shawwal fasts next` : "Six fasts of Shawwal come next"}
        </Text>
      </View>
    </Shell>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 24, borderWidth: 1, borderColor: "rgba(201,162,77,0.6)", overflow: "hidden", shadowColor: "#000", shadowOpacity: 0.22, shadowRadius: 16, shadowOffset: { width: 0, height: 10 }, elevation: 8, backgroundColor: BG[1] },
  art: { position: "absolute", right: -16, top: -10 },
  inner: { flex: 1, paddingHorizontal: 18, paddingVertical: 14, justifyContent: "space-between" },
  over: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: gold.bright },
  big: { fontFamily: fonts.displaySemi, color: INK, marginTop: 2, marginRight: 40 },
  sub: { fontFamily: fonts.body, fontSize: 12.5, color: SUB },
  pills: { flexDirection: "row", gap: 8 },
  pill: { flex: 1, height: 34, borderRadius: 17, paddingHorizontal: 10, flexDirection: "row", alignItems: "center", gap: 7, borderWidth: 1 },
  pillOff: { borderColor: "rgba(231,211,161,0.45)", backgroundColor: "rgba(255,255,255,0.07)" },
  pillOn: { borderColor: gold.bright, backgroundColor: gold.bright },
  box: { width: 16, height: 16, borderRadius: 5, borderWidth: 1.4, alignItems: "center", justifyContent: "center" },
  pillText: { flex: 1, fontFamily: fonts.bodySemi, fontSize: 12 },
  dua: { flexDirection: "row", alignItems: "center", gap: 10, borderTopWidth: 1, borderTopColor: "rgba(201,162,77,0.3)", paddingTop: 6 },
  duaLabel: { width: 86, fontFamily: fonts.bodySemi, fontSize: 10, letterSpacing: 0.8, textTransform: "uppercase", color: gold.soft },
  duaArabic: { flex: 1, fontFamily: fonts.quran, fontSize: 18, lineHeight: 30, color: INK, textAlign: "right", writingDirection: "rtl" },
  takbeer: { fontFamily: fonts.quran, fontSize: 18, lineHeight: 30, color: INK, textAlign: "center", writingDirection: "rtl" },
  share: { position: "absolute", top: 10, right: 10, width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: "rgba(201,162,77,0.55)", backgroundColor: "rgba(0,0,0,0.18)", alignItems: "center", justifyContent: "center" },
});
