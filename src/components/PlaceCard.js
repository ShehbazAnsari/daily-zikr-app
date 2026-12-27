// What a city is for, and the two ways to set it: a card once, on the first launch, in
// Home's green; and a tile at the top of the Namaz page, in its purple, until there is one.
import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useIsFocused } from "@react-navigation/native";
import Sheet from "./Sheet";
import CitySheet from "./CitySheet";
import PressableScale from "./PressableScale";
import FitText from "./FitText";
import { PinIcon } from "./Icons";
import { Spinner } from "./Loader";
import { useApp } from "../state/AppState";
import { markPlaceAsked } from "../state/logic";
import { greenHeader, prayerHeader } from "../data/photos";
import { useHeld } from "../held";
import usePlace from "../usePlace";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { isRTL, t } from "../i18n";

export const HOME_FIRST_MS = 2600; // Home is seen for about two seconds before the card
const SWAP_MS = 420; // one sheet is gone before the next one comes (an iPhone shows one at a time)

const GREEN = "#0F3329";
const PURPLE = "#2E1B45";

// Colour on the left, the picture on the right, melting into each other.
function Art({ photo, color, height, veil }) {
  const pic = useHeld(photo);
  return (
    <View pointerEvents="none" style={[styles.art, { height }]}>
      <Image source={pic} style={styles.artPic} contentFit="cover" contentPosition="right" transition={0} />
      <LinearGradient colors={[color, color, color + "8C", color + "00"]} locations={[0, 0.3, 0.52, 0.8]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
      {/* The heading lies on the top of the picture: a veil there keeps it easy to read. */}
      <LinearGradient colors={[color + "E6", color + "C8", color + "00", color + "00", color]} locations={[0, veil, veil + 0.16, 0.66, 1]} style={StyleSheet.absoluteFill} />
    </View>
  );
}

function Inside({ busy, msg, onLocate, onCity }) {
  return (
    <>
      <View style={styles.list}>
        {[t("Exact Namaz times"), t("Azan on time"), t("Qibla direction"), t("Sehri and iftar")].map((x) => (
          <View key={x} style={[styles.line, isRTL() && styles.lineBack]}><View style={styles.gem} /><FitText style={styles.lineText} numberOfLines={1} minimumFontScale={0.7}>{x}</FitText></View>
        ))}
      </View>
      <PressableScale onPress={onLocate} disabled={busy} accessibilityLabel={t("Use my location")} style={styles.main}>
        <LinearGradient colors={["#F6DFA6", "#E0B95F", "#C99A3C"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        {busy ? <Spinner size={22} color="#0B2230" /> : <View><PinIcon color="#0B2230" /></View>}
        <Text style={styles.mainText}>{busy ? t("Finding your location…") : t("Use my location")}</Text>
      </PressableScale>
      <PressableScale onPress={onCity} accessibilityLabel={t("Pick my city")} style={styles.second}>
        <Text style={styles.secondText}>{t("Pick my city")}</Text>
      </PressableScale>
      {busy ? <Text style={styles.wait}>{t("The first time can take up to half a minute.")}</Text> : null}
      {msg ? <Text style={styles.msg}>{msg}</Text> : null}
    </>
  );
}

const Note = () => <Text style={styles.note}>{t("Your location never leaves your phone.")}</Text>;

export function PlaceTile({ night, ...rest }) {
  return (
    <View style={[styles.tile, { backgroundColor: PURPLE }]}>
      <Art photo={prayerHeader(night)} color={PURPLE} height={236} veil={0.16} />
      <View pointerEvents="none" style={styles.frame} />
      <Text style={styles.title}>{t("Namaz & Azan Times")}</Text>
      <Text style={styles.sub}>{t("Set your city once for exact times every day")}</Text>
      <Inside {...rest} />
      <Note />
    </View>
  );
}

// Once only. Closing it in any way counts as an answer: the tile on the Namaz page stays.
export default function FirstPlace() {
  const { state, update, night, loaded } = useApp();
  const seen = useIsFocused();
  const { busy, msg, locate, pick } = usePlace();
  const [show, setShow] = useState(""); // "card" | "cities"
  const swap = useRef(null);
  const wanted = loaded && !state.placeAsked && state.prayer.lat === null;

  useEffect(() => {
    if (!wanted || !seen) return undefined;
    const id = setTimeout(() => setShow((s) => s || "card"), HOME_FIRST_MS);
    return () => clearTimeout(id);
  }, [wanted, seen]);
  useEffect(() => () => clearTimeout(swap.current), []);
  // Found, picked, or set on the Namaz page.
  useEffect(() => {
    if (state.prayer.lat !== null) setShow("");
  }, [state.prayer.lat]);

  const done = () => {
    setShow("");
    update(markPlaceAsked);
  };
  const toCities = () => {
    setShow("");
    clearTimeout(swap.current);
    swap.current = setTimeout(() => setShow("cities"), SWAP_MS);
  };
  return (
    <>
      <Sheet tone="quran" visible={show === "card"} onClose={done} title={t("Namaz & Azan Times")} subtitle={t("Set your city once for exact times every day")}
        art={<Art photo={greenHeader(night)} color={GREEN} height={292} veil={0.27} />}>
        <Inside busy={busy} msg={msg} onLocate={locate} onCity={toCities} />
        <PressableScale onPress={done} accessibilityLabel={t("Later")} style={styles.later}>
          <Text style={styles.laterText}>{t("Later")}</Text>
        </PressableScale>
        <Note />
      </Sheet>
      <CitySheet tone="quran" visible={show === "cities"} place="" onClose={done} onPick={(c) => { pick(c); done(); }} />
    </>
  );
}

const styles = StyleSheet.create({
  art: { position: "absolute", top: 0, left: 0, right: 0 },
  artPic: { position: "absolute", right: 0, top: 0, bottom: 0, width: "78%" },
  tile: { borderRadius: 24, borderWidth: 1.2, borderColor: "rgba(233,200,119,0.75)", padding: 18, overflow: "hidden" },
  frame: { position: "absolute", top: 5, left: 5, right: 5, bottom: 5, borderRadius: 19, borderWidth: 1, borderColor: "rgba(233,200,119,0.36)" },
  title: { fontFamily: fonts.display, fontSize: 25, color: "#FBF4E4", textShadowColor: "rgba(0,0,0,0.6)", textShadowRadius: 8, textShadowOffset: { width: 0, height: 1 } },
  sub: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 18, color: "#F0E8F6", marginTop: 2, width: "64%" },
  list: { gap: 9, marginTop: 14, marginBottom: 20, width: "60%" },
  line: { flexDirection: "row", alignItems: "center", gap: 10 },
  lineBack: { flexDirection: "row-reverse", alignSelf: "flex-start" },
  gem: { width: 8, height: 8, backgroundColor: gold.bright, transform: [{ rotate: "45deg" }] },
  lineText: { flexShrink: 1, fontFamily: fonts.bodySemi, fontSize: 15, color: "#FBF4E4" },
  main: { height: 54, borderRadius: 18, overflow: "hidden", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  mainText: { fontFamily: fonts.bodyBold, fontSize: 16, color: "#0B2230" },
  second: { height: 50, borderRadius: 18, borderWidth: 1.2, borderColor: gold.base, alignItems: "center", justifyContent: "center", marginTop: 10 },
  secondText: { fontFamily: fonts.bodyBold, fontSize: 15, color: "#FBF4E4" },
  later: { height: 44, alignItems: "center", justifyContent: "center", marginTop: 4 },
  laterText: { fontFamily: fonts.bodySemi, fontSize: 14.5, color: "#E3DCCB" },
  note: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: "#D8D0DE", textAlign: "center", marginTop: 8 },
  wait: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18, color: "#E3DCCB", textAlign: "center", marginTop: 8 },
  msg: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 18, color: "#FFC9C0", textAlign: "center", marginTop: 10 },
});
