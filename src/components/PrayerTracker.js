// Namaz tracker: a month of prayers at a glance, and in Ramadan a special
// 30-night view with prayers, fasts, taraweeh and juz. Tap any day (today or
// earlier) to fill it in.
import React, { memo, useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import Pressable from "./Press";
import Text from "./Text";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle, Path } from "react-native-svg";
import { useApp } from "../state/AppState";
import { doneOf, localDate, parasOn, prayerMonth, readNextPara, setFast, setPrayedOn, toggleTaraweeh, undoPara, fullDaysStreak } from "../state/logic";
import { ramadanTracker } from "../ramadan";
import { PRAYERS } from "../prayer";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { getLang, t } from "../i18n";
import PressableScale from "./PressableScale";
import Sheet from "./Sheet";
import { CheckIcon, ChevronIcon, FlameIcon, MasjidIcon } from "./Icons";
import { MonthRings } from "./Rings";
import { ShareSheet } from "./ShareCards";
import { ShareIcon } from "./Icons";
import { toHijri } from "../hijri";
import FitText from "./FitText";

const FIVE = PRAYERS.filter((p) => !p.notPrayer);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const dayName = (k) => (getLang() === "en" ? k[0] : t(k));
const fmtDay = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${t(SHORT[m - 1])} ${y}`;
};

function BigRing({ size, pct, track }) {
  const r = size / 2 - 5;
  const len = 2 * Math.PI * r;
  return (
    <Svg width={size} height={size}>
      <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={7} fill="none" />
      <Circle cx={size / 2} cy={size / 2} r={r} stroke={gold.bright} strokeWidth={7} fill="none" strokeLinecap="round"
        strokeDasharray={`${len} ${len}`} strokeDashoffset={len * (1 - Math.min(1, pct))} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
    </Svg>
  );
}

// Fill in one day: the five prayers, and in Ramadan the fast and taraweeh.
// `onTimes`: opens the Namaz page (times, Qibla, qaza), which in Ramadan is reached from here.
export function DaySheet({ date, ramadan, onClose, onTimes }) {
  const { state, update, now } = useApp();
  const today = localDate(now);
  if (!date) return <Sheet tone="duas" visible={false} onClose={onClose} title="" />;
  const mask = date === today && state.prayed.date === today ? state.prayed.done.reduce((m, v, i) => (v ? m | (1 << i) : m), 0) : state.prayLog[date] || 0;
  const done = doneOf(mask);
  const n = done.filter(Boolean).length;
  const fast = ramadan ? (state.fasts[ramadan.year] || [])[ramadan.day - 1] || "" : "";
  const tar = ramadan ? !!(state.taraweeh[ramadan.year] || [])[ramadan.day - 1] : false;
  const paras = ramadan ? parasOn(state, ramadan.year, ramadan.day) : 0;
  // Everything for one day on one screen: five prayers in a row, the fast,
  // then taraweeh and paras side by side. No scrolling.
  return (
    <Sheet
      tone="duas"
      visible={!!date}
      onClose={onClose}
      title={ramadan ? `${t("Ramadan")} ${ramadan.day} · ${fmtDay(date)}` : fmtDay(date)}
      subtitle={t("{n}/5 prayed", { n })}
    >
      {onTimes ? (
        <PressableScale onPress={onTimes} accessibilityLabel={`${t("Prayer times")} · ${t("Qibla")} · ${t("Qaza")}`} style={sheet.times}>
          <MasjidIcon size={20} color={gold.bright} />
          <FitText style={sheet.timesText} numberOfLines={1} minimumFontScale={0.7}>{`${t("Prayer times")} · ${t("Qibla")} · ${t("Qaza")}`}</FitText>
          <Text style={sheet.stepT}>›</Text>
        </PressableScale>
      ) : null}
      <Text style={sheet.section}>{t("Namaz")}</Text>
      <View style={sheet.five}>
        {FIVE.map((p, i) => (
          <PressableScale key={p.key} onPress={() => update((st) => setPrayedOn(st, date, i, !done[i], today))} accessibilityRole="checkbox"
            accessibilityState={{ checked: done[i] }} accessibilityLabel={t(p.label)} style={[sheet.pray, done[i] && sheet.on]}>
            <FitText style={[sheet.prayAr, done[i] && { color: "#5A3B12" }]} numberOfLines={1}>{p.arabic}</FitText>
            <View style={[sheet.dot, done[i] && sheet.dotOn]}>{done[i] ? <CheckIcon size={11} color="#1D1031" /> : null}</View>
            <FitText style={[sheet.prayName, done[i] && { color: "#1D1031" }]} numberOfLines={1}>{t(p.label)}</FitText>
          </PressableScale>
        ))}
      </View>
      {ramadan ? (
        <>
          <Text style={sheet.section}>{t("Fast")}</Text>
          <View style={sheet.fastRow}>
            {[["f", t("Fasted")], ["m", t("Missed")], ["e", t("Excused")]].map(([k, label]) => (
              <PressableScale key={k} accessibilityRole="radio" accessibilityState={{ checked: fast === k }} accessibilityLabel={`${t("Fast")}: ${label}`}
                onPress={() => update((st) => setFast(st, ramadan.year, ramadan.day, fast === k ? "" : k))}
                style={[sheet.fastOpt, fast === k && (k === "f" ? sheet.on : k === "m" ? sheet.missOn : sheet.excOn)]}>
                <FitText style={[sheet.fastText, fast === k && { color: k === "f" ? "#1D1031" : "#FFFFFF" }]} numberOfLines={1} minimumFontScale={0.62}>{label}</FitText>
              </PressableScale>
            ))}
          </View>
          <Text style={sheet.note}>{t("Missed and excused fasts are added to the fasts to make up.")}</Text>
          <Text style={sheet.section}>{t("Night and Quran")}</Text>
          <View style={sheet.pair}>
            <PressableScale onPress={() => update((st) => toggleTaraweeh(st, ramadan.year, ramadan.day))} accessibilityRole="checkbox" accessibilityState={{ checked: tar }}
              accessibilityLabel={t("Taraweeh")} style={[sheet.half, tar && sheet.on]}>
              <View style={[sheet.dot, tar && sheet.dotOn]}>{tar ? <CheckIcon size={11} color="#1D1031" /> : null}</View>
              <View style={{ flex: 1 }}>
                <Text style={[sheet.halfOver, tar && { color: "#5A3B12" }]}>{t("Taraweeh")}</Text>
                <Text style={[sheet.halfAr, tar && { color: "#4A2A66" }]}>تَرَاوِيح</Text>
              </View>
            </PressableScale>
            <View style={[sheet.half, paras > 0 && { borderColor: gold.bright }]}>
              <View style={{ flex: 1 }}>
                <FitText style={sheet.halfOver} numberOfLines={1} minimumFontScale={0.6}>{t("Paras")}</FitText>
                <Text style={sheet.halfN}>{paras}</Text>
              </View>
              <PressableScale onPress={() => update((st) => undoPara(st, ramadan.year, ramadan.day))} disabled={!paras} accessibilityLabel={t("One para less")} style={[sheet.step, !paras && { opacity: 0.35 }]}>
                <Text style={sheet.stepT}>−</Text>
              </PressableScale>
              <PressableScale onPress={() => update((st) => readNextPara(st, ramadan.year, ramadan.day))} accessibilityLabel={t("One para more")} style={[sheet.step, sheet.stepPlus]}>
                <Text style={[sheet.stepT, { color: "#1D1031" }]}>+</Text>
              </PressableScale>
            </View>
          </View>
        </>
      ) : null}
    </Sheet>
  );
}

// One day of the month: the number and where it is tapped. Its ring is in MonthRings.
const DayCell = memo(function DayCell({ date, day, count, rest, drop, future, isToday, cell, night, ink, onOpen }) {
  return (
    <Pressable disabled={future} onPress={() => onOpen(date)} accessibilityRole="button"
      accessibilityLabel={`${fmtDay(date)}: ${rest && !count ? t("Rest Days") : t("{n}/5 prayed", { n: count })}`}
      style={({ pressed }) => [s.day, { width: cell, height: cell, opacity: future ? 0.4 : pressed ? 0.5 : 1 }, isToday && { backgroundColor: night ? "rgba(233,200,119,0.14)" : "rgba(201,162,77,0.14)", borderRadius: 14 }]}>
      {drop ? null : <Text style={[s.dayNum, { color: count === 5 ? "#1D1031" : ink }, isToday && s.today]}>{day}</Text>}
    </Pressable>
  );
});

export const PrayerMonth = memo(function PrayerMonth({ colors, night, width }) {
  const { state, now } = useApp();
  const today = localDate(now);
  const [y0, m0] = today.split("-").map(Number);
  const [back, setBack] = useState(0); // months before this one
  const [open, setOpen] = useState(null);
  const [sharing, setSharing] = useState(false);
  const ym = new Date(y0, m0 - 1 - back, 1);
  const year = ym.getFullYear();
  const month = ym.getMonth() + 1;
  const m = useMemo(() => prayerMonth(state, year, month, today), [state, year, month, today]);
  const streak = fullDaysStreak(state, today);
  const cell = Math.floor((width - 36 - 32 - 6 * 6) / 7);
  const ring = Math.min(cell - 4, 40);
  const track = night ? "rgba(255,255,255,0.12)" : "rgba(58,33,82,0.12)";
  // Drawn again only when a day changes, not on every tick of the clock or a tap elsewhere.
  const resting = !!state.rest.since;
  const print = m.days.map((d) => `${d.date}${d.mask}${d.rest ? "r" : ""}${d.future ? "f" : ""}${d.isToday ? "t" : ""}`).join() + resting;
  // a Rest Day shows its drop, unless prayers were ticked on it or today is a day of prayer again
  const days = useMemo(() => m.days.map((d) => ({ ...d, drop: d.rest && !d.count && !(d.isToday && !resting) ? (d.isToday ? "full" : "soft") : "" })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [print]);
  const lang = getLang();
  const cells = useMemo(() => [
    ...Array.from({ length: m.lead }).map((_, i) => <View key={`e${i}`} style={{ width: cell, height: cell }} />),
    ...days.map((d) => <DayCell key={d.date} date={d.date} day={d.day} count={d.count} rest={!!d.rest} drop={!!d.drop} future={!!d.future} isToday={!!d.isToday} cell={cell} night={night} ink={colors.ink} lang={lang} onOpen={setOpen} />),
  ],
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [days, cell, night, lang]);

  return (
    <View style={[s.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
      <View style={s.head}>
        <View style={s.flex}>
          <Text style={[s.over, { color: colors.goldText }]}>{t("Namaz tracker")}</Text>
          <Text style={[s.title, { color: colors.ink }]}>{`${t(MONTHS[month - 1])} ${year}`}</Text>
        </View>
        <PressableScale onPress={() => setSharing(true)} accessibilityLabel={t("Share this month")} style={[s.nav, { borderColor: colors.cardBorder }]}>
          <ShareIcon size={16} color={colors.goldText} />
        </PressableScale>
        <PressableScale onPress={() => setBack((b) => Math.min(11, b + 1))} disabled={back >= 11} accessibilityLabel={t("Previous month")}
          style={[s.nav, { borderColor: colors.cardBorder, opacity: back >= 11 ? 0.35 : 1 }]}>
          <View style={{ transform: [{ rotate: "180deg" }] }}><ChevronIcon size={16} color={colors.ink} /></View>
        </PressableScale>
        <PressableScale onPress={() => setBack((b) => Math.max(0, b - 1))} disabled={back === 0} accessibilityLabel={t("Next month")}
          style={[s.nav, { borderColor: colors.cardBorder, opacity: back === 0 ? 0.35 : 1 }]}>
          <ChevronIcon size={16} color={colors.ink} />
        </PressableScale>
      </View>

      <View style={s.summary}>
        <View style={s.bigRing}>
          <BigRing size={74} pct={m.possible ? m.prayed / m.possible : 0} track={track} />
          <View style={[StyleSheet.absoluteFill, s.center]}>
            <Text style={[s.pct, { color: colors.ink }]}>{m.percent}%</Text>
          </View>
        </View>
        <View style={[s.flex, { gap: 4 }]}>
          <Text style={[s.stat, { color: colors.ink }]}>{t("{n} of {m} prayers", { n: m.prayed, m: m.possible })}</Text>
          <Text style={[s.sub, { color: colors.sub }]}>{m.full === 1 ? t("1 full day") : t("{n} full days", { n: m.full })}</Text>
          {streak > 0 && back === 0 ? (
            <View style={s.streak}>
              <FlameIcon color={gold.base} />
              <Text style={[s.sub, { color: colors.goldText }]}>{t("{n}-day all five", { n: streak })}</Text>
            </View>
          ) : null}
        </View>
      </View>

      <View style={s.week}>
        {WEEK.map((d) => (
          <FitText key={d} style={[s.weekDay, { width: cell, color: colors.sub }]} numberOfLines={1}>{dayName(d)}</FitText>
        ))}
      </View>
      <View style={s.grid}>
        <MonthRings days={days} lead={m.lead} cell={cell} gap={6} ring={ring} track={track} color={gold.base} />
        {cells}
      </View>
      <Text style={[s.sub, { color: colors.sub, textAlign: "center" }]}>{t("Tap a day to fill it in. Each ring has five parts, one for each prayer.")}</Text>
      <DaySheet date={open} onClose={() => setOpen(null)} />
      <ShareSheet visible={sharing} onClose={() => setSharing(false)} kind="month" data={{ m }} />
    </View>
  );
});

// Ramadan: thirty nights in a lantern-dark card.
export function RamadanTracker({ year, width }) {
  const { state, now } = useApp();
  const r = useMemo(() => ramadanTracker(state, year, now), [state, year, now]);
  const [open, setOpen] = useState(null);
  const [sharing, setSharing] = useState(false);
  const cell = Math.floor((width - 36 - 32 - 5 * 6) / 6);
  const ring = Math.min(cell - 8, 44);
  if (!r.days.length) return null;
  const stats = [
    [t("Prayers"), `${r.prayed}/${r.possible || 0}`],
    [t("Fasts"), `${r.fasts}/${r.total}`],
    [t("Taraweeh"), `${r.taraweeh}/${r.total}`],
    [t("Para"), `${r.juz}/30`],
  ];
  return (
    <View style={s.rCard}>
      <LinearGradient colors={["#134A3D", "#0C2F35", "#161A3C"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={["rgba(233,200,119,0.2)", "rgba(233,200,119,0)"]} start={{ x: 0, y: 0 }} end={{ x: 0.7, y: 0.5 }} style={StyleSheet.absoluteFill} />
      <PressableScale onPress={() => setSharing(true)} accessibilityLabel={t("Share your Ramadan")} style={s.rShare}>
        <ShareIcon size={16} color={gold.soft} />
      </PressableScale>
      <Text style={s.rOver}>{t("Ramadan {year} tracker", { year })}</Text>
      <Text style={s.rTitle}>{t("Prayers, fasts and taraweeh")}</Text>
      <View style={s.rStats}>
        {stats.map(([label, v]) => (
          <View key={label} style={s.rStat}>
            <Text style={s.rStatV}>{v}</Text>
            <FitText style={s.rStatL} numberOfLines={1}>{label}</FitText>
          </View>
        ))}
      </View>
      <View style={s.grid}>
        <MonthRings days={r.days} lead={0} cell={cell} gap={6} ring={ring} track="rgba(255,255,255,0.14)" color={gold.bright} cols={6} high={cell + 6} mid={cell / 2 - 3.5} />
        {r.days.map((d) => (
          <Pressable key={d.day} disabled={d.future} onPress={() => setOpen(d)} accessibilityRole="button"
            accessibilityLabel={`${t("Ramadan")} ${d.day}: ${t("{n}/5 prayed", { n: d.count })}${d.fast === "f" ? `, ${t("Fasted")}` : ""}${d.taraweeh ? `, ${t("Taraweeh")}` : ""}`}
            style={[s.rDay, { width: cell, height: cell + 6, opacity: d.future ? 0.4 : 1 }, d.isToday && s.rToday]}>
            <View style={{ width: ring, height: ring, alignItems: "center", justifyContent: "center" }}>
              <Text style={[s.rNum, d.count === 5 && { color: "#1D1031" }]}>{d.day}</Text>
            </View>
            <View style={s.marks}>
              <Moon on={d.fast === "f"} miss={d.fast === "m" || d.fast === "e"} />
              <View style={[s.dot, d.taraweeh && s.dotOn]} />
              <View style={[s.dia, d.juz && s.dotOn]} />
            </View>
          </Pressable>
        ))}
      </View>
      <View style={s.legend}>
        <Text style={s.legendText}>{t("Ring: five prayers")}</Text>
        <View style={s.legendItem}><Moon on /><Text style={s.legendText}>{t("Fasted")}</Text></View>
        <View style={s.legendItem}><View style={[s.dot, s.dotOn]} /><Text style={s.legendText}>{t("Taraweeh")}</Text></View>
        <View style={s.legendItem}><View style={[s.dia, s.dotOn]} /><Text style={s.legendText}>{t("Para")}</Text></View>
      </View>
      <DaySheet date={open ? open.date : null} ramadan={open ? { year, day: open.day } : null} onClose={() => setOpen(null)} />
      <ShareSheet visible={sharing} onClose={() => setSharing(false)} kind="ramadan" data={{ r, hijri: toHijri(now, state.hijriOffset) }} />
    </View>
  );
}

const Moon = ({ on, miss }) => (
  <Svg width={10} height={10} viewBox="0 0 10 10">
    <Path d="M6.8 1.2A4 4 0 1 0 8.8 7.6 3.2 3.2 0 1 1 6.8 1.2z" fill={on ? gold.bright : miss ? "#E08A9B" : "rgba(255,255,255,0.18)"} />
  </Svg>
);

const s = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignItems: "center", justifyContent: "center" },
  card: { borderRadius: 22, borderWidth: 1, padding: 16, gap: 12 },
  head: { flexDirection: "row", alignItems: "center", gap: 8 },
  over: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 1, textTransform: "uppercase" },
  title: { fontFamily: fonts.display, fontSize: 24 },
  nav: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  summary: { flexDirection: "row", alignItems: "center", gap: 14 },
  bigRing: { width: 74, height: 74 },
  pct: { fontFamily: fonts.bodyBold, fontSize: 17 },
  stat: { fontFamily: fonts.bodySemi, fontSize: 15 },
  sub: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18 },
  streak: { flexDirection: "row", alignItems: "center", gap: 5 },
  week: { flexDirection: "row", gap: 6 },
  weekDay: { textAlign: "center", fontFamily: fonts.bodySemi, fontSize: 10.5 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  day: { alignItems: "center", justifyContent: "center" },
  dayNum: { fontFamily: fonts.bodySemi, fontSize: 12 },
  today: { textDecorationLine: "underline" },
  rCard: { borderRadius: 26, borderWidth: 1, borderColor: "rgba(233,200,119,0.65)", padding: 16, gap: 12, overflow: "hidden", backgroundColor: "#0C2F35" },
  rShare: { position: "absolute", top: 14, right: 14, width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: "rgba(233,200,119,0.5)", alignItems: "center", justifyContent: "center", zIndex: 2 },
  rOver: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 1.1, textTransform: "uppercase", color: gold.bright },
  rTitle: { fontFamily: fonts.displaySemi, fontSize: 23, color: "#F7F3E8", marginTop: -6 },
  rStats: { flexDirection: "row", gap: 8 },
  rStat: { flex: 1, borderRadius: 14, paddingVertical: 8, alignItems: "center", backgroundColor: "rgba(255,255,255,0.07)", borderWidth: 1, borderColor: "rgba(233,200,119,0.3)" },
  rStatV: { fontFamily: fonts.bodyBold, fontSize: 15, color: "#F7F3E8" },
  rStatL: { fontFamily: fonts.bodySemi, fontSize: 10, color: gold.soft, marginTop: 2 },
  rDay: { alignItems: "center", justifyContent: "center", borderRadius: 14, gap: 3 },
  rToday: { backgroundColor: "rgba(233,200,119,0.14)", borderWidth: 1, borderColor: "rgba(233,200,119,0.6)" },
  rNum: { fontFamily: fonts.bodySemi, fontSize: 12.5, color: "#F7F3E8" },
  marks: { flexDirection: "row", alignItems: "center", gap: 5, height: 10 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.18)" },
  dia: { width: 6, height: 6, transform: [{ rotate: "45deg" }], backgroundColor: "rgba(255,255,255,0.18)" },
  dotOn: { backgroundColor: gold.bright },
  legend: { flexDirection: "row", justifyContent: "center", flexWrap: "wrap", gap: 14 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  legendText: { fontFamily: fonts.body, fontSize: 11.5, color: "#BFD3CB" },
});

const sheet = StyleSheet.create({
  section: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: gold.soft, marginTop: 10, marginBottom: 8 },
  times: { height: 46, borderRadius: 16, borderWidth: 1, borderColor: gold.soft, backgroundColor: "rgba(233,200,119,0.12)", flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14, marginTop: 6 },
  timesText: { fontFamily: fonts.bodySemi, fontSize: 14, color: "#F7F3E8", flexShrink: 1, flexGrow: 1 },
  five: { flexDirection: "row", gap: 6 },
  pray: { flex: 1, height: 88, borderRadius: 18, borderWidth: 1, borderColor: "rgba(233,200,119,0.35)", backgroundColor: "rgba(255,255,255,0.06)", alignItems: "center", justifyContent: "space-between", paddingVertical: 8, paddingHorizontal: 2 },
  on: { backgroundColor: gold.bright, borderColor: gold.bright },
  prayAr: { fontFamily: fonts.quran, fontSize: 14, lineHeight: 35, color: gold.bright },
  prayName: { fontFamily: fonts.bodySemi, fontSize: 12.5, color: "#F7F3E8" },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: gold.soft, alignItems: "center", justifyContent: "center" },
  dotOn: { backgroundColor: "#FFF8E6", borderColor: "#FFF8E6" },
  fastRow: { flexDirection: "row", gap: 8 },
  fastOpt: { flex: 1, height: 48, paddingHorizontal: 5, borderRadius: 16, borderWidth: 1, borderColor: "rgba(233,200,119,0.35)", backgroundColor: "rgba(255,255,255,0.06)", alignItems: "center", justifyContent: "center" },
  fastText: { fontFamily: fonts.bodySemi, fontSize: 14.5, textAlign: "center", color: "#F7F3E8" },
  missOn: { backgroundColor: "#B8566A", borderColor: "#B8566A" },
  excOn: { backgroundColor: "#6E5A8E", borderColor: "#8D7AB0" },
  note: { fontFamily: fonts.body, fontSize: 11.5, color: "#CDBEDC", marginTop: 6 },
  pair: { flexDirection: "row", gap: 8 },
  half: { flex: 1, height: 70, borderRadius: 18, borderWidth: 1, borderColor: "rgba(233,200,119,0.35)", backgroundColor: "rgba(255,255,255,0.06)", flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12 },
  halfOver: { fontFamily: fonts.bodySemi, fontSize: 13.5, color: "#F7F3E8" },
  halfAr: { fontFamily: fonts.quran, fontSize: 15, lineHeight: 38, color: gold.bright },
  halfN: { fontFamily: fonts.bodyBold, fontSize: 22, color: gold.bright },
  step: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: gold.soft, alignItems: "center", justifyContent: "center" },
  stepPlus: { backgroundColor: gold.bright, borderColor: gold.bright },
  stepT: { fontFamily: fonts.bodyBold, fontSize: 18, color: "#F7F3E8" },
});
