// The weekly report: opened from the streak on Home or by the Sunday
// notification. One Sunday-to-Saturday week on one page: Quran, namaz and
// tasbeeh, the days side by side, and a picture of it to share.
import React, { startTransition, useEffect, useMemo, useRef, useState } from "react";
import { Modal, StyleSheet, View, useWindowDimensions } from "react-native";
import Text from "./Text";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { rise } from "../motion";
import { afterSettle } from "../afterSettle";
import PullDown, { SheetScroll } from "./PullDown";
import Svg, { Circle, ClipPath, Defs, Image as SvgImage, LinearGradient as SvgGrad, Path, RadialGradient, Stop } from "react-native-svg";
import { useApp } from "../state/AppState";
import { localDate, visibleStreak } from "../state/logic";
import { DAY_NAMES, DAY_SHORT, PRAYERS, WEEKS_BACK, duration, hasWeek, openingWeek, weekLabel, weekReport } from "../week";
import { weekHeader } from "../data/photos";
import { fonts } from "../theme/fonts";
import { shareCard } from "../share";
import { t } from "../i18n";
import FitText from "./FitText";
import PressableScale from "./PressableScale";
import { FlameIcon, ShareIcon } from "./Icons";

const MAX_W = 560;
const NIGHT = { bg: "#0B211D", hero: "#0E342B", ink: "#FBF4E4", soft: "#C9BC9B", num: "#F3D58A", line: "rgba(233,200,119,0.30)", panel: "#102C26", rim: "#B8934A", hollow: "#0A1F1B", off: "rgba(233,200,119,0.42)", head: "#F3D58A", glow: 0.5 };
const DAY = { bg: "#FBF5E6", hero: "#0E4235", ink: "#14352D", soft: "#6B6043", num: "#14453A", line: "rgba(160,122,45,0.36)", panel: "#FFFDF7", rim: "#B08A3C", hollow: "#F4EAD0", off: "rgba(150,115,45,0.55)", head: "#7A5814", glow: 0.38 };

// The eight-pointed star of the app, as a path around (c, c).
function starPath(c, r) {
  const p = [];
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI / 8) * i;
    const q = i % 2 ? r * 0.8 : r;
    p.push(`${(c + q * Math.sin(a)).toFixed(2)} ${(c - q * Math.cos(a)).toFixed(2)}`);
  }
  return `M${p.join("L")}Z`;
}

// One day's Quran minutes in a star: gold when the day's goal was met.
function MinuteStar({ d, size, c, best }) {
  const box = size * 1.9; // room for the glow
  const m = box / 2;
  const id = `wk${d.i}`;
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center", opacity: d.counted ? 1 : 0.4 }}>
      <Svg width={box} height={box} style={{ position: "absolute", left: (size - box) / 2, top: (size - box) / 2 }} pointerEvents="none">
        <Defs>
          <SvgGrad id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#F6DE9A" />
            <Stop offset="1" stopColor="#BE9139" />
          </SvgGrad>
          <RadialGradient id={`${id}r`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#F3C95F" stopOpacity={c.glow} />
            <Stop offset="1" stopColor="#F3C95F" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        {best ? <Circle cx={m} cy={m} r={m} fill={`url(#${id}r)`} /> : null}
        <Path d={starPath(m, size / 2 - 0.8)} fill={d.met ? `url(#${id}g)` : c.hollow} stroke={c.rim} strokeWidth={1.2} strokeLinejoin="round" />
        <Path d={starPath(m, size * 0.405)} fill="none" stroke={d.met ? "#7A5814" : c.rim} strokeOpacity={0.45} strokeWidth={0.8} strokeLinejoin="round" />
      </Svg>
      <Text style={{ fontFamily: fonts.bodyBold, fontSize: size * (d.minutes > 99 ? 0.29 : 0.36), color: d.met ? "#2B1C05" : c.ink }}>{d.counted ? d.minutes : "·"}</Text>
    </View>
  );
}

// A prayer: a filled gold gem when prayed, an empty one when not.
function Gem({ on, c, s, dim }) {
  return (
    <View style={{ width: s, height: s, borderRadius: s * 0.2, transform: [{ rotate: "45deg" }], opacity: dim ? 0.35 : 1, overflow: "hidden", borderWidth: on ? 0 : 1.3, borderColor: c.off }}>
      {on ? <LinearGradient colors={["#F0D084", "#B98C34"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} /> : null}
    </View>
  );
}

// "2 hr 40 min" with big digits and small words, sized to its column.
function Figure({ value, width, c }) {
  const parts = String(value).split(/([\d.,\u00a0]+)/).filter((x) => x !== "");
  const wide = parts.reduce((n, p) => n + p.trim().length * (/\d/.test(p) ? 0.5 : 0.31) + (/\s/.test(p) ? 0.12 : 0), 0);
  const F = Math.max(17, Math.min(width > 150 ? 40 : 32, (width - 8) / wide));
  return (
    <View style={{ height: 40, justifyContent: "center" }}>
    <Text style={{ fontFamily: fonts.display, fontSize: F, lineHeight: 42, color: c.num, textAlign: "center", fontVariant: ["lining-nums"] }}>
      {parts.map((p, i) => (/\d/.test(p) ? p : <Text key={i} style={{ fontSize: F * 0.55 }}>{p}</Text>))}
    </Text>
    </View>
  );
}

// A translated line with its {x} in gold, wherever the language puts it.
function Line({ text, x, k }) {
  const [a, b = ""] = text.split("{x}");
  return (
    <Text style={[styles.say, { fontSize: 14 * Math.max(1, k), lineHeight: 20 * Math.max(1, k) }]}>
      {a}
      {x ? <Text style={styles.sayGold}>{x}</Text> : null}
      {b}
    </Text>
  );
}

export function reportLines(r) {
  const out = [];
  if (r.empty) return [{ text: t("A new week, a fresh start. One page today?") }];
  if (r.more > 0) out.push({ text: t("{x} more Quran than last week"), x: duration(r.more, t) });
  else if (r.readDays > 0) out.push({ text: t("You read the Quran on {x}"), x: r.readDays === 1 ? t("1 day") : t("{n} days", { n: r.readDays }) });
  if (r.allFive) out.push({ text: t("All five prayers, every day") });
  else if (r.hardest) out.push({ text: t("{name} was hardest, {x}").replace("{name}", t(PRAYERS[r.hardest.prayer])), x: `${r.hardest.n}/${r.hardest.of}` });
  return out;
}

export function weekShareText(r) {
  return `${t("My week with Zahra")} · ${weekLabel(r, t)}\n${t("Quran")}: ${duration(r.minutes, t)}\n${t("Namaz")}: ${r.prayed}/${r.possible}\n${t("Tasbeeh")}: ${r.taps.toLocaleString("en-US")}`;
}

export default function WeekReport({ visible, onClose }) {
  if (!visible) return null; // nothing is worked out until it is opened
  return <Report onClose={onClose} />;
}

function Report({ onClose }) {
  const { state, night } = useApp();
  const c = night ? NIGHT : DAY;
  const y = useSharedValue(0);
  const pulled = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const today = localDate();
  const [back, setBack] = useState(() => openingWeek(state, today));
  const r = useMemo(() => weekReport(state, back, today), [state, back, today]);
  // The page comes up at once with its picture and its three numbers; the days, with all
  // their stars and gems, are drawn the moment after, as they rise in.
  const [days, setDays] = useState(false);
  useEffect(() => {
    const one = afterSettle(() => startTransition(() => setDays(true)), 0);
    return () => one.cancel();
  }, []);
  const older = back < WEEKS_BACK && hasWeek(state, back + 1, today);
  const newer = back > 0;
  const streak = visibleStreak(state);

  const w = Math.min(width, MAX_W);
  const k = Math.max(0.88, Math.min(1.25, w / 390));
  const [heroH, setHeroH] = useState(300);
  const curve = Math.round(Math.min(56, 34 * k + (width > 600 ? 12 : 0)));
  const pad = 16;
  const labelW = Math.round(66 * k);
  const cell = (w - pad * 2 - 24 - labelW) / 7;
  const star = Math.min(46, cell - 1.5);
  const gem = Math.max(9, Math.min(12, 10 * k));
  const rowH = Math.round(22 * k);

  // Sharing takes a picture of the page itself, without its buttons.
  const shot = useRef(null);
  const [snap, setSnap] = useState(false);
  useEffect(() => {
    if (!snap) return undefined;
    const id = setTimeout(() => shareCard(shot, weekShareText(r)).finally(() => setSnap(false)), 120);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snap]);

  const H = heroH;
  const shape = `M0 0H${width}V${H - curve}Q${width / 2} ${H + curve} 0 ${H - curve}Z`;
  const edge = (dy) => `M0 ${H - curve - dy}Q${width / 2} ${H + curve - dy} ${width} ${H - curve - dy}`;
  const arrow = (on, to, glyph, label) =>
    snap ? null : (
      <PressableScale disabled={!on} onPress={() => setBack(to)} hitSlop={10} accessibilityLabel={label} accessibilityState={{ disabled: !on }} style={[styles.arrow, { opacity: on ? 1 : 0.3 }]}>
        <Text style={styles.arrowText}>{glyph}</Text>
      </PressableScale>
    );
  const say = (d) => `${t(DAY_NAMES[d.i])}: ${t("Quran")} ${duration(d.minutes, t)}, ${t("{n}/5 prayed", { n: d.prayers })}`;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <GestureHandlerRootView style={styles.flex}>
      <PullDown y={y} onClose={() => { y.value = withTiming(height, { duration: 220 }, (done) => done && runOnJS(onClose)()); }} style={[styles.flex, { backgroundColor: c.bg }, pulled]}>
        <StatusBar style="light" />
        <SheetScroll contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false} bounces={false}>
          <View ref={shot} collapsable={false} style={{ backgroundColor: c.bg, flexGrow: 1 }}>
            <View style={{ width, alignItems: "center" }} onLayout={(e) => setHeroH(Math.round(e.nativeEvent.layout.height))}>
              <Svg width={width} height={H + 3} style={StyleSheet.absoluteFill} pointerEvents="none">
                <Defs>
                  <ClipPath id="wkClip"><Path d={shape} /></ClipPath>
                  <SvgGrad id="wkFade" x1="0" y1="0" x2="1" y2="0">
                    <Stop offset="0" stopColor={c.hero} stopOpacity={1} />
                    <Stop offset="0.4" stopColor={c.hero} stopOpacity={0.94} />
                    <Stop offset="0.6" stopColor={c.hero} stopOpacity={0.45} />
                    <Stop offset="0.92" stopColor={c.hero} stopOpacity={0} />
                  </SvgGrad>
                  <SvgGrad id="wkFoot" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0.72" stopColor={c.hero} stopOpacity={0} />
                    <Stop offset="1" stopColor={c.hero} stopOpacity={0.7} />
                  </SvgGrad>
                </Defs>
                <Path d={shape} fill={c.hero} />
                <SvgImage href={weekHeader(night)} x={Math.round(width * 0.07)} y={0} width={width} height={H} preserveAspectRatio="xMaxYMid slice" clipPath="url(#wkClip)" />
                <Path d={shape} fill="url(#wkFade)" />
                <Path d={shape} fill="url(#wkFoot)" />
                <Path d={edge(0)} fill="none" stroke="#D9B45E" strokeWidth={2.2} />
                <Path d={edge(7)} fill="none" stroke="#E9C877" strokeOpacity={0.5} strokeWidth={1} />
              </Svg>
              <View style={{ width: w, paddingHorizontal: 22, paddingTop: insets.top + 16, paddingBottom: curve + 16, minHeight: Math.min(310 * k, Math.max(224, height * 0.34)) + insets.top }}>
                <View style={styles.dateRow}>
                  {arrow(older, back + 1, "‹", t("Previous"))}
                  <FitText style={styles.date} numberOfLines={1}>{`${back === 0 ? t("This week") : t("Your week")} · ${weekLabel(r, t)}`}</FitText>
                  {arrow(newer, back - 1, "›", t("Next"))}
                  <View style={styles.flex} />
                  {snap ? null : (
                    <PressableScale onPress={onClose} hitSlop={8} accessibilityLabel={t("Close")} style={[styles.close, { backgroundColor: c.hero + "CC" }]}>
                      <Svg width={14} height={14}><Path d="M2 2l10 10M12 2L2 12" stroke="#F3D58A" strokeWidth={1.8} strokeLinecap="round" /></Svg>
                    </PressableScale>
                  )}
                </View>
                <View style={{ width: "56%" }}>
                  <FitText style={[styles.title, { fontSize: 44 * k, lineHeight: 52 * k }]} numberOfLines={1} minimumFontScale={0.5} accessibilityRole="header">{r.empty ? t("Your week") : t("MashaAllah")}</FitText>
                  {reportLines(r).map((l, i) => <Line key={i} k={k} {...l} />)}
                  {streak > 0 ? (
                    <View style={[styles.streak, { backgroundColor: c.hero + "CC" }]}>
                      <FlameIcon size={17} color="#F3D58A" />
                      <Text style={styles.streakText}>{t("{n}-day streak", { n: streak })}</Text>
                    </View>
                  ) : null}
                </View>
              </View>
            </View>

            <View style={{ width: w, alignSelf: "center", paddingHorizontal: pad }}>
              <Animated.View entering={rise(2)} style={styles.trio}>
                {[
                  [t("Quran"), duration(r.minutes, t), r.pages > 0 ? t("{n} pages", { n: r.pages }) : r.readDays === 1 ? t("1 day") : t("{n} days", { n: r.readDays })],
                  [t("Namaz"), `${r.prayed}/${r.possible}`, r.fullDays === 1 ? t("1 full day") : t("{n} full days", { n: r.fullDays })],
                  [t("Tasbeeh"), r.taps.toLocaleString("en-US"), t("{n} rounds", { n: r.rounds })],
                ].map(([label, value, sub], i) => (
                  <View key={i} accessible accessibilityLabel={`${label}: ${value}. ${sub}`} style={[styles.col, i > 0 && { borderLeftWidth: 1, borderLeftColor: c.line }]}>
                    <FitText style={[styles.colLabel, { color: c.soft }]} numberOfLines={1}>{label}</FitText>
                    <Figure value={value} width={(w - pad * 2) / 3 - 8} c={c} />
                    <FitText style={[styles.colSub, { color: c.soft }]} numberOfLines={1}>{sub}</FitText>
                  </View>
                ))}
              </Animated.View>

              {days ? (<>
              <Animated.View entering={rise(2)} style={[styles.panel, { backgroundColor: c.panel, borderColor: c.line }]}>
                <FitText style={[styles.panelTitle, { color: c.ink }]} numberOfLines={1}>{r.best ? t("{name} was your best day", { name: t(DAY_NAMES[r.best.i]) }) : t("Day by day")}</FitText>
                <View style={styles.grid}>
                  <View style={{ width: labelW }}>
                    <View style={{ height: star, justifyContent: "center" }}>
                      <FitText style={[styles.rowLabel, { color: c.ink, fontFamily: fonts.bodySemi }]} numberOfLines={1}>{t("Quran")}</FitText>
                      <FitText style={[styles.rowLabel, { color: c.soft }]} numberOfLines={1}>{t("min")}</FitText>
                    </View>
                    <View style={{ height: 24 }} />
                    {PRAYERS.map((p) => (
                      <View key={p} style={{ height: rowH, justifyContent: "center", paddingRight: 4 }}>
                        <FitText style={[styles.rowLabel, { color: c.soft }]} numberOfLines={1}>{t(p)}</FitText>
                      </View>
                    ))}
                  </View>
                  {r.days.map((d) => {
                    const top = r.best && r.best.i === d.i;
                    return (
                      <View key={d.date} style={{ width: cell, alignItems: "center" }} accessible accessibilityLabel={say(d)}>
                        <MinuteStar d={d} size={star} c={c} best={top} />
                        <View style={{ height: 24, justifyContent: "center", alignSelf: "stretch" }}>
                          <FitText style={[styles.dayName, { color: top ? c.head : c.soft }, top && { fontFamily: fonts.bodyBold }]} numberOfLines={1}>{t(DAY_SHORT[d.i])}</FitText>
                        </View>
                        {PRAYERS.map((p, n) => (
                          <View key={p} style={{ height: rowH, alignItems: "center", justifyContent: "center" }}>
                            <Gem on={(d.mask & (1 << n)) !== 0} c={c} s={gem} dim={!d.counted} />
                          </View>
                        ))}
                      </View>
                    );
                  })}
                </View>
              </Animated.View>

              <View style={styles.quote}>
                <View style={styles.rule}>
                  <View style={[styles.ruleLine, { backgroundColor: c.rim }]} />
                  <View style={[styles.ruleGem, { backgroundColor: c.rim }]} />
                  <View style={[styles.ruleLine, { backgroundColor: c.rim }]} />
                </View>
                <Text style={[styles.hadith, { color: c.ink, fontSize: 19 * Math.min(1.15, k), lineHeight: 25 * Math.min(1.15, k) }]}>{t("The most beloved deeds to Allah are those done regularly, even if they are few.")}</Text>
                <Text style={[styles.source, { color: c.soft }]}>{t("Sahih al-Bukhari {n}", { n: 6464 })}</Text>
                <Text style={[styles.brand, { color: c.head }]}>Zahra</Text>
              </View>
              </>) : null}
            </View>
          </View>
        </SheetScroll>
        <View style={[styles.foot, { paddingBottom: insets.bottom + 12, backgroundColor: c.bg, borderTopColor: c.line }]}>
          <PressableScale onPress={() => (r.empty ? onClose() : setSnap(true))} accessibilityLabel={r.empty ? t("Close") : t("Share my week")} style={[styles.share, { width: w - pad * 2 }]}>
            <LinearGradient colors={["#F6DE9A", "#CDA550"]} style={StyleSheet.absoluteFill} />
            {r.empty ? null : <View><ShareIcon color="#2B1C05" /></View>}
            <Text style={styles.shareText}>{r.empty ? t("Close") : t("Share my week")}</Text>
          </PressableScale>
        </View>
      </PullDown>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  dateRow: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 38 },
  arrow: { width: 28, height: 28, borderRadius: 14, borderWidth: 1, borderColor: "rgba(233,200,119,0.6)", alignItems: "center", justifyContent: "center" },
  arrowText: { fontFamily: fonts.bodySemi, fontSize: 18, lineHeight: 22, color: "#F3D58A" },
  date: { fontFamily: fonts.bodySemi, fontSize: 13, color: "#F0D188", flexShrink: 1 },
  close: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: "rgba(233,200,119,0.6)", alignItems: "center", justifyContent: "center" },
  title: { fontFamily: fonts.display, color: "#FBF4E4", marginTop: 4 },
  say: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: "#F4E9D3", marginTop: 4 },
  sayGold: { fontFamily: fonts.bodyBold, color: "#F3D58A" },
  streak: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 6, minHeight: 34, paddingHorizontal: 12, borderRadius: 17, borderWidth: 1, borderColor: "#E9C877", marginTop: 12 },
  streakText: { fontFamily: fonts.bodyBold, fontSize: 13, color: "#F3D58A", flexShrink: 1 },
  trio: { flexDirection: "row", marginTop: 14 },
  col: { flex: 1, alignItems: "center", paddingHorizontal: 4 },
  colLabel: { fontFamily: fonts.bodySemi, fontSize: 12.5, textAlign: "center" },
  colSub: { fontFamily: fonts.body, fontSize: 12, textAlign: "center" },
  panel: { marginTop: 14, borderRadius: 22, borderWidth: 1, paddingHorizontal: 12, paddingTop: 12, paddingBottom: 10, overflow: "hidden" },
  panelTitle: { fontFamily: fonts.display, fontSize: 20, lineHeight: 26, marginBottom: 10, marginLeft: 2 },
  grid: { flexDirection: "row" },
  rowLabel: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16 },
  dayName: { fontFamily: fonts.bodySemi, fontSize: 11.5, textAlign: "center" },
  quote: { alignItems: "center", paddingTop: 14, paddingBottom: 10, paddingHorizontal: 6 },
  rule: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 },
  ruleLine: { width: 62, height: 1, opacity: 0.6 },
  ruleGem: { width: 8, height: 8, transform: [{ rotate: "45deg" }] },
  hadith: { fontFamily: fonts.displaySemi, textAlign: "center" },
  source: { fontFamily: fonts.body, fontSize: 12, marginTop: 4, textAlign: "center" },
  brand: { fontFamily: fonts.brand, fontSize: 24, lineHeight: 34, marginTop: 2 },
  foot: { alignItems: "center", paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth },
  share: { height: 50, borderRadius: 25, overflow: "hidden", flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center" },
  shareText: { fontFamily: fonts.bodyBold, fontSize: 15.5, color: "#2B1C05" },
});
