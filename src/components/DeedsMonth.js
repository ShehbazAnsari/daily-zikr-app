// Good Deeds in Ramadan: the day at a glance, and the whole month below it, one circle a
// day that fills as that day's list is done.
import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import Text from "./Text";
import Svg, { Circle, Path } from "react-native-svg";
import { LinearGradient } from "expo-linear-gradient";
import CardPhoto from "./CardPhoto";
import FitText from "./FitText";
import PressableScale from "./PressableScale";
import { CheckIcon } from "./Icons";
import { useApp } from "../state/AppState";
import { fmtAt } from "../prayer";
import { fastClock, ramadanDates } from "../ramadan";
import { CARD_PHOTO } from "../data/photos";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { t } from "../i18n";

const COLS = 10;
const arc = (cx, cy, r, part) => {
  const a = -Math.PI / 2 + Math.min(part, 0.9999) * 2 * Math.PI;
  return `M${cx} ${(cy - r).toFixed(1)}A${r} ${r} 0 ${part > 0.5 ? 1 : 0} 1 ${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
};

export default function DeedsMonth({ c, night, year, day, n, of, percent, width, onOpen }) {
  const { state, now } = useApp();
  const clock = fastClock(state.prayer, now);
  const fasts = state.fasts[year] || [];
  const fasted = fasts.filter((f) => f === "f").length;
  const log = state.deeds.log;
  const days = useMemo(() => ramadanDates(year, state.hijriOffset, now).map((x) => ({
    ...x, now: x.day === day, done: x.day === day ? percent : log[x.date] || 0, fast: fasts[x.day - 1] === "f",
  })), [year, state.hijriOffset, now, day, percent, log, fasts]);
  const cell = Math.floor((width - 32) / COLS);
  const high = cell + 9;
  const r = Math.min(cell, 36) / 2 - 2.5;
  const at = (i) => [(i % COLS) * cell + cell / 2, Math.floor(i / COLS) * high + cell / 2];
  const big = 62;
  const track = night ? "rgba(233,200,119,0.2)" : "#E9E0C8";
  return (
    <>
      <View style={styles.hero}>
        <LinearGradient colors={["#14493C", "#0A2A2B"]} style={StyleSheet.absoluteFill} />
        <CardPhoto photo={CARD_PHOTO.ramadan.night} color="#0F3A34" radius={24} strength={0.35} words={0.34} />
        <View pointerEvents="none" style={styles.frame} />
        <View style={styles.top}>
          <View style={{ width: big, height: big }}>
            <Svg width={big} height={big} style={StyleSheet.absoluteFill}>
              <Circle cx={big / 2} cy={big / 2} r={big / 2 - 4} stroke="rgba(255,255,255,0.2)" strokeWidth={5} fill="none" />
              {n ? <Path d={arc(big / 2, big / 2, big / 2 - 4, n / of)} stroke={gold.bright} strokeWidth={5} strokeLinecap="round" fill="none" /> : null}
            </Svg>
            <View style={styles.mid}><Text style={styles.n}>{n}<Text style={styles.of}>/{of}</Text></Text></View>
          </View>
          <View style={styles.words}>
            <FitText style={styles.over} numberOfLines={1} minimumFontScale={0.7}>{t("Ramadan Mubarak")}</FitText>
            <FitText style={styles.day} numberOfLines={1} minimumFontScale={0.7}>{t("Day {n}", { n: day })}</FitText>
          </View>
        </View>
        {clock ? (
          <View style={styles.times}>
            {[[t("Sehri ends"), clock.sehri], [t("Iftar"), clock.iftar]].map(([l, x]) => (
              <View key={l} style={styles.time}><Text style={styles.timeL}>{l}</Text><Text style={styles.timeV}>{fmtAt(x, state.prayer)}</Text></View>
            ))}
          </View>
        ) : null}
      </View>
      <PressableScale onPress={onOpen} accessibilityLabel={`${t("Your Ramadan")}. ${t("{n} fasts", { n: fasted })}`} style={[styles.month, { backgroundColor: c.card, borderColor: c.cardBorder }]}>
        <View style={styles.monthTop}>
          <FitText style={[styles.title, { color: c.ink }]} numberOfLines={1} minimumFontScale={0.7}>{t("Your Ramadan")}</FitText>
          <View style={[styles.pill, { backgroundColor: night ? "rgba(233,200,119,0.14)" : "#FBF0D2" }]}><Text style={[styles.pillText, { color: c.goldText }]}>{t("{n} fasts", { n: fasted })}</Text></View>
        </View>
        <View style={{ width: cell * COLS, height: Math.ceil(days.length / COLS) * high, alignSelf: "center" }}>
          <Svg width={cell * COLS} height={Math.ceil(days.length / COLS) * high} style={StyleSheet.absoluteFill}>
            {days.map((x, i) => {
              const [cx, cy] = at(i);
              const full = x.done >= 100;
              return (
                <React.Fragment key={x.day}>
                  <Circle cx={cx} cy={cy} r={full ? r + 1 : r} stroke={x.now ? gold.base : track} strokeWidth={full ? 0 : 2.6} fill={full ? gold.bright : x.now ? (night ? "rgba(233,200,119,0.16)" : "#FFF6DC") : "none"} />
                  {x.done && !full ? <Path d={arc(cx, cy, r, x.done / 100)} stroke={night ? "#7FC7AE" : "#1F6150"} strokeWidth={2.8} strokeLinecap="round" fill="none" /> : null}
                  {x.fast ? <Circle cx={cx} cy={cy + r + 6} r={2.4} fill={gold.base} /> : null}
                </React.Fragment>
              );
            })}
          </Svg>
          {days.map((x, i) => {
            const [cx, cy] = at(i);
            return (
              <View key={x.day} pointerEvents="none" style={[styles.num, { left: cx - 14, top: cy - 9 }]}>
                {x.done >= 100 ? <CheckIcon size={13} color="#0F2D26" /> : <Text style={[styles.numText, { color: x.day > day ? c.sub : c.ink }]}>{x.day}</Text>}
              </View>
            );
          })}
        </View>
        <View style={styles.legend}>
          <View style={[styles.key, { borderWidth: 2, borderColor: night ? "#7FC7AE" : "#1F6150" }]} /><Text style={[styles.keyText, { color: c.sub }]}>{t("Good Deeds")}</Text>
          <View style={[styles.key, { backgroundColor: gold.bright }]} /><Text style={[styles.keyText, { color: c.sub }]}>{t("All done")}</Text>
          <View style={[styles.dot, { backgroundColor: gold.base }]} /><Text style={[styles.keyText, { color: c.sub }]}>{t("Fasted")}</Text>
        </View>
      </PressableScale>
    </>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: 24, borderWidth: 1.2, borderColor: "rgba(233,200,119,0.7)", overflow: "hidden", padding: 17, gap: 14 },
  frame: { position: "absolute", top: 5, left: 5, right: 5, bottom: 5, borderRadius: 19, borderWidth: 1, borderColor: "rgba(233,200,119,0.32)" },
  top: { flexDirection: "row", alignItems: "center", gap: 14 },
  mid: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0, alignItems: "center", justifyContent: "center" },
  n: { fontFamily: fonts.bodyBold, fontSize: 18, color: "#FBF4E4" },
  of: { fontFamily: fonts.bodySemi, fontSize: 12, color: "#DCEBE4" },
  words: { width: "46%" },
  over: { fontFamily: fonts.bodySemi, fontSize: 12.5, color: "#F0D79C" },
  day: { fontFamily: fonts.display, fontSize: 28, lineHeight: 34, color: "#FBF4E4" },
  times: { flexDirection: "row", gap: 8, width: "64%" },
  time: { flex: 1, borderRadius: 14, backgroundColor: "rgba(6,28,26,0.55)", borderWidth: 1, borderColor: "rgba(233,200,119,0.35)", paddingHorizontal: 11, paddingVertical: 7 },
  timeL: { fontFamily: fonts.body, fontSize: 11.5, color: "#DCEBE4" },
  timeV: { fontFamily: fonts.bodyBold, fontSize: 14.5, color: "#FBF4E4" },
  month: { borderRadius: 20, borderWidth: 1, paddingHorizontal: 15, paddingVertical: 13, gap: 10 },
  monthTop: { flexDirection: "row", alignItems: "center", gap: 10 },
  title: { flex: 1, fontFamily: fonts.display, fontSize: 21, lineHeight: 26 },
  pill: { borderRadius: 11, paddingHorizontal: 10, paddingVertical: 4 },
  pillText: { fontFamily: fonts.bodyBold, fontSize: 12 },
  num: { position: "absolute", width: 28, height: 18, alignItems: "center", justifyContent: "center" },
  numText: { fontFamily: fonts.bodySemi, fontSize: 11.5, lineHeight: 15 },
  legend: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 6 },
  key: { width: 12, height: 12, borderRadius: 6 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  keyText: { fontFamily: fonts.body, fontSize: 11.5, marginRight: 9 },
});
