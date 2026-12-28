// Share cards: a picture of your streak, your namaz month or your Ramadan,
// made on the phone and shared as an image (text on the web preview).
import React, { useRef } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Text from "./Text";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle, Path } from "react-native-svg";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { formatHijri } from "../hijri";
import { shareCard } from "../share";
import { t } from "../i18n";
import { Ornament } from "./Pattern";
import { DayRing } from "./Rings";
import { FlameIcon, ShareIcon, StarMark } from "./Icons";
import PressableScale from "./PressableScale";
import Sheet from "./Sheet";

const EXPORT = 1080; // pixels, square
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const THEMES = {
  streak: ["#17533F", "#0D3A30", "#072019"],
  month: ["#4A2A66", "#2E1B45", "#1A0F29"],
  ramadan: ["#134A3D", "#0C2F35", "#161A3C"],
};

// The text that goes with the picture (and alone on the web).
export function shareText(kind, d) {
  if (kind === "streak") return `${t("{n}-day streak", { n: d.streak })} 🔥\n${t("Quran, zikr and duas every day with Zahra.")}`;
  if (kind === "month") return `${t("Namaz in {month}: {p}%", { month: `${t(MONTHS[d.m.month - 1])} ${d.m.year}`, p: d.m.percent })} · ${d.m.full === 1 ? t("1 full day") : t("{n} full days", { n: d.m.full })}\n${t("Tracking my prayers with Zahra.")}`;
  return `${t("Ramadan {year}", { year: d.r.year })} 🌙 ${t("Fasts")} ${d.r.fasts}/${d.r.total} · ${t("Taraweeh")} ${d.r.taraweeh} · ${t("Para")} ${d.r.juz}/30\n${t("Tracking my fasts, paras and duas with Zahra.")}`;
}

export function ShareSheet({ visible, onClose, kind, data }) {
  const { width } = useWindowDimensions();
  const ref = useRef(null);
  const S = Math.min(width - 48, 340);
  if (!kind || !data) return <Sheet visible={false} onClose={onClose} title="" />;
  return (
    <Sheet visible={visible} onClose={onClose} tone={kind === "month" ? "duas" : "quran"} title={t("Share")} subtitle={t("A picture made on your phone")}>
      <View style={{ alignItems: "center", gap: 14 }}>
        <View ref={ref} collapsable={false} style={{ width: S, height: S, borderRadius: S * 0.06, overflow: "hidden" }}>
          <Card kind={kind} d={data} S={S} />
        </View>
        <PressableScale onPress={() => shareCard(ref, shareText(kind, data), { size: EXPORT })} accessibilityLabel={t("Share picture")} style={st.btn}>
          <ShareIcon color="#0B2230" />
          <Text style={st.btnText}>{t("Share picture")}</Text>
        </PressableScale>
      </View>
    </Sheet>
  );
}

function Card({ kind, d, S }) {
  const u = S / 100; // one unit = 1% of the card
  return (
    <View style={StyleSheet.absoluteFill}>
      <LinearGradient colors={THEMES[kind]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <Ornament color="#C9A24D" opacity={0.12} size={S / 6} even />
      <LinearGradient colors={["rgba(233,200,119,0.22)", "rgba(233,200,119,0)"]} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 0.6 }} style={StyleSheet.absoluteFill} />
      <View style={[st.frame, { top: 3 * u, left: 3 * u, right: 3 * u, bottom: 3 * u, borderRadius: 4.5 * u }]} />
      <View style={[st.frame, { top: 4.6 * u, left: 4.6 * u, right: 4.6 * u, bottom: 4.6 * u, borderRadius: 3.6 * u, borderColor: "rgba(233,200,119,0.25)" }]} />
      <View style={{ flex: 1, paddingHorizontal: 8 * u, paddingTop: 8 * u, alignItems: "center" }}>
        {kind === "streak" ? <Streak d={d} u={u} /> : kind === "month" ? <Month d={d} u={u} /> : <Ramadan d={d} u={u} />}
      </View>
      <View style={[st.foot, { position: "absolute", left: 0, right: 0, bottom: 7 * u }]}>
          <Text style={[st.brand, { fontSize: 5.4 * u }]}>Zahra</Text>
          <Text style={[st.footSub, { fontSize: 3 * u }]}>{d.hijri ? formatHijri(d.hijri) : t("Quran · Zikr · Duas")}</Text>
      </View>
    </View>
  );
}

function Streak({ d, u }) {
  return (
    <View style={{ alignItems: "center" }}>
      <View style={{ marginTop: 1 * u }}><StarMark size={7 * u} color={gold.base} /></View>
      <View style={{ width: 22 * u, height: 22 * u, alignItems: "center", justifyContent: "center", marginTop: 1 * u }}>
        <Svg width={22 * u} height={22 * u} style={StyleSheet.absoluteFill}>
          <Circle cx={11 * u} cy={11 * u} r={10.4 * u} fill="rgba(233,200,119,0.12)" stroke="rgba(233,200,119,0.6)" strokeWidth={0.4 * u} />
        </Svg>
        <View><FlameIcon color={gold.bright} size={11 * u} /></View>
      </View>
      <Text style={[st.huge, { fontSize: 19 * u, lineHeight: 23 * u, marginTop: 1.5 * u }]}>{d.streak}</Text>
      <Text style={[st.label, { fontSize: 5.2 * u }]}>{d.streak === 1 ? t("day streak") : t("days streak")}</Text>
      <Text style={[st.line, { fontSize: 3.6 * u, marginTop: 1.5 * u }]}>{t("Quran, zikr and duas every day")}</Text>
      {d.prayFull > 0 ? (
        <View style={[st.pill, { marginTop: 4 * u, paddingHorizontal: 4 * u, height: 7 * u, borderRadius: 3.5 * u }]}>
          <Text style={[st.pillText, { fontSize: 3.3 * u }]}>{t("Namaz · {n} days of all five", { n: d.prayFull })}</Text>
        </View>
      ) : null}
    </View>
  );
}

function Month({ d, u }) {
  const m = d.m;
  const cell = 8 * u;
  return (
    <View style={{ alignItems: "center", alignSelf: "stretch" }}>
      <Text style={[st.over, { fontSize: 3.2 * u }]}>{t("Namaz tracker")}</Text>
      <Text style={[st.title, { fontSize: 7 * u, lineHeight: 9 * u }]}>{`${t(MONTHS[m.month - 1])} ${m.year}`}</Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 4 * u, marginTop: 0.5 * u }}>
        <Text style={[st.big, { fontSize: 9 * u, lineHeight: 11 * u }]}>{m.percent}%</Text>
        <Text style={[st.line, { fontSize: 3.4 * u, textAlign: "left" }]}>{`${t("{n} of {m} prayers", { n: m.prayed, m: m.possible })}\n${m.full === 1 ? t("1 full day") : t("{n} full days", { n: m.full })}`}</Text>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", width: cell * 7, marginTop: 1.5 * u }}>
        {Array.from({ length: m.lead }).map((_, i) => <View key={`e${i}`} style={{ width: cell, height: cell }} />)}
        {m.days.map((x) => (
          <View key={x.date} style={{ width: cell, height: cell, alignItems: "center", justifyContent: "center", opacity: x.future ? 0.3 : 1 }}>
            <View style={{ width: cell * 0.82, height: cell * 0.82, alignItems: "center", justifyContent: "center" }}>
              <DayRing size={cell * 0.82} mask={x.mask} full={x.count === 5} track="rgba(255,255,255,0.16)" color={gold.bright} />
              <Text style={{ fontFamily: fonts.bodySemi, fontSize: 2.3 * u, color: x.count === 5 ? "#1D1031" : "#EDE3F5" }}>{x.day}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

function Ramadan({ d, u }) {
  const r = d.r;
  const cell = 10.4 * u;
  const stats = [[t("Fasts"), `${r.fasts}/${r.total}`], [t("Taraweeh"), `${r.taraweeh}`], [t("Para"), `${r.juz}/30`], [t("Prayers"), `${r.prayed}`]];
  return (
    <View style={{ alignItems: "center", alignSelf: "stretch" }}>
      <Text style={[st.over, { fontSize: 3.2 * u }]}>{t("Ramadan {year}", { year: r.year })}</Text>
      <Text style={[st.title, { fontSize: 7 * u, lineHeight: 9 * u }]}>{t("Ramadan Mubarak")}</Text>
      <View style={{ flexDirection: "row", gap: 2 * u, marginTop: 1.5 * u }}>
        {stats.map(([l, v]) => (
          <View key={l} style={[st.stat, { paddingVertical: 1 * u, width: 17 * u, borderRadius: 2.6 * u }]}>
            <Text style={[st.statV, { fontSize: 4.6 * u }]}>{v}</Text>
            <Text style={[st.statL, { fontSize: 2.6 * u }]} numberOfLines={1}>{l}</Text>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", width: cell * 6, marginTop: 1.5 * u }}>
        {r.days.map((x) => (
          <View key={x.day} style={{ width: cell, height: cell * 0.8, alignItems: "center", justifyContent: "center", opacity: x.future ? 0.3 : 1 }}>
            <View style={{ width: cell * 0.62, height: cell * 0.62, alignItems: "center", justifyContent: "center" }}>
              <DayRing size={cell * 0.62} mask={x.mask} full={x.count === 5} track="rgba(255,255,255,0.16)" color={gold.bright} />
              {x.fast === "f" ? (
                <View><Svg width={cell * 0.3} height={cell * 0.3} viewBox="0 0 10 10"><Path d="M6.8 1.2A4 4 0 1 0 8.8 7.6 3.2 3.2 0 1 1 6.8 1.2z" fill={x.count === 5 ? "#1D1031" : gold.bright} /></Svg></View>
              ) : (
                <Text style={{ fontFamily: fonts.bodySemi, fontSize: 2.5 * u, color: x.count === 5 ? "#1D1031" : "#E3ECEA" }}>{x.day}</Text>
              )}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  frame: { position: "absolute", borderWidth: 1, borderColor: "rgba(201,162,77,0.7)" },
  ar: { fontFamily: fonts.quran, color: gold.base, textAlign: "center" },
  huge: { fontFamily: fonts.bodyBold, color: "#F7F3E8", textAlign: "center" },
  big: { fontFamily: fonts.bodyBold, color: gold.bright },
  label: { fontFamily: fonts.display, color: gold.soft, textAlign: "center" },
  line: { fontFamily: fonts.body, color: "#D9E4DF", textAlign: "center" },
  over: { fontFamily: fonts.bodySemi, color: gold.soft, letterSpacing: 1, textTransform: "uppercase" },
  title: { fontFamily: fonts.display, color: "#F7F3E8", textAlign: "center" },
  pill: { borderWidth: 1, borderColor: "rgba(233,200,119,0.6)", backgroundColor: "rgba(201,162,77,0.14)", justifyContent: "center" },
  pillText: { fontFamily: fonts.bodySemi, color: "#F2E3B8", textAlign: "center" },
  stat: { alignItems: "center", backgroundColor: "rgba(255,255,255,0.07)", borderWidth: 1, borderColor: "rgba(233,200,119,0.3)" },
  statV: { fontFamily: fonts.bodyBold, color: "#F7F3E8" },
  statL: { fontFamily: fonts.bodySemi, color: gold.soft },
  foot: { alignItems: "center" },
  brand: { fontFamily: fonts.displaySemi, color: "#F7F3E8" },
  footSub: { fontFamily: fonts.body, color: gold.soft, marginTop: 1 },
  btn: { alignSelf: "stretch", height: 50, borderRadius: 16, backgroundColor: gold.bright, flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center" },
  btnText: { fontFamily: fonts.bodyBold, fontSize: 15, color: "#0B2230", textAlign: "center" },
});
