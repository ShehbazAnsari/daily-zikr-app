import React, { useMemo, useRef, useState } from "react";
import { ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import Text from "../components/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useShown } from "../later";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path } from "react-native-svg";
import { useApp } from "../state/AppState";
import { MOTHER_IDS, SURAHS } from "../data/surahs";
import { MOTHERS_DUA } from "../data/zikr";
import { fonts } from "../theme/fonts";
import { surahColors } from "../theme/colors";
import { Ornament } from "../components/Pattern";
import ScreenHeader from "../components/ScreenHeader";
import PressableScale from "../components/PressableScale";
import PressableStill from "../components/PressableStill";
import { HeartIcon } from "../components/Icons";
import { TAB_BAR_SPACE } from "../components/TabBar";
import Sheet, { SheetScroll } from "../components/Sheet";
import { TOOLS } from "./MotherToolScreen";
import { MONTH_WEEKS, dayOn, dueFromPeriod, isoDate, monthOfWeek, pregnancyInfo, pregnancyStart } from "../pregnancy";
import { localDate, motherDays, setDue, toggleMotherSurah } from "../state/logic";
import { t } from "../i18n";
import { refLabel } from "../i18n/names";
import Lux, { mix, shade } from "../components/Lux";
import FitText from "../components/FitText";
import CardPhoto from "../components/CardPhoto";
import ArtTile from "../components/ArtTile";
import { motherHeader, tilePhoto } from "../data/photos";



const MAX_W = 560;
// The two cards at the top: soft pink by day, deep rose at night, with rose-gold lines.
const ROSE_DAY = { base: "#FCE8E5", edge: "#DDA5A8", frame: "rgba(183,110,121,0.35)", accent: "#93465A", ink: "#4E2A31", dua: "#8A3B4C", sub: "#6B434A", track: "rgba(183,110,121,0.22)", fill: ["#E8AEB2", "#B76E79"], pill: "rgba(255,246,244,0.93)" };
const ROSE_NIGHT = { base: "#43202C", edge: "#C98A96", frame: "rgba(242,184,198,0.32)", accent: "#F5C2CC", ink: "#FBEDE6", dua: "#F9D3D8", sub: "#E9CACC", track: "rgba(242,184,198,0.2)", fill: ["#F5C9CF", "#D98C9B"], pill: "rgba(67,32,44,0.88)" };

// The two parts of the page: the due date, the tracker and the surahs; then the dua and the tools.
function Parts({ value, onChange, night, w }) {
  return (
    <View accessibilityRole="tablist" style={[styles.parts, { width: w - 40 }, night && styles.partsNight]}>
      {[["read", t("Surahs & Tracker")], ["tools", t("Duas & Tools")]].map(([k, label]) => {
        const on = k === value;
        return (
          <PressableScale key={k} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={label} onPress={() => onChange(k)} scaleTo={0.97} style={styles.part}>
            {on ? <LinearGradient colors={night ? ["#C98A96", "#93465A"] : ["#A2566B", "#6E3445"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} /> : null}
            <FitText style={[styles.partText, { color: on ? "#FFF6F0" : night ? "#E9CACC" : "#6E3445" }]} numberOfLines={1} minimumFontScale={0.6}>{label}</FitText>
          </PressableScale>
        );
      })}
    </View>
  );
}

export default function MothersScreen({ navigation }) {
  const { state, update, mother: m, motherNight } = useApp();
  const insets = useSafeAreaInsets();
  const shown = useShown(1, undefined, 1, MOTHER_IDS.length);
  const { width } = useWindowDimensions();
  const w = Math.min(width, MAX_W);
  const preg = pregnancyInfo(state.mothers.due);
  const [editing, setEditing] = useState(false);
  const today = localDate();
  // With a due date, the row shows the days of this pregnancy week (day 1 to
  // 7 of week N); without one, the last seven days.
  const weekStart = preg ? shiftDay(today, -preg.days) : shiftDay(today, -6);
  const week = motherDays(state, weekStart, 7, today);
  const readToday = ((state.mothers.surahs || {})[today] || []).filter((id) => MOTHER_IDS.includes(id));
  const [monthOpen, setMonthOpen] = useState(false);
  const [part, setPart] = useState("read");
  const tools = useShown(0, 600) > 0 || part === "tools"; // the other part is made ready in the quiet
  // What was read today, by name: there is no number to reach.
  const todayText = readToday.length ? readToday.map((id) => t(SURAHS[id].name).replace(/^Surah /, "")).join(", ") : t("Tick what you read today");

  const G = motherNight ? ROSE_NIGHT : ROSE_DAY;

  return (
    <View style={[styles.flex, { backgroundColor: m.bg }]}>
      <StatusBar style={m.statusBar} />
      <Ornament color={m.rose} opacity={0.12} />
      <ScrollView contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE + insets.bottom, alignItems: "center" }} showsVerticalScrollIndicator={false}>
        {/* The same header band as Quran and Duas, in deep rose, with a real picture. */}
        <ScreenHeader title={t("For expecting mothers")} arabic="رَبِّ هَبْ لِي" color={motherNight ? "#3E2029" : "#6E3445"} id="mothers" bg={m.bg} photo={motherHeader(motherNight)} />
        {/* Two parts, as short as each can be. Both stay ready, one is hidden, so a change is instant. */}
        <Parts value={part} onChange={setPart} night={motherNight} w={w} />
        <View style={{ width: w, paddingHorizontal: 20, gap: 10, marginTop: 12, display: part === "read" ? "flex" : "none" }}>
          <PressableStill
            onPress={() => setEditing(true)}
            accessibilityLabel={preg ? `${t("Week {n}", { n: preg.week })}, ${t(preg.trimester.name)}, ${preg.left} ${t("days to go")}. ${t("Tap to change the due date")}` : t("Add your due date")}
            style={[styles.preg, { backgroundColor: G.base, borderColor: G.edge }]}
          >
            <CardPhoto photo={tilePhoto("m_week", motherNight)} color={G.base} radius={22} strength={0.7} />
            <View pointerEvents="none" style={[styles.roseFrame, { borderColor: G.frame }]} />
            {preg ? (
              <>
                <View style={styles.pregTop}>
                  <View style={styles.flex}>
                    <Text style={[styles.over, { color: G.accent }]}>{t(preg.trimester.name)}</Text>
                    <Text style={[styles.pregWeek, { color: G.ink }]}>{t("Week {n}", { n: preg.week })}<Text style={[styles.pregDays, { color: G.sub }]}>{preg.days ? `  +${preg.days === 1 ? t("1 day") : t("{n} days", { n: preg.days })}` : ""}</Text></Text>
                  </View>
                  <View style={[styles.leftPill, { backgroundColor: G.pill, borderColor: G.edge }]}>
                    <Text style={[styles.pregLeft, { color: G.accent }]}>{preg.overdue ? t("Due date passed") : `${preg.left}`}</Text>
                    {!preg.overdue ? <Text style={[styles.sub, { color: G.sub, textAlign: "center" }]}>{t("days to go")}</Text> : null}
                  </View>
                </View>
                <View style={[styles.pregBar, { backgroundColor: G.track }]}>
                  <LinearGradient colors={G.fill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.pregFill, { width: `${Math.round(preg.progress * 100)}%` }]} />
                </View>
                <Text style={[styles.sub, styles.pregNote, { color: G.sub }]}>{preg.overdue ? t("May Allah make it easy for you and keep you both safe. Stay in touch with your doctor.") : t(preg.trimester.note)}</Text>
              </>
            ) : (
              <>
                <Text style={[styles.over, { color: G.accent }]}>{t("Your pregnancy")}</Text>
                <Text style={[styles.name, { color: G.ink }]}>{t("Add your due date")}</Text>
                <Text style={[styles.sub, styles.pregNote, { color: G.sub }]}>{t("See your week and trimester, with a gentle note for each stage. Saved only on this phone.")}</Text>
              </>
            )}
          </PressableStill>

          {/* Today's surahs at a glance, and the week behind them. */}
          <PressableStill onPress={() => setMonthOpen(true)} style={[styles.tracker, { backgroundColor: m.card, borderColor: m.rose + "55" }]}
            accessibilityLabel={`${t("Today")}: ${todayText}. ${preg ? t("See all nine months") : t("See the month")}`}>
            <Lux from={motherNight ? shade(m.card, 0.06) : "#FFFFFF"} to={motherNight ? shade(m.card, -0.2) : "#FBEDEB"} frame={m.rose + "33"} radius={20} />
            <View style={styles.trackTop}>
              <View style={styles.flex}>
                <Text style={[styles.trackOver, { color: m.rose }]}>{preg ? `${t("Week {n}", { n: preg.week })} · ${t("Today")}` : t("Today")}</Text>
                <FitText style={[styles.trackBig, { color: m.ink }]} numberOfLines={2} minimumFontScale={0.6}>{todayText}</FitText>
                <Text style={[styles.sub, { color: m.sub }]}>{t("Read any of them, on any day. Only what you tick is kept.")}</Text>
              </View>
              <View style={[styles.ring, { borderColor: m.rose + "44" }]}>
                <Text style={[styles.ringText, { color: m.rose }]}>{readToday.length ? `✓ ${readToday.length}` : "–"}</Text>
              </View>
            </View>
            <View style={styles.weekRow}>
              {week.map((d) => {
                if (d.future) {
                  const wdF = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(`${d.date}T12:00:00`).getDay()];
                  return (
                    <View key={d.date} style={[styles.weekCell, { opacity: 0.4 }]}>
                      <View style={[styles.weekBar, { backgroundColor: m.rose + "12", borderColor: "transparent", borderStyle: "dashed" }]} />
                      <FitText style={[styles.weekLabel, { color: m.sub }]} numberOfLines={1}>{t(wdF)}</FitText>
                    </View>
                  );
                }
                const n = d.ids.filter((id) => MOTHER_IDS.includes(id)).length;
                const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(`${d.date}T12:00:00`).getDay()];
                return (
                  <View key={d.date} style={styles.weekCell}>
                    <View style={[styles.weekBar, { backgroundColor: m.rose + "22", borderColor: d.isToday ? m.rose : "transparent" }]}>
                      {n ? <View style={[styles.weekFill, { height: "100%", backgroundColor: m.rose }]} /> : null}
                      {n ? <Text style={styles.weekN}>{n}</Text> : null}
                    </View>
                    <FitText style={[styles.weekLabel, { color: d.isToday ? m.rose : m.sub }]} numberOfLines={1}>{t(wd)}</FitText>
                  </View>
                );
              })}
            </View>
            <Text style={[styles.seeMonth, { color: m.rose }]}>{preg ? t("See all nine months") : t("See the month")} ›</Text>
          </PressableStill>
          {MOTHER_IDS.slice(0, shown).map((id, i) => {
            const s = SURAHS[id];
            const sc = surahColors[id][motherNight ? "night" : "day"];
            const saved = state.pages[id];
            return (
              <View key={id}>
                <PressableStill
                  onPress={() => navigation.navigate("Reader", { surah: id })}
                  accessibilityLabel={`${t(s.name)}. ${t(s.note)}. ${t("{n} pages", { n: s.pages.length })}`}
                  style={[styles.card, { backgroundColor: m.card, borderColor: sc.accent + (motherNight ? "88" : "55") }]}
                >
                  <Lux from={motherNight ? shade(m.card, 0.06) : "#FFFFFF"} to={motherNight ? shade(m.card, -0.2) : mix("#FFFFFF", sc.tint, 0.55)} frame={sc.accent + "33"} radius={20} />
                  <View style={[styles.badge, { backgroundColor: sc.tint, borderColor: sc.accent }]}>
                    <Text style={[styles.badgeText, { color: sc.accent }]}>{i + 1}</Text>
                  </View>
                  <View style={styles.flex}>
                    <Text style={[styles.name, { color: m.ink }]}>{t(s.name)}</Text>
                    <FitText style={[styles.sub, { color: m.sub }]} numberOfLines={4}>
                      {t(s.note)}{saved > 0 ? ` · ${t("on page {n}", { n: saved + 1 })}` : ""}
                    </FitText>
                  </View>
                  <Text style={[styles.arabic, { color: sc.accent }]}>{s.arabic}</Text>
                  <PressableScale onPress={() => update((st) => toggleMotherSurah(st, id, today))} hitSlop={8}
                    accessibilityRole="checkbox" accessibilityState={{ checked: readToday.includes(id) }}
                    accessibilityLabel={`${t(s.name)}: ${readToday.includes(id) ? t("Read today") : t("Mark as read today")}`}
                    style={[styles.tick, readToday.includes(id) ? { backgroundColor: sc.accent, borderColor: sc.accent } : { borderColor: sc.accent + "88" }]}>
                    {readToday.includes(id) ? <Text style={styles.tickMark}>✓</Text> : null}
                  </PressableScale>
                </PressableStill>
              </View>
            );
          })}
        </View>
        {tools ? (
        <View style={{ width: w, paddingHorizontal: 20, gap: 10, marginTop: 12, display: part === "tools" ? "flex" : "none" }}>
          {/* The dua and the pregnancy card: a real picture on the right melting
              into the card, with a rose edge and frame. */}
          <View style={[styles.duaCard, { backgroundColor: G.base, borderColor: G.edge }]}>
            <CardPhoto photo={tilePhoto("m_dua", motherNight)} color={G.base} radius={22} strength={0.7} words={0.44} />
            <View pointerEvents="none" style={[styles.roseFrame, { borderColor: G.frame }]} />
            <View style={styles.duaWords}>
            <View style={styles.duaHeart}><HeartIcon color={G.accent} size={22} inner /></View>
            <Text style={[styles.dua, { color: G.dua }]}>{MOTHERS_DUA.arabic}</Text>
            </View>
            <Text style={[styles.duaMeaning, { color: G.sub }]}>{t(MOTHERS_DUA.meaning)} ({refLabel(MOTHERS_DUA.ref)})</Text>
          </View>
          <Text style={[styles.over, { color: m.rose, marginTop: 8 }]}>{t("Tools")}</Text>
          <View style={styles.tools}>
            {Object.entries(TOOLS).map(([k, tk], i) => {
              const tone = motherNight
                ? { bg: ["#5C3A44", "#2A1A20"], border: "rgba(217,154,164,0.45)", frame: "rgba(233,200,119,0.25)", ink: "#F7E6E3", sub: "#D9B4B8" }
                : { light: true, bg: ["#FBE7E3", "#EFC6C6"], border: "#E3BDB8", frame: "rgba(201,162,77,0.4)", ink: "#4E2A31", sub: "#7E4E55" };
              return (
                <View key={k} style={styles.toolWrap}>
                  <ArtTile tone={tone} height={124} onPress={() => navigation.navigate("MotherTool", { tool: k })} label={`${t(tk.title)}. ${t(tk.sub)}`}
                    photo={tilePhoto(`m_${k}`, motherNight)}
                    top={<FitText style={[styles.toolAr, { color: motherNight ? "#F2D58A" : "#7E5516" }, motherNight && styles.toolArNight]} numberOfLines={1}>{tk.arabic}</FitText>}
                    title={t(tk.title)} sub={t(tk.sub)} />
                </View>
              );
            })}
          </View>
        </View>
        ) : null}
      </ScrollView>
      {preg ? (
        <NineMonths visible={monthOpen} onClose={() => setMonthOpen(false)} state={state} today={today} preg={preg} due={state.mothers.due} />
      ) : (
        <MonthSheet visible={monthOpen} onClose={() => setMonthOpen(false)} state={state} today={today} onDue={() => { setMonthOpen(false); setTimeout(() => setEditing(true), 320); }} />
      )}
      <DueSheet visible={editing} onClose={() => setEditing(false)} due={state.mothers.due} onSave={(d) => update((s) => setDue(s, d))} />
    </View>
  );
}

const shiftDay = (iso, n) => {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + n);
  return isoDate(d);
};
const MONTH_FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const daysRead = (n) => (n === 1 ? t("Read on 1 day") : t("Read on {n} days", { n }));

// The surah ticks by calendar month, when no due date is set: a day on which
// anything was read is filled. No day is marked as missed.
function MonthSheet({ visible, onClose, state, today, onDue }) {
  // The sheet is always deep rose, so its colours are fixed and light.
  const m = { ink: "#F7E6E3", sub: "#EBC9CF", rose: "#F2B8C6" };
  const [back, setBack] = useState(0); // 0 = this month, 1 = last month, up to nine back
  const t0 = new Date(`${today}T12:00:00`);
  const first = new Date(t0.getFullYear(), t0.getMonth() - back, 1, 12);
  const daysIn = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const days = motherDays(state, isoDate(first), daysIn, today);
  const read = (d) => d.ids.filter((id) => MOTHER_IDS.includes(id)).length;
  const some = days.filter((d) => read(d) > 0).length;
  const total = days.reduce((n, d) => n + read(d), 0);
  const lead = first.getDay(); // empty cells before the 1st (weeks start on Sunday)
  const cells = [...Array.from({ length: lead }, () => null), ...days];
  return (
    <Sheet tone="mothers" visible={visible} onClose={() => { setBack(0); onClose(); }} title={`${t(MONTH_FULL[first.getMonth()])} ${first.getFullYear()}`}>
      <View style={styles.monthNav}>
        <PressableScale onPress={() => setBack((n) => Math.min(8, n + 1))} disabled={back === 8} accessibilityLabel={t("Previous")} style={[styles.monthBtn, { borderColor: m.rose + "66", opacity: back === 8 ? 0.35 : 1 }]}>
          <Text style={[styles.monthBtnText, { color: m.rose }]}>‹</Text>
        </PressableScale>
        <View style={styles.flex}>
          <Text style={[styles.monthSum, { color: m.ink }]}>{t("{n} surahs read", { n: total })}</Text>
          <Text style={[styles.sub, { color: m.sub, textAlign: "center" }]}>{daysRead(some)}</Text>
        </View>
        <PressableScale onPress={() => setBack((n) => Math.max(0, n - 1))} disabled={back === 0} accessibilityLabel={t("Next")} style={[styles.monthBtn, { borderColor: m.rose + "66", opacity: back === 0 ? 0.35 : 1 }]}>
          <Text style={[styles.monthBtnText, { color: m.rose }]}>›</Text>
        </PressableScale>
      </View>
      <View style={styles.monthHead}>
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((w) => (
          <FitText key={w} style={[styles.monthWd, { color: m.sub }]} numberOfLines={1}>{t(w)}</FitText>
        ))}
      </View>
      <View style={styles.monthGrid}>
        {cells.map((d, i) => {
          if (!d) return <View key={`e${i}`} style={styles.monthCell} />;
          const n = read(d);
          return (
            <View key={d.date} style={[styles.monthCell, { opacity: d.future ? 0.35 : 1 }]}
              accessible accessibilityLabel={`${Number(d.date.slice(8))}: ${t("{n} surahs read", { n })}`}>
              <View style={[styles.monthCup, { borderColor: d.isToday ? m.rose : m.rose + "33", backgroundColor: m.rose + "12" }]}>
                <View style={[styles.monthFill, { height: n ? "100%" : 0, backgroundColor: m.rose + "CC" }]} />
                <Text style={[styles.monthDay, { color: n ? "#3A1A22" : m.ink }]}>{Number(d.date.slice(8))}</Text>
              </View>
            </View>
          );
        })}
      </View>
      <PressableScale onPress={onDue} accessibilityLabel={t("Add your due date")} style={[styles.nineAdd, { borderColor: "#E9C87788" }]}>
        <Text style={styles.nineAddText}>{t("Add your due date to follow all nine months here.")}</Text>
        <Text style={styles.nineAddGo}>›</Text>
      </PressableScale>
    </Sheet>
  );
}

// The whole pregnancy, month by month: nine medallions that fill as she reads,
// and under them the weeks of the chosen month, seven days to a row.
function NineMonths({ visible, onClose, state, today, preg, due }) {
  const now = preg ? monthOfWeek(preg.week) : 0;
  const [pick, setPick] = useState(null);
  const month = pick === null ? now : pick;
  const m = { ink: "#F7E6E3", sub: "#EBC9CF", rose: "#F2B8C6" };
  const start = pregnancyStart(due);
  const read = (d) => d.ids.filter((id) => MOTHER_IDS.includes(id)).length;
  const late = preg && preg.week > 40 ? preg.week : 40;
  const kept = useRef([]); // stays while the panel slides away
  const months = useMemo(() => (visible ? MONTH_WEEKS.map(([a, b], i) => {
    const last = i === 8 ? late : b;
    const days = motherDays(state, dayOn(start, (a - 1) * 7), (last - a + 1) * 7, today);
    const total = days.reduce((n, d) => n + read(d), 0);
    return { a, b: last, days, total, some: days.filter((d) => read(d) > 0).length, gone: days.filter((d) => !d.future).length };
  }) : kept.current), [visible, state.mothers.surahs, start, today, late]);
  kept.current = months;
  const cur = months[month];
  if (!cur) return <Sheet tone="mothers" visible={false} onClose={onClose} title="" />;
  const weeks = [];
  for (let i = 0; i < cur.days.length; i += 7) weeks.push(cur.days.slice(i, i + 7));
  return (
    <Sheet tone="mothers" visible={visible} onClose={() => { setPick(null); onClose(); }} title={t("Your nine months")} subtitle={preg ? `${t("Week {n}", { n: preg.week })} · ${t(preg.trimester.name)} · ${fmtDay(due)}` : fmtDay(due)}>
      <SheetScroll>
      <View style={styles.nineRow} accessibilityRole="tablist">
        {months.map((x, i) => {
          const on = i === month;
          const pct = x.days.length ? Math.min(1, x.some / x.days.length) : 0;
          const past = i < now;
          return (
            <PressableScale key={i} onPress={() => setPick(i)} accessibilityRole="tab" accessibilityState={{ selected: on }}
              accessibilityLabel={`${t("Month {n}", { n: i + 1 })}. ${t("{n} surahs read", { n: x.total })}`} style={styles.nineCell}>
              <View style={[styles.nineMedal, { borderColor: on ? "#F0D084" : i === now ? m.rose : "rgba(242,184,198,0.35)", opacity: i > now && !on ? 0.6 : 1 }]}>
                <View style={[styles.nineFill, { height: `${Math.round(pct * 100)}%` }]} />
                {on ? <LinearGradient colors={["#F0D084", "#C9A24D"]} style={StyleSheet.absoluteFill} /> : null}
                <Text style={[styles.nineNum, { color: on ? "#3A1A22" : m.ink }]}>{i + 1}</Text>
              </View>
              <View style={[styles.nineDot, { backgroundColor: i === now ? "#F0D084" : past ? m.rose + "99" : "transparent" }]} />
            </PressableScale>
          );
        })}
      </View>
      <Text style={styles.nineTitle} accessibilityRole="header">{t("Month {n}", { n: month + 1 })}</Text>
      <Text style={[styles.sub, { color: m.sub, textAlign: "center" }]}>{t("Weeks {a} to {b}", { a: cur.a, b: cur.b })} · {fmtDay(cur.days[0].date)}</Text>
      <View style={styles.nineStats}>
        <Text style={[styles.nineStat, { color: m.ink }]}>{t("{n} surahs read", { n: cur.total })}</Text>
        <Text style={[styles.nineStat, { color: "#F0D084" }]}>{daysRead(cur.some)}</Text>
      </View>
      {weeks.map((wk, wi) => (
        <View key={wk[0].date} style={styles.nineWeek}>
          <FitText style={[styles.nineWeekText, { color: preg && preg.week === cur.a + wi ? "#F0D084" : m.sub }]} numberOfLines={2} minimumFontScale={0.6}>{t("Week {n}", { n: cur.a + wi })}</FitText>
          {wk.map((d) => {
            const n = read(d);
            return (
              <View key={d.date} style={[styles.nineDay, { opacity: d.future ? 0.42 : 1 }]} accessible accessibilityLabel={`${fmtDay(d.date)}: ${t("{n} surahs read", { n })}`}>
                <View style={[styles.monthCup, styles.nineCup, { borderColor: d.isToday ? "#F0D084" : m.rose + "33", backgroundColor: m.rose + "12" }]}>
                  <View style={[styles.monthFill, { height: n ? "100%" : 0, backgroundColor: m.rose + "CC" }]} />
                  <Text style={[styles.monthDay, { lineHeight: 33, fontSize: 12.5, color: n ? "#3A1A22" : m.ink }]}>{Number(d.date.slice(8))}</Text>
                </View>
              </View>
            );
          })}
        </View>
      ))}
      </SheetScroll>
    </Sheet>
  );
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
// "2027-05-14" -> "14 May 2027", month in the chosen language.
const fmtDay = (iso) => {
  const d = new Date(`${iso}T12:00:00`);
  return `${d.getDate()} ${t(MONTHS[d.getMonth()])} ${d.getFullYear()}`;
};

// Pick a date with + and − buttons (no extra date-picker library needed).
function DueSheet({ visible, onClose, due, onSave }) {
  const [mode, setMode] = useState("due");
  const today = new Date();
  const [date, setDate] = useState(() => (due ? new Date(`${due}T12:00:00`) : addDays(today, 140)));
  const result = mode === "due" ? isoDate(date) : dueFromPeriod(isoDate(date));
  const info = pregnancyInfo(result);
  const step = (unit, n) => {
    if (unit === "d") setDate((d) => addDays(d, n));
    else if (unit === "m") setDate((d) => new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), 28), 12));
    else setDate((d) => new Date(d.getFullYear() + n, d.getMonth(), Math.min(d.getDate(), 28), 12));
  };
  const parts = [["d", String(date.getDate())], ["m", t(MONTHS[date.getMonth()])], ["y", String(date.getFullYear())]];
  return (
    <Sheet tone="mothers" visible={visible} onClose={onClose} title={t("Your due date")} subtitle={t("Or the first day of your last period")}>
      <View style={sheet.segment}>
        {[["due", t("Due date")], ["period", t("Last period")]].map(([k, label]) => (
          <PressableScale key={k} onPress={() => { setMode(k); setDate(k === "due" ? addDays(today, 140) : addDays(today, -140)); }} style={[sheet.segBtn, mode === k && sheet.segOn]}>
            <Text style={[sheet.segText, mode === k && { color: "#0B2230" }]}>{label}</Text>
          </PressableScale>
        ))}
      </View>
      <View style={sheet.pick}>
        {parts.map(([u, v]) => (
          <View key={u} style={sheet.col}>
            <PressableScale onPress={() => step(u, 1)} accessibilityLabel={`+ ${t(u === "d" ? "day" : u === "m" ? "month" : "year")}`} style={sheet.stepBtn}><Text style={sheet.stepText}>+</Text></PressableScale>
            <Text style={sheet.value}>{v}</Text>
            <PressableScale onPress={() => step(u, -1)} accessibilityLabel={`− ${t(u === "d" ? "day" : u === "m" ? "month" : "year")}`} style={sheet.stepBtn}><Text style={sheet.stepText}>−</Text></PressableScale>
          </View>
        ))}
      </View>
      <Text style={sheet.info}>
        {info ? `${t("Due")} ${fmtDay(result)} · ${t("week {n} now", { n: info.week })}` : t("This date doesn't fit a pregnancy of up to 40 weeks.")}
      </Text>
      <PressableScale disabled={!info} accessibilityLabel={t("Save due date")} onPress={() => { onSave(result); onClose(); }} style={[sheet.save, !info && { opacity: 0.5 }]}>
        <Text style={sheet.saveText}>{t("Save")}</Text>
      </PressableScale>
      {due ? (
        <PressableScale onPress={() => { onSave(null); onClose(); }} style={sheet.clear}>
          <Text style={sheet.clearText}>{t("Remove due date")}</Text>
        </PressableScale>
      ) : null}
    </Sheet>
  );
}

const sheet = StyleSheet.create({
  segment: { flexDirection: "row", padding: 4, borderRadius: 16, gap: 4, backgroundColor: "rgba(255,255,255,0.10)" },
  segBtn: { flex: 1, minHeight: 40, paddingHorizontal: 6, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  segOn: { backgroundColor: "#E9C877" },
  segText: { fontFamily: fonts.bodySemi, fontSize: 13, color: "#F3E3E6", textAlign: "center" },
  pick: { flexDirection: "row", justifyContent: "center", gap: 14, marginVertical: 14 },
  col: { alignItems: "center", gap: 6, minWidth: 78 },
  stepBtn: { width: 48, height: 40, borderRadius: 12, borderWidth: 1, borderColor: "rgba(201,162,77,0.5)", alignItems: "center", justifyContent: "center" },
  stepText: { fontFamily: fonts.bodyBold, fontSize: 20, color: "#F7F3E8" },
  value: { fontFamily: fonts.display, fontSize: 26, color: "#F7F3E8" },
  info: { fontFamily: fonts.body, fontSize: 13, color: "#EBD3D7", textAlign: "center", marginBottom: 12 },
  save: { height: 50, borderRadius: 16, backgroundColor: "#C9A24D", alignItems: "center", justifyContent: "center" },
  saveText: { fontFamily: fonts.bodyBold, fontSize: 15, color: "#0B2230" },
  clear: { height: 44, alignItems: "center", justifyContent: "center", marginTop: 4 },
  clearText: { fontFamily: fonts.bodySemi, fontSize: 13, color: "#E6A9B3" },
});

const styles = StyleSheet.create({
  parts: { flexDirection: "row", padding: 5, gap: 4, borderRadius: 18, borderWidth: 1, backgroundColor: "#F6DDDB", borderColor: "#E3BDB8", marginTop: 14 },
  partsNight: { backgroundColor: "#3A1E27", borderColor: "rgba(217,154,164,0.45)" },
  part: { flex: 1, height: 44, borderRadius: 14, overflow: "hidden", alignItems: "center", justifyContent: "center", paddingHorizontal: 6 },
  partText: { fontFamily: fonts.bodySemi, fontSize: 14.5 },
  flex: { flex: 1 },
  over: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase" },
  preg: { borderRadius: 22, borderWidth: 1.4, padding: 18, gap: 8, overflow: "hidden" },
  pregTop: { flexDirection: "row", gap: 10, alignItems: "flex-end", justifyContent: "space-between" },
  pregWeek: { fontFamily: fonts.display, fontSize: 32, lineHeight: 36 },
  pregDays: { fontFamily: fonts.body, fontSize: 13 },
  pregLeft: { fontFamily: fonts.display, fontSize: 26 },
  pregBar: { height: 8, borderRadius: 4, overflow: "hidden" },
  pregFill: { height: "100%", borderRadius: 4 },
  tools: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 10 },
  toolWrap: { width: "48.4%" },
  tool: { overflow: "hidden", height: 112, borderRadius: 20, borderWidth: 1, padding: 14, justifyContent: "space-between" },
  nineRow: { flexDirection: "row", gap: 4, marginTop: 4 },
  nineCell: { flex: 1, alignItems: "center", gap: 5 },
  nineMedal: { width: "100%", maxWidth: 44, aspectRatio: 1, borderRadius: 22, borderWidth: 1.4, overflow: "hidden", alignItems: "center", justifyContent: "center", backgroundColor: "rgba(242,184,198,0.1)" },
  nineFill: { position: "absolute", left: 0, right: 0, bottom: 0, backgroundColor: "rgba(242,184,198,0.45)" },
  nineNum: { fontFamily: fonts.display, fontSize: 18, fontVariant: ["lining-nums"] },
  nineDot: { width: 5, height: 5, borderRadius: 3 },
  nineTitle: { fontFamily: fonts.display, fontSize: 26, lineHeight: 32, color: "#F7E6E3", textAlign: "center", marginTop: 12, fontVariant: ["lining-nums"] },
  nineStats: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", columnGap: 18, rowGap: 2, marginTop: 8, marginBottom: 10 },
  nineStat: { fontFamily: fonts.bodySemi, fontSize: 13 },
  nineWeek: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 6 },
  nineWeekText: { width: 50, fontFamily: fonts.bodySemi, fontSize: 11.5, lineHeight: 15 },
  nineDay: { flex: 1 },
  nineCup: { width: "100%", maxWidth: 80, aspectRatio: undefined, height: 36, borderRadius: 11 },
  nineAdd: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 48, borderWidth: 1, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10, marginTop: 14 },
  nineAddText: { flex: 1, fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 18, color: "#F7E6E3" },
  nineAddGo: { fontFamily: fonts.bodyBold, fontSize: 18, color: "#F0D084" },
  toolArNight: { textShadowColor: "rgba(0,0,0,0.75)", textShadowRadius: 7, textShadowOffset: { width: 0, height: 1 } },
  toolAr: { fontFamily: fonts.quran, fontSize: 15, lineHeight: 38, textAlign: "left", maxWidth: "58%", paddingTop: 2 },
  toolTitle: { fontFamily: fonts.display, fontSize: 19 },
  duaCard: { borderRadius: 22, borderWidth: 1.4, paddingHorizontal: 18, paddingVertical: 16, gap: 6, overflow: "hidden" },
  duaWords: { width: "70%" },
  duaHeart: { marginBottom: -14 },
  roseFrame: { position: "absolute", top: 5, left: 5, right: 5, bottom: 5, borderRadius: 17, borderWidth: 1 },
  leftPill: { alignItems: "center", maxWidth: "36%", borderRadius: 16, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6 },
  pregNote: { width: "66%", lineHeight: 18 },
  archInner: { position: "absolute", left: 22, right: 22, top: 26, bottom: 6, alignItems: "center", justifyContent: "center", gap: 2 },
  title: { fontFamily: fonts.display, fontSize: 27, textAlign: "center" },
  dua: { fontFamily: fonts.quran, fontSize: 20, lineHeight: 50, textAlign: "right", writingDirection: "rtl" },
  duaMeaning: { fontFamily: fonts.body, fontSize: 12, lineHeight: 18, width: "66%" },
  card: { overflow: "hidden", minHeight: 76, borderRadius: 20, borderWidth: 1.2, paddingHorizontal: 14, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 12 },
  seeMonth: { fontFamily: fonts.bodySemi, fontSize: 12.5, textAlign: "right", marginTop: -4 },
  monthNav: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 },
  monthBtn: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  monthBtnText: { fontSize: 22, lineHeight: 26, fontFamily: fonts.bodySemi },
  monthSum: { fontFamily: fonts.display, fontSize: 20, textAlign: "center" },
  monthHead: { flexDirection: "row", marginBottom: 6 },
  monthWd: { flex: 1, textAlign: "center", fontFamily: fonts.bodyMedium, fontSize: 11 },
  monthGrid: { flexDirection: "row", flexWrap: "wrap" },
  monthCell: { width: `${100 / 7}%`, padding: 3, alignItems: "center" },
  monthCup: { width: "100%", maxWidth: 46, aspectRatio: 1, borderRadius: 12, borderWidth: 1.2, overflow: "hidden", justifyContent: "flex-end" },
  monthFill: { width: "100%" },
  monthDay: { position: "absolute", top: 0, bottom: 0, left: 0, right: 0, textAlign: "center", textAlignVertical: "center", lineHeight: 40, fontFamily: fonts.bodySemi, fontSize: 13 },
  tracker: { overflow: "hidden", borderRadius: 20, borderWidth: 1.2, padding: 16, gap: 14 },
  trackTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  trackOver: { fontFamily: fonts.bodySemi, fontSize: 11.5, letterSpacing: 0.6 },
  trackBig: { fontFamily: fonts.display, fontSize: 22 },
  ring: { width: 58, height: 58, borderRadius: 29, borderWidth: 3, alignItems: "center", justifyContent: "center" },
  ringText: { fontFamily: fonts.bodyBold, fontSize: 14 },
  weekRow: { flexDirection: "row", justifyContent: "space-between", gap: 6 },
  weekCell: { flex: 1, alignItems: "center", gap: 4 },
  weekBar: { width: "70%", maxWidth: 26, height: 40, borderRadius: 8, borderWidth: 1.2, overflow: "hidden", justifyContent: "flex-end" },
  weekN: { position: "absolute", left: 0, right: 0, bottom: 3, textAlign: "center", fontFamily: fonts.bodyBold, fontSize: 11, color: "#FFFFFF" },
  weekFill: { width: "100%", borderRadius: 6 },
  weekLabel: { fontFamily: fonts.bodyMedium, fontSize: 10.5 },
  tick: { width: 30, height: 30, borderRadius: 15, borderWidth: 1.6, alignItems: "center", justifyContent: "center" },
  tickMark: { color: "#FFFFFF", fontSize: 16, fontWeight: "700", marginTop: -1 },
  badge: { width: 44, height: 44, borderRadius: 14, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  badgeText: { fontFamily: fonts.display, fontSize: 20 },
  name: { fontFamily: fonts.display, fontSize: 19 },
  sub: { fontFamily: fonts.body, fontSize: 12, marginTop: 2 },
  arabic: { fontFamily: fonts.quran, fontSize: 20, lineHeight: 50 },
});
