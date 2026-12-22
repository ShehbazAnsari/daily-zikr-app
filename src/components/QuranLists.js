import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path, Defs, LinearGradient as SvgGrad, Stop } from "react-native-svg";
import PressableScale from "./PressableScale";
import FitText from "./FitText";
import { fonts } from "../theme/fonts";
import { t } from "../i18n";

// The Para and Surah lists of the full Quran, in the mushaf's own colours:
// warm parchment by day, deep oxblood at night, gold throughout.
export const listTones = (night) =>
  night
    ? { card: ["#2E1116", "#1D0A0D"], border: "#5C2E2A", ink: "#F4E9D3", sub: "#CDB892", gold: "#E9C877", star: ["#F3D58A", "#B8893E"], starInk: "#2A0C12", here: "#E9C877", track: "#4A2A24", ar: "#E9C877" }
    : { card: ["#FFFCF4", "#F7EAD2"], border: "#E4CC9E", ink: "#3E0D16", sub: "#7A6248", gold: "#A8792E", star: ["#7A1F2B", "#4A0F1A"], starInk: "#F7E6C0", here: "#7A1F2B", track: "#EEDDBC", ar: "#7A1F2B" };

// Eight-point star (khatam) holding the number.
function StarBadge({ n, tone, size = 46, list }) {
  const c = size / 2;
  const pts = [];
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI / 8) * i - Math.PI / 2;
    const r = i % 2 ? c * 0.8 : c - 1;
    pts.push(`${(c + r * Math.cos(a)).toFixed(2)} ${(c + r * Math.sin(a)).toFixed(2)}`);
  }
  // Both lists stay on the page, one hidden: on the web, a gradient borrowed
  // from the hidden one draws nothing, so each list has its own ids.
  const id = `sb${list}${n}${tone.ink.slice(1, 3)}`;
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <SvgGrad id={id} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={tone.star[0]} />
            <Stop offset="1" stopColor={tone.star[1]} />
          </SvgGrad>
        </Defs>
        <Path d={`M${pts.join("L")}Z`} fill={`url(#${id})`} stroke={tone.gold} strokeWidth={1} />
      </Svg>
      <Text style={[styles.starNum, { color: tone.starInk, fontSize: n > 99 ? 12 : 14 }]}>{n}</Text>
    </View>
  );
}

function Card({ tone, here, children, onPress, label }) {
  return (
    <PressableScale onPress={onPress} accessibilityLabel={label} style={[styles.card, { borderColor: here ? tone.here : tone.border, borderWidth: here ? 1.6 : 1 }]}>
      <LinearGradient colors={tone.card} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View pointerEvents="none" style={[styles.inner, { borderColor: tone.gold + "33" }]} />
      {children}
    </PressableScale>
  );
}

// Rows are memoised and take the page to open plus one shared onOpen, so a list
// re-renders only the rows that really changed (the one being read), never all 114.

// One para: number in a star, its name in English and Arabic, where it starts,
// how many pages, and for the para you are reading, how far you are in it.
export const ParaRow = React.memo(function ParaRow({ j, arabic, from, pages, here, inPara, tone, page, onOpen }) {
  return (
    <Card tone={tone} here={here} onPress={() => onOpen(page)}
      label={`${t("Para {n}", { n: j.n })}, ${j.name}. ${from}. ${t("{n} pages", { n: pages })}${here ? `. ${t("Reading now")}` : ""}`}>
      <StarBadge n={j.n} tone={tone} list="p" />
      <View style={styles.mid}>
        <FitText style={[styles.name, { color: tone.ink }]} numberOfLines={1}>{j.name}</FitText>
        <FitText style={[styles.meta, { color: tone.sub }]} numberOfLines={1}>{`${from} · ${t("{n} pages", { n: pages })}`}</FitText>
        {here ? (
          <View style={styles.hereRow}>
            <View style={[styles.track, { backgroundColor: tone.track }]}>
              <View style={[styles.fill, { width: `${Math.max(4, Math.round(inPara * 100))}%`, backgroundColor: tone.gold }]} />
            </View>
            <Text style={[styles.hereText, { color: tone.here }]}>{t("Reading now")}</Text>
          </View>
        ) : null}
      </View>
      <FitText style={[styles.ar, { color: tone.ar }]} numberOfLines={1}>{arabic}</FitText>
    </Card>
  );
});

// One surah: number, name, meaning, ayahs, where revealed, and its Arabic name.
export const SurahRow = React.memo(function SurahRow({ x, here, tone, page, onOpen }) {
  const meta = `${t(x.meaning)} · ${t("{n} ayahs", { n: x.ayahs })} · ${t(x.place)}`;
  return (
    <Card tone={tone} here={here} onPress={() => onOpen(page)} label={`${x.n}. ${x.name}, ${meta}${here ? `. ${t("Reading now")}` : ""}`}>
      <StarBadge n={x.n} tone={tone} list="s" />
      <View style={styles.mid}>
        <FitText style={[styles.name, { color: tone.ink }]} numberOfLines={1}>{x.name}</FitText>
        <FitText style={[styles.meta, { color: tone.sub }]} numberOfLines={1}>{meta}</FitText>
        {here ? <Text style={[styles.hereText, { color: tone.here, marginTop: 3 }]}>{t("Reading now")}</Text> : null}
      </View>
      <FitText style={[styles.ar, { color: tone.ar }]} numberOfLines={1}>{x.arabic}</FitText>
    </Card>
  );
});

const styles = StyleSheet.create({
  card: { minHeight: 74, borderRadius: 20, overflow: "hidden", paddingHorizontal: 12, paddingVertical: 10, flexDirection: "row", alignItems: "center", gap: 12 },
  inner: { position: "absolute", top: 4, left: 4, right: 4, bottom: 4, borderRadius: 16, borderWidth: 1 },
  starNum: { fontFamily: fonts.bodyBold, textAlign: "center" },
  mid: { flex: 1 },
  name: { fontFamily: fonts.display, fontSize: 19 },
  meta: { fontFamily: fonts.body, fontSize: 12, marginTop: 1 },
  ar: { fontFamily: fonts.quran, fontSize: 20, lineHeight: 50, maxWidth: "36%", textAlign: "right" },
  hereRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 5 },
  track: { flex: 1, height: 5, borderRadius: 3, overflow: "hidden", flexDirection: "row-reverse" },
  fill: { height: 5, borderRadius: 3 },
  hereText: { fontFamily: fonts.bodySemi, fontSize: 11 },
});
