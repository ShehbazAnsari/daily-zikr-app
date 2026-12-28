import React, { memo, useCallback, useMemo, useState } from "react";
import { ScrollView, StyleSheet, TextInput, View, useWindowDimensions } from "react-native";
import Text from "../components/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useShown } from "../later";
import { useApp } from "../state/AppState";
import { LETTER_MAX, addLetter, removeLetter, setBag, toggleName, togglePractice } from "../state/logic";
import { AFFIRMATIONS, AFTER_BIRTH, BAG_DEFAULTS, BOY_NAMES, FASTING_NOTE, GIRL_NAMES, PRACTICES } from "../data/mothers";
import { fonts } from "../theme/fonts";
import { Ornament } from "../components/Pattern";
import PressableScale from "../components/PressableScale";
import ScreenHeader from "../components/ScreenHeader";
import { motherHeader } from "../data/photos";
import { CheckIcon, HeartIcon } from "../components/Icons";
import { t } from "../i18n";
import { refLabel } from "../i18n/names";
import FitText from "../components/FitText";
import { RestAfterBirth } from "../components/RestDays";

export const TOOLS = {
  practices: { title: "Daily practices", arabic: "اَعْمَالٌ يَوْمِيَّةٌ", sub: "Duas and good deeds, ticked off each day" },
  calm: { title: "Labour duas", arabic: "سَكِيْنَةٌ", sub: "Ayahs and names of Allah to hold on to" },
  letters: { title: "Letters to baby", arabic: "رَسَائِلُ", sub: "Write your duas and hopes" },
  names: { title: "Baby names", arabic: "اَسْمَاءٌ حَسَنَةٌ", sub: "Names with beautiful meanings" },
  bag: { title: "Hospital bag", arabic: "حَقِيْبَةُ الْوِلَادَةِ", sub: "Pack ahead, tick as you go" },
  after: { title: "After the birth", arabic: "سُنَنُ الْمَوْلُوْدِ", sub: "Sunnah for the newborn" },
};


export default function MotherToolScreen({ route, navigation }) {
  const { mother: m, motherNight } = useApp();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const w = Math.min(width, 560);
  const tool = TOOLS[route.params?.tool] ? route.params.tool : "practices";
  const tk = TOOLS[tool];
  const Body = { practices: Practices, calm: Calm, letters: Letters, names: Names, bag: Bag, after: AfterBirth }[tool];

  return (
    <View style={[styles.flex, { backgroundColor: m.bg }]}>
      <StatusBar style="light" />
      <Ornament color={m.rose} opacity={0.12} />
      <ScrollView contentContainerStyle={{ alignItems: "center", paddingBottom: insets.bottom + 40 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <ScreenHeader title={t(tk.title)} sub={t(tk.sub)} arabic={tk.arabic} onBack={() => navigation.goBack()} color={motherNight ? "#3E2029" : "#6E3445"} bg={m.bg} photo={motherHeader(motherNight)} />
        <View style={{ width: w, paddingHorizontal: 18, gap: 12, marginTop: 14 }}>
          <Body m={m} navigation={navigation} night={motherNight} />
        </View>
      </ScrollView>
    </View>
  );
}

function Card({ m, children, style }) {
  return <View style={[styles.card, { backgroundColor: m.card, borderColor: m.border }, style]}>{children}</View>;
}

function Tick({ on, m, onPress, label }) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
      accessibilityLabel={label}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      style={[styles.tick, { borderColor: on ? m.rose : m.border, backgroundColor: on ? m.rose : "transparent" }]}
    >
      {on ? <CheckIcon color="#FFFFFF" size={14} /> : null}
    </PressableScale>
  );
}

function Note({ m, children }) {
  return <Text style={[styles.note, { color: m.sub, borderColor: m.border }]}>{children}</Text>;
}

// ---- Daily practices --------------------------------------------------

function Practices({ m }) {
  const { state, update } = useApp();
  const ts = state.textScale;
  const done = state.mothers.practices.date === state.today.date ? state.mothers.practices.done : {};
  const count = PRACTICES.filter((p) => done[p.id]).length;
  const shown = useShown(4, undefined, 2, PRACTICES.length);
  return (
    <>
      <Card m={m} style={{ gap: 8 }}>
        <Text style={[styles.over, { color: m.rose }]}>{t("Today")}</Text>
        <Text style={[styles.big, { color: m.ink }]}>{t("{n} of {m} done", { n: count, m: PRACTICES.length })}</Text>
        <View style={[styles.bar, { backgroundColor: m.badge }]}>
          <View style={[styles.barFill, { width: `${Math.round((count / PRACTICES.length) * 100)}%`, backgroundColor: m.rose }]} />
        </View>
        <Text style={[styles.small, { color: m.sub }]}>{t("The list starts fresh every morning. Do what you can: Allah sees the effort.")}</Text>
      </Card>
      {PRACTICES.slice(0, shown).map((p) => (
        <PressableScale key={p.id} haptic onPress={() => update((s) => togglePractice(s, p.id))} accessibilityLabel={`${t(p.title)}. ${done[p.id] ? t("Done") : t("Not done")}`}
          style={[styles.card, styles.rowCard, { backgroundColor: m.card, borderColor: done[p.id] ? m.rose : m.border }]}>
          <Tick on={!!done[p.id]} m={m} onPress={() => update((s) => togglePractice(s, p.id))} label={t(p.title)} />
          <View style={styles.flex}>
            <Text style={[styles.itemTitle, { color: m.ink }]}>{t(p.title)}</Text>
            {p.arabic ? <Text style={[styles.arabic, { color: m.arabic, fontSize: 19 * ts, lineHeight: 48 * ts }]}>{p.arabic}</Text> : null}
            <Text style={[styles.small, { color: m.sub }]}>{t(p.meaning)}{p.ref ? ` (${refLabel(p.ref)})` : ""}</Text>
          </View>
        </PressableScale>
      ))}
      <Note m={m}>{t(FASTING_NOTE)}</Note>
    </>
  );
}

// ---- Strength for labour ---------------------------------------------

function Calm({ m, night }) {
  const onRose = night ? "#3A1A22" : "#FFFFFF"; // the rose is pale at night
  const { state } = useApp();
  const ts = state.textScale;
  const [i, setI] = useState(0);
  const a = AFFIRMATIONS[i];
  const go = (d) => setI((x) => (x + d + AFFIRMATIONS.length) % AFFIRMATIONS.length);
  return (
    <>
      {/* From left to right, like the numbers: 1 is on the left, Next is on the right. */}
      <View style={styles.nums}>
        {AFFIRMATIONS.map((x, k) => (
          <PressableScale key={k} onPress={() => setI(k)} accessibilityLabel={t("{n} of {m}", { n: k + 1, m: AFFIRMATIONS.length })} accessibilityState={{ selected: k === i }} hitSlop={4}
            style={[styles.num, { borderColor: k === i ? m.rose : m.border, backgroundColor: k === i ? m.rose : m.card }]}>
            <Text style={[styles.numText, { color: k === i ? onRose : m.sub }]}>{k + 1}</Text>
          </PressableScale>
        ))}
      </View>
      <View style={[styles.card, styles.calm, { backgroundColor: m.card, borderColor: m.rose + "88" }]}>
        <Text style={[styles.over, { color: m.rose, textAlign: "center" }]}>{t("{n} of {m}", { n: i + 1, m: AFFIRMATIONS.length })}</Text>
        <Text style={[styles.calmAr, { color: m.arabic, fontSize: 26 * ts, lineHeight: 65 * ts }]}>{a.arabic}</Text>
        <Text style={[styles.calmText, { color: m.ink, fontSize: 20 * ts, lineHeight: 27 * ts }]}>{t(a.meaning)}</Text>
        <Text style={[styles.ref, { color: m.rose, textAlign: "center" }]}>{refLabel(a.ref)}</Text>
      </View>
      <View style={styles.calmNav}>
        <PressableScale onPress={() => go(-1)} accessibilityLabel={t("Previous")} style={[styles.calmBtn, { borderColor: m.rose }]}>
          <Text style={[styles.outlineText, { color: m.ink }]}>‹</Text>
          <Text style={[styles.outlineText, { color: m.ink }]}>{t("Previous")}</Text>
        </PressableScale>
        <PressableScale onPress={() => go(1)} accessibilityLabel={t("Next")} style={[styles.calmBtn, { borderColor: m.rose, backgroundColor: m.rose }]}>
          <Text style={[styles.outlineText, { color: onRose }]}>{t("Next")}</Text>
          <Text style={[styles.outlineText, { color: onRose }]}>›</Text>
        </PressableScale>
      </View>
      <Note m={m}>{t("Read one, breathe slowly, and repeat it in your heart. Between contractions, short dhikr like “Ya Latif” or “Hasbiyallah” is easy to keep saying.")}</Note>
    </>
  );
}

// ---- Letters to baby -----------------------------------------------------

// One saved letter, drawn once: typing a new one never draws the old ones again.
const Letter = React.memo(function Letter({ l, m, sure, onAsk, update }) {
  const date = useMemo(() => new Date(l.at).toLocaleDateString([], { day: "numeric", month: "long", year: "numeric" }), [l.at]);
  return (
    <Card m={m} style={{ gap: 6 }}>
      <View style={styles.rowBetween}>
        <Text style={[styles.over, { color: m.rose }]}>{date}</Text>
        <PressableScale
          onPress={() => { if (sure) { update((s) => removeLetter(s, l.at)); onAsk(null); } else onAsk(l.at); }}
          accessibilityLabel={sure ? t("Tap again to delete") : t("Delete letter")}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={[styles.link, { color: m.rose }]}>{sure ? t("Tap again to delete") : t("Delete")}</Text>
        </PressableScale>
      </View>
      <Text style={[styles.body, { color: m.ink }]}>{l.text}</Text>
    </Card>
  );
});

function Letters({ m }) {
  const { state, update } = useApp();
  const [text, setText] = useState("");
  const [confirm, setConfirm] = useState(null);
  const letters = state.mothers.letters;
  const shown = useShown(8, undefined, 8, 100); // the newest at once, the older ones in small parts
  return (
    <>
      <Card m={m} style={{ gap: 10 }}>
        <Text style={[styles.over, { color: m.rose }]}>{t("Write a letter or a dua")}</Text>
        <TextInput
          value={text}
          onChangeText={(t) => setText(t.slice(0, LETTER_MAX))}
          placeholder={t("Dear little one, today I made dua that…")}
          placeholderTextColor={m.sub}
          multiline
          maxLength={LETTER_MAX}
          textAlignVertical="top"
          style={[styles.letterInput, { color: m.ink, borderColor: m.border, backgroundColor: m.bg }]}
          accessibilityLabel={t("Letter to baby")}
        />
        <View style={styles.rowBetween}>
          <Text style={[styles.small, { color: m.sub }]}>{text.length}/{LETTER_MAX}</Text>
          <PressableScale
            disabled={!text.trim()}
            accessibilityLabel={t("Save letter")}
            onPress={() => {
              update((s) => addLetter(s, text));
              setText("");
            }}
            style={[styles.fill, styles.saveSmall, { backgroundColor: m.rose, opacity: text.trim() ? 1 : 0.5 }]}
          >
            <Text style={styles.fillText}>{t("Save")}</Text>
          </PressableScale>
        </View>
      </Card>
      {letters.slice(0, shown).map((l) => <Letter key={l.at} l={l} m={m} sure={confirm === l.at} onAsk={setConfirm} update={update} />)}
      <Note m={m}>{t("Saved only on this phone. One day you can read them to your child, Insha Allah.")}</Note>
    </>
  );
}

// ---- Baby names ------------------------------------------------------

function Names({ m }) {
  const { state, update } = useApp();
  const [tab, setTab] = useState("girls");
  const [q, setQ] = useState("");
  const saved = state.mothers.names;
  const all = useMemo(() => [...BOY_NAMES.map((n) => [...n, "boy"]), ...GIRL_NAMES.map((n) => [...n, "girl"])], []);
  const shown = useShown(8, undefined, 8, 100);
  const save = useCallback((n) => update((s) => toggleName(s, n)), [update]);
  const query = q.trim().toLowerCase();
  const list = all
    .filter(([n, , g]) => (tab === "saved" ? saved.includes(n) : g === (tab === "boys" ? "boy" : "girl")))
    .filter(([n, mean]) => !query || n.toLowerCase().includes(query) || mean.toLowerCase().includes(query));
  return (
    <>
      <View style={[styles.segment, { backgroundColor: m.badge }]}>
        {[["girls", t("Girls")], ["boys", t("Boys")], ["saved", `${t("Saved")}${saved.length ? ` (${saved.length})` : ""}`]].map(([k, label]) => (
          <PressableScale key={k} onPress={() => setTab(k)} accessibilityRole="tab" accessibilityState={{ selected: tab === k }}
            style={[styles.segBtn, tab === k && { backgroundColor: m.rose }]}>
            <Text style={[styles.segText, { color: tab === k ? "#FFFFFF" : m.badgeInk }]}>{label}</Text>
          </PressableScale>
        ))}
      </View>
      <TextInput value={q} onChangeText={(t) => setQ(t.slice(0, 30))} placeholder={t("Search a name or meaning")} placeholderTextColor={m.sub}
        style={[styles.input, { color: m.ink, borderColor: m.border, backgroundColor: m.card }]} accessibilityLabel={t("Search names")} autoCorrect={false} />
      {list.slice(0, shown).map(([n, mean]) => <NameRow key={n} n={n} mean={mean} on={saved.includes(n)} m={m} onSave={save} />)}
      {list.length === 0 ? <Text style={[styles.small, { color: m.sub, textAlign: "center" }]}>{tab === "saved" ? t("Tap the heart on a name to save it here.") : t("No name matches.")}</Text> : null}
      <Note m={m}>{t("The Prophet ﷺ said: “The names most beloved to Allah are Abdullah and Abdur-Rahman.” (Muslim 2132)")}</Note>
    </>
  );
}

const NameRow = memo(function NameRow({ n, mean, on, m, onSave }) {
  return (
    <View style={[styles.card, styles.rowCard, { backgroundColor: m.card, borderColor: m.border }]}>
      <View style={styles.flex}>
        <Text style={[styles.itemTitle, { color: m.ink }]}>{n}</Text>
        <Text style={[styles.small, { color: m.sub }]}>{t(mean)}</Text>
      </View>
      <PressableScale onPress={() => onSave(n)} accessibilityLabel={on ? `${t("Remove")} ${n}` : `${t("Save")} ${n}`} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
        <HeartIcon color={m.rose} size={24} inner={on} />
      </PressableScale>
    </View>
  );
});

// ---- Hospital bag -----------------------------------------------------

function Bag({ m }) {
  const { state, update } = useApp();
  const bag = state.mothers.bag || BAG_DEFAULTS;
  const [text, setText] = useState("");
  const [group, setGroup] = useState("Mother");
  const save = (next) => update((s) => setBag(s, next));
  const packed = bag.filter((b) => b.done).length;
  const shown = useShown(1, undefined, 1, 5);
  const groups = ["Mother", "Baby", ...new Set(bag.map((b) => b.group).filter((g) => g !== "Mother" && g !== "Baby"))];
  return (
    <>
      <Card m={m} style={{ gap: 8 }}>
        <Text style={[styles.over, { color: m.rose }]}>{t("Packed")}</Text>
        <Text style={[styles.big, { color: m.ink }]}>{t("{n} of {m}", { n: packed, m: bag.length })}</Text>
        <View style={[styles.bar, { backgroundColor: m.badge }]}>
          <View style={[styles.barFill, { width: `${bag.length ? Math.round((packed / bag.length) * 100) : 0}%`, backgroundColor: m.rose }]} />
        </View>
      </Card>
      {groups.slice(0, shown).map((g) => (
        <Card key={g} m={m} style={{ gap: 2 }}>
          <Text style={[styles.over, { color: m.rose, marginBottom: 4 }]}>{g === "Mother" ? t("For you") : g === "Baby" ? t("For the baby") : t(g)}</Text>
          {bag.filter((b) => b.group === g).map((b) => (
            <View key={b.id} style={[styles.bagRow, { borderBottomColor: m.border }]}>
              <Tick on={b.done} m={m} label={b.custom ? b.text : t(b.text)} onPress={() => save(bag.map((x) => (x.id === b.id ? { ...x, done: !x.done } : x)))} />
              <Text style={[styles.bagText, { color: m.ink }, b.done && { textDecorationLine: "line-through", color: m.sub }]}>{b.custom ? b.text : t(b.text)}</Text>
              {b.custom ? (
                <PressableScale onPress={() => save(bag.filter((x) => x.id !== b.id))} accessibilityLabel={`${t("Remove")} ${b.text}`} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <Text style={[styles.link, { color: m.rose }]}>{t("Remove")}</Text>
                </PressableScale>
              ) : null}
            </View>
          ))}
        </Card>
      ))}
      <Card m={m} style={{ gap: 8 }}>
        <Text style={[styles.over, { color: m.rose }]}>{t("Add your own")}</Text>
        <View style={[styles.segment, { backgroundColor: m.badge }]}>
          {["Mother", "Baby"].map((g) => (
            <PressableScale key={g} onPress={() => setGroup(g)} style={[styles.segBtn, group === g && { backgroundColor: m.rose }]}>
              <Text style={[styles.segText, { color: group === g ? "#FFFFFF" : m.badgeInk }]}>{g === "Mother" ? t("For you") : t("For the baby")}</Text>
            </PressableScale>
          ))}
        </View>
        <TextInput value={text} onChangeText={(t) => setText(t.slice(0, 60))} placeholder={t("e.g. Pillow")} placeholderTextColor={m.sub} maxLength={60}
          style={[styles.input, { color: m.ink, borderColor: m.border, backgroundColor: m.bg }]} accessibilityLabel={t("New item")} />
        <PressableScale
          disabled={!text.trim() || bag.length >= 120}
          onPress={() => {
            save([...bag, { id: `c-${Math.random().toString(36).slice(2, 10)}`, group, text: text.trim(), done: false, custom: true }]);
            setText("");
          }}
          style={[styles.fill, { backgroundColor: m.rose, opacity: text.trim() ? 1 : 0.5 }]}
        >
          <Text style={styles.fillText}>{t("Add to bag")}</Text>
        </PressableScale>
      </Card>
    </>
  );
}

// ---- After birth -------------------------------------------------------

function AfterBirth({ m, navigation, night }) {
  const shown = useShown(3, undefined, 2, AFTER_BIRTH.length);
  return (
    <>
      <RestAfterBirth night={night} navigation={navigation} />
      {AFTER_BIRTH.slice(0, shown).map((a, i) => (
        <Card key={a.title} m={m} style={{ flexDirection: "row", gap: 12 }}>
          <View style={[styles.stepNum, { backgroundColor: m.badge, borderColor: m.rose }]}>
            <Text style={[styles.stepText, { color: m.badgeInk }]}>{i + 1}</Text>
          </View>
          <View style={[styles.flex, { gap: 4 }]}>
            <Text style={[styles.itemTitle, { color: m.ink }]}>{t(a.title)}</Text>
            <Text style={[styles.body, { color: m.sub }]}>{t(a.body)}</Text>
            {a.arabic ? <Text style={[styles.arabic, { color: m.arabic }]}>{a.arabic}</Text> : null}
            {a.meaning ? <Text style={[styles.small, { color: m.sub, fontStyle: "italic" }]}>{t(a.meaning)}</Text> : null}
            <Text style={[styles.ref, { color: m.rose }]}>{refLabel(a.ref)}</Text>
          </View>
        </Card>
      ))}
      <Note m={m}>{t("Ask a scholar you trust about the details of each practice, and follow your doctor's advice for you and your baby.")}</Note>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  title: { fontFamily: fonts.display, fontSize: 26 },
  card: { borderRadius: 22, borderWidth: 1, padding: 16 },
  rowCard: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14 },
  over: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase" },
  big: { fontFamily: fonts.display, fontSize: 26 },
  small: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18 },
  body: { fontFamily: fonts.body, fontSize: 13.5, lineHeight: 20 },
  ref: { fontFamily: fonts.bodySemi, fontSize: 11.5 },
  itemTitle: { fontFamily: fonts.bodySemi, fontSize: 15 },
  arabic: { fontFamily: fonts.quran, fontSize: 19, lineHeight: 48, textAlign: "right", writingDirection: "rtl", marginVertical: 2 },
  note: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 19, borderWidth: 1, borderStyle: "dashed", borderRadius: 16, padding: 14 },
  bar: { height: 8, borderRadius: 4, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 4 },
  tick: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  calm: { alignItems: "center", gap: 12, paddingVertical: 28, minHeight: 300, justifyContent: "center" },
  calmAr: { fontFamily: fonts.quran, fontSize: 26, lineHeight: 65, textAlign: "center", writingDirection: "rtl" },
  calmText: { fontFamily: fonts.display, fontSize: 20, lineHeight: 27, textAlign: "center" },
  calmNav: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  calmBtn: { flex: 1, flexDirection: "row", gap: 7, height: 48, paddingHorizontal: 16, borderRadius: 24, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  nums: { flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "center", alignSelf: "center", maxWidth: 296 },
  num: { width: 40, height: 40, borderRadius: 20, borderWidth: 1.2, alignItems: "center", justifyContent: "center" },
  numText: { fontFamily: fonts.bodyBold, fontSize: 13 },
  letterInput: { minHeight: 140, borderRadius: 14, borderWidth: 1, padding: 12, fontFamily: fonts.body, fontSize: 16, lineHeight: 23 },
  saveSmall: { height: 42, paddingHorizontal: 22 },
  outlineText: { fontFamily: fonts.bodySemi, fontSize: 14 },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  link: { fontFamily: fonts.bodySemi, fontSize: 13 },
  segment: { flexDirection: "row", padding: 4, borderRadius: 16, gap: 4 },
  segBtn: { flex: 1, minHeight: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  segText: { fontFamily: fonts.bodySemi, fontSize: 13, textAlign: "center" },
  input: { height: 46, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, fontFamily: fonts.bodyMedium, fontSize: 16 },
  bagRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 9, borderBottomWidth: 1 },
  bagText: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 14 },
  fill: { height: 48, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  fillText: { fontFamily: fonts.bodyBold, fontSize: 15, color: "#FFFFFF" },
  stepNum: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  stepText: { fontFamily: fonts.display, fontSize: 18 },
});
