// Qaza namaz: how many past prayers are still owed, ticked off one at a time.
// Lives under the namaz tracker (Duas → Prayer times).
import React, { useState } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Text from "./Text";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle } from "react-native-svg";
import * as Haptics from "expo-haptics";
import { useApp } from "../state/AppState";
import { QAZA_MAX, QAZA_PRAYERS, addQazaDays, prayQaza, qazaDays, qazaLeft, setQazaLeft } from "../state/logic";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { t } from "../i18n";
import PressableScale from "./PressableScale";
import Sheet, { SheetScroll } from "./Sheet";
import FitText from "./FitText";

const ARABIC = ["ٱلْفَجْر", "ٱلظُّهْر", "ٱلْعَصْر", "ٱلْمَغْرِب", "ٱلْعِشَاء", "ٱلْوِتْر"];
const fmt = (n) => n.toLocaleString("en-IN");

export default function QazaCard() {
  const { state, update } = useApp();
  const [sheet, setSheet] = useState(false);
  const q = state.qazaSalah;
  const left = qazaLeft(state);
  const started = left > 0 || q.made > 0;
  const pct = started ? q.made / (q.made + left) : 0;

  const pray = (i) => {
    if (!(q.left[i] > 0)) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    update((s) => prayQaza(s, i));
  };

  return (
    <View style={st.card}>
      <LinearGradient colors={["#3A2152", "#26163A", "#170D26"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={["rgba(233,200,119,0.18)", "rgba(233,200,119,0)"]} start={{ x: 0, y: 0 }} end={{ x: 0.7, y: 0.5 }} style={StyleSheet.absoluteFill} />
      <View style={st.frame} pointerEvents="none" />

      <View style={st.head}>
        <View style={st.flex}>
          <Text style={st.over}>{t("Qaza namaz")}</Text>
          {started ? (
            <Text style={st.big} accessibilityRole="header">
              {fmt(left)} <Text style={st.bigSub}>{left === 1 ? t("prayer left") : t("prayers left")}</Text>
            </Text>
          ) : (
            <Text style={st.title}>{t("Prayers to make up")}</Text>
          )}
          <Text style={st.sub}>
            {!started
              ? t("Owe prayers from the past? Add the missed time once, then tick each one off as you pray it.")
              : left === 0
                ? t("All made up. Alhamdulillah!")
                : t("{n} made up so far · MashaAllah", { n: fmt(q.made) })}
          </Text>
        </View>
        {started ? <Ring pct={pct} /> : <Text style={st.ar}>قَضَاء</Text>}
      </View>

      {started ? (
        <>
          <View style={st.grid}>
            {QAZA_PRAYERS.map((name, i) => {
              const n = q.left[i];
              return (
                <PressableScale key={name} onPress={() => pray(i)} disabled={!n} haptic={false}
                  accessibilityLabel={t("{name}: {n} left. Tap when you pray one", { name: t(name), n })}
                  style={[st.cell, !n && st.cellDone]}>
                  <Text style={st.cellAr}>{ARABIC[i]}</Text>
                  <FitText style={[st.cellN, !n && { color: "#1D1031" }]} numberOfLines={1}>{n ? fmt(n) : "✓"}</FitText>
                  <Text style={[st.cellName, !n && { color: "#1D1031" }]}>{t(name)}</Text>
                </PressableScale>
              );
            })}
          </View>
          <Text style={st.hint}>{t("Tap a prayer each time you pray one qaza.")}</Text>
        </>
      ) : null}

      <PressableScale onPress={() => setSheet(true)} accessibilityLabel={started ? t("Add or change qaza") : t("Add missed time")} style={st.btn}>
        <Text style={st.btnText}>{started ? t("Add or change") : t("Add missed time")}</Text>
      </PressableScale>

      <QazaSheet visible={sheet} onClose={() => setSheet(false)} />
    </View>
  );
}

function Ring({ pct, size = 70 }) {
  const r = size / 2 - 4;
  const len = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.14)" strokeWidth={5} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={gold.bright} strokeWidth={5} fill="none" strokeLinecap="round"
          strokeDasharray={`${len * Math.max(0.02, pct)} ${len}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </Svg>
      <View><Text style={st.ringText}>{Math.floor(pct * 100)}%</Text></View>
    </View>
  );
}

function Step({ label, value, onChange, max }) {
  return (
    <View style={st.step}>
      <Text style={st.stepLabel}>{label}</Text>
      <View style={st.stepRow}>
        <PressableScale onPress={() => onChange(Math.max(0, value - 1))} accessibilityLabel={`${label} −1`} style={st.stepBtn}><Text style={st.stepSign}>−</Text></PressableScale>
        <Text style={st.stepV}>{value}</Text>
        <PressableScale onPress={() => onChange(Math.min(max, value + 1))} accessibilityLabel={`${label} +1`} style={st.stepBtn}><Text style={st.stepSign}>+</Text></PressableScale>
      </View>
    </View>
  );
}

function QazaSheet({ visible, onClose }) {
  const { state, update } = useApp();
  const { height } = useWindowDimensions();
  const [years, setYears] = useState(0);
  const [months, setMonths] = useState(0);
  const [days, setDays] = useState(0);
  const total = qazaDays({ years, months, days });
  const add = () => {
    if (!total) return;
    update((s) => addQazaDays(s, total));
    setYears(0); setMonths(0); setDays(0);
    onClose();
  };
  const left = state.qazaSalah.left;
  const nudge = (i, d) => update((s) => setQazaLeft(s, i, Math.max(0, Math.min(QAZA_MAX, left[i] + d))));
  return (
    <Sheet visible={visible} onClose={onClose} tone="duas" title={t("Qaza namaz")} subtitle={t("Everything stays on your phone")}>
      <SheetScroll style={{ maxHeight: height * 0.66 }} showsVerticalScrollIndicator={false}>
      <Text style={st.sh}>{t("Add missed time")}</Text>
      <Text style={st.shSub}>{t("Each missed day adds one of every prayer, Witr included.")}</Text>
      <View style={st.steps}>
        <Step label={t("Years")} value={years} onChange={setYears} max={80} />
        <Step label={t("Months")} value={months} onChange={setMonths} max={11} />
        <Step label={t("Days")} value={days} onChange={setDays} max={29} />
      </View>
      <PressableScale onPress={add} disabled={!total} accessibilityLabel={t("Add {n} days to qaza", { n: total })} style={[st.btn, { marginTop: 12, opacity: total ? 1 : 0.45 }]}>
        <Text style={st.btnText}>{total ? t("Add {n} days to qaza", { n: fmt(total) }) : t("Choose the missed time")}</Text>
      </PressableScale>

      <Text style={[st.sh, { marginTop: 22 }]}>{t("Adjust each prayer")}</Text>
      {QAZA_PRAYERS.map((name, i) => (
        <View key={name} style={st.adjRow}>
          <Text style={st.adjName}>{t(name)}</Text>
          <PressableScale onPress={() => nudge(i, -10)} accessibilityLabel={`${t(name)} −10`} style={st.adjBtn}><Text style={st.adjSign}>−10</Text></PressableScale>
          <PressableScale onPress={() => nudge(i, -1)} accessibilityLabel={`${t(name)} −1`} style={st.adjBtn}><Text style={st.adjSign}>−1</Text></PressableScale>
          <Text style={st.adjV}>{fmt(left[i])}</Text>
          <PressableScale onPress={() => nudge(i, 1)} accessibilityLabel={`${t(name)} +1`} style={st.adjBtn}><Text style={st.adjSign}>+1</Text></PressableScale>
          <PressableScale onPress={() => nudge(i, 10)} accessibilityLabel={`${t(name)} +10`} style={st.adjBtn}><Text style={st.adjSign}>+10</Text></PressableScale>
        </View>
      ))}
      <Text style={[st.shSub, { marginTop: 12 }]}>{t("Not sure how many? Take a careful guess on the higher side, and ask a scholar about your own case.")}</Text>
      </SheetScroll>
    </Sheet>
  );
}

const st = StyleSheet.create({
  flex: { flex: 1 },
  card: { borderRadius: 24, padding: 18, gap: 14, overflow: "hidden", borderWidth: 1, borderColor: "rgba(201,162,77,0.6)" },
  frame: { position: "absolute", top: 5, left: 5, right: 5, bottom: 5, borderRadius: 20, borderWidth: 1, borderColor: "rgba(233,200,119,0.22)" },
  head: { flexDirection: "row", alignItems: "center", gap: 12 },
  over: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: gold.soft },
  title: { fontFamily: fonts.display, fontSize: 26, color: "#F7F3E8", marginTop: 2 },
  big: { fontFamily: fonts.display, fontSize: 36, color: "#F7F3E8", marginTop: 2 },
  bigSub: { fontFamily: fonts.body, fontSize: 14, color: "#CDBEDC" },
  sub: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18, color: "#CDBEDC", marginTop: 2 },
  ar: { fontFamily: fonts.quran, fontSize: 26, lineHeight: 65, color: gold.base },
  ringText: { fontFamily: fonts.bodyBold, fontSize: 14, color: "#F7F3E8" },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 8 },
  cell: { width: "31.8%", borderRadius: 16, paddingVertical: 8, paddingHorizontal: 6, alignItems: "center", backgroundColor: "rgba(255,255,255,0.07)", borderWidth: 1, borderColor: "rgba(233,200,119,0.28)" },
  cellDone: { backgroundColor: gold.bright, borderColor: gold.bright },
  cellAr: { fontFamily: fonts.quran, fontSize: 14, lineHeight: 35, color: gold.base },
  cellN: { fontFamily: fonts.display, fontSize: 24, color: "#F7F3E8", marginTop: -2 },
  cellName: { fontFamily: fonts.bodySemi, fontSize: 11.5, color: "#CDBEDC" },
  hint: { fontFamily: fonts.body, fontSize: 12, color: "#CDBEDC", textAlign: "center", marginTop: -4 },
  btn: { height: 48, borderRadius: 16, backgroundColor: gold.bright, alignItems: "center", justifyContent: "center" },
  btnText: { fontFamily: fonts.bodyBold, fontSize: 14.5, color: "#1D1031", textAlign: "center" },
  sh: { fontFamily: fonts.display, fontSize: 21, color: "#F7F3E8" },
  shSub: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18, color: "#CDBEDC", marginTop: 2 },
  steps: { flexDirection: "row", gap: 8, marginTop: 12 },
  step: { flex: 1, borderRadius: 16, borderWidth: 1, borderColor: "rgba(233,200,119,0.35)", padding: 10, alignItems: "center", gap: 6 },
  stepLabel: { fontFamily: fonts.bodySemi, fontSize: 12, color: gold.soft },
  stepRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  stepBtn: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: gold.base, alignItems: "center", justifyContent: "center" },
  stepSign: { fontFamily: fonts.bodyBold, fontSize: 18, color: "#F7F3E8" },
  stepV: { fontFamily: fonts.display, fontSize: 22, color: "#F7F3E8", minWidth: 24, textAlign: "center" },
  adjRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 10 },
  adjName: { fontFamily: fonts.bodySemi, fontSize: 14, color: "#F7F3E8", flex: 1 },
  adjBtn: { minWidth: 40, height: 34, borderRadius: 12, borderWidth: 1, borderColor: "rgba(233,200,119,0.45)", alignItems: "center", justifyContent: "center", paddingHorizontal: 6 },
  adjSign: { fontFamily: fonts.bodySemi, fontSize: 12.5, color: "#F7F3E8" },
  adjV: { fontFamily: fonts.display, fontSize: 19, color: "#F7F3E8", minWidth: 54, textAlign: "center" },
});
