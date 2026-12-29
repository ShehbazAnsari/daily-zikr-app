import React, { useId } from "react";
import { StyleSheet, View } from "react-native";
import Text from "./Text";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path, Defs, LinearGradient as SvgGrad, Stop } from "react-native-svg";
import PressableScale from "./PressableScale";
import PressableStill from "./PressableStill";
import { CheckIcon } from "./Icons";
import { FavStar } from "../screens/AdhkarScreen";
import FitText from "./FitText";
import { fonts } from "../theme/fonts";
import { isRTL, t } from "../i18n";
import { paraLabel, surahLabel } from "../i18n/names";

// The Para and Surah lists of the full Quran, in the mushaf's own colours:
// warm parchment by day, deep oxblood at night, gold throughout.
export const listTones = (night) =>
  night
    ? { card: ["#2E1116", "#1D0A0D"], border: "#5C2E2A", ink: "#F4E9D3", sub: "#CDB892", gold: "#E9C877", star: ["#F3D58A", "#B8893E"], starInk: "#2A0C12", here: "#E9C877", track: "#4A2A24", ar: "#E9C877" }
    : { card: ["#FFFCF4", "#F7EAD2"], border: "#E4CC9E", ink: "#3E0D16", sub: "#7A6248", gold: "#A8792E", star: ["#7A1F2B", "#4A0F1A"], starInk: "#F7E6C0", here: "#7A1F2B", track: "#EEDDBC", ar: "#7A1F2B" };

// A soft eight-petal flower holding the number, the same flower as the rest of
// the app.
export const petalEdge = (c, r, dip = 0.86) => {
  const p = (a, k) => `${(c + r * k * Math.cos(a)).toFixed(2)} ${(c + r * k * Math.sin(a)).toFixed(2)}`;
  const step = Math.PI / 4;
  let d = `M${p(-step / 2, dip)}`;
  for (let i = 0; i < 8; i++) d += `Q${p(i * step, 1.14)} ${p((i + 0.5) * step, dip)}`;
  return `${d}Z`;
};

function StarBadge({ n, tone, size = 46, list }) {
  // Both lists stay on the page, one hidden: on the web, a gradient borrowed
  // from the hidden one draws nothing, so each list has its own ids.
  const id = `sb${list}${n}${tone.ink.slice(1, 3)}${useId().replace(/\W/g, "")}`; // a favourite is on the page twice
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <SvgGrad id={id} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={tone.star[0]} />
            <Stop offset="1" stopColor={tone.star[1]} />
          </SvgGrad>
        </Defs>
        <Path d={petalEdge(size / 2, size / 2 - 1)} fill={`url(#${id})`} stroke={tone.gold} strokeWidth={1} />
      </Svg>
      <Text style={[styles.starNum, { color: tone.starInk, fontSize: n > 99 ? 12 : 14 }]}>{n}</Text>
    </View>
  );
}

// The star at the end of a row keeps it under Favourites.
function Keep({ id, on, onFav, name, tone }) {
  return (
    <PressableScale onPress={() => onFav(id)} hitSlop={{ top: 12, bottom: 12, left: 4, right: 10 }} accessibilityState={{ selected: !!on }}
      accessibilityLabel={`${name}: ${on ? t("Remove from favourites") : t("Add to favourites")}`} style={styles.keep}>
      <FavStar on={on} size={22} color={tone.gold} />
    </PressableScale>
  );
}

function Card({ tone, here, children, onPress, label }) {
  return (
    <PressableStill onPress={onPress} accessibilityLabel={label} style={[styles.card, { borderColor: here ? tone.here : tone.border, borderWidth: here ? 1.6 : 1 }]}>
      <LinearGradient colors={tone.card} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View pointerEvents="none" style={[styles.inner, { borderColor: tone.gold + "33" }]} />
      {children}
    </PressableStill>
  );
}

// Rows are memoised and take the page to open plus one shared onOpen, so a list
// re-renders only the rows that really changed (the one being read), never all 114.

// How much of it is read, once something is; and where you are now.
function ReadLine({ done, of, here, tone }) {
  if (!done && !here) return null;
  return (
    <View style={styles.hereRow}>
      <View style={[styles.track, { backgroundColor: tone.track }]}>
        {done ? <View style={[styles.fill, { width: `${Math.max(4, Math.round((done / of) * 100))}%`, backgroundColor: tone.gold }]} /> : null}
      </View>
      {done === of ? <CheckIcon size={14} color={tone.here} /> : done ? <Text style={[styles.hereText, { color: tone.sub }]}>{`${done}/${of}`}</Text> : null}
      {here ? <Text style={[styles.hereText, { color: tone.here }]}>{t("Reading now")}</Text> : null}
    </View>
  );
}

// One para: number in a star, its name in English and Arabic, where it starts,
// how many pages, and how much of it you have read.
export const ParaRow = React.memo(function ParaRow({ j, arabic, from, pages, here, done, tone, page, onOpen, fav, onFav }) {
  return (
    <Card tone={tone} here={here} onPress={() => onOpen(page)}
      label={`${t("Para {n}", { n: j.n })}, ${paraLabel(j.n)}. ${from}. ${done ? t("{n} of {m} pages read", { n: done, m: pages }) : t("{n} pages", { n: pages })}${here ? `. ${t("Reading now")}` : ""}`}>
      <StarBadge n={j.n} tone={tone} list="p" />
      <View style={styles.mid}>
        <FitText style={[styles.name, { color: tone.ink }]} numberOfLines={2} minimumFontScale={0.7}>{paraLabel(j.n)}</FitText>
        <FitText style={[styles.meta, { color: tone.sub }]} numberOfLines={2} minimumFontScale={0.8}>{`${from} · ${t("{n} pages", { n: pages })}`}</FitText>
        <ReadLine done={done} of={pages} here={here} tone={tone} />
      </View>
      {isRTL() ? null : <FitText style={[styles.ar, { color: tone.ar }]} numberOfLines={1} minimumFontScale={0.5}>{arabic}</FitText>}
      <Keep id={`p${j.n}`} on={fav} onFav={onFav} name={t("Para {n}", { n: j.n })} tone={tone} />
    </Card>
  );
});

// One surah: number, name, meaning, ayahs, where revealed, and its Arabic name.
export const SurahRow = React.memo(function SurahRow({ x, here, done, of, tone, page, onOpen, fav, onFav }) {
  const meta = `${t(x.meaning)} · ${t("{n} ayahs", { n: x.ayahs })} · ${t(x.place)}`;
  return (
    <Card tone={tone} here={here} onPress={() => onOpen(page)} label={`${x.n}. ${surahLabel(x.n)}, ${meta}${done ? `. ${t("{n} of {m} pages read", { n: done, m: of })}` : ""}${here ? `. ${t("Reading now")}` : ""}`}>
      <StarBadge n={x.n} tone={tone} list="s" />
      <View style={styles.mid}>
        <FitText style={[styles.name, { color: tone.ink }]} numberOfLines={1} minimumFontScale={0.6}>{surahLabel(x.n)}</FitText>
        <FitText style={[styles.meta, { color: tone.sub }]} numberOfLines={2} minimumFontScale={0.8}>{meta}</FitText>
        <ReadLine done={done} of={of} here={here} tone={tone} />
      </View>
      {isRTL() ? null : <FitText style={[styles.ar, { color: tone.ar }]} numberOfLines={1} minimumFontScale={0.5}>{x.arabic}</FitText>}
      <Keep id={`s${x.n}`} on={fav} onFav={onFav} name={surahLabel(x.n)} tone={tone} />
    </Card>
  );
});

const styles = StyleSheet.create({
  card: { minHeight: 74, borderRadius: 20, overflow: "hidden", paddingHorizontal: 12, paddingVertical: 10, flexDirection: "row", alignItems: "center", gap: 12 },
  inner: { position: "absolute", top: 4, left: 4, right: 4, bottom: 4, borderRadius: 16, borderWidth: 1 },
  starNum: { fontFamily: fonts.bodyBold, textAlign: "center" },
  mid: { flex: 1 },
  keep: { width: 30, height: 40, alignItems: "center", justifyContent: "center", marginLeft: -4 },
  name: { fontFamily: fonts.display, fontSize: 19, lineHeight: 23 },
  meta: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, marginTop: 1 },
  ar: { fontFamily: fonts.quran, fontSize: 20, lineHeight: 50, maxWidth: "33%", textAlign: "right" },
  hereRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 5 },
  track: { flex: 1, height: 5, borderRadius: 3, overflow: "hidden", flexDirection: "row-reverse" },
  fill: { height: 5, borderRadius: 3 },
  hereText: { fontFamily: fonts.bodySemi, fontSize: 11 },
});
