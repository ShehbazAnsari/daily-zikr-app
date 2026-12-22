import React, { useEffect, useState } from "react";
import { Linking, Platform, ScrollView, Share, StyleSheet, Switch, Text, TextInput, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useApp } from "../state/AppState";
import { NIGHT_FROM, DAY_FROM, TEXT_SCALES, setLanguage, setTextScale, makeBackup, readBackup, setHijriOffset, setPrayerNotify } from "../state/logic";
import Sheet from "../components/Sheet";
import { formatHijri, toHijri } from "../hijri";
import { PRAYERS } from "../prayer";
import { askPermission, hasPermission, previewReminder, FRIDAY, NUDGE, QURAN, RAMADAN, REMINDERS, WAQIAH, WEEKLY } from "../notifications";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { StarPattern } from "../components/Pattern";
import PressableScale from "../components/PressableScale";
import { BackIcon, ShieldIcon } from "../components/Icons";
import { LANGS, t } from "../i18n";
import Lux, { shade } from "../components/Lux";
import FitText from "../components/FitText";
import useQuickPick from "../components/useQuickPick";
import { PRIVACY_URL, SUPPORT_EMAIL, mailtoLink } from "../contact";

const fmt = (h) => `${((h + 11) % 12) + 1} ${h < 12 ? "AM" : "PM"}`;

export default function SettingsScreen({ navigation }) {
  const { state, update, colors, night, now } = useApp();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const w = Math.min(width, 560);
  // Three language chips to a row, sized from the grid's real width so phones and tablets match.
  const [gridW, setGridW] = useState(0);
  // Taps light up at once; the app-wide change follows a frame later.
  const [langPick, chooseLang] = useQuickPick(state.lang, (k) => update((s) => setLanguage(s, k)));
  const [themePick, chooseTheme] = useQuickPick(state.theme, (k) => setTheme(k));
  const [scalePick, chooseScale] = useQuickPick(state.textScale, (v) => update((s) => setTextScale(s, v)));
  const langW = gridW > 0 ? Math.floor((gridW - 16) / 3) - 0.5 : Math.floor((w - 40 - 32 - 16) / 3);
  const [allowed, setAllowed] = useState(true);
  const [note, setNote] = useState("");
  const [restoring, setRestoring] = useState(false);
  const [paste, setPaste] = useState("");
  const [backupNote, setBackupNote] = useState("");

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

  const rows = [REMINDERS[0], REMINDERS[1], WAQIAH, REMINDERS[2], FRIDAY, RAMADAN, QURAN, WEEKLY, NUDGE];

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <StatusBar style={night ? "light" : "dark"} />
      <StarPattern color={colors.pattern} opacity={colors.patternOpacity} />
      <View style={[styles.header, { paddingTop: insets.top + 8, width: w, alignSelf: "center" }]}>
        <PressableScale onPress={() => navigation.goBack()} accessibilityLabel={t("Back")} style={[styles.round, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <BackIcon color={colors.ink} />
        </PressableScale>
        <Text style={[styles.title, { color: colors.ink }]} accessibilityRole="header">{t("Settings")}</Text>
      </View>

      <ScrollView contentContainerStyle={{ alignItems: "center", paddingBottom: insets.bottom + 30 }} showsVerticalScrollIndicator={false}>
        <View style={{ width: w, paddingHorizontal: 20, gap: 14 }}>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <Lux from={night ? shade(colors.card, 0.06) : "#FFFFFF"} to={night ? shade(colors.card, -0.2) : "#F8F1E1"} frame={night ? "rgba(201,162,77,0.18)" : "rgba(201,162,77,0.28)"} radius={22} />
            <Text style={[styles.overline, { color: colors.goldText }]}>{state.lang === "en" ? "Language" : `${t("Language")} · Language`}</Text>
            <View style={styles.langGrid} accessibilityRole="radiogroup" onLayout={(e) => setGridW(e.nativeEvent.layout.width)}>
              {LANGS.map(([k, label]) => {
                const on = langPick === k;
                return (
                  <PressableScale
                    key={k}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    accessibilityLabel={label}
                    onPress={() => chooseLang(k)}
                    style={[
                      styles.langChip,
                      { width: langW, backgroundColor: colors.track, borderColor: "transparent" },
                      on && { backgroundColor: night ? "#2F6656" : "#0F3D33", borderColor: gold.base },
                    ]}
                  >
                    <FitText style={[styles.langText, { color: on ? "#F2E3B8" : colors.ink }]} numberOfLines={1}>{label}</FitText>
                  </PressableScale>
                );
              })}
            </View>
            <Text style={[styles.small, { color: colors.sub }]}>{t("Arabic duas and the Quran stay in Arabic. Meanings and the app change language.")}</Text>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <Lux from={night ? shade(colors.card, 0.06) : "#FFFFFF"} to={night ? shade(colors.card, -0.2) : "#F8F1E1"} frame={night ? "rgba(201,162,77,0.18)" : "rgba(201,162,77,0.28)"} radius={22} />
            <Text style={[styles.overline, { color: colors.goldText }]}>{t("Appearance")}</Text>
            <View style={[styles.segment, { backgroundColor: colors.track }]} accessibilityRole="radiogroup">
              {[["day", t("Day")], ["night", t("Night")], ["auto", t("Auto by time")]].map(([k, label]) => {
                const on = themePick === k;
                return (
                  <PressableScale
                    key={k}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    onPress={() => chooseTheme(k)}
                    style={[styles.segBtn, on && { backgroundColor: night ? "#2F6656" : "#0F3D33" }]}
                  >
                    <Text style={[styles.segText, { color: on ? "#F2E3B8" : colors.sub }]}>{label}</Text>
                  </PressableScale>
                );
              })}
            </View>
            <Text style={[styles.overline, { color: colors.goldText, marginTop: 6 }]}>{t("Text size for duas")}</Text>
            <View style={[styles.segment, { backgroundColor: colors.track }]} accessibilityRole="radiogroup">
              {TEXT_SCALES.map((v, i) => {
                const on = scalePick === v;
                return (
                  <PressableScale
                    key={v}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    accessibilityLabel={t(["Normal text", "Large text", "Extra large text"][i])}
                    onPress={() => chooseScale(v)}
                    style={[styles.segBtn, on && { backgroundColor: night ? "#2F6656" : "#0F3D33" }]}
                  >
                    <Text style={[styles.segText, { color: on ? "#F2E3B8" : colors.sub, fontSize: 13 * v }]}>{["Aa", "Aa+", "Aa++"][i]}</Text>
                  </PressableScale>
                );
              })}
            </View>
            <Text style={[styles.arabicSample, { color: colors.ink, fontSize: 22 * state.textScale, lineHeight: 55 * state.textScale }]}>سُبْحَانَ ٱللَّهِ وَبِحَمْدِهِ</Text>
            <Text style={[styles.small, { color: colors.sub }]}>
              {t("Auto turns night mode on at {a} and back to day at {b}.", { a: fmt(NIGHT_FROM), b: fmt(DAY_FROM) })}
            </Text>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder, paddingVertical: 8 }]}>
            <Text style={[styles.overline, { color: colors.goldText, marginTop: 6 }]}>{t("Reminders")}</Text>
            {!allowed ? (
              <PressableScale onPress={() => (Platform.OS === "web" ? null : Linking.openSettings())} style={[styles.warn, { borderColor: gold.base }]}>
                <Text style={[styles.small, { color: colors.ink }]}>{t("Notifications are off for this app. Tap to open phone settings and allow them.")}</Text>
              </PressableScale>
            ) : null}
            {rows.map((r, i) => (
              <View key={r.key} style={[styles.row, i < rows.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.rule }]}>
                <View style={styles.flex}>
                  <Text style={[styles.rowTitle, { color: colors.ink }]}>{t(r.title)}</Text>
                  <Text style={[styles.small, { color: colors.sub }]}>{t(r.when, r.vars)}</Text>
                </View>
                <Switch
                  accessibilityLabel={t(r.title)}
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
                setNote(ok ? t("A sample reminder will appear in a few seconds.") : t("Allow notifications to see reminders."));
              }}
              style={[styles.preview, { borderColor: gold.base }]}
            >
              <Text style={[styles.previewText, { color: colors.ink }]}>{t("Preview a reminder")}</Text>
            </PressableScale>
            {note ? <Text style={[styles.small, { color: colors.sub, marginBottom: 8, textAlign: "center" }]}>{note}</Text> : null}
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder, paddingVertical: 8 }]}>
            <Text style={[styles.overline, { color: colors.goldText, marginTop: 6 }]}>{t("Azan at prayer times")}</Text>
            {state.prayer.lat === null ? (
              <PressableScale onPress={() => navigation.navigate("Prayer")} style={[styles.warn, { borderColor: gold.base }]}>
                <Text style={[styles.small, { color: colors.ink }]}>{t("Set your city first (Duas → Prayer times). Then each prayer can notify you on time.")}</Text>
              </PressableScale>
            ) : null}
            {PRAYERS.filter((p) => !p.notPrayer).map((p, i, all) => (
              <View key={p.key} style={[styles.row, i < all.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.rule }]}>
                <View style={styles.flex}>
                  <Text style={[styles.rowTitle, { color: colors.ink }]}>{t(p.label)}</Text>
                </View>
                <Switch
                  accessibilityLabel={t("{name} notification", { name: t(p.label) })}
                  value={state.prayer.notify[i]}
                  disabled={state.prayer.lat === null}
                  onValueChange={async (v) => {
                    if (v && !(await askPermission())) {
                      setAllowed(false);
                      return;
                    }
                    update((s) => setPrayerNotify(s, i, v));
                  }}
                  trackColor={{ false: colors.track, true: night ? "#3E7A68" : "#0F3D33" }}
                  thumbColor={state.prayer.notify[i] ? gold.base : "#FFFFFF"}
                  ios_backgroundColor={colors.track}
                />
              </View>
            ))}
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <Lux from={night ? shade(colors.card, 0.06) : "#FFFFFF"} to={night ? shade(colors.card, -0.2) : "#F8F1E1"} frame={night ? "rgba(201,162,77,0.18)" : "rgba(201,162,77,0.28)"} radius={22} />
            <Text style={[styles.overline, { color: colors.goldText }]}>{t("Hijri date")}</Text>
            <Text style={[styles.rowTitle, { color: colors.ink, textAlign: "center", fontSize: 17 }]}>{formatHijri(toHijri(now, state.hijriOffset))}</Text>
            <View style={[styles.segment, { backgroundColor: colors.track }]}>
              {[-2, -1, 0, 1, 2].map((n) => {
                const on = state.hijriOffset === n;
                return (
                  <PressableScale
                    key={n}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    accessibilityLabel={n === 0 ? t("No change") : t(n > 0 ? "Plus {n} day" : "Minus {n} day", { n: Math.abs(n) })}
                    onPress={() => update((s) => setHijriOffset(s, n))}
                    style={[styles.segBtn, on && { backgroundColor: night ? "#2F6656" : "#0F3D33" }]}
                  >
                    <Text style={[styles.segText, { color: on ? "#F2E3B8" : colors.sub }]}>{n === 0 ? "0" : n > 0 ? `+${n}` : `${n}`}</Text>
                  </PressableScale>
                );
              })}
            </View>
            <Text style={[styles.small, { color: colors.sub }]}>
              {t("Worked out by calculation. If your masjid's moon sighting is a day ahead or behind, move it here.")}
            </Text>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <Lux from={night ? shade(colors.card, 0.06) : "#FFFFFF"} to={night ? shade(colors.card, -0.2) : "#F8F1E1"} frame={night ? "rgba(201,162,77,0.18)" : "rgba(201,162,77,0.28)"} radius={22} />
            <Text style={[styles.overline, { color: colors.goldText }]}>{t("Backup")}</Text>
            <Text style={[styles.small, { color: colors.sub }]}>
              {t("Your progress is saved on this phone only. Before changing phones, share a backup to yourself (WhatsApp, email, notes) and paste it back on the new phone.")}
            </Text>
            <PressableScale
              accessibilityLabel={t("Share a backup")}
              onPress={async () => {
                try {
                  await Share.share({ message: makeBackup(state), title: t("Zahra backup") });
                  setBackupNote("");
                } catch {
                  setBackupNote(t("Couldn't open sharing on this device."));
                }
              }}
              style={[styles.preview, { borderColor: gold.base }]}
            >
              <Text style={[styles.previewText, { color: colors.ink }]}>{t("Share a backup")}</Text>
            </PressableScale>
            <PressableScale accessibilityLabel={t("Restore from a backup")} onPress={() => setRestoring(true)} style={[styles.preview, { borderColor: gold.base, marginTop: 0 }]}>
              <Text style={[styles.previewText, { color: colors.ink }]}>{t("Restore from a backup")}</Text>
            </PressableScale>
            {backupNote ? <Text style={[styles.small, { color: colors.sub, textAlign: "center" }]}>{backupNote}</Text> : null}
          </View>

          <View style={[styles.card, styles.privacy, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <ShieldIcon color={gold.base} />
            <View style={styles.flex}>
              <Text style={[styles.rowTitle, { color: colors.ink }]}>{t("Saved on this phone")}</Text>
              <Text style={[styles.small, { color: colors.sub }]}>
                {t("Your last page, tasbeeh counts, streak and settings stay on your device. No account, no internet, nothing uploaded. Reminders are free and work offline.")}
              </Text>
            </View>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder, gap: 10 }]}>
            <Text style={[styles.rowTitle, { color: colors.ink }]}>{t("Write to us")}</Text>
            <Text style={[styles.small, { color: colors.sub }]}>{t("A mistake in the text, an idea or a dua request? We read every message.")}</Text>
            <PressableScale accessibilityLabel={`${t("Write to us")}: ${SUPPORT_EMAIL}`} onPress={() => Linking.openURL(mailtoLink("Zahra")).catch(() => {})} style={[styles.preview, { borderColor: gold.base, marginTop: 0 }]}>
              <Text style={[styles.previewText, { color: colors.ink }]}>{SUPPORT_EMAIL}</Text>
            </PressableScale>
            <PressableScale accessibilityLabel={t("Privacy policy")} onPress={() => Linking.openURL(PRIVACY_URL).catch(() => {})} style={[styles.preview, { borderColor: gold.base, marginTop: 0 }]}>
              <Text style={[styles.previewText, { color: colors.ink }]}>{t("Privacy policy")}</Text>
            </PressableScale>
          </View>
        </View>
      </ScrollView>
      <Sheet tone="quran" visible={restoring} onClose={() => setRestoring(false)} title={t("Restore a backup")} subtitle={t("Paste the whole backup message")}>
        <TextInput
          value={paste}
          onChangeText={setPaste}
          placeholder="BARAKAH-BACKUP-1:…"
          placeholderTextColor="#8FB3A7"
          multiline
          textAlignVertical="top"
          style={styles.paste}
          accessibilityLabel={t("Backup text")}
        />
        <Text style={styles.sheetNote}>{t("This replaces the progress on this phone.")}</Text>
        <PressableScale
          accessibilityLabel={t("Restore")}
          disabled={!paste.trim()}
          onPress={() => {
            const next = readBackup(paste);
            if (!next) {
              setBackupNote(t("That doesn't look like a Zahra backup. Nothing was changed."));
            } else {
              update(() => next);
              setBackupNote(t("Backup restored."));
              setPaste("");
            }
            setRestoring(false);
          }}
          style={[styles.restoreBtn, !paste.trim() && { opacity: 0.5 }]}
        >
          <Text style={styles.restoreText}>{t("Restore")}</Text>
        </PressableScale>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  arabicSample: { fontFamily: fonts.quran, textAlign: "center" },
  paste: { minHeight: 120, maxHeight: 220, borderRadius: 14, borderWidth: 1, borderColor: "rgba(201,162,77,0.45)", padding: 12, color: "#F7F3E8", fontFamily: fonts.body, fontSize: 16, backgroundColor: "rgba(255,255,255,0.06)" },
  sheetNote: { fontFamily: fonts.body, fontSize: 12.5, color: "#B7CFC6", marginVertical: 10, textAlign: "center" },
  restoreBtn: { height: 50, borderRadius: 16, backgroundColor: gold.base, alignItems: "center", justifyContent: "center", marginBottom: 6 },
  restoreText: { fontFamily: fonts.bodyBold, fontSize: 15, color: "#0B2230" },
  header: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingBottom: 12 },
  round: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  title: { fontFamily: fonts.display, fontSize: 28 },
  card: { overflow: "hidden", borderRadius: 22, borderWidth: 1, padding: 16, gap: 10 },
  overline: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase" },
  segment: { flexDirection: "row", padding: 4, borderRadius: 16, gap: 4 },
  segBtn: { flex: 1, minHeight: 40, paddingHorizontal: 6, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  segText: { fontFamily: fonts.bodySemi, fontSize: 13, textAlign: "center" },
  langGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  langChip: { height: 42, borderRadius: 13, borderWidth: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 8 },
  langText: { fontFamily: fonts.bodySemi, fontSize: 13.5, textAlign: "center" },
  small: { fontFamily: fonts.body, fontSize: 12, lineHeight: 18 },
  warn: { borderWidth: 1, borderRadius: 12, padding: 10 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 },
  rowTitle: { fontFamily: fonts.bodySemi, fontSize: 14 },
  preview: { height: 46, borderRadius: 14, borderWidth: 1, alignItems: "center", justifyContent: "center", marginTop: 4, marginBottom: 6 },
  previewText: { fontFamily: fonts.bodySemi, fontSize: 13 },
  privacy: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
});
