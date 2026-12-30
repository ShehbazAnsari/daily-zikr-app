import fs from "fs";
import path from "path";
import { idOf, pagesFor } from "../src/readyList";
import { keepOrder } from "../src/readyOrder";
import { ADHKAR_SETS } from "../src/data/adhkar";
import { initialState } from "../src/state/logic";
const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const keys = (l) => l.map((r) => r.key);
const at = (day) => ({ state: initialState(), now: new Date(`${day}T10:00:00`) });

test("every page behind a tile is made ready, the tab in front first", () => {
  for (const [tab, first] of [["Home", "Reader"], ["Duas", "Adhkar"], ["Mothers", "MotherTool"]]) expect(pagesFor(tab, at("2026-12-29"))[0][0]).toBe(first);
  const all = pagesFor("Home", at("2026-12-29"));
  const names = new Set(all.map((p) => p[0]));
  const duas = read("src/screens/DuasScreen.js").split("const sections = [")[1].split("];")[0];
  [...duas.matchAll(/navigate\("(\w+)"/g)].forEach((m) => expect(names).toContain(m[1]));
  expect(all.filter((p) => p[0] === "MotherTool").map((p) => p[1].tool)).toEqual([...read("src/screens/MotherToolScreen.js").split("export const TOOLS = {")[1].split("\n};")[0].matchAll(/^ {2}(\w+): \{/gm)].map((m) => m[1]));
  all.filter((p) => p[0] === "Adhkar").forEach((p) => expect(ADHKAR_SETS).toHaveProperty(p[1].set));
  expect(new Set(all.map(([n, p]) => n + idOf(p))).size).toBe(all.length);
  expect(pagesFor("Home", at("2027-01-01")).some((p) => p[1]?.set === "friday")).toBe(true);
});

test("on Android only the few pages opened most wait", () => {
  const names = (l) => new Set(l.map((p) => p[0]));
  const all = new Set(pagesFor("Home", at("2026-12-29")).map(([n, p]) => n + idOf(p)));
  const v = at("2026-12-29");
  for (const tab of ["Home", "Quran", "Tasbeeh", "Duas", "Mothers"]) {
    const l = pagesFor(tab, v, true);
    expect(l).toHaveLength(7);
    l.forEach(([n, p]) => expect(all).toContain(n + idOf(p))); // exactly what a tile opens
  }
  expect(names(pagesFor("Home", v, true))).not.toContain("MotherTool");
  expect(names(pagesFor("Mothers", v, true))).not.toContain("Deeds");
  expect(names(pagesFor("Home", v, true, (n) => n === "MotherTool"))).not.toContain("Deeds"); // nothing is made over again on the way through Home
  expect(pagesFor("Duas", { ...v, now: new Date("2026-12-29T19:00:00") }, true)[0][1].set).toBe("evening");
});

test("opening and closing any page moves none of the others", () => {
  let open = [{ key: "Main" }];
  let waiting = [];
  let order = [];
  const see = () => {
    const l = keys(keepOrder(order, open, waiting));
    const stayed = order.filter((k) => l.includes(k));
    expect(l.filter((k) => stayed.includes(k))).toEqual(stayed);
    expect(l[0]).toBe("Main");
    order = l;
  };
  see();
  let n = 0;
  const make = (name) => { waiting = [...waiting, { key: `${name}-${n++}`, name }]; see(); };
  ["A", "B", "C", "D"].forEach(make);
  for (const name of ["C", "A", "D", "B", "A", "C"]) {
    const it = waiting.find((r) => r.name === name);
    open = [...open, it];
    waiting = waiting.filter((r) => r !== it);
    see();
    open = [...open, { key: `over-${n++}` }]; // a page opened from it, made there and then
    see();
    open = open.slice(0, 1);
    see();
    make(name);
  }
});

test("a page that waits lies in the window, unseen, as a tab does: nothing is drawn after the tap", () => {
  const st = read("src/components/ReadyStack.js");
  expect(st).not.toMatch(/from "@react-navigation\/native-stack"|display: *"none"/);
  expect(st).toContain("new Animated.Value(shown ? 1 : 0)");
  expect(st).toContain("keepOrder(order.current");
  expect(read("navigation/AppNavigator.js")).not.toContain("native-stack");
});

test("a page that is only made ready is not read, not counted and leaves the status bar alone", () => {
  const r = read("src/screens/ReaderScreen.js");
  expect(r.match(/if \(!opened\) return undefined/g)).toHaveLength(2); // the saved page, the reading time
  expect(r).toContain("if (!openedRef.current) return;");
  for (const f of fs.readdirSync(path.join(__dirname, "../src/screens"))) {
    if (/^(Home|Quran|Tasbeeh|Duas|Mothers|Mushaf)Screen|homeLayout/.test(f)) continue;
    expect([f, read(`src/screens/${f}`).includes("<StatusBar")]).toEqual([f, false]);
  }
  expect(read("src/screens/PrayerScreen.js")).toContain("useOnOpen(() => () => update(");
});

test("on Android whether a page is seen is said by React itself, never by a movement that can be forgotten", () => {
  for (const f of ["TabPages", "ReadyStack"]) {
    const s = read(`src/components/${f}.js`);
    expect(s).toContain("solid ? styles.unseen : styles.away");
    expect(s).toContain("unseen: { opacity: 0 }");
    expect(s).toContain("<AndroidFace look={look}>");
  }
  expect(read("src/components/androidFace.js")).not.toContain("useNativeDriver");
  expect(read("src/components/PressableStill.js")).toContain("ANDROID ? OnAndroid : Still");
  expect(read("src/components/ReadyStack.js")).toContain("<LayoutAnimationConfig skipExiting>"); // the Quran's bars fade out by themselves
});
