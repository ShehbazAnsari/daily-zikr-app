// The Quran in Ramadan, para by para. Read at your own pace: tap "+" for
// each para you finish today, or tick any para in the grid.
import React from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Text from "./Text";
import { useApp } from "../state/AppState";
import { paraStats, readNextPara, togglePara, undoPara } from "../state/logic";
import { JUZ } from "../data/quran";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { t } from "../i18n";
import { paraLabel } from "../i18n/names";
import PressableScale from "./PressableScale";
import Sheet, { SheetScroll } from "./Sheet";
import { useNavigation } from "@react-navigation/native";
import { JUZ_START } from "../data/mushaf";

export default function ParaSheet({ visible, onClose, year, day }) {
  const { state, update } = useApp();
  const navigation = useNavigation();
  // Open the full Quran at the next para (or where you stopped inside it).
  const readNow = () => {
    const n = ps.next || 1;
    const p = state.quran.page;
    const inside = p >= JUZ_START[n - 1] && (n === 30 || p < JUZ_START[n]);
    onClose();
    navigation.navigate("Mushaf", { page: inside ? p : JUZ_START[n - 1] });
  };
  const { height } = useWindowDimensions();
  const arr = state.khatam[year] || [];
  const ps = paraStats(state, year, day);
  const nextName = ps.next ? paraLabel(ps.next) : "";
  const pace = !day
    ? t("Tick each para as you read it.")
    : ps.done === 30
      ? t("Khatam complete. MashaAllah!")
      : ps.behind
        ? t("{n} behind one a day: read {n} more to catch up.", { n: ps.behind })
        : ps.ahead
          ? t("{n} ahead of one a day. MashaAllah!", { n: ps.ahead })
          : t("Right on one a day. MashaAllah!");
  return (
    <Sheet tone="quran" visible={visible} onClose={onClose} title={t("Quran in Ramadan")} subtitle={t("Para by para, at your own pace")}>
      <SheetScroll style={{ maxHeight: height * 0.68 }} showsVerticalScrollIndicator={false}>
      <View style={st.top}>
        <View style={st.flex}>
          <Text style={st.big}>{ps.done}<Text style={st.of}> / 30 {t("paras")}</Text></Text>
          <Text style={st.pace}>{pace}</Text>
        </View>
        {day ? (
          <View style={st.today}>
            <Text style={st.todayN}>{ps.today}</Text>
            <Text style={st.todayL}>{t("today")}</Text>
          </View>
        ) : null}
      </View>

      <View style={st.row}>
        <PressableScale onPress={() => update((s) => undoPara(s, year, day || true))} disabled={!ps.today && !!day} accessibilityLabel={t("One para less today")}
          style={[st.minus, (!ps.today && !!day) && { opacity: 0.35 }]}>
          <Text style={st.minusText}>−</Text>
        </PressableScale>
        <PressableScale onPress={() => update((s) => readNextPara(s, year, day))} disabled={!ps.next}
          accessibilityLabel={ps.next ? t("Read Para {n}", { n: ps.next }) : t("All 30 paras read")} style={[st.plus, !ps.next && { opacity: 0.45 }]}>
          <Text style={st.plusText}>{ps.next ? `+ ${t("Read Para {n}", { n: ps.next })}` : t("All 30 paras read")}</Text>
          {ps.next ? <Text style={st.plusSub}>{nextName}</Text> : null}
        </PressableScale>
      </View>

      <PressableScale onPress={readNow} accessibilityLabel={t("Open Para {n} in the Quran", { n: ps.next || 1 })} style={st.open}>
        <Text style={st.openText}>{`${t("Open Para {n} in the Quran", { n: ps.next || 1 })} ›`}</Text>
      </PressableScale>
      <Text style={st.note}>{t("A para you read to its last page in the Quran tab is ticked here by itself.")}</Text>

      <Text style={st.section}>{t("All 30 paras")}</Text>
      <View style={st.grid}>
        {JUZ.map((j) => {
          const v = arr[j.n - 1];
          const on = !!v;
          return (
            <PressableScale key={j.n} onPress={() => update((s) => togglePara(s, year, j.n, day))} accessibilityRole="checkbox" accessibilityState={{ checked: on }}
              accessibilityLabel={`${t("Para {n}", { n: j.n })}, ${paraLabel(j.n)}`} style={[st.cell, on && st.cellOn, j.n === ps.next && st.cellNext]}>
              <Text style={[st.cellN, on && { color: "#0B2230" }]}>{j.n}</Text>
              {on && Number.isInteger(v) ? <Text style={st.cellDay}>{t("Day {n}", { n: v })}</Text> : null}
            </PressableScale>
          );
        })}
      </View>
      <Text style={st.note}>{t("Read two today and none tomorrow? That's fine: the count follows the paras, not the days.")}</Text>
      </SheetScroll>
    </Sheet>
  );
}

const st = StyleSheet.create({
  flex: { flex: 1 },
  top: { flexDirection: "row", alignItems: "center", gap: 12 },
  big: { fontFamily: fonts.displaySemi, fontSize: 38, color: "#F7F3E8" },
  of: { fontFamily: fonts.body, fontSize: 15, color: "#B7CFC6" },
  pace: { fontFamily: fonts.bodyMedium, fontSize: 13, color: gold.soft, marginTop: 2 },
  today: { width: 66, height: 66, borderRadius: 33, borderWidth: 1.5, borderColor: gold.bright, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(233,200,119,0.12)" },
  todayN: { fontFamily: fonts.bodyBold, fontSize: 24, color: "#F7F3E8" },
  todayL: { fontFamily: fonts.bodySemi, fontSize: 10.5, color: gold.soft, marginTop: -3 },
  row: { flexDirection: "row", gap: 10, marginTop: 16 },
  minus: { width: 56, height: 60, borderRadius: 18, borderWidth: 1, borderColor: "rgba(233,200,119,0.5)", alignItems: "center", justifyContent: "center" },
  minusText: { fontFamily: fonts.bodyBold, fontSize: 24, color: "#F7F3E8" },
  plus: { flex: 1, height: 60, borderRadius: 18, backgroundColor: gold.bright, alignItems: "center", justifyContent: "center" },
  plusText: { fontFamily: fonts.bodyBold, fontSize: 16, color: "#0B2230" },
  plusSub: { fontFamily: fonts.body, fontSize: 11.5, color: "#3D3517" },
  open: { marginTop: 10, minHeight: 46, borderRadius: 16, borderWidth: 1, borderColor: gold.bright, alignItems: "center", justifyContent: "center", paddingHorizontal: 12, backgroundColor: "rgba(233,200,119,0.1)" },
  openText: { fontFamily: fonts.bodySemi, fontSize: 14, color: "#F7F3E8", textAlign: "center" },
  section: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: gold.soft, marginTop: 18, marginBottom: 8 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  cell: { width: "15%", flexGrow: 1, height: 46, borderRadius: 13, borderWidth: 1, borderColor: "rgba(233,200,119,0.35)", backgroundColor: "rgba(255,255,255,0.06)", alignItems: "center", justifyContent: "center" },
  cellOn: { backgroundColor: gold.bright, borderColor: gold.bright },
  cellNext: { borderColor: gold.bright, borderWidth: 1.5 },
  cellN: { fontFamily: fonts.bodyBold, fontSize: 15, color: "#F7F3E8" },
  cellDay: { fontFamily: fonts.body, fontSize: 9, color: "#3D3517", marginTop: -1 },
  note: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: "#B7CFC6", marginTop: 12, textAlign: "center" },
});
