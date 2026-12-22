import React, { useState } from "react";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { Image } from "expo-image";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { LinearGradient } from "expo-linear-gradient";
import Sheet, { SheetScroll } from "./Sheet";
import PressableScale from "./PressableScale";
import { AUTO_BEADS, BEAD_STYLES, SCENES, beadById, PHOTO_SCENES } from "../data/beads";
import { fonts } from "../theme/fonts";
import { t } from "../i18n";

const GOLD = "#C9A24D";
const INK = "#1B1740"; // on gold
const SOFT = "#C6C0E2";

function Check() {
  return (
    <View style={styles.check}>
      <Svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M5 12.5l4.5 4.5L19 7.5" />
      </Svg>
    </View>
  );
}

// "Auto" has no picture: half a day sky with the sun, half night with the moon, and a clock.
function AutoTile({ w, h }) {
  return (
    <Svg width={w} height={h}>
      <Rect x={0} y={0} width={w / 2} height={h} fill="#8FC3EA" />
      <Rect x={w / 2} y={0} width={w / 2} height={h} fill="#1B2550" />
      <Circle cx={w * 0.2} cy={h * 0.32} r={h * 0.13} fill="#F6D27A" />
      <Path d={`M${w * 0.8} ${h * 0.18}a${h * 0.14} ${h * 0.14} 0 1 0 ${h * 0.1} ${h * 0.25} ${h * 0.11} ${h * 0.11} 0 1 1 -${h * 0.1} -${h * 0.25}z`} fill="#F3D58A" />
      <Circle cx={w / 2} cy={h / 2} r={h * 0.2} fill="#FFFFFF" fillOpacity={0.92} stroke={GOLD} strokeWidth={1.5} />
      <Path d={`M${w / 2} ${h / 2 - h * 0.11}V${h / 2}l${h * 0.08} ${h * 0.06}`} stroke={INK} strokeWidth={1.6} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

// A scene's tile: its sky colours with a soft hill line, like a tiny window.
function SceneTile({ colors, w, h }) {
  return (
    <View style={{ width: w, height: h }}>
      <LinearGradient colors={colors} style={StyleSheet.absoluteFill} />
      <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
        <Path d={`M0 ${h * 0.78}Q${w * 0.3} ${h * 0.6} ${w * 0.55} ${h * 0.74}T${w} ${h * 0.7}V${h}H0Z`} fill="#000" fillOpacity={0.16} />
      </Svg>
    </View>
  );
}

// Choose your beads and your scene. Picking changes the counter at once.
export default function BeadSheet({ visible, onClose, bead, scene, onBead, onScene }) {
  const { width, height } = useWindowDimensions();
  // Measure the real space inside the sheet, so four stones always fit in a
  // row and the grid stays centred on phones and tablets alike.
  const [inner, setInner] = useState(Math.min(width, 620) - 40);
  const cell = Math.floor(inner / 4);
  const ball = Math.min(72, cell - 20);
  const tileW = cell - 10;
  const tileH = Math.round(tileW * 0.66);
  return (
    <Sheet tone="tasbeeh" visible={visible} onClose={onClose} title={t("Choose your beads")} subtitle={t("The tassel and the tap button change with the stone")}>
      <SheetScroll showsVerticalScrollIndicator={false} style={{ maxHeight: height * 0.68 }} contentContainerStyle={{ paddingBottom: 6 }}
        onLayout={(e) => { const w = Math.floor(e.nativeEvent.layout.width); if (w > 0 && Math.abs(w - inner) > 1) setInner(w); }}>
        <View style={styles.grid}>
          {/* Auto: Pearl by day, Amber by night, half and half. */}
          <PressableScale accessibilityRole="radio" accessibilityState={{ checked: bead === "auto" }} accessibilityLabel={`${t("Auto")}. ${t("Pearl by day, Amber by night")}`}
            onPress={() => onBead("auto")} style={[styles.cell, { width: cell }]}>
            <View>
            <View style={[styles.ring, { width: ball + 10, height: ball + 10, borderRadius: (ball + 10) / 2, overflow: "hidden" }, bead === "auto" && styles.ringOn]}>
              <View style={[styles.half, { left: 0, width: (ball + 10) / 2, backgroundColor: "#FFF8EA" }]}>
                <Image source={beadById(AUTO_BEADS.day).bead} style={{ width: ball * 0.62, height: ball * 0.62, marginLeft: ball * 0.12 }} contentFit="contain" />
              </View>
              <View style={[styles.half, { right: 0, width: (ball + 10) / 2, backgroundColor: "#1C2556" }]}>
                <Image source={beadById(AUTO_BEADS.night).bead} style={{ width: ball * 0.62, height: ball * 0.62, marginRight: ball * 0.12 }} contentFit="contain" />
              </View>
            </View>
            {bead === "auto" ? <Check /> : null}
            </View>
            <Text style={[styles.name, bead === "auto" && styles.nameOn]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>{t("Auto")}</Text>
            <Text style={styles.sub} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>{t("Day & night")}</Text>
          </PressableScale>
          {BEAD_STYLES.map((b) => {
            const on = b.id === bead;
            return (
              <PressableScale key={b.id} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={t(b.name)}
                onPress={() => onBead(b.id)} style={[styles.cell, { width: cell }]}>
                <View style={[styles.ring, { width: ball + 10, height: ball + 10, borderRadius: (ball + 10) / 2 }, on && styles.ringOn]}>
                  <Image source={b.bead} style={{ width: ball, height: ball }} contentFit="contain" />
                  {on ? <Check /> : null}
                </View>
                <Text style={[styles.name, on && styles.nameOn]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>{t(b.name)}</Text>
              </PressableScale>
            );
          })}
        </View>

        <View style={styles.head}>
          <View style={styles.headLine} />
          <View style={styles.headGem} />
          <Text style={styles.heading}>{t("Choose your scene")}</Text>
          <View style={styles.headGem} />
          <View style={styles.headLine} />
        </View>
        <View style={styles.grid}>
          {SCENES.filter((s) => !s.hidden).map((s) => {
            const on = s.id === scene;
            return (
              <PressableScale key={s.id} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={s.id === "auto" ? t("Auto, changes with the time of day") : s.id === "beads" ? `${t("Your beads")}. ${t("Day & night")}` : t(s.name)}
                onPress={() => onScene(s.id)} style={[styles.cell, { width: cell }]}>
                <View style={[styles.tile, { width: tileW, height: tileH }, on && styles.tileOn]}>
                  {s.id === "auto" ? <AutoTile w={tileW} h={tileH} /> : s.id === "beads" ? (
                    <View style={[styles.row2, { width: tileW, height: tileH }]}>
                      <Image source={PHOTO_SCENES.warm_day.photo} style={{ width: tileW / 2, height: tileH }} contentFit="cover" />
                      <Image source={PHOTO_SCENES.warm_night.photo} style={{ width: tileW / 2, height: tileH }} contentFit="cover" />
                    </View>
                  ) : <SceneTile colors={s.tile} w={tileW} h={tileH} />}
                  {on ? <Check /> : null}
                </View>
                <Text style={[styles.name, on && styles.nameOn]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>{t(s.name)}</Text>
                <Text style={styles.sub} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>{t(s.sub)}</Text>
              </PressableScale>
            );
          })}
        </View>

        <PressableScale onPress={onClose} style={styles.done} accessibilityLabel={t("Done")}>
          <LinearGradient colors={["#F8E3A6", "#D2A851"]} style={StyleSheet.absoluteFill} />
          <View><Text style={styles.doneText}>{t("Done")}</Text></View>
        </PressableScale>
      </SheetScroll>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", marginTop: 6 },
  cell: { alignItems: "center", paddingVertical: 7 },
  ring: { alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: "rgba(233,200,119,0.38)", backgroundColor: "rgba(255,255,255,0.08)" },
  ringOn: { borderWidth: 2.5, borderColor: "#F3D58A", backgroundColor: "rgba(243,213,138,0.2)" },
  half: { position: "absolute", top: 0, bottom: 0, alignItems: "center", justifyContent: "center" },
  row2: { flexDirection: "row" },
  tile: { borderRadius: 12, overflow: "hidden", borderWidth: 1.5, borderColor: "rgba(233,200,119,0.38)" },
  tileOn: { borderWidth: 2.5, borderColor: "#F3D58A" },
  check: { position: "absolute", top: -2, right: -2, width: 20, height: 20, borderRadius: 10, backgroundColor: "#F3D58A", alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: "#1A2150" },
  name: { fontFamily: fonts.body, fontSize: 12.5, color: "#EDE7F7", marginTop: 6 },
  nameOn: { fontFamily: fonts.bodySemi, color: "#F3D58A" },
  sub: { fontFamily: fonts.body, fontSize: 11, color: SOFT, marginTop: 1 },
  head: { flexDirection: "row", alignItems: "center", gap: 9, marginTop: 14, marginBottom: 2 },
  headLine: { flex: 1, height: 1, backgroundColor: "rgba(233,200,119,0.28)" },
  headGem: { width: 7, height: 7, backgroundColor: "#E9C877", transform: [{ rotate: "45deg" }] },
  heading: { fontFamily: fonts.display, fontSize: 22, color: "#F3D58A", textAlign: "center", flexShrink: 1 },
  done: { marginTop: 16, height: 52, borderRadius: 26, overflow: "hidden", alignItems: "center", justifyContent: "center" },
  doneText: { fontFamily: fonts.display, fontSize: 22, color: INK },
});
