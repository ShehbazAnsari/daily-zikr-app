import React from "react";
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import Animated, { FadeInDown } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { useApp } from "../state/AppState";
import { MOTHER_IDS, SURAHS } from "../data/surahs";
import { MOTHERS_DUA } from "../data/zikr";
import { fonts } from "../theme/fonts";
import { surahColors } from "../theme/colors";
import { PetalPattern } from "../components/Pattern";
import PressableScale from "../components/PressableScale";
import { HeartIcon, MoonIcon, SunIcon } from "../components/Icons";
import { TAB_BAR_SPACE } from "../components/TabBar";

const MAX_W = 560;

export default function MothersScreen({ navigation }) {
  const { state, update, mother: m, motherNight } = useApp();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const w = Math.min(width, MAX_W);
  const archW = w - 80;
  const archH = 230;

  return (
    <View style={[styles.flex, { backgroundColor: m.bg }]}>
      <StatusBar style={m.statusBar} />
      <PetalPattern color={m.rose} />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: TAB_BAR_SPACE + insets.bottom, alignItems: "center" }} showsVerticalScrollIndicator={false}>
        <View style={{ width: w, paddingHorizontal: 18, alignItems: "flex-end" }}>
          <PressableScale
            onPress={() => update((s) => ({ ...s, mothersNight: !motherNight }))}
            accessibilityLabel={motherNight ? "Switch to day reading" : "Switch to night reading"}
            style={[styles.toggle, { backgroundColor: m.card, borderColor: m.border }]}
          >
            {motherNight ? <MoonIcon color={m.rose} size={17} /> : <SunIcon color={m.rose} size={17} />}
            <Text style={[styles.toggleText, { color: m.ink }]}>{motherNight ? "Night reading" : "Day reading"}</Text>
          </PressableScale>
        </View>

        <View style={{ width: archW, height: archH, marginTop: 4 }}>
          <Svg width={archW} height={archH} style={StyleSheet.absoluteFill}>
            <Path d={`M0 ${archH}V${archH * 0.48}a${archW / 2} ${archH * 0.48} 0 0 1 ${archW} 0V${archH}z`} fill={m.arch} stroke="#C9A24D" strokeWidth={1.5} />
            <Path d={`M14 ${archH}V${archH * 0.5}a${archW / 2 - 14} ${archH * 0.44} 0 0 1 ${archW - 28} 0V${archH}`} fill="none" stroke={m.rose} strokeOpacity={0.5} />
          </Svg>
          <View style={styles.archInner}>
            <HeartIcon color={m.rose} size={36} inner />
            <Text style={[styles.title, { color: m.ink }]} accessibilityRole="header">For expecting mothers</Text>
            <Text style={[styles.dua, { color: m.rose }]}>{MOTHERS_DUA.arabic}</Text>
            <Text style={[styles.duaMeaning, { color: m.sub }]}>{MOTHERS_DUA.meaning} ({MOTHERS_DUA.ref})</Text>
          </View>
        </View>

        <View style={{ width: w, paddingHorizontal: 20, gap: 10, marginTop: 16 }}>
          {MOTHER_IDS.map((id, i) => {
            const s = SURAHS[id];
            const sc = surahColors[id][motherNight ? "night" : "day"];
            const saved = state.pages[id];
            return (
              <Animated.View key={id} entering={FadeInDown.delay(50 * i).duration(340)}>
                <PressableScale
                  onPress={() => navigation.navigate("Reader", { surah: id })}
                  accessibilityLabel={`${s.name}. ${s.note}. ${s.pages.length} pages`}
                  style={[styles.card, { backgroundColor: m.card, borderColor: sc.accent + (motherNight ? "88" : "55") }]}
                >
                  <View style={[styles.badge, { backgroundColor: sc.tint, borderColor: sc.accent }]}>
                    <Text style={[styles.badgeText, { color: sc.accent }]}>{i + 1}</Text>
                  </View>
                  <View style={styles.flex}>
                    <Text style={[styles.name, { color: m.ink }]}>{s.name}</Text>
                    <Text style={[styles.sub, { color: m.sub }]} numberOfLines={2}>
                      {s.note}{saved > 0 ? ` · on page ${saved + 1}` : ""}
                    </Text>
                  </View>
                  <Text style={[styles.arabic, { color: sc.accent }]}>{s.arabic}</Text>
                </PressableScale>
              </Animated.View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  toggle: { height: 40, paddingLeft: 10, paddingRight: 14, borderRadius: 20, borderWidth: 1, flexDirection: "row", alignItems: "center", gap: 8 },
  toggleText: { fontFamily: fonts.bodySemi, fontSize: 12 },
  archInner: { position: "absolute", left: 22, right: 22, top: 26, bottom: 6, alignItems: "center", justifyContent: "center", gap: 2 },
  title: { fontFamily: fonts.display, fontSize: 27, textAlign: "center" },
  dua: { fontFamily: fonts.quran, fontSize: 19, lineHeight: 40, textAlign: "center", writingDirection: "rtl", marginTop: 2 },
  duaMeaning: { fontFamily: fonts.body, fontSize: 11.5, lineHeight: 17, textAlign: "center" },
  card: { minHeight: 76, borderRadius: 20, borderWidth: 1.2, paddingHorizontal: 14, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 12 },
  badge: { width: 44, height: 44, borderRadius: 14, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  badgeText: { fontFamily: fonts.display, fontSize: 20 },
  name: { fontFamily: fonts.display, fontSize: 19 },
  sub: { fontFamily: fonts.body, fontSize: 12, marginTop: 2 },
  arabic: { fontFamily: fonts.quran, fontSize: 20, lineHeight: 40 },
});
