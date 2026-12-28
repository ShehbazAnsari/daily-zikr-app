import { LinearGradient } from "expo-linear-gradient";
import React, { memo, useCallback } from "react";
import { ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import Text from "../components/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import Svg, { Path } from "react-native-svg";
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import { useShown } from "../later";
import { countPulse } from "../feel";
import { useApp } from "../state/AppState";
import { countDua, favDuaItems, isFavDua, toggleFavDua } from "../state/logic";
import { ADHKAR, ADHKAR_SETS } from "../data/adhkar";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { Ornament } from "../components/Pattern";
import ScreenHeader from "../components/ScreenHeader";
import { duasHeader } from "../data/photos";
import PressableScale from "../components/PressableScale";
import { CheckIcon } from "../components/Icons";
import { t } from "../i18n";
import { refLabel } from "../i18n/names";
import Lux, { shade } from "../components/Lux";

const SETS = [...Object.keys(ADHKAR), "favs"];
const FAVS_INFO = { title: "My duas", sub: "The duas you saved", arabic: "أَدْعِيَتِي" };

export default function AdhkarScreen({ route, navigation }) {
  const { state, update, duas: colors, night } = useApp();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const w = Math.min(width, 640);
  const set = SETS.includes(route.params?.set) ? route.params.set : "morning";
  const favs = set === "favs";
  const info = favs ? FAVS_INFO : ADHKAR_SETS[set];
  // In "My duas" each dua keeps counting under the set it came from.
  const list = favs ? favDuaItems(state) : ADHKAR[set].map((d) => ({ set, d }));
  const items = list.map((x) => x.d);
  const counts = state.adhkar.counts;
  const shown = useShown(3, undefined, 2, list.length);
  // The same three for as long as the page is open, so a tap draws one card again, not all.
  const onFav = useCallback((s, d) => update((st) => toggleFavDua(st, s, d.id)), [update]);
  const onCount = useCallback((s, d) => update((st) => countDua(st, s, d.id, d.count)), [update]);
  const onOpen = useCallback((s, d) => {
    if (d.open.surah) return navigation.navigate("Reader", { surah: d.open.surah });
    // Salawat on Friday: open the counter on that zikr (keeping the count if it is already there).
    if (d.open.zikr) update((st) => (st.tasbeeh.mode === "free" && st.tasbeeh.zikr === d.open.zikr ? st : { ...st, tasbeeh: { ...st.tasbeeh, mode: "free", zikr: d.open.zikr, freeCount: 0 } }));
    return navigation.popTo("Main", { screen: d.open.tab });
  }, [navigation, update]);
  const doneCount = list.filter(({ set: s, d }) => (counts[`${s}:${d.id}`] || 0) >= d.count).length;

  const switchSet = (s) => navigation.setParams({ set: s });

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <StatusBar style="light" />
      <Ornament color={colors.pattern} opacity={colors.patternOpacity} />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 30, alignItems: "center" }} showsVerticalScrollIndicator={false}>
        <ScreenHeader title={t(info.title)} sub={t(info.sub)} arabic={info.arabic} onBack={() => navigation.goBack()} color={colors.band} bg={colors.bg} id="adhkar" photo={duasHeader(night)} />
        <View style={{ width: w, paddingHorizontal: 18, gap: 12, marginTop: 14 }}>
          {set === "morning" || set === "evening" ? (
            <View style={[styles.switch, { backgroundColor: colors.card, borderColor: colors.cardBorder }]} accessibilityRole="tablist">
              {["morning", "evening"].map((s) => (
                <PressableScale
                  key={s}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: set === s }}
                  onPress={() => switchSet(s)}
                  style={[styles.switchBtn, set === s && { backgroundColor: colors.accent }]}
                >
                  <Text style={[styles.switchText, { color: set === s ? "#F2E3B8" : colors.sub }]}>{s === "morning" ? t("Morning") : t("Evening")}</Text>
                </PressableScale>
              ))}
            </View>
          ) : null}

          {favs && !items.length ? (
            <View style={[styles.progress, { backgroundColor: colors.card, borderColor: colors.cardBorder, alignItems: "center", paddingVertical: 26 }]}>
              <FavStar on size={34} color={gold.base} />
              <Text style={[styles.progressText, { color: colors.ink, textAlign: "center" }]}>{t("No saved duas yet")}</Text>
              <Text style={[styles.tip, { color: colors.sub, textAlign: "center" }]}>{t("Tap the star on any dua to keep it here.")}</Text>
            </View>
          ) : (
          <View style={[styles.progress, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <Text style={[styles.progressText, { color: colors.ink }]}>
              {doneCount === items.length ? t("All done today. May Allah accept it.") : t("{n} of {m} done today", { n: doneCount, m: items.length })}
            </Text>
            <View style={[styles.track, { backgroundColor: colors.track }]}>
              <View style={[styles.fill, { width: `${Math.round((doneCount / items.length) * 100)}%` }]} />
            </View>
            <Text style={[styles.tip, { color: colors.sub }]}>{t("Tap the counter as you say it. Tap the star to save a dua.")}</Text>
          </View>
          )}

          {list.slice(0, shown).map(({ set: s, d }, i) => (
            <React.Fragment key={`${s}-${d.id}`}>
            {!favs && d.group && d.group !== list[i - 1]?.d.group ? <GroupHeader text={t(d.group)} colors={colors} first={i === 0} /> : null}
            <DuaCard set={s} d={d} i={i} n={counts[`${s}:${d.id}`] || 0} fav={isFavDua(state, s, d.id)} colors={colors} night={night} ts={state.textScale} lang={state.lang}
              onFav={onFav} onCount={onCount} onOpen={d.open ? onOpen : null} />
            </React.Fragment>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

// A heading over a group of duas in a set, such as "Loan & Debt".
function GroupHeader({ text, colors, first }) {
  return (
    <View style={[styles.group, first && { marginTop: 2 }]} accessibilityRole="header">
      <View style={styles.groupDot} />
      <Text style={[styles.groupText, { color: colors.ink }]}>{text}</Text>
      <View style={[styles.groupLine, { backgroundColor: gold.base }]} />
    </View>
  );
}

export const DuaCard = memo(function DuaCard({ set, d, i, n, colors, night, onCount, onOpen, fav, onFav, ts = 1 }) {
  const done = n >= d.count;
  const pop = useSharedValue(1);
  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));
  const press = () => {
    if (done) return;
    countPulse(n + 1 === d.count);
    pop.value = withSequence(withTiming(1.12, { duration: 80 }), withTiming(1, { duration: 160 }));
    onCount(set, d);
  };
  return (
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: done ? gold.base : night ? colors.cardBorder : "#E6D3A3" }, done && styles.cardDone]}>
        <Lux from={night ? shade(colors.card, 0.05) : "#FFFFFF"} to={night ? shade(colors.card, -0.18) : done ? "#FBF3DF" : "#F7F0F9"} frame={night ? "rgba(201,162,77,0.18)" : "rgba(201,162,77,0.28)"} radius={22} />
        {/* A gold ribbon along the top and a numbered medallion give each dua card a finished look. */}
        <LinearGradient colors={["rgba(233,200,119,0)", done ? "#E9C877" : "rgba(233,200,119,0.85)", "rgba(233,200,119,0)"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.ribbon} pointerEvents="none" />
        <View style={styles.cardTop}>
          <View style={[styles.medal, { borderColor: gold.base, backgroundColor: done ? gold.base : night ? "rgba(201,162,77,0.12)" : "#FFF7E4" }]}>
            <Text style={[styles.medalText, { color: done ? "#2A0A14" : colors.goldText }]}>{i + 1}</Text>
          </View>
          <View style={styles.titles}>
            <Text style={[styles.title, { color: colors.ink }]}>{t(d.title)}</Text>
            <Text style={[styles.source, { color: colors.goldText, borderColor: colors.cardBorder }]}>{refLabel(d.source)}</Text>
          </View>
          <PressableScale onPress={() => onFav(set, d)} accessibilityRole="button" accessibilityState={{ selected: fav }}
            accessibilityLabel={fav ? t("Remove {name} from My duas", { name: t(d.title) }) : t("Save {name} to My duas", { name: t(d.title) })}
            style={[styles.favBtn, { borderColor: fav ? gold.base : colors.cardBorder, backgroundColor: fav ? "rgba(201,162,77,0.14)" : "transparent" }]}>
            <FavStar on={fav} color={fav ? gold.base : colors.sub} />
          </PressableScale>
        </View>
        {d.arabic ? <Text style={[styles.arabic, { color: colors.arabic, fontSize: 24 * ts, lineHeight: 60 * ts }]}>{d.arabic}</Text> : null}
        {d.arabic ? (
          <View style={styles.divider} pointerEvents="none">
            <View style={[styles.divLine, { backgroundColor: night ? "rgba(201,162,77,0.35)" : "rgba(201,162,77,0.45)" }]} />
            <View style={[styles.divGem, { borderColor: gold.base }]} />
            <View style={[styles.divLine, { backgroundColor: night ? "rgba(201,162,77,0.35)" : "rgba(201,162,77,0.45)" }]} />
          </View>
        ) : null}
        {d.translit ? <Text style={[styles.translit, { color: colors.goldText, fontSize: 13 * ts, lineHeight: 19 * ts }]}>{d.id === "sleep-sunnah" ? t(d.translit) : d.translit}</Text> : null}
        <Text style={[styles.meaning, { color: colors.sub, fontSize: 13.5 * ts, lineHeight: 20 * ts }]}>{t(d.meaning)}</Text>
        {d.note ? <Text style={[styles.note, { color: colors.sub }]}>{t(d.note)}</Text> : null}
        <View style={styles.actions}>
          {onOpen ? (
            <PressableScale onPress={() => onOpen(set, d)} style={[styles.openBtn, { borderColor: gold.base }]}>
              <Text style={[styles.openText, { color: colors.ink }]}>{d.open.surah === "kahf" ? t("Open Surah Al-Kahf") : d.open.surah ? t("Open Surah Mulk") : t("Open Tasbeeh")}</Text>
            </PressableScale>
          ) : (
            <View style={styles.flex} />
          )}
          <Animated.View style={popStyle}>
            <PressableScale
              onPress={press}
              haptic={false}
              accessibilityLabel={done ? `${t(d.title)}, ${t("done")}` : `${t("Count")} ${t(d.title)}. ${n} / ${d.count}`}
              style={[styles.counter, done ? styles.counterDone : { backgroundColor: colors.accent }]}
            >
              {done ? <CheckIcon color="#0B2230" /> : null}
              <Text style={[styles.counterText, done && { color: "#0B2230" }]}>
                {done ? t("Done") : d.count === 1 ? t("Tap when said") : `${n} / ${d.count}`}
              </Text>
            </PressableScale>
          </Animated.View>
        </View>
      </View>
  );
});

// Five-point star: outline, or filled gold once saved.
export function FavStar({ on, size = 18, color }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 3.2l2.6 5.5 6 .8-4.4 4.1 1.1 5.9L12 16.6l-5.3 2.9 1.1-5.9-4.4-4.1 6-.8z"
        fill={on ? color : "none"} stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  group: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 14 },
  groupDot: { width: 8, height: 8, backgroundColor: gold.base, transform: [{ rotate: "45deg" }] },
  groupText: { fontFamily: fonts.display, fontSize: 22 },
  groupLine: { flex: 1, height: 1, opacity: 0.5 },
  favBtn: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: "center", justifyContent: "center", marginTop: -4 },
  flex: { flex: 1 },
  switch: { flexDirection: "row", padding: 4, borderRadius: 18, borderWidth: 1, gap: 4 },
  switchBtn: { flex: 1, height: 40, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  switchText: { fontFamily: fonts.bodySemi, fontSize: 13 },
  progress: { borderRadius: 20, borderWidth: 1, padding: 14, gap: 8 },
  progressText: { fontFamily: fonts.display, fontSize: 19 },
  track: { height: 7, borderRadius: 4, overflow: "hidden" },
  fill: { height: 7, borderRadius: 4, backgroundColor: gold.base },
  tip: { fontFamily: fonts.body, fontSize: 12 },
  card: { borderRadius: 22, borderWidth: 1, padding: 16, gap: 8, overflow: "hidden" },
  cardDone: { borderWidth: 1.5 },
  ribbon: { position: "absolute", left: 18, right: 18, top: 0, height: 2.5, borderRadius: 2 },
  medal: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.2, alignItems: "center", justifyContent: "center", marginTop: 1 },
  medalText: { fontFamily: fonts.bodySemi, fontSize: 12 },
  divider: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 30, marginTop: -2 },
  divLine: { flex: 1, height: 1 },
  divGem: { width: 7, height: 7, borderWidth: 1.2, transform: [{ rotate: "45deg" }] },
  cardTop: { flexDirection: "row", alignItems: "flex-start", gap: 10, justifyContent: "space-between" },
  title: { fontFamily: fonts.display, fontSize: 20 },
  titles: { flex: 1, minWidth: 0, gap: 5, alignItems: "flex-start" }, // the name has the whole line, its source under it
  source: { fontFamily: fonts.bodySemi, fontSize: 10.5, borderWidth: 1, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, overflow: "hidden", maxWidth: "100%" },
  arabic: { fontFamily: fonts.quran, fontSize: 24, lineHeight: 60, textAlign: "right", writingDirection: "rtl" },
  translit: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 19, fontStyle: "italic" },
  meaning: { fontFamily: fonts.body, fontSize: 13.5, lineHeight: 20 },
  note: { fontFamily: fonts.bodyMedium, fontSize: 12.5, lineHeight: 18 },
  actions: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 4 },
  openBtn: { height: 40, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1, alignItems: "center", justifyContent: "center", flex: 1 },
  openText: { fontFamily: fonts.bodySemi, fontSize: 13 },
  counter: { minWidth: 120, height: 44, paddingHorizontal: 16, borderRadius: 16, flexDirection: "row", gap: 6, alignItems: "center", justifyContent: "center" },
  counterDone: { backgroundColor: gold.bright },
  counterText: { fontFamily: fonts.bodyBold, fontSize: 14, color: "#F2E3B8" },
});
