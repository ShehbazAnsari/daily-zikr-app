// Namaz tracker: a month of prayers at a glance, and in Ramadan a special
// 30-night view with prayers, fasts, taraweeh and juz. Tap any day (today or
// earlier) to fill it in.
import React, { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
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
import { CheckIcon, ChevronIcon, FlameIcon } from "./Icons";
import { DayRing } from "./Rings";
import { ShareSheet } from "./ShareCards";
import { ShareIcon } from "./Icons";
import { toHijri } from "../hijri";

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
export function DaySheet({ date, ramadan, onClose }) {
  const { state, update, now } = useApp();
  const { height } = useWindowDimensions();
  const today = localDate(now);
  if (!date) return <Sheet tone="duas" visible={false} onClose={onClose} title="" />;
  const mask = date === today && state.prayed.date === today ? state.prayed.done.reduce((m, v, i) => (v ? m | (1 << i) : m), 0) : state.prayLog[date] || 0;
  const done = doneOf(mask);
  const n = done.filter(Boolean).length;
  const rows = FIVE.map((p, i) => ({ key: p.key, label: t(p.label), arabic: p.arabic, on: done[i], toggle: () => update((s) => setPrayedOn(s, date, i, !done[i], today)) }));
  const fast = ramadan ? (state.fasts[ramadan.year] || [])[ramadan.day - 1] || "" : "";
  const extra = [];
  if (ramadan) {
    const tar = !!(state.taraweeh[ramadan.year] || [])[ramadan.day - 1];
    extra.push({ key: "taraweeh", label: t("Taraweeh"), arabic: "تَرَاوِيح", on: tar, toggle: () => update((s) => toggleTaraweeh(s, ramadan.year, ramadan.day)) });
  }
  const tick = (r) => (
    <PressableScale key={r.key} onPress={r.toggle} accessibilityRole="checkbox" accessibilityState={{ checked: r.on }} accessibilityLabel={r.label}
      style={[sheet.row, r.on && sheet.rowOn]}>
      <View style={[sheet.box, r.on && sheet.boxOn]}>{r.on ? <CheckIcon size={14} color="#1D1031" /> : null}</View>
      <Text style={[sheet.label, r.on && { color: "#1D1031" }]}>{r.label}</Text>
      <Text style={[sheet.ar, r.on && { color: "#4A2A66" }]}>{r.arabic}</Text>
    </PressableScale>
  );
  return (
    <Sheet
      tone="duas"
      visible={!!date}
      onClose={onClose}
      title={ramadan ? `${t("Ramadan")} ${ramadan.day} · ${fmtDay(date)}` : fmtDay(date)}
      subtitle={t("{n}/5 prayed", { n })}
    >
      <ScrollView style={{ maxHeight: height * 0.64 }} showsVerticalScrollIndicator={false}>
      <View style={{ gap: 8 }}>
        {ramadan ? <Text style={sheet.section}>{t("Namaz")}</Text> : null}
        {rows.map(tick)}
        {ramadan ? (
          <>
            <Text style={sheet.section}>{t("Fast")}</Text>
            <View style={sheet.fastRow}>
              {[["f", t("Fasted")], ["m", t("Missed")], ["e", t("Excused")]].map(([k, label]) => (
                <PressableScale key={k} accessibilityRole="radio" accessibilityState={{ checked: fast === k }} accessibilityLabel={`${t("Fast")}: ${label}`}
                  onPress={() => update((s) => setFast(s, ramadan.year, ramadan.day, fast === k ? "" : k))}
                  style={[sheet.fastOpt, fast === k && (k === "f" ? sheet.rowOn : k === "m" ? sheet.missOn : sheet.excOn)]}>
                  <Text style={[sheet.fastText, fast === k && { color: k === "f" ? "#1D1031" : "#FFFFFF" }]}>{label}</Text>
                </PressableScale>
              ))}
            </View>
            <Text style={sheet.note}>{t("Missed and excused fasts are added to the fasts to make up.")}</Text>
            <Text style={sheet.section}>{t("Night and Quran")}</Text>
            {extra.map(tick)}
            <View style={[sheet.row, { justifyContent: "space-between" }]}>
              <Text style={[sheet.label, { flex: 0 }]}>{t("Paras read")}</Text>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <PressableScale onPress={() => update((s) => undoPara(s, ramadan.year, ramadan.day))} accessibilityLabel={t("One para less")} style={sheet.step}><Text style={sheet.stepT}>−</Text></PressableScale>
                <Text style={sheet.stepV}>{parasOn(state, ramadan.year, ramadan.day)}</Text>
                <PressableScale onPress={() => update((s) => readNextPara(s, ramadan.year, ramadan.day))} accessibilityLabel={t("One para more")} style={sheet.step}><Text style={sheet.stepT}>+</Text></PressableScale>
              </View>
            </View>
          </>
        ) : null}
      </View>
      </ScrollView>
    </Sheet>
  );
}

export function PrayerMonth({ colors, night, width }) {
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
          <Text key={d} style={[s.weekDay, { width: cell, color: colors.sub }]} numberOfLines={1}>{dayName(d)}</Text>
        ))}
      </View>
      <View style={s.grid}>
        {Array.from({ length: m.lead }).map((_, i) => <View key={`e${i}`} style={{ width: cell, height: cell }} />)}
        {m.days.map((d) => (
          <PressableScale key={d.date} disabled={d.future} onPress={() => setOpen(d.date)}
            accessibilityLabel={`${fmtDay(d.date)}: ${t("{n}/5 prayed", { n: d.count })}`}
            style={[s.day, { width: cell, height: cell, opacity: d.future ? 0.35 : 1 }, d.isToday && { backgroundColor: night ? "rgba(233,200,119,0.14)" : "rgba(201,162,77,0.14)", borderRadius: 14 }]}>
            <View style={{ width: ring, height: ring, alignItems: "center", justifyContent: "center" }}>
              <DayRing size={ring} mask={d.mask} full={d.count === 5} track={track} color={gold.base} />
              <Text style={[s.dayNum, { color: d.count === 5 ? "#1D1031" : colors.ink }, d.isToday && s.today]}>{d.day}</Text>
            </View>
          </PressableScale>
        ))}
      </View>
      <Text style={[s.sub, { color: colors.sub, textAlign: "center" }]}>{t("Tap a day to fill it in. Each ring has five parts, one for each prayer.")}</Text>
      <DaySheet date={open} onClose={() => setOpen(null)} />
      <ShareSheet visible={sharing} onClose={() => setSharing(false)} kind="month" data={{ m }} />
    </View>
  );
}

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
            <Text style={s.rStatL} numberOfLines={1}>{label}</Text>
          </View>
        ))}
      </View>
      <View style={s.grid}>
        {r.days.map((d) => (
          <PressableScale key={d.day} disabled={d.future} onPress={() => setOpen(d)}
            accessibilityLabel={`${t("Ramadan")} ${d.day}: ${t("{n}/5 prayed", { n: d.count })}${d.fast === "f" ? `, ${t("Fasted")}` : ""}${d.taraweeh ? `, ${t("Taraweeh")}` : ""}`}
            style={[s.rDay, { width: cell, height: cell + 6, opacity: d.future ? 0.4 : 1 }, d.isToday && s.rToday]}>
            <View style={{ width: ring, height: ring, alignItems: "center", justifyContent: "center" }}>
              <DayRing size={ring} mask={d.mask} full={d.count === 5} track="rgba(255,255,255,0.14)" color={gold.bright} />
              <Text style={[s.rNum, d.count === 5 && { color: "#1D1031" }]}>{d.day}</Text>
            </View>
            <View style={s.marks}>
              <Moon on={d.fast === "f"} miss={d.fast === "m" || d.fast === "e"} />
              <View style={[s.dot, d.taraweeh && s.dotOn]} />
              <View style={[s.dia, d.juz && s.dotOn]} />
            </View>
          </PressableScale>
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
  row: { height: 54, borderRadius: 16, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, borderWidth: 1, borderColor: "rgba(233,200,119,0.35)", backgroundColor: "rgba(255,255,255,0.06)" },
  rowOn: { backgroundColor: gold.bright, borderColor: gold.bright },
  box: { width: 24, height: 24, borderRadius: 8, borderWidth: 1.5, borderColor: gold.soft, alignItems: "center", justifyContent: "center" },
  boxOn: { backgroundColor: "#F7F3E8", borderColor: "#F7F3E8" },
  label: { flex: 1, fontFamily: fonts.bodySemi, fontSize: 16, color: "#F7F3E8" },
  step: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: gold.soft, alignItems: "center", justifyContent: "center" },
  stepT: { fontFamily: fonts.bodyBold, fontSize: 18, color: "#F7F3E8" },
  stepV: { fontFamily: fonts.bodyBold, fontSize: 18, color: "#F7F3E8", minWidth: 20, textAlign: "center" },
  section: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: gold.soft, marginTop: 6 },
  fastRow: { flexDirection: "row", gap: 8 },
  fastOpt: { flex: 1, height: 50, borderRadius: 16, borderWidth: 1, borderColor: "rgba(233,200,119,0.35)", backgroundColor: "rgba(255,255,255,0.06)", alignItems: "center", justifyContent: "center" },
  fastText: { fontFamily: fonts.bodySemi, fontSize: 14.5, color: "#F7F3E8" },
  missOn: { backgroundColor: "#B8566A", borderColor: "#B8566A" },
  excOn: { backgroundColor: "#6E5A8E", borderColor: "#8D7AB0" },
  note: { fontFamily: fonts.body, fontSize: 12, color: "#CDBEDC", marginTop: -2 },
  ar: { fontFamily: fonts.quran, fontSize: 19, lineHeight: 36, color: gold.bright },
});
