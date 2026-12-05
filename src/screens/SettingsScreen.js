import React, { useEffect, useState } from "react";
import { Linking, Platform, ScrollView, StyleSheet, Switch, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useApp } from "../state/AppState";
import { NIGHT_FROM, DAY_FROM } from "../state/logic";
import { askPermission, hasPermission, previewReminder, NUDGE, REMINDERS } from "../notifications";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { StarPattern } from "../components/Pattern";
import PressableScale from "../components/PressableScale";
import { BackIcon, ShieldIcon } from "../components/Icons";

const fmt = (h) => `${((h + 11) % 12) + 1} ${h < 12 ? "AM" : "PM"}`;

export default function SettingsScreen({ navigation }) {
  const { state, update, colors, night } = useApp();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const w = Math.min(width, 560);
  const [allowed, setAllowed] = useState(true);
  const [note, setNote] = useState("");

  useEffect(() => {
    hasPermission().then(setAllowed).catch(() => setAllowed(false));
  }, []);

  const setTheme = (theme) => update((s) => ({ ...s, theme, mothersNight: null }));
  const toggle = async (key, value) => {
    if (value && !(await askPermission())) {
      setAllowed(false);
      return;
    }
    setAllowed(true);
    update((s) => ({ ...s, reminders: { ...s.reminders, [key]: value } }));
  };

  const rows = [...REMINDERS, NUDGE];

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <StatusBar style={night ? "light" : "dark"} />
      <StarPattern color={colors.pattern} opacity={colors.patternOpacity} />
      <View style={[styles.header, { paddingTop: insets.top + 8, width: w, alignSelf: "center" }]}>
        <PressableScale onPress={() => navigation.goBack()} accessibilityLabel="Back" style={[styles.round, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <BackIcon color={colors.ink} />
        </PressableScale>
        <Text style={[styles.title, { color: colors.ink }]} accessibilityRole="header">Settings</Text>
      </View>

      <ScrollView contentContainerStyle={{ alignItems: "center", paddingBottom: insets.bottom + 30 }} showsVerticalScrollIndicator={false}>
        <View style={{ width: w, paddingHorizontal: 20, gap: 14 }}>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <Text style={[styles.overline, { color: colors.goldText }]}>Appearance</Text>
            <View style={[styles.segment, { backgroundColor: colors.track }]} accessibilityRole="radiogroup">
              {[["day", "Day"], ["night", "Night"], ["auto", "Auto by time"]].map(([k, label]) => {
                const on = state.theme === k;
                return (
                  <PressableScale
                    key={k}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    onPress={() => setTheme(k)}
                    style={[styles.segBtn, on && { backgroundColor: night ? "#2F6656" : "#0F3D33" }]}
                  >
                    <Text style={[styles.segText, { color: on ? "#F2E3B8" : colors.sub }]}>{label}</Text>
                  </PressableScale>
                );
              })}
            </View>
            <Text style={[styles.small, { color: colors.sub }]}>
              Auto turns night mode on at {fmt(NIGHT_FROM)} and back to day at {fmt(DAY_FROM)}.
            </Text>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder, paddingVertical: 8 }]}>
            <Text style={[styles.overline, { color: colors.goldText, marginTop: 6 }]}>Reminders</Text>
            {!allowed ? (
              <PressableScale onPress={() => (Platform.OS === "web" ? null : Linking.openSettings())} style={[styles.warn, { borderColor: gold.base }]}>
                <Text style={[styles.small, { color: colors.ink }]}>Notifications are off for this app. Tap to open phone settings and allow them.</Text>
              </PressableScale>
            ) : null}
            {rows.map((r, i) => (
              <View key={r.key} style={[styles.row, i < rows.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.rule }]}>
                <View style={styles.flex}>
                  <Text style={[styles.rowTitle, { color: colors.ink }]}>{r.title}</Text>
                  <Text style={[styles.small, { color: colors.sub }]}>{r.when}</Text>
                </View>
                <Switch
                  accessibilityLabel={r.title}
                  value={state.reminders[r.key]}
                  onValueChange={(v) => toggle(r.key, v)}
                  trackColor={{ false: colors.track, true: night ? "#3E7A68" : "#0F3D33" }}
                  thumbColor={state.reminders[r.key] ? gold.base : "#FFFFFF"}
                  ios_backgroundColor={colors.track}
                />
              </View>
            ))}
            <PressableScale
              onPress={async () => {
                const ok = await previewReminder(state);
                setNote(ok ? "A sample reminder will appear in a few seconds." : "Allow notifications to see reminders.");
              }}
              style={[styles.preview, { borderColor: gold.base }]}
            >
              <Text style={[styles.previewText, { color: colors.ink }]}>Preview a reminder</Text>
            </PressableScale>
            {note ? <Text style={[styles.small, { color: colors.sub, marginBottom: 8, textAlign: "center" }]}>{note}</Text> : null}
          </View>

          <View style={[styles.card, styles.privacy, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <ShieldIcon color={gold.base} />
            <View style={styles.flex}>
              <Text style={[styles.rowTitle, { color: colors.ink }]}>Saved on this phone</Text>
              <Text style={[styles.small, { color: colors.sub }]}>
                Your last page, tasbeeh counts, streak and settings stay on your device. No account, no internet, nothing uploaded. Reminders are free and work offline.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingBottom: 12 },
  round: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  title: { fontFamily: fonts.display, fontSize: 28 },
  card: { borderRadius: 22, borderWidth: 1, padding: 16, gap: 10 },
  overline: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase" },
  segment: { flexDirection: "row", padding: 4, borderRadius: 16, gap: 4 },
  segBtn: { flex: 1, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  segText: { fontFamily: fonts.bodySemi, fontSize: 13 },
  small: { fontFamily: fonts.body, fontSize: 12, lineHeight: 18 },
  warn: { borderWidth: 1, borderRadius: 12, padding: 10 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 },
  rowTitle: { fontFamily: fonts.bodySemi, fontSize: 14 },
  preview: { height: 46, borderRadius: 14, borderWidth: 1, alignItems: "center", justifyContent: "center", marginTop: 4, marginBottom: 6 },
  previewText: { fontFamily: fonts.bodySemi, fontSize: 13 },
  privacy: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
});
