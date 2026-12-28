import React, { useEffect, useState } from "react";
import { Linking, Platform, ScrollView, Share, StyleSheet, TextInput, View, useWindowDimensions } from "react-native";
import Text from "../components/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useApp } from "../state/AppState";
import { NIGHT_FROM, DAY_FROM, TEXT_SCALES, setLanguage, setTextScale, makeBackup, readBackup, setHijriOffset, setPrayerNotify } from "../state/logic";
import Sheet from "../components/Sheet";
import { formatHijri, toHijri } from "../hijri";
import { PRAYERS, fmtAt, prayerStatus } from "../prayer";
import { askPermission, hasPermission, previewReminder, AYAH, FRIDAY, NUDGE, QURAN, RAMADAN, REMINDERS, WAQIAH, WEEKLY } from "../notifications";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { Ornament } from "../components/Pattern";
import CardPhoto from "../components/CardPhoto";
import { useShown } from "../later";
import PressableScale from "../components/PressableScale";
import { BeadsIcon, BellIcon, BookIcon, GlobeIcon, HeartIcon, PinIcon, SunIcon, TextIcon, ChartIcon, CheckIcon, ChevronIcon, LanternIcon, MasjidIcon, MoonStarIcon, ShieldIcon, SunriseIcon, SunsetIcon } from "../components/Icons";
import ScreenHeader from "../components/ScreenHeader";
import GoldSwitch from "../components/GoldSwitch";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path } from "react-native-svg";
import { WORDMARK } from "../data/wordmark";
import { THEME_PHOTO, homeHeader, tilePhoto } from "../data/photos";
import { LANGS, isRTL, t } from "../i18n";
import Lux, { shade } from "../components/Lux";
import FitText from "../components/FitText";
import useQuickPick from "../components/useQuickPick";
import { PRIVACY_URL, SUPPORT_EMAIL, mailtoLink } from "../contact";

// Each reminder has one plain icon, all in the same gold on emerald, so the
// list reads at a glance.
const REMINDER_ICON = {
  ayah: SunIcon,
  yaseen: SunriseIcon,
  mulk: MoonStarIcon,
  waqiah: SunsetIcon,
  tasbeeh: BeadsIcon,
  friday: MasjidIcon,
  ramadan: LanternIcon,
  quran: BookIcon,
  weekly: ChartIcon,
  nudge: BellIcon,
};
const ReminderIcon = ({ id, on }) => {
  const Icon = REMINDER_ICON[id];
  return (
    <View style={[styles.badge, on ? styles.badgeOn : { opacity: 0.55 }]}>
      <LinearGradient colors={["#236B57", "#0B2E26"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View><Icon size={22} color="#F6DE9A" /></View>
    </View>
  );
};

// A section's name: large, beside a gold medallion with its own icon.
const Heading = ({ children, color, icon: Icon }) => (
  <View style={styles.heading}>
    <View style={styles.medal}>
      <LinearGradient colors={["#F6DF9E", "#C9A24D", "#A67F33"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View><Icon size={19} color="#123A30" /></View>
    </View>
    <Text style={[styles.headingText, { color }]} accessibilityRole="header">{children}</Text>
    <LinearGradient colors={["rgba(201,162,77,0.6)", "rgba(201,162,77,0)"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.headingLine} />
  </View>
);

// A pale (or, at night, deep) card with a fine gold frame inside its edge.
const Panel = ({ night, colors, style, children }) => (
  <View style={[styles.card, { backgroundColor: colors.card, borderColor: night ? "rgba(201,162,77,0.38)" : "#E3CB93" }, style]}>
    <Lux from={night ? shade(colors.card, 0.08) : "#FFFFFF"} to={night ? shade(colors.card, -0.25) : "#F6ECD3"} frame={night ? "rgba(201,162,77,0.22)" : "rgba(201,162,77,0.34)"} radius={24} />
    {children}
  </View>
);

// A dark card: its own colour under the words, a picture on the right.
const PhotoCard = ({ photo, color, children }) => (
  <View style={[styles.card, styles.photoCard, { backgroundColor: color }]}>
    <CardPhoto photo={photo} color={color} radius={22} strength={1.1} />
    <View pointerEvents="none" style={styles.photoFrame} />
    {children}
  </View>
);

const fmt = (h) => { const x = `${((h + 11) % 12) + 1} ${h < 12 ? "AM" : "PM"}`; return isRTL() ? `\u200E${x}\u200E` : x; };

export default function SettingsScreen({ navigation }) {
  const { state, update, colors, night, now } = useApp();
  const insets = useSafeAreaInsets();
  const below = useShown(0) > 0; // reminders and all that follows
  const { width } = useWindowDimensions();
  const w = Math.min(width, 560);
  // Three language chips to a row, sized from the grid's real width so phones and tablets match.
  const [gridW, setGridW] = useState(0);
  // Taps light up at once; the app-wide change follows a frame later.
  const [langPick, chooseLang] = useQuickPick(state.lang, (k) => update((s) => setLanguage(s, k)));
  const [themePick, chooseTheme] = useQuickPick(state.theme, (k) => setTheme(k));
  const [scalePick, chooseScale] = useQuickPick(state.textScale, (v) => update((s) => setTextScale(s, v)));
  const langW = gridW > 0 ? Math.floor((gridW - 16) / 3) - 0.5 : Math.floor((w - 36 - 38 - 16) / 3);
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

  const azan = async (i, v) => {
    if (v && !(await askPermission())) {
      setAllowed(false);
      return;
    }
    update((s) => setPrayerNotify(s, i, v));
  };
  const times = prayerStatus(state.prayer, now);

  const rows = [AYAH, REMINDERS[0], REMINDERS[1], WAQIAH, REMINDERS[2], FRIDAY, RAMADAN, QURAN, WEEKLY, NUDGE];

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <StatusBar style="light" />
      <Ornament color={colors.pattern} opacity={colors.patternOpacity} />
      <ScrollView contentContainerStyle={{ alignItems: "center", paddingBottom: insets.bottom + 30 }} showsVerticalScrollIndicator={false}>
        <ScreenHeader title={t("Settings")} arabic="ٱلْإِعْدَادَات" onBack={() => navigation.goBack()} color={colors.band} bg={colors.bg} id="settings" photo={homeHeader(now, night, state.hijriOffset)} />
        <View style={{ width: w, paddingHorizontal: 18, gap: 16, marginTop: 14 }}>
          {/* The app at a glance: its name over the masjid, today's date, and what is chosen now. */}
          <View style={[styles.card, styles.hero]} accessible accessibilityLabel={`Zahra. ${formatHijri(toHijri(now, state.hijriOffset))}`}>
            <Image source={homeHeader(now, night, state.hijriOffset)} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="right" transition={0} />
            <LinearGradient colors={["rgba(8,38,31,0.94)", "rgba(8,38,31,0.6)", "rgba(8,38,31,0.12)"]} locations={[0, 0.45, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
            <LinearGradient colors={["rgba(8,38,31,0)", "rgba(8,38,31,0.86)"]} locations={[0.4, 1]} style={StyleSheet.absoluteFill} />
            <View pointerEvents="none" style={styles.photoFrame} />
            <View><Svg width={128} height={(128 * WORDMARK.h) / WORDMARK.w} viewBox={`0 0 ${WORDMARK.w} ${WORDMARK.h}`}><Path d={WORDMARK.d} fill="#F6DE9A" /></Svg></View>
            <FitText style={styles.heroDate}>{formatHijri(toHijri(now, state.hijriOffset))}</FitText>
            <View style={styles.heroRow}>
              {[[GlobeIcon, (LANGS.find(([k]) => k === state.lang) || LANGS[0])[1]], [night ? MoonStarIcon : SunIcon, state.theme === "auto" ? t("Auto by time") : night ? t("Night") : t("Day")], [PinIcon, state.prayer.place || t("Set your city")]].map(([I, label], i) => (
                <View key={i} style={styles.heroPill}>
                  {width < 350 ? null : <I size={15} color="#F6DE9A" />}
                  <FitText style={styles.heroPillText} minimumFontScale={0.5}>{label}</FitText>
                </View>
              ))}
            </View>
          </View>

          <Panel night={night} colors={colors}>
            <Heading icon={GlobeIcon} color={colors.ink}>{state.lang === "en" ? "Language" : `${t("Language")} · Language`}</Heading>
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
                      on && { backgroundColor: "#0F3D33", borderColor: gold.bright },
                    ]}
                  >
                    {on ? <LinearGradient colors={["#1F6350", "#0B2E26"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} /> : null}
                    <View style={styles.langWord}><FitText style={[styles.langText, { color: on ? "#F6DE9A" : colors.ink }]} numberOfLines={1} minimumFontScale={0.5}>{label}</FitText></View>
                  </PressableScale>
                );
              })}
            </View>
            <Text style={[styles.small, { color: colors.sub }]}>{t("Arabic duas and the Quran stay in Arabic. Meanings and the app change language.")}</Text>
          </Panel>

          <Panel night={night} colors={colors}>
            <Heading icon={SunIcon} color={colors.ink}>{t("Appearance")}</Heading>
            <View style={styles.themes} accessibilityRole="radiogroup">
              {[["day", t("Day")], ["night", t("Night")], ["auto", t("Auto by time")]].map(([k, label]) => {
                const on = themePick === k;
                return (
                  <PressableScale key={k} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={label} onPress={() => chooseTheme(k)}
                    style={[styles.theme, { borderColor: on ? gold.bright : "rgba(201,162,77,0.4)" }, on && styles.themeOn]}>
                    <Image source={THEME_PHOTO[k === "night" ? "night" : "day"]} style={StyleSheet.absoluteFill} contentFit="cover" />
                    {/* Auto: the left half by day, the right half by night. */}
                    {k === "auto" ? (
                      <View style={styles.themeHalf}>
                        <Image source={THEME_PHOTO.night} style={styles.themeHalfPhoto} contentFit="cover" />
                      </View>
                    ) : null}
                    <LinearGradient colors={["rgba(6,24,20,0)", "rgba(6,24,20,0.9)"]} locations={[0.5, 0.95]} style={StyleSheet.absoluteFill} />
                    {on ? <View style={styles.themeTick}><CheckIcon size={13} color="#0B2230" /></View> : null}
                    <FitText style={styles.themeText} numberOfLines={2} minimumFontScale={0.5}>{label}</FitText>
                  </PressableScale>
                );
              })}
            </View>
            <Text style={[styles.small, { color: colors.sub }]}>
              {t("Auto turns night mode on at {a} and back to day at {b}.", { a: fmt(NIGHT_FROM), b: fmt(DAY_FROM) })}
            </Text>
          </Panel>

          <Panel night={night} colors={colors}>
            <Heading icon={TextIcon} color={colors.ink}>{t("Text size for duas")}</Heading>
            <View style={styles.sample}>
              <Image source={tilePhoto("qcont", true)} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="right" transition={0} />
              <LinearGradient colors={["rgba(9,36,30,0.96)", "rgba(9,36,30,0.82)", "rgba(9,36,30,0.5)"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
              <Text style={[styles.arabicSample, { fontSize: 25 * state.textScale, lineHeight: 63 * state.textScale }]}>سُبْحَانَ ٱللَّهِ وَبِحَمْدِهِ</Text>
            </View>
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
          </Panel>

          {below ? (
            <>
          <Panel night={night} colors={colors} style={{ paddingBottom: 10 }}>
            <Heading icon={BellIcon} color={colors.ink}>{t("Reminders")}</Heading>
            {!allowed ? (
              <PressableScale onPress={() => (Platform.OS === "web" ? null : Linking.openSettings())} style={[styles.warn, { borderColor: gold.base }]}>
                <Text style={[styles.small, { color: colors.ink }]}>{t("Notifications are off for this app. Tap to open phone settings and allow them.")}</Text>
              </PressableScale>
            ) : null}
            {rows.map((r, i) => (
              <View key={r.key} style={[styles.row, i < rows.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.rule }]}>
                <ReminderIcon id={r.key} on={state.reminders[r.key]} />
                <View style={styles.flex}>
                  <Text style={[styles.rowTitle, { color: colors.ink }]}>{t(r.title)}</Text>
                  <Text style={[styles.small, { color: colors.sub }]}>{t(r.when, r.vars)}</Text>
                </View>
                <GoldSwitch accessibilityLabel={t(r.title)} value={state.reminders[r.key]} onValueChange={(v) => toggle(r.key, v)} track={colors.track} />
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
          </Panel>

          <PhotoCard photo={tilePhoto("evening", true)} color="#2A1740">
            <Heading icon={MasjidIcon} color="#FBF4E4">{t("Azan at prayer times")}</Heading>
            {state.prayer.lat === null ? (
              <PressableScale onPress={() => navigation.navigate("Prayer")} style={[styles.warn, { borderColor: gold.base }]}>
                <Text style={[styles.small, { color: "#F3ECD9" }]}>{t("Set your city first (Home → Namaz). Then each prayer can notify you on time.")}</Text>
              </PressableScale>
            ) : null}
            <View style={styles.azan}>
              {PRAYERS.filter((p) => !p.notPrayer).map((p, i) => {
                const on = !!state.prayer.notify[i] && state.prayer.lat !== null;
                const at = times ? times.today.find((x) => x.key === p.key) : null;
                return (
                  <PressableScale key={p.key} accessibilityRole="switch" accessibilityState={{ checked: on, disabled: state.prayer.lat === null }}
                    accessibilityLabel={t("{name} notification", { name: t(p.label) })} disabled={state.prayer.lat === null} onPress={() => azan(i, !on)}
                    style={[styles.azanCol, state.prayer.lat === null && { opacity: 0.55 }]}>
                    <View style={[styles.azanBell, on && styles.azanOn]}><BellIcon color={on ? "#2A1540" : "rgba(233,200,119,0.75)"} size={21} /></View>
                    <FitText style={[styles.azanName, !on && { color: "rgba(251,244,228,0.7)" }]} minimumFontScale={0.6}>{t(p.label)}</FitText>
                    {at ? <FitText style={styles.azanTime} minimumFontScale={0.6}>{fmtAt(at.time, state.prayer)}</FitText> : null}
                  </PressableScale>
                );
              })}
            </View>
          </PhotoCard>

          <PhotoCard photo={tilePhoto("mulk", true)} color="#0C2A2E">
            <Heading icon={MoonStarIcon} color="#FBF4E4">{t("Hijri date")}</Heading>
            <FitText style={styles.hijri}>{formatHijri(toHijri(now, state.hijriOffset))}</FitText>
            <View style={[styles.segment, { backgroundColor: "rgba(0,0,0,0.38)" }]}>
              {[-2, -1, 0, 1, 2].map((n) => {
                const on = state.hijriOffset === n;
                return (
                  <PressableScale
                    key={n}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    accessibilityLabel={n === 0 ? t("No change") : t(n > 0 ? "Plus {n} day" : "Minus {n} day", { n: Math.abs(n) })}
                    onPress={() => update((s) => setHijriOffset(s, n))}
                    style={[styles.segBtn, on && { backgroundColor: gold.bright }]}
                  >
                    <Text style={[styles.segText, { color: on ? "#0B2230" : "#E6DCC0" }]}>{n === 0 ? "0" : n > 0 ? `+${n}` : `${n}`}</Text>
                  </PressableScale>
                );
              })}
            </View>
            <Text style={[styles.small, { color: "#D5E0DC" }]}>
              {t("Set for your country by itself. If your masjid's moon sighting is a day ahead or behind, move it here.")}
            </Text>
          </PhotoCard>

          <Panel night={night} colors={colors}>
            <Heading icon={ShieldIcon} color={colors.ink}>{t("Backup")}</Heading>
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
              style={[styles.preview, styles.gold]}
            >
              <Text style={[styles.previewText, { color: "#0B2230" }]}>{t("Share a backup")}</Text>
            </PressableScale>
            <PressableScale accessibilityLabel={t("Restore from a backup")} onPress={() => setRestoring(true)} style={[styles.preview, { borderColor: gold.base, marginTop: 0 }]}>
              <Text style={[styles.previewText, { color: colors.ink }]}>{t("Restore from a backup")}</Text>
            </PressableScale>
            {backupNote ? <Text style={[styles.small, { color: colors.sub, textAlign: "center" }]}>{backupNote}</Text> : null}
          </Panel>

          <View style={[styles.card, styles.privacy, { backgroundColor: "#0F3D33", borderColor: "rgba(201,162,77,0.6)" }]}>
            <Lux from="#1A5646" to="#0A2A23" frame="rgba(233,200,119,0.28)" radius={22} />
            <View style={styles.shield}><ShieldIcon color={gold.bright} size={24} /></View>
            <View style={styles.flex}>
              <Text style={[styles.rowTitle, { color: "#FBF4E4" }]}>{t("Saved on this phone")}</Text>
              <Text style={[styles.small, { color: "#CFE0D8" }]}>
                {t("Your last page, tasbeeh counts, streak and settings stay on your device. No account, nothing uploaded. The app only reads the moon dates from our website.")}
              </Text>
            </View>
          </View>

          <Panel night={night} colors={colors} style={{ gap: 10 }}>
            <Heading icon={HeartIcon} color={colors.ink}>{t("Write to us")}</Heading>
            <Text style={[styles.small, { color: colors.sub }]}>{t("A mistake in the text, an idea or a dua request? We read every message.")}</Text>
            <PressableScale accessibilityLabel={`${t("Write to us")}: ${SUPPORT_EMAIL}`} onPress={() => Linking.openURL(mailtoLink("Zahra")).catch(() => {})} style={[styles.link, { borderColor: colors.rule }]}>
              <FitText style={[styles.linkText, { color: colors.ink }]}>{SUPPORT_EMAIL}</FitText>
              <ChevronIcon size={18} color={colors.goldText} />
            </PressableScale>
            <PressableScale accessibilityLabel={t("Privacy policy")} onPress={() => Linking.openURL(PRIVACY_URL).catch(() => {})} style={[styles.link, { borderColor: colors.rule }]}>
              <FitText style={[styles.linkText, { color: colors.ink }]}>{t("Privacy policy")}</FitText>
              <ChevronIcon size={18} color={colors.goldText} />
            </PressableScale>
          </Panel>

          <View style={styles.foot}>
            <Svg width={104} height={(104 * WORDMARK.h) / WORDMARK.w} viewBox={`0 0 ${WORDMARK.w} ${WORDMARK.h}`}><Path d={WORDMARK.d} fill={colors.goldText} /></Svg>
            <FitText style={[styles.footText, { color: colors.sub }]} minimumFontScale={0.6}>{t("Your daily companion for Quran, Dhikr and Prayer")}</FitText>
          </View>
            </>
          ) : null}
        </View>
      </ScrollView>
      <Sheet tone="quran" visible={restoring} onClose={() => setRestoring(false)} title={t("Restore a backup")} subtitle={t("Paste the whole backup message")}>
        <TextInput
          value={paste}
          onChangeText={setPaste}
          placeholder="ZAHRA-BACKUP-1:…"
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
  arabicSample: { fontFamily: fonts.quran, textAlign: "center", color: "#F6DE9A" },
  paste: { minHeight: 120, maxHeight: 220, borderRadius: 14, borderWidth: 1, borderColor: "rgba(201,162,77,0.45)", padding: 12, color: "#F7F3E8", fontFamily: fonts.body, fontSize: 16, backgroundColor: "rgba(255,255,255,0.06)" },
  sheetNote: { fontFamily: fonts.body, fontSize: 12.5, color: "#B7CFC6", marginVertical: 10, textAlign: "center" },
  restoreBtn: { height: 50, borderRadius: 16, backgroundColor: gold.base, alignItems: "center", justifyContent: "center", marginBottom: 6 },
  restoreText: { fontFamily: fonts.bodyBold, fontSize: 15, color: "#0B2230" },
  card: { overflow: "hidden", borderRadius: 24, borderWidth: 1.2, padding: 18, gap: 11 },
  segment: { flexDirection: "row", padding: 4, borderRadius: 16, gap: 4 },
  segBtn: { flex: 1, minHeight: 40, paddingHorizontal: 6, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  segText: { fontFamily: fonts.bodySemi, fontSize: 13, textAlign: "center" },
  langGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  langChip: { height: 46, borderRadius: 15, borderWidth: 1.2, overflow: "hidden", alignItems: "center", justifyContent: "center", paddingHorizontal: 8 },
  langWord: { alignSelf: "stretch" },
  langText: { fontFamily: fonts.bodySemi, fontSize: 13.5, textAlign: "center" },
  small: { fontFamily: fonts.body, fontSize: 12, lineHeight: 18 },
  warn: { borderWidth: 1, borderRadius: 12, padding: 10 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 },
  rowTitle: { fontFamily: fonts.bodySemi, fontSize: 14.5, lineHeight: 20 },
  preview: { height: 46, borderRadius: 14, borderWidth: 1, alignItems: "center", justifyContent: "center", marginTop: 4, marginBottom: 6 },
  previewText: { fontFamily: fonts.bodySemi, fontSize: 13 },
  privacy: { flexDirection: "row", alignItems: "center", gap: 14 },
  shield: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, borderColor: "rgba(233,200,119,0.6)", backgroundColor: "rgba(0,0,0,0.2)", alignItems: "center", justifyContent: "center" },
  heading: { flexDirection: "row", alignItems: "center", gap: 11, marginBottom: 4 },
  medal: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: "#FFF0C4", overflow: "hidden", alignItems: "center", justifyContent: "center" },
  hero: { minHeight: 188, justifyContent: "flex-end", borderColor: "rgba(201,162,77,0.8)", backgroundColor: "#0F3D33", padding: 18, gap: 6 },
  heroDate: { fontFamily: fonts.bodyMedium, fontSize: 13.5, color: "#EFE4C6" },
  heroRow: { flexDirection: "row", gap: 7, marginTop: 6 },
  heroPill: { flex: 1, minWidth: 0, height: 36, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingHorizontal: 8, borderRadius: 18, borderWidth: 1, borderColor: "rgba(233,200,119,0.5)", backgroundColor: "rgba(4,24,19,0.62)" },
  heroPillText: { flexShrink: 1, fontFamily: fonts.bodySemi, fontSize: 12.5, color: "#FBF4E4" },
  headingText: { fontFamily: fonts.display, fontSize: 22, lineHeight: 30, flexShrink: 1 },
  headingLine: { flex: 1, minWidth: 16, height: 1.2 },
  photoCard: { borderColor: "rgba(201,162,77,0.6)" },
  photoFrame: { position: "absolute", top: 5, left: 5, right: 5, bottom: 5, borderRadius: 17, borderWidth: 1, borderColor: "rgba(233,200,119,0.26)" },
  themes: { flexDirection: "row", gap: 9 },
  theme: { flex: 1, aspectRatio: 0.8, maxHeight: 190, borderRadius: 18, borderWidth: 1.5, overflow: "hidden", justifyContent: "flex-end", padding: 9, backgroundColor: "#0F3D33" },
  themeOn: { borderWidth: 2.5 },
  themeHalf: { position: "absolute", top: 0, bottom: 0, right: 0, width: "50%", overflow: "hidden", borderLeftWidth: 1.5, borderLeftColor: gold.bright },
  themeHalfPhoto: { position: "absolute", top: 0, bottom: 0, right: 0, width: "200%" },
  themeTick: { position: "absolute", top: 7, left: 7, width: 22, height: 22, borderRadius: 11, backgroundColor: gold.bright, alignItems: "center", justifyContent: "center" },
  themeText: { fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 17, color: "#FBF4E4", textAlign: "center" },
  sample: { borderRadius: 16, borderWidth: 1, borderColor: "rgba(201,162,77,0.6)", overflow: "hidden", paddingVertical: 10, paddingHorizontal: 10 },
  badgeOn: { borderColor: gold.bright, borderWidth: 1.6 },
  badge: { width: 46, height: 46, borderRadius: 23, borderWidth: 1, borderColor: gold.base, overflow: "hidden", backgroundColor: "#0F3D33", alignItems: "center", justifyContent: "center" },
  azan: { flexDirection: "row", gap: 4, marginTop: 6 },
  azanCol: { flex: 1, alignItems: "center", paddingVertical: 4 },
  azanBell: { width: 46, height: 46, borderRadius: 23, borderWidth: 1, borderColor: "rgba(233,200,119,0.5)", backgroundColor: "rgba(0,0,0,0.28)", alignItems: "center", justifyContent: "center", marginBottom: 7 },
  azanOn: { backgroundColor: gold.bright, borderColor: "#FFF0C4" },
  azanName: { fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 18, color: "#FBF4E4", textAlign: "center", width: "100%" },
  azanTime: { fontFamily: fonts.body, fontSize: 11, lineHeight: 15, color: "#D6C6E4", textAlign: "center", width: "100%" },
  hijri: { fontFamily: fonts.display, fontSize: 29, lineHeight: 40, color: "#F6DE9A", textAlign: "center", marginTop: 34, marginBottom: 4, fontVariant: ["lining-nums"] },
  gold: { backgroundColor: gold.bright, borderColor: "#FFF0C4", marginBottom: 0 },
  link: { flexDirection: "row", alignItems: "center", minHeight: 48, borderTopWidth: 1 },
  linkText: { flex: 1, fontFamily: fonts.bodySemi, fontSize: 14 },
  foot: { alignItems: "center", gap: 6, paddingTop: 12 },
  footText: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 19, textAlign: "center", width: "100%" },
});
