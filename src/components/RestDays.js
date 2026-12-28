// Rest Days: the days a woman does not pray. The chip and card on the Namaz page,
// the sheet that starts and ends them, and the card in "After the birth". Shown
// nowhere else: not on Home, a widget, a notification or a shared picture.
import React, { useEffect, useId, useState } from "react";
import { StyleSheet, View } from "react-native";
import Text from "./Text";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Defs, LinearGradient as Grad, Path, Stop } from "react-native-svg";
import { useApp } from "../state/AppState";
import { endRest, localDate, restDay, setRest, startRest } from "../state/logic";
import { fonts } from "../theme/fonts";
import { t } from "../i18n";
import Sheet, { SheetScroll } from "./Sheet";
import PressableScale from "./PressableScale";
import GoldSwitch from "./GoldSwitch";
import FitText from "./FitText";

const WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const LONG = 10; // after this many days the card asks gently whether it is still so

export function Drop({ size = 24, soft }) {
  const id = `drop${useId().replace(/\W/g, "")}`;
  return (
    <Svg width={size} height={size} viewBox="-12 -12 24 24">
      <Defs><Grad id={id} x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={soft ? "#EFA0AE" : "#E0566C"} /><Stop offset="1" stopColor={soft ? "#D26A7D" : "#9C1630"} /></Grad></Defs>
      <Path d="M0-10.5C3-5.6 7.4-1.6 7.4 3.1A7.4 7.4 0 0 1-7.4 3.1C-7.4-1.6-3-5.6 0-10.5Z" fill={`url(#${id})`} />
      <Path d="M-4.3 3.2A4.4 4.4 0 0 0-.9 7.2" fill="none" stroke="#FFFFFF" strokeOpacity={0.75} strokeWidth={1.5} strokeLinecap="round" />
    </Svg>
  );
}

const look = (night) => (night
  ? { ink: "#FFF3EC", sub: "#E9CACC", line: "rgba(245,194,204,0.2)", box: "rgba(0,0,0,0.25)", on: "#F3C9CF", onInk: "#4A1C2A", link: "#F6D9A6", btn: ["#F8DFA8", "#E0B565"], btnInk: "#43202C", cell: "rgba(255,255,255,0.07)", card: ["#4A202D", "#33151F"], edge: "#8E4456", chip: "#3D1B26", chipInk: "#F9D3D8" }
  : { ink: "#4E2A31", sub: "#6B434A", line: "#EFCFCE", box: "#F6DAD9", on: "#7E3347", onInk: "#FFF6F0", link: "#7E3347", btn: ["#A2566B", "#6E2B40"], btnInk: "#FFF6F0", cell: "#FFFDFB", card: ["#FFF8F5", "#F6D3D3"], edge: "#DDA5A8", chip: "#FCE8E5", chipInk: "#7E3347" });

export function RestChip({ night, onPress }) {
  const c = look(night);
  return (
    <PressableScale onPress={onPress} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} accessibilityLabel={t("Rest Days")} style={[styles.chip, { backgroundColor: c.chip, borderColor: c.edge }]}>
      <Drop size={19} />
      <Text style={[styles.chipText, { color: c.chipInk }]}>{t("Rest Days")}</Text>
    </PressableScale>
  );
}

const lineFor = (state) => (restDay(state) > LONG ? t("Still resting? When you pray again, tap the button.")
  : state.rest.quiet && state.rest.keep ? t("Alerts quiet, streak safe") : t("Namaz is paused for these days"));

function Small({ c, label, onPress }) {
  return (
    <PressableScale onPress={onPress} accessibilityLabel={label} style={[styles.small, { backgroundColor: c.on }]}>
      <Text style={[styles.smallText, { color: c.onInk }]}>{label}</Text>
    </PressableScale>
  );
}

export function RestCard({ night, onEnd }) {
  const { state } = useApp();
  const c = look(night);
  return (
    <View style={[styles.card, { borderColor: c.edge }]}>
      <LinearGradient colors={c.card} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View><Drop size={32} /></View>
      <View style={styles.flex}>
        <FitText style={[styles.cardTitle, { color: c.ink }]} numberOfLines={1} minimumFontScale={0.6}>{t("Rest Days · Day {n}", { n: restDay(state) })}</FitText>
        <Text style={[styles.cardSub, { color: c.sub }]}>{lineFor(state)}</Text>
      </View>
      <Small c={c} label={t("I pray again")} onPress={onEnd} />
    </View>
  );
}

function Big({ c, label, onPress }) {
  return (
    <PressableScale onPress={onPress} accessibilityLabel={label} style={styles.big}>
      <LinearGradient colors={c.btn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0.4 }} style={StyleSheet.absoluteFill} />
      <FitText style={[styles.bigText, { color: c.btnInk }]} numberOfLines={1} minimumFontScale={0.6}>{label}</FitText>
    </PressableScale>
  );
}

const back = (n) => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d;
};

// Opens to start the days, or, while they run, to end them.
export function RestSheet({ visible, onClose, night, birth }) {
  const { state, update } = useApp();
  const c = look(night);
  const [when, setWhen] = useState("today");
  const [ago, setAgo] = useState(2);
  const [opts, setOpts] = useState({ quiet: true, keep: true, fasts: true });
  const [ending, setEnding] = useState(false); // fixed while open, so it does not change as it closes
  useEffect(() => {
    if (!visible) return;
    setEnding(!!state.rest.since);
    setWhen("today");
    setOpts({ quiet: state.rest.quiet, keep: state.rest.keep, fasts: state.rest.fasts });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);
  const n = when === "today" ? 0 : when === "yesterday" ? 1 : ago;
  const start = () => { update((s) => startRest(s, localDate(back(n)), opts)); onClose(); };
  const icon = <View style={[styles.halo, { borderColor: night ? "rgba(233,200,119,0.55)" : "#E3B98C", backgroundColor: night ? "rgba(240,180,192,0.16)" : "#FFFFFF" }]}><Drop size={32} /></View>;
  if (ending) {
    return (
      <Sheet tone={night ? "restNight" : "restDay"} visible={visible} onClose={onClose} title={t("Praying again?")} icon={icon}>
        <Text style={[styles.text, { color: c.sub }]}>{t("Your Rest Days end today. Alerts come back from the next prayer.")}</Text>
        <Big c={c} label={t("Yes, I pray again")} onPress={() => { update((s) => endRest(s)); onClose(); }} />
        <PressableScale onPress={onClose} accessibilityLabel={t("Not yet")} style={[styles.quiet, { borderColor: c.edge }]}>
          <Text style={[styles.quietText, { color: c.ink }]}>{t("Not yet")}</Text>
        </PressableScale>
      </Sheet>
    );
  }
  return (
    <Sheet tone={night ? "restNight" : "restDay"} visible={visible} onClose={onClose} maxHeight={0.92} title={birth ? t("Rest Days after birth") : t("Rest Days")} subtitle={t("Namaz is paused for these days")} icon={icon}>
      <SheetScroll style={styles.scroll} contentContainerStyle={{ paddingBottom: 4 }}>
        <Text style={[styles.label, { color: c.sub }]}>{t("When did they start?")}</Text>
        <View style={[styles.seg, { backgroundColor: c.box }]}>
          {[["today", t("Today")], ["yesterday", t("Yesterday")], ["pick", t("Pick a day")]].map(([k, label]) => (
            <PressableScale key={k} accessibilityRole="radio" accessibilityState={{ checked: when === k }} accessibilityLabel={label} onPress={() => setWhen(k)} style={[styles.segBtn, when === k && { backgroundColor: c.on }]}>
              <FitText style={[styles.segText, { color: when === k ? c.onInk : c.ink }]} numberOfLines={1} minimumFontScale={0.6}>{label}</FitText>
            </PressableScale>
          ))}
        </View>
        {when === "pick" ? (
          <>
            <View style={styles.days}>
              {[6, 5, 4, 3, 2, 1, 0].map((k) => {
                const d = back(k);
                const on = ago === k;
                return (
                  <PressableScale key={k} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`${t(WEEK[d.getDay()])} ${d.getDate()}`} onPress={() => setAgo(k)}
                    style={[styles.day, { backgroundColor: on ? c.on : c.cell, borderColor: on ? c.on : c.line }]}>
                    <FitText style={[styles.dayName, { color: on ? c.onInk : c.sub }]} numberOfLines={1}>{t(WEEK[d.getDay()])}</FitText>
                    <Text style={[styles.dayN, { color: on ? c.onInk : c.ink }]}>{d.getDate()}</Text>
                  </PressableScale>
                );
              })}
            </View>
            <View style={[styles.say, { backgroundColor: c.box }]}><Drop size={24} /><Text style={[styles.sayText, { color: c.ink }]}>{t("Today will be Day {n}", { n: ago + 1 })}</Text></View>
          </>
        ) : null}
        {[["quiet", "Quiet the namaz alerts", "They come back by themselves after"], ["keep", "Keep my streak safe", "These days are not counted as missed"], ["fasts", "Add Ramadan fasts to Qaza", "Namaz is not made up, fasts are"]].map(([k, a, b]) => (
          <View key={k} style={[styles.opt, { borderColor: c.line }]}>
            <View style={styles.flex}>
              <Text style={[styles.optTitle, { color: c.ink }]}>{t(a)}</Text>
              <Text style={[styles.optSub, { color: c.sub }]}>{t(b)}</Text>
            </View>
            <GoldSwitch value={opts[k]} onValueChange={(v) => setOpts((o) => ({ ...o, [k]: v }))} accessibilityLabel={t(a)} track={night ? "#6B4450" : "#E3C6C5"} lit={night ? ["#A9566A", "#D98C9B"] : ["#7E3347", "#B4566A"]} />
          </View>
        ))}
        <Big c={c} label={t("Start Rest Days")} onPress={start} />
        <Text style={[styles.priv, { color: c.sub }]}>{t("Saved only on this phone. Never on a widget or a shared picture.")}</Text>
        {birth ? null : (
          <PressableScale onPress={() => { update((s) => setRest(s, { hide: true })); onClose(); }} accessibilityLabel={t("Not for me, hide this")} hitSlop={6} style={styles.hide}>
            <Text style={[styles.hideText, { color: c.link }]}>{t("Not for me, hide this")}</Text>
          </PressableScale>
        )}
      </SheetScroll>
    </Sheet>
  );
}

// "After the birth": for the mother herself, above the sunnahs for the newborn.
export function RestAfterBirth({ night, navigation }) {
  const { state } = useApp();
  const [open, setOpen] = useState(false);
  const c = look(night);
  const on = !!state.rest.since;
  return (
    <View style={[styles.birth, { borderColor: c.edge }]}>
      <LinearGradient colors={c.card} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={styles.row}>
        <View><Drop size={38} /></View>
        <View style={styles.flex}>
          <FitText style={[styles.birthTitle, { color: c.ink }]} numberOfLines={2} minimumFontScale={0.7}>{on ? t("Rest Days · Day {n}", { n: restDay(state) }) : t("Rest Days after birth")}</FitText>
          <Text style={[styles.optSub, { color: c.sub }]}>{on ? (state.rest.quiet && state.rest.keep ? t("Alerts quiet, streak safe") : t("Namaz is paused for these days")) : t("For you, not for the baby")}</Text>
        </View>
      </View>
      <Text style={[styles.text, styles.birthText, { color: c.sub }]}>{on ? t("When the bleeding stops, tap below, even if it is early. For how long it can last, ask your scholar.") : t("Namaz is paused while you recover. Alerts go quiet and your streak stays safe.")}</Text>
      {on ? (
        <View style={[styles.row, { gap: 8 }]}>
          {[["Tasbeeh", "Tasbeeh"], ["Duas", "Duas"]].map(([k, label]) => (
            <PressableScale key={k} onPress={() => navigation.popTo("Main", { screen: k })} accessibilityLabel={t(label)} style={[styles.quiet, styles.flex, { marginTop: 0, height: 44, borderColor: c.edge, backgroundColor: c.cell }]}>
              <Text style={[styles.quietText, { color: c.ink }]}>{t(label)}</Text>
            </PressableScale>
          ))}
        </View>
      ) : null}
      <Big c={c} label={on ? t("I pray again") : t("Start Rest Days")} onPress={() => setOpen(true)} />
      <RestSheet visible={open} onClose={() => setOpen(false)} night={night} birth />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  chip: { height: 34, maxWidth: 170, borderRadius: 17, borderWidth: 1, flexDirection: "row", alignItems: "center", gap: 5, paddingLeft: 8, paddingRight: 13 },
  chipText: { textAlign: "center", fontFamily: fonts.bodyBold, fontSize: 13, flexShrink: 1 },
  card: { margin: 9, minHeight: 64, borderRadius: 17, borderWidth: 1, overflow: "hidden", flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 11, paddingVertical: 8 },
  cardTitle: { fontFamily: fonts.display, fontSize: 20, lineHeight: 24, fontVariant: ["lining-nums"] },
  cardSub: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16 },
  small: { minHeight: 40, maxWidth: 112, borderRadius: 14, paddingHorizontal: 12, alignItems: "center", justifyContent: "center" },
  smallText: { fontFamily: fonts.bodyBold, fontSize: 12.5, lineHeight: 16, textAlign: "center" },
  halo: { width: 58, height: 58, borderRadius: 29, borderWidth: 1.2, alignItems: "center", justifyContent: "center" },
  scroll: { flexShrink: 1, flexGrow: 0 },
  label: { fontFamily: fonts.bodyBold, fontSize: 12.5, marginTop: 4, marginBottom: 7 },
  seg: { flexDirection: "row", gap: 4, padding: 4, borderRadius: 18 },
  segBtn: { flex: 1, minHeight: 42, borderRadius: 14, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  segText: { textAlign: "center", fontFamily: fonts.bodyBold, fontSize: 14 },
  days: { flexDirection: "row", gap: 5, marginTop: 11 },
  day: { flex: 1, height: 64, borderRadius: 16, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  dayName: { fontFamily: fonts.bodyMedium, fontSize: 11 },
  dayN: { fontFamily: fonts.display, fontSize: 21, lineHeight: 25, fontVariant: ["lining-nums"] },
  say: { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 16, padding: 12, marginTop: 11 },
  sayText: { fontFamily: fonts.bodySemi, fontSize: 13.5, flex: 1 },
  opt: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 11, borderBottomWidth: 1 },
  optTitle: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 20 },
  optSub: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 17 },
  big: { height: 54, borderRadius: 19, marginTop: 16, overflow: "hidden", alignItems: "center", justifyContent: "center", paddingHorizontal: 14 },
  bigText: { fontFamily: fonts.bodyBold, fontSize: 16 },
  priv: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18, textAlign: "center", marginTop: 13, paddingHorizontal: 16 },
  hide: { alignSelf: "center", paddingVertical: 9, paddingHorizontal: 12 },
  hideText: { fontFamily: fonts.bodyBold, fontSize: 13.5, textAlign: "center" },
  text: { fontFamily: fonts.body, fontSize: 13.5, lineHeight: 20 },
  quiet: { height: 50, borderRadius: 17, borderWidth: 1.2, marginTop: 10, alignItems: "center", justifyContent: "center" },
  quietText: { fontFamily: fonts.bodyBold, fontSize: 14.5 },
  birth: { borderRadius: 22, borderWidth: 1.2, overflow: "hidden", padding: 16 },
  birthTitle: { fontFamily: fonts.display, fontSize: 23, lineHeight: 27, fontVariant: ["lining-nums"] },
  birthText: { marginTop: 11, marginBottom: 11 },
});
