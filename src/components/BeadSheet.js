import React, { useState } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import { Image } from "expo-image";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { LinearGradient } from "expo-linear-gradient";
import Sheet, { SheetScroll } from "./Sheet";
import PressableScale from "./PressableScale";
import FitText from "./FitText";
import SceneDemo from "./SceneDemo";
import Tabs from "./Tabs";
import { PLACES } from "./Weather";
import { FIXED } from "../weather";
import { AUTO_BEADS, BEAD_FAMILY, BEAD_STYLES, NEXT_PICS, SCENES, SOON, SOON_BEADS, beadById, PHOTO_SCENES } from "../data/beads";
import { NEXT_ON } from "../next";
import { colsFor } from "../sheetGrid";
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

// A little rain or snow over a tile's picture.
function Falling({ snow, w, h }) {
  const at = [[0.1, 0.2], [0.28, 0.62], [0.42, 0.14], [0.55, 0.5], [0.7, 0.24], [0.84, 0.66], [0.93, 0.3], [0.18, 0.82], [0.62, 0.84]];
  return (
    <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
      <Rect x={0} y={0} width={w} height={h} fill={snow ? "#DDE8F6" : "#1C2638"} fillOpacity={snow ? 0.1 : 0.42} />
      {at.map(([x, y], i) => (snow
        ? <Circle key={i} cx={x * w} cy={y * h} r={1.2 + (i % 3) * 0.5} fill="#FFFFFF" />
        : <Path key={i} d={`M${x * w} ${y * h}l-1.6 ${h * 0.17}`} stroke="#E3EEFB" strokeOpacity={0.85} strokeWidth={1.1} strokeLinecap="round" />))}
    </Svg>
  );
}

// The picture on a scene's tile.
function ScenePic({ s, w, h }) {
  if (s.id === "auto") return <AutoTile w={w} h={h} />;
  if (s.id === "weather") return <Strip pics={[PHOTO_SCENES.white_day.photo, PLACES.fall.day, PLACES.snow.day]} w={w} h={h} />;
  if (s.next) return <Image source={NEXT_PICS[s.id]} style={{ width: w, height: h }} contentFit="cover" />;
  if (s.family || s.id === "beads") {
    // the automatic one: the scenes of the automatic stones, Pearl by day and Amber by night
    const [d, n] = s.family ? [s.family, s.family] : [BEAD_FAMILY[AUTO_BEADS.day], BEAD_FAMILY[AUTO_BEADS.night]];
    return <Strip pics={[PHOTO_SCENES[`${d}_day`].photo, PHOTO_SCENES[`${n}_night`].photo]} w={w} h={h} />;
  }
  if (FIXED[s.id]) {
    return (
      <View style={{ width: w, height: h }}>
        <Image source={PLACES[FIXED[s.id].place].day} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition={{ top: "52%", left: "50%" }} />
        {s.id === "falls" ? null : <Falling snow={s.id === "snowfall"} w={w} h={h} />}
      </View>
    );
  }
  return <SceneTile colors={s.tile} w={w} h={h} />;
}
function Strip({ pics, w, h }) {
  return (
    <View style={[styles.row2, { width: w, height: h }]}>
      {pics.map((pic, n) => <Image key={n} source={pic} style={{ width: w / pics.length, height: h }} contentFit="cover" />)}
    </View>
  );
}

// What the next release brings, at the top so that everyone sees it: two large, the rest small.
// They cannot be chosen yet; a tap plays the scene over the whole screen.
const soonSize = (w) => {
  const row = Math.min(w, 460);
  return { big: Math.floor((row - 12) / 2), small: Math.floor((row - 20) / 3) };
};
const soonHeight = (w) => { const z = soonSize(w); return Math.round(z.big * 0.56) + Math.round(z.small * 0.62) + 36; };
function ComingSoon({ w, onPlay }) {
  const z = soonSize(w);
  const card = (s, tw, th) => (
    <PressableScale key={s.id} onPress={() => onPlay(s)} style={[styles.tile, { width: tw, height: th }]} accessibilityLabel={`${t(s.name)}. ${t("Coming soon")}. ${t("Watch it")}`}>
      <ScenePic s={s} w={tw} h={th} />
      <LinearGradient colors={["rgba(16,14,40,0.06)", "rgba(16,14,40,0.8)"]} start={{ x: 0, y: 0.35 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={[styles.badge, { width: Math.min(tw - 12, tw > 130 ? 112 : 94) }]}><FitText style={[styles.badgeText, tw > 130 && { fontSize: 12.5, lineHeight: 18 }]} numberOfLines={1} minimumFontScale={0.6}>{t("Coming soon")}</FitText></View>
      <FitText style={styles.soonName} numberOfLines={1} minimumFontScale={0.5}>{t(s.name)}</FitText>
      <View pointerEvents="none" style={[styles.play, tw > 130 && styles.playBig]}>
        <Svg width={tw > 130 ? 13 : 10} height={tw > 130 ? 13 : 10} viewBox="0 0 24 24"><Path d="M7 4l14 8-14 8z" fill={INK} /></Svg>
      </View>
    </PressableScale>
  );
  return (
    <View style={[styles.soon, { width: w }]}>
      <View style={[styles.soonRow, { gap: 12 }]}>{SOON.slice(0, 2).map((s) => card(s, z.big, Math.round(z.big * 0.56)))}</View>
      <View style={styles.soonRow}>{SOON.slice(2).map((s) => card(s, z.small, Math.round(z.small * 0.62)))}</View>
    </View>
  );
}

// Choose your beads or your scene, one tab each. Picking changes the counter at once.
export default function BeadSheet({ visible, onClose, bead, scene, onBead, onScene, night }) {
  const { width } = useWindowDimensions();
  const [tab, setTab] = useState("beads");
  const [demo, setDemo] = useState(null);
  // Measure the real space inside the sheet, so a row always fits exactly and
  // the grid stays centred on phones and tablets alike.
  const [inner, setInner] = useState(Math.min(width, 620) - 40);
  const cols = colsFor(inner);
  const cell = Math.floor(inner / cols);
  const ball = Math.min(66, cell - 18);
  const sceneCols = cols > 5 ? 6 : 4;
  const sceneCell = Math.floor(inner / sceneCols);
  const tileW = sceneCell - 10;
  const tileH = Math.round(tileW * 0.6);
  const scenes = SCENES.filter((s) => !s.hidden).length;
  const tall = Math.max(Math.ceil((BEAD_STYLES.length + SOON_BEADS.length + 1) / cols) * (ball + 10 + 40), (NEXT_ON ? 0 : soonHeight(inner)) + Math.ceil(scenes / sceneCols) * (tileH + 47)) + 8;
  return (
    <Sheet tone="tasbeeh" visible={visible} onClose={onClose} title={t("Beads & Scenes")} subtitle={t("Choose your beads and scenes")}>
      <SheetScroll showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 6 }}
        onLayout={(e) => { const w = Math.floor(e.nativeEvent.layout.width); if (w > 0 && Math.abs(w - inner) > 1) setInner(w); }}>
        <Tabs dark value={tab} onChange={setTab} tabs={[{ key: "beads", label: t("Beads") }, { key: "scenes", label: t("Scenes") }]} />
        {/* Both parts are as tall as each other, so the panel stays still when you switch. */}
        <View style={{ minHeight: tall }}>
        {tab === "beads" ? (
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
            <FitText style={[styles.name, bead === "auto" && styles.nameOn]} numberOfLines={1} minimumFontScale={0.45}>{t("Auto")}</FitText>
            <FitText style={styles.sub} numberOfLines={1} minimumFontScale={0.45}>{t("Day & Night")}</FitText>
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
                <FitText style={[styles.name, on && styles.nameOn]} numberOfLines={1} minimumFontScale={0.45}>{t(b.name)}</FitText>
              </PressableScale>
            );
          })}
          {/* the next release's stones: to look at, not yet to choose */}
          {SOON_BEADS.map((b) => (
            <View key={b.id} accessible accessibilityLabel={`${t(b.name)}. ${t("Coming soon")}`} style={[styles.cell, { width: cell }]}>
              <View style={[styles.ring, { width: ball + 10, height: ball + 10, borderRadius: (ball + 10) / 2 }]}>
                <Image source={b.bead} style={{ width: ball, height: ball }} contentFit="contain" />
              </View>
              <View style={[styles.badge, styles.beadBadge, { width: Math.min(cell - 6, 92) }]}><FitText style={styles.badgeText} numberOfLines={1} minimumFontScale={0.5}>{t("Coming soon")}</FitText></View>
              <FitText style={styles.name} numberOfLines={1} minimumFontScale={0.45}>{t(b.name)}</FitText>
            </View>
          ))}
        </View>
        ) : (
        <View style={styles.grid}>
          {NEXT_ON ? null : <ComingSoon w={inner} onPlay={setDemo} />}
          {SCENES.filter((s) => !s.hidden).map((s) => {
            const on = s.id === scene;
            return (
              <PressableScale key={s.id} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={s.id === "auto" ? t("Auto, changes with the time of day") : s.id === "weather" ? `${t("Auto")}. ${t("Weather changes")}` : s.id === "beads" ? `${t(s.name)}. ${t("Day & Night")}` : t(s.name)}
                onPress={() => onScene(s.id)} style={[styles.cell, { width: sceneCell }]}>
                <View style={[styles.tile, { width: tileW, height: tileH }, on && styles.tileOn]}>
                  <ScenePic s={s} w={tileW} h={tileH} />
                  {on ? <Check /> : null}
                </View>
                <FitText style={[styles.name, on && styles.nameOn]} numberOfLines={1} minimumFontScale={0.45}>{t(s.name)}</FitText>
                <FitText style={styles.sub} numberOfLines={1} minimumFontScale={0.45}>{t(s.sub)}</FitText>
              </PressableScale>
            );
          })}
        </View>
        )}
        </View>
      </SheetScroll>
      {demo ? <SceneDemo scene={demo} bead={beadById(bead, night)} night={!!night} onClose={() => setDemo(null)} /> : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", marginTop: 6 },
  cell: { alignItems: "center", paddingVertical: 5 },
  ring: { alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: "rgba(233,200,119,0.38)", backgroundColor: "rgba(255,255,255,0.08)" },
  ringOn: { borderWidth: 2.5, borderColor: "#F3D58A", backgroundColor: "rgba(243,213,138,0.2)" },
  half: { position: "absolute", top: 0, bottom: 0, alignItems: "center", justifyContent: "center" },
  row2: { flexDirection: "row" },
  tile: { borderRadius: 12, overflow: "hidden", borderWidth: 1.5, borderColor: "rgba(233,200,119,0.38)" },
  tileOn: { borderWidth: 2.5, borderColor: "#F3D58A" },
  check: { position: "absolute", top: -2, right: -2, width: 20, height: 20, borderRadius: 10, backgroundColor: "#F3D58A", alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: "#1A2150" },
  soon: { alignItems: "center", gap: 10, paddingTop: 4, paddingBottom: 12, marginBottom: 8, borderBottomWidth: 1, borderBottomColor: "rgba(233,200,119,0.25)" },
  soonRow: { flexDirection: "row", gap: 10 },
  badge: { position: "absolute", top: 6, alignSelf: "center", borderRadius: 10, paddingHorizontal: 6, paddingVertical: 1, backgroundColor: "#F3D58A" },
  beadBadge: { position: "relative", top: 0, marginTop: -12, paddingHorizontal: 4 }, // over the foot of the bead
  badgeText: { fontFamily: fonts.bodySemi, fontSize: 11, lineHeight: 16, color: INK, textAlign: "center", width: "100%" },
  // a gold play button in the corner, clear of the name
  play: { position: "absolute", right: 5, bottom: 5, width: 20, height: 20, borderRadius: 10, paddingLeft: 1.5, alignItems: "center", justifyContent: "center", backgroundColor: "#F3D58A" },
  playBig: { right: 7, bottom: 7, width: 27, height: 27, borderRadius: 13.5, paddingLeft: 2 },
  soonName: { position: "absolute", left: 7, right: 30, bottom: 6, textAlign: "left", fontFamily: fonts.bodySemi, fontSize: 12.5, color: "#FFFFFF" },
  name: { fontFamily: fonts.body, fontSize: 12.5, color: "#EDE7F7", marginTop: 5, maxWidth: "95%", textAlign: "center" },
  nameOn: { fontFamily: fonts.bodySemi, color: "#F3D58A" },
  sub: { fontFamily: fonts.body, fontSize: 11, color: SOFT, marginTop: 1, maxWidth: "95%", textAlign: "center" },
});
