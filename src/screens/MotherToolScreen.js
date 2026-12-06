import React, { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as Haptics from "expo-haptics";
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring } from "react-native-reanimated";
import { useApp } from "../state/AppState";
import { clearContractions, kick, setBag, stopKicks, toggleContraction, toggleName, togglePractice } from "../state/logic";
import { AFTER_BIRTH, BAG_DEFAULTS, BOY_NAMES, FASTING_NOTE, GIRL_NAMES, PRACTICES } from "../data/mothers";
import { fonts } from "../theme/fonts";
import { PetalPattern } from "../components/Pattern";
import PressableScale from "../components/PressableScale";
import { BackIcon, CheckIcon, HeartIcon } from "../components/Icons";

export const TOOLS = {
  practices: { title: "Daily practices", arabic: "اَعْمَالٌ يَوْمِيَّةٌ", sub: "Duas and good deeds, ticked off each day" },
  kicks: { title: "Kick counter", arabic: "حَرَكَاتُ الْجَنِيْنِ", sub: "Count your baby's movements" },
  contractions: { title: "Contraction timer", arabic: "تَوْقِيْتُ الطَّلْقِ", sub: "How long, and how far apart" },
  names: { title: "Baby names", arabic: "اَسْمَاءٌ حَسَنَةٌ", sub: "Names with beautiful meanings" },
  bag: { title: "Hospital bag", arabic: "حَقِيْبَةُ الْوِلَادَةِ", sub: "Pack ahead, tick as you go" },
  after: { title: "After the birth", arabic: "سُنَنُ الْمَوْلُوْدِ", sub: "Sunnah for the newborn" },
};

const now = () => Date.now();
const mmss = (ms) => {
  const s = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(s / 60);
  return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}:${String(s % 60).padStart(2, "0")}`;
};
const clock = (t) => new Date(t).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
const dayLabel = (t) => new Date(t).toLocaleDateString([], { day: "numeric", month: "short" });

export default function MotherToolScreen({ route, navigation }) {
  const { mother: m } = useApp();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const w = Math.min(width, 560);
  const tool = TOOLS[route.params?.tool] ? route.params.tool : "practices";
  const t = TOOLS[tool];
  const Body = { practices: Practices, kicks: Kicks, contractions: Contractions, names: Names, bag: Bag, after: AfterBirth }[tool];

  return (
    <View style={[styles.flex, { backgroundColor: m.bg }]}>
      <StatusBar style={m.statusBar} />
      <PetalPattern color={m.rose} />
      <View style={[styles.header, { paddingTop: insets.top + 8, width: w, alignSelf: "center" }]}>
        <PressableScale onPress={() => navigation.goBack()} accessibilityLabel="Back" style={[styles.round, { backgroundColor: m.card, borderColor: m.border }]}>
          <BackIcon color={m.ink} />
        </PressableScale>
        <View style={styles.flex}>
          <Text style={[styles.title, { color: m.ink }]} accessibilityRole="header" numberOfLines={1}>{t.title}</Text>
          <Text style={[styles.small, { color: m.sub }]} numberOfLines={1}>{t.sub}</Text>
        </View>
        <Text style={[styles.titleAr, { color: m.rose }]}>{t.arabic}</Text>
      </View>
      <ScrollView contentContainerStyle={{ alignItems: "center", paddingBottom: insets.bottom + 40 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={{ width: w, paddingHorizontal: 18, gap: 12 }}>
          <Body m={m} navigation={navigation} />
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
  const done = state.mothers.practices.date === state.today.date ? state.mothers.practices.done : {};
  const count = PRACTICES.filter((p) => done[p.id]).length;
  return (
    <>
      <Card m={m} style={{ gap: 8 }}>
        <Text style={[styles.over, { color: m.rose }]}>Today</Text>
        <Text style={[styles.big, { color: m.ink }]}>{count} of {PRACTICES.length} done</Text>
        <View style={[styles.bar, { backgroundColor: m.badge }]}>
          <View style={[styles.barFill, { width: `${Math.round((count / PRACTICES.length) * 100)}%`, backgroundColor: m.rose }]} />
        </View>
        <Text style={[styles.small, { color: m.sub }]}>The list starts fresh every morning. Do what you can: Allah sees the effort.</Text>
      </Card>
      {PRACTICES.map((p) => (
        <PressableScale key={p.id} haptic onPress={() => update((s) => togglePractice(s, p.id))} accessibilityLabel={`${p.title}. ${done[p.id] ? "Done" : "Not done"}`}
          style={[styles.card, styles.rowCard, { backgroundColor: m.card, borderColor: done[p.id] ? m.rose : m.border }]}>
          <Tick on={!!done[p.id]} m={m} onPress={() => update((s) => togglePractice(s, p.id))} label={p.title} />
          <View style={styles.flex}>
            <Text style={[styles.itemTitle, { color: m.ink }]}>{p.title}</Text>
            {p.arabic ? <Text style={[styles.arabic, { color: m.arabic }]}>{p.arabic}</Text> : null}
            <Text style={[styles.small, { color: m.sub }]}>{p.meaning}{p.ref ? ` (${p.ref})` : ""}</Text>
          </View>
        </PressableScale>
      ))}
      <Note m={m}>{FASTING_NOTE}</Note>
    </>
  );
}

// ---- Kick counter -----------------------------------------------------

function useTicker(active) {
  const [, setT] = useState(0);
  useEffect(() => {
    if (!active) return undefined;
    const id = setInterval(() => setT((x) => x + 1), 1000);
    return () => clearInterval(id);
  }, [active]);
}

function BigButton({ m, label, sub, onPress, active }) {
  const s = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <Animated.View style={[{ alignSelf: "center" }, style]}>
      <PressableScale
        haptic={false}
        onPress={() => {
          s.value = withSequence(withSpring(0.92, { damping: 8, stiffness: 400 }), withSpring(1));
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
          onPress();
        }}
        accessibilityLabel={label}
        style={[styles.bigBtn, { backgroundColor: active ? m.rose : m.card, borderColor: m.rose }]}
      >
        <HeartIcon color={active ? "#FFFFFF" : m.rose} size={34} inner />
        <Text style={[styles.bigBtnText, { color: active ? "#FFFFFF" : m.ink }]}>{label}</Text>
        {sub ? <Text style={[styles.small, { color: active ? "#FFF2F4" : m.sub, textAlign: "center" }]}>{sub}</Text> : null}
      </PressableScale>
    </Animated.View>
  );
}

function Kicks({ m }) {
  const { state, update } = useApp();
  const list = state.mothers.kicks;
  const open = list[0] && list[0].end === null ? list[0] : null;
  useTicker(!!open);
  return (
    <>
      <Card m={m} style={{ alignItems: "center", gap: 6 }}>
        <Text style={[styles.over, { color: m.rose }]}>{open ? "Counting" : "Ready"}</Text>
        <Text style={[styles.huge, { color: m.ink }]}>{open ? open.count : 0}</Text>
        <Text style={[styles.small, { color: m.sub }]}>{open ? `movements in ${mmss(now() - open.start)}` : "Tap the heart each time you feel a movement"}</Text>
      </Card>
      <BigButton m={m} active={!!open} label={open ? "Movement felt" : "Start counting"} sub={open ? "Tap for each kick, roll or swish" : null} onPress={() => update((s) => kick(s))} />
      {open ? (
        <PressableScale onPress={() => update((s) => stopKicks(s))} style={[styles.outline, { borderColor: m.rose }]}>
          <Text style={[styles.outlineText, { color: m.ink }]}>Finish this session</Text>
        </PressableScale>
      ) : null}
      <Note m={m}>
        Many doctors suggest counting at the same time each day, when your baby is usually active, until you feel 10 movements. If your baby is moving less than usual, contact your doctor or maternity unit straight away. Do not wait.
      </Note>
      {list.filter((k) => k.end !== null).length > 0 ? (
        <Card m={m} style={{ gap: 4 }}>
          <Text style={[styles.over, { color: m.rose }]}>Past sessions</Text>
          {list.filter((k) => k.end !== null).slice(0, 10).map((k) => (
            <View key={k.start} style={[styles.histRow, { borderBottomColor: m.border }]}>
              <Text style={[styles.histMain, { color: m.ink }]}>{k.count} movements</Text>
              <Text style={[styles.small, { color: m.sub }]}>{mmss(k.end - k.start)} · {dayLabel(k.start)}, {clock(k.start)}</Text>
            </View>
          ))}
        </Card>
      ) : null}
    </>
  );
}

// ---- Contraction timer -----------------------------------------------

function Contractions({ m }) {
  const { state, update } = useApp();
  const list = state.mothers.contractions;
  const last = list[list.length - 1];
  const running = last && last.end === null;
  useTicker(true);
  const rows = list
    .map((c, i) => ({ ...c, gap: i > 0 ? c.start - list[i - 1].start : null }))
    .reverse();
  const recent = rows.filter((r) => r.end !== null).slice(0, 3);
  const avgLen = recent.length ? recent.reduce((n, r) => n + (r.end - r.start), 0) / recent.length : null;
  const gaps = recent.filter((r) => r.gap !== null);
  const avgGap = gaps.length ? gaps.reduce((n, r) => n + r.gap, 0) / gaps.length : null;
  return (
    <>
      <Card m={m} style={{ alignItems: "center", gap: 6 }}>
        <Text style={[styles.over, { color: m.rose }]}>{running ? "Contraction" : last ? "Since the last one started" : "Ready"}</Text>
        <Text style={[styles.huge, { color: m.ink }]}>{running ? mmss(now() - last.start) : last ? mmss(now() - last.start) : "0:00"}</Text>
        {avgLen !== null ? (
          <Text style={[styles.small, { color: m.sub }]}>
            Last {recent.length}: about {mmss(avgLen)} long{avgGap !== null ? `, every ${mmss(avgGap)}` : ""}
          </Text>
        ) : null}
      </Card>
      <BigButton m={m} active={!!running} label={running ? "Contraction ended" : "Contraction started"} onPress={() => update((s) => toggleContraction(s))} />
      <Note m={m}>
        Follow what your doctor or midwife told you about when to come in. Go straight away if your waters break, you are bleeding, the baby moves less, or you are worried. Recite and make dua between contractions: “Hasbiyallahu wa ni'mal wakil”.
      </Note>
      {rows.length > 0 ? (
        <Card m={m} style={{ gap: 4 }}>
          <View style={styles.rowBetween}>
            <Text style={[styles.over, { color: m.rose }]}>This session</Text>
            <PressableScale onPress={() => update((s) => clearContractions(s))} accessibilityLabel="Clear all contractions">
              <Text style={[styles.link, { color: m.rose }]}>Clear</Text>
            </PressableScale>
          </View>
          {rows.slice(0, 20).map((r) => (
            <View key={r.start} style={[styles.histRow, { borderBottomColor: m.border }]}>
              <Text style={[styles.histMain, { color: m.ink }]}>{r.end ? `${mmss(r.end - r.start)} long` : "In progress"}</Text>
              <Text style={[styles.small, { color: m.sub }]}>{clock(r.start)}{r.gap !== null ? ` · ${mmss(r.gap)} after the one before` : ""}</Text>
            </View>
          ))}
        </Card>
      ) : null}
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
  const query = q.trim().toLowerCase();
  const list = all
    .filter(([n, , g]) => (tab === "saved" ? saved.includes(n) : g === (tab === "boys" ? "boy" : "girl")))
    .filter(([n, mean]) => !query || n.toLowerCase().includes(query) || mean.toLowerCase().includes(query));
  return (
    <>
      <View style={[styles.segment, { backgroundColor: m.badge }]}>
        {[["girls", "Girls"], ["boys", "Boys"], ["saved", `Saved${saved.length ? ` (${saved.length})` : ""}`]].map(([k, label]) => (
          <PressableScale key={k} onPress={() => setTab(k)} accessibilityRole="tab" accessibilityState={{ selected: tab === k }}
            style={[styles.segBtn, tab === k && { backgroundColor: m.rose }]}>
            <Text style={[styles.segText, { color: tab === k ? "#FFFFFF" : m.badgeInk }]}>{label}</Text>
          </PressableScale>
        ))}
      </View>
      <TextInput value={q} onChangeText={(t) => setQ(t.slice(0, 30))} placeholder="Search a name or meaning" placeholderTextColor={m.sub}
        style={[styles.input, { color: m.ink, borderColor: m.border, backgroundColor: m.card }]} accessibilityLabel="Search names" autoCorrect={false} />
      {list.map(([n, mean]) => {
        const on = saved.includes(n);
        return (
          <View key={n} style={[styles.card, styles.rowCard, { backgroundColor: m.card, borderColor: m.border }]}>
            <View style={styles.flex}>
              <Text style={[styles.itemTitle, { color: m.ink }]}>{n}</Text>
              <Text style={[styles.small, { color: m.sub }]}>{mean}</Text>
            </View>
            <PressableScale onPress={() => update((s) => toggleName(s, n))} accessibilityLabel={on ? `Remove ${n} from saved` : `Save ${n}`} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <HeartIcon color={m.rose} size={24} inner={on} />
            </PressableScale>
          </View>
        );
      })}
      {list.length === 0 ? <Text style={[styles.small, { color: m.sub, textAlign: "center" }]}>{tab === "saved" ? "Tap the heart on a name to save it here." : "No name matches."}</Text> : null}
      <Note m={m}>The Prophet ﷺ said: “The names most beloved to Allah are Abdullah and Abdur-Rahman.” (Muslim 2132)</Note>
    </>
  );
}

// ---- Hospital bag -----------------------------------------------------

function Bag({ m }) {
  const { state, update } = useApp();
  const bag = state.mothers.bag || BAG_DEFAULTS;
  const [text, setText] = useState("");
  const [group, setGroup] = useState("Mother");
  const save = (next) => update((s) => setBag(s, next));
  const packed = bag.filter((b) => b.done).length;
  const groups = ["Mother", "Baby", ...new Set(bag.map((b) => b.group).filter((g) => g !== "Mother" && g !== "Baby"))];
  return (
    <>
      <Card m={m} style={{ gap: 8 }}>
        <Text style={[styles.over, { color: m.rose }]}>Packed</Text>
        <Text style={[styles.big, { color: m.ink }]}>{packed} of {bag.length}</Text>
        <View style={[styles.bar, { backgroundColor: m.badge }]}>
          <View style={[styles.barFill, { width: `${bag.length ? Math.round((packed / bag.length) * 100) : 0}%`, backgroundColor: m.rose }]} />
        </View>
      </Card>
      {groups.map((g) => (
        <Card key={g} m={m} style={{ gap: 2 }}>
          <Text style={[styles.over, { color: m.rose, marginBottom: 4 }]}>For {g === "Mother" ? "you" : g === "Baby" ? "the baby" : g}</Text>
          {bag.filter((b) => b.group === g).map((b) => (
            <View key={b.id} style={[styles.bagRow, { borderBottomColor: m.border }]}>
              <Tick on={b.done} m={m} label={b.text} onPress={() => save(bag.map((x) => (x.id === b.id ? { ...x, done: !x.done } : x)))} />
              <Text style={[styles.bagText, { color: m.ink }, b.done && { textDecorationLine: "line-through", color: m.sub }]}>{b.text}</Text>
              {b.custom ? (
                <PressableScale onPress={() => save(bag.filter((x) => x.id !== b.id))} accessibilityLabel={`Remove ${b.text}`} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <Text style={[styles.link, { color: m.rose }]}>Remove</Text>
                </PressableScale>
              ) : null}
            </View>
          ))}
        </Card>
      ))}
      <Card m={m} style={{ gap: 8 }}>
        <Text style={[styles.over, { color: m.rose }]}>Add your own</Text>
        <View style={[styles.segment, { backgroundColor: m.badge }]}>
          {["Mother", "Baby"].map((g) => (
            <PressableScale key={g} onPress={() => setGroup(g)} style={[styles.segBtn, group === g && { backgroundColor: m.rose }]}>
              <Text style={[styles.segText, { color: group === g ? "#FFFFFF" : m.badgeInk }]}>{g === "Mother" ? "For you" : "For the baby"}</Text>
            </PressableScale>
          ))}
        </View>
        <TextInput value={text} onChangeText={(t) => setText(t.slice(0, 60))} placeholder="e.g. Pillow" placeholderTextColor={m.sub} maxLength={60}
          style={[styles.input, { color: m.ink, borderColor: m.border, backgroundColor: m.bg }]} accessibilityLabel="New item" />
        <PressableScale
          disabled={!text.trim() || bag.length >= 120}
          onPress={() => {
            save([...bag, { id: `c-${Math.random().toString(36).slice(2, 10)}`, group, text: text.trim(), done: false, custom: true }]);
            setText("");
          }}
          style={[styles.fill, { backgroundColor: m.rose, opacity: text.trim() ? 1 : 0.5 }]}
        >
          <Text style={styles.fillText}>Add to bag</Text>
        </PressableScale>
      </Card>
    </>
  );
}

// ---- After birth -------------------------------------------------------

function AfterBirth({ m }) {
  return (
    <>
      {AFTER_BIRTH.map((a, i) => (
        <Card key={a.title} m={m} style={{ flexDirection: "row", gap: 12 }}>
          <View style={[styles.stepNum, { backgroundColor: m.badge, borderColor: m.rose }]}>
            <Text style={[styles.stepText, { color: m.badgeInk }]}>{i + 1}</Text>
          </View>
          <View style={[styles.flex, { gap: 4 }]}>
            <Text style={[styles.itemTitle, { color: m.ink }]}>{a.title}</Text>
            <Text style={[styles.body, { color: m.sub }]}>{a.body}</Text>
            {a.arabic ? <Text style={[styles.arabic, { color: m.arabic }]}>{a.arabic}</Text> : null}
            {a.meaning ? <Text style={[styles.small, { color: m.sub, fontStyle: "italic" }]}>{a.meaning}</Text> : null}
            <Text style={[styles.ref, { color: m.rose }]}>{a.ref}</Text>
          </View>
        </Card>
      ))}
      <Note m={m}>Ask a scholar you trust about the details of each practice, and follow your doctor's advice for you and your baby.</Note>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingBottom: 12 },
  round: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  title: { fontFamily: fonts.display, fontSize: 26 },
  titleAr: { fontFamily: fonts.quran, fontSize: 17, lineHeight: 34 },
  card: { borderRadius: 22, borderWidth: 1, padding: 16 },
  rowCard: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14 },
  over: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase" },
  big: { fontFamily: fonts.display, fontSize: 26 },
  huge: { fontFamily: fonts.display, fontSize: 56, lineHeight: 62 },
  small: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18 },
  body: { fontFamily: fonts.body, fontSize: 13.5, lineHeight: 20 },
  ref: { fontFamily: fonts.bodySemi, fontSize: 11.5 },
  itemTitle: { fontFamily: fonts.bodySemi, fontSize: 15 },
  arabic: { fontFamily: fonts.quran, fontSize: 19, lineHeight: 40, textAlign: "right", writingDirection: "rtl", marginVertical: 2 },
  note: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 19, borderWidth: 1, borderStyle: "dashed", borderRadius: 16, padding: 14 },
  bar: { height: 8, borderRadius: 4, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 4 },
  tick: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  bigBtn: { width: 200, height: 200, borderRadius: 100, borderWidth: 2, alignItems: "center", justifyContent: "center", gap: 6, padding: 18 },
  bigBtnText: { fontFamily: fonts.display, fontSize: 22, textAlign: "center" },
  outline: { height: 48, borderRadius: 16, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  outlineText: { fontFamily: fonts.bodySemi, fontSize: 14 },
  histRow: { paddingVertical: 8, borderBottomWidth: 1 },
  histMain: { fontFamily: fonts.bodySemi, fontSize: 14 },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  link: { fontFamily: fonts.bodySemi, fontSize: 13 },
  segment: { flexDirection: "row", padding: 4, borderRadius: 16, gap: 4 },
  segBtn: { flex: 1, minHeight: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  segText: { fontFamily: fonts.bodySemi, fontSize: 13 },
  input: { height: 46, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, fontFamily: fonts.bodyMedium, fontSize: 14 },
  bagRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 9, borderBottomWidth: 1 },
  bagText: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 14 },
  fill: { height: 48, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  fillText: { fontFamily: fonts.bodyBold, fontSize: 15, color: "#FFFFFF" },
  stepNum: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  stepText: { fontFamily: fonts.display, fontSize: 18 },
});
