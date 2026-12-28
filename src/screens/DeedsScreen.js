import React, { useState } from "react";
import { ScrollView, StyleSheet, TextInput, View, useWindowDimensions } from "react-native";
import Text from "../components/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import { useApp } from "../state/AppState";
import { DEED_MAX, MAX_DEEDS, addDeed, removeDeed } from "../state/logic";
import { deedDay, deedsPercent, deedsToday, flipDeed } from "../data/deeds";
import { fmtAt, prayerStatus } from "../prayer";
import { fastClock } from "../ramadan";
import CardPhoto from "../components/CardPhoto";
import DeedsMonth from "../components/DeedsMonth";
import { greenHeader, homeHeader, tilePhoto } from "../data/photos";
import { palettes } from "../theme/colors";
import { fonts } from "../theme/fonts";
import { Ornament } from "../components/Pattern";
import ScreenHeader from "../components/ScreenHeader";
import PressableScale from "../components/PressableScale";
import PressableStill from "../components/PressableStill";
import Sheet from "../components/Sheet";
import FitText from "../components/FitText";
import { CheckIcon, ChevronIcon } from "../components/Icons";
import { t } from "../i18n";

// The parts of the day: key, name, the prayer it starts with, its picture and colour.
const SLOTS = [["fajr", "After Fajr", "fajr", "morning", "#1F5A47"], ["noon", "Dhuhr to Maghrib", "dhuhr", "names", "#4A2F63"], ["maghrib", "After Maghrib", "maghrib", "waqiah", "#6A2E3C"], ["isha", "After Isha", "isha", "mulk", "#123A40"]];
const SEHRI = ["sehri", "Sehri", null, "sehri", "#14294A"];
const RAMADAN_LOOK = { maghrib: ["Iftar & Maghrib", "iftar", "#6A3A1E"], isha: ["After Isha", "ramadan", "#123A40"] };

// Good Deeds: a short list around the prayers of the day. What is done in the app
// ticks itself; the rest is ticked by hand, and the user can add their own.
export default function DeedsScreen({ navigation }) {
  const { state, update, night, now } = useApp();
  const c = palettes[night ? "night" : "day"];
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const w = Math.min(width, 560);
  const list = deedsToday(state);
  const n = list.filter((d) => d.done).length;
  const day = deedDay(state);
  const clock = day.ramadan ? fastClock(state.prayer, now) : null;
  const slots = day.ramadan ? [SEHRI, ...SLOTS.map((x) => (RAMADAN_LOOK[x[0]] ? [x[0], RAMADAN_LOOK[x[0]][0], x[2], RAMADAN_LOOK[x[0]][1], RAMADAN_LOOK[x[0]][2]] : x))] : SLOTS;
  const status = prayerStatus(state.prayer, now);
  const at = (key) => { if (!key) return clock ? t("until {time}", { time: fmtAt(clock.sehri, state.prayer) }) : ""; const p = status && status.today.find((x) => x.key === key); return p ? t("from {time}", { time: fmtAt(p.time, state.prayer) }) : ""; };
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState("");
  const [slot, setSlot] = useState("noon");
  const green = night ? "#7FC7AE" : "#1F6150";
  const save = () => { update((s) => addDeed(s, text, slot)); setText(""); setAdding(false); };

  return (
    <View style={[styles.flex, { backgroundColor: c.bg }]}>
      <StatusBar style="light" />
      <Ornament color={c.pattern} opacity={c.patternOpacity} />
      <ScrollView contentContainerStyle={{ alignItems: "center", paddingBottom: insets.bottom + 30 }} showsVerticalScrollIndicator={false}>
        <ScreenHeader title={t("Good Deeds")} sub={t("{n} of {m} done today", { n, m: list.length })} arabic="ٱلْحَسَنَات" onBack={() => navigation.goBack()} color={c.band} bg={c.bg} photo={day.ramadan ? homeHeader(now, night, state.hijriOffset) : greenHeader(night)} />
        <View style={{ width: w, paddingHorizontal: 18, gap: 12, marginTop: 12 }}>
          {day.ramadan ? <DeedsMonth c={c} night={night} year={day.year} day={day.day} n={n} of={list.length} percent={deedsPercent(state)} width={w - 36} onOpen={() => navigation.navigate("Ramadan", { tab: "days" })} /> : null}
          {slots.map(([key, title, prayer, pic, tone]) => (
            <View key={key} style={[styles.card, { backgroundColor: c.card, borderColor: c.cardBorder }]}>
              <View style={[styles.head, { backgroundColor: tone }]}>
                <CardPhoto photo={tilePhoto(pic, night)} color={tone} radius={0} words={0.36} />
                <FitText style={[styles.title, styles.hug]} numberOfLines={1} minimumFontScale={0.7}>{t(title)}</FitText>
                {at(prayer) ? <Text style={styles.when}>{at(prayer)}</Text> : null}
              </View>
              {list.filter((d) => d.slot === key).map((d) => {
                const name = d.own ? d.title : t(d.title);
                const flip = () => !d.self && update((s) => flipDeed(s, d.id));
                return (
                  <View key={d.id} style={[styles.row, { borderTopColor: c.rule }]}>
                    <PressableScale onPress={flip} disabled={d.self} haptic accessibilityRole="checkbox" accessibilityState={{ checked: d.done }} accessibilityLabel={name} hitSlop={{ top: 12, bottom: 12, left: 12, right: 8 }}
                      style={[styles.tick, d.done ? { backgroundColor: "#1F6150", borderColor: night ? "#7FC7AE" : "#1F6150" } : { borderColor: c.sub }]}>
                      {d.done ? <CheckIcon size={14} color="#FFFFFF" /> : null}
                    </PressableScale>
                    <PressableStill onPress={d.go ? () => (d.go[0] === "Main" ? navigation.popTo(...d.go) : navigation.navigate(...d.go)) : flip} accessibilityLabel={d.go ? `${name}. ${t(d.sub)}` : name} style={styles.words}>
                      <Text style={[styles.name, { color: d.done ? green : c.ink }]}>{name}</Text>
                      <Text style={[styles.sub, { color: c.sub }]}>{d.own ? t("Your own") : t(d.sub)}</Text>
                    </PressableStill>
                    {d.own ? (
                      <PressableScale onPress={() => update((s) => removeDeed(s, d.id))} accessibilityLabel={t("Remove {name}", { name })} hitSlop={10} style={styles.x}><Text style={[styles.xText, { color: c.sub }]}>×</Text></PressableScale>
                    ) : d.self ? (
                      <View style={[styles.self, { backgroundColor: night ? "rgba(233,200,119,0.14)" : "#FBF0D2" }]}><Text style={[styles.selfText, { color: c.goldText }]}>{t("by itself")}</Text></View>
                    ) : d.go ? <ChevronIcon size={16} color={c.goldText} /> : null}
                  </View>
                );
              })}
            </View>
          ))}
          {state.deeds.own.length < MAX_DEEDS ? (
            <PressableScale onPress={() => setAdding(true)} accessibilityLabel={t("Add your own")} style={[styles.add, { borderColor: green }]}>
              <Text style={[styles.addText, { color: green }]}>+ {t("Add your own")}</Text>
            </PressableScale>
          ) : null}
        </View>
      </ScrollView>
      <Sheet visible={adding} onClose={() => setAdding(false)} title={t("Add your own")}>
        <TextInput value={text} onChangeText={(v) => setText(v.slice(0, DEED_MAX))} maxLength={DEED_MAX} placeholder={t("Write a good deed")} placeholderTextColor="#9DBBB0" accessibilityLabel={t("Write a good deed")}
          style={styles.input} returnKeyType="done" onSubmitEditing={() => text.trim() && save()} />
        <View style={styles.slots}>
          {SLOTS.map(([key, title]) => (
            <PressableScale key={key} onPress={() => setSlot(key)} accessibilityRole="radio" accessibilityState={{ checked: slot === key }} accessibilityLabel={t(title)} style={[styles.slot, slot === key && styles.slotOn]}>
              <FitText style={[styles.slotText, slot === key && { color: "#0F2D26" }]} numberOfLines={2} minimumFontScale={0.6}>{t(title)}</FitText>
            </PressableScale>
          ))}
        </View>
        <PressableScale onPress={save} disabled={!text.trim()} accessibilityLabel={t("Save")} style={[styles.save, !text.trim() && { opacity: 0.5 }]}>
          <LinearGradient colors={["#F6DFA6", "#E0B95F"]} style={StyleSheet.absoluteFill} />
          <Text style={styles.saveText}>{t("Save")}</Text>
        </PressableScale>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { borderRadius: 20, borderWidth: 1, overflow: "hidden" },
  head: { justifyContent: "center", paddingHorizontal: 15, height: 66, overflow: "hidden" },
  hug: { alignSelf: "flex-start" }, // on the colour, not over the picture, in Urdu and Arabic too
  when: { alignSelf: "flex-start", fontFamily: fonts.bodySemi, fontSize: 12, lineHeight: 16, color: "#F3E3BC", textShadowColor: "rgba(0,0,0,0.6)", textShadowRadius: 5, textShadowOffset: { width: 0, height: 1 } },
  title: { fontFamily: fonts.display, fontSize: 21, lineHeight: 27, color: "#FBF4E4", textShadowColor: "rgba(0,0,0,0.5)", textShadowRadius: 6, textShadowOffset: { width: 0, height: 1 } },
  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 56, paddingHorizontal: 14, paddingVertical: 8, borderTopWidth: 1 },
  tick: { width: 27, height: 27, borderRadius: 14, borderWidth: 1.6, alignItems: "center", justifyContent: "center" },
  words: { flex: 1 },
  name: { fontFamily: fonts.bodyBold, fontSize: 14.5, lineHeight: 20 },
  sub: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16 },
  self: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4, maxWidth: 92 },
  selfText: { fontFamily: fonts.bodyBold, fontSize: 11, lineHeight: 14, textAlign: "center" },
  x: { width: 32, height: 32, alignItems: "center", justifyContent: "center" },
  xText: { fontFamily: fonts.body, fontSize: 21, lineHeight: 25 },
  add: { height: 50, borderRadius: 16, borderWidth: 1.4, borderStyle: "dashed", alignItems: "center", justifyContent: "center" },
  addText: { fontFamily: fonts.bodyBold, fontSize: 14.5 },
  input: { height: 50, borderRadius: 14, borderWidth: 1, borderColor: "rgba(201,162,77,0.55)", paddingHorizontal: 14, color: "#F7F3E8", fontFamily: fonts.bodyMedium, fontSize: 16, backgroundColor: "rgba(255,255,255,0.06)" },
  slots: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  slot: { flexGrow: 1, flexBasis: "46%", minHeight: 48, borderRadius: 14, borderWidth: 1, borderColor: "rgba(201,162,77,0.5)", alignItems: "center", justifyContent: "center", paddingHorizontal: 6 },
  slotOn: { backgroundColor: "#E9C877", borderColor: "#E9C877" },
  slotText: { fontFamily: fonts.bodySemi, fontSize: 13, color: "#F7F3E8", textAlign: "center" },
  save: { height: 52, borderRadius: 17, marginTop: 14, marginBottom: 6, overflow: "hidden", alignItems: "center", justifyContent: "center" },
  saveText: { fontFamily: fonts.bodyBold, fontSize: 15.5, color: "#0F2D26" },
});
