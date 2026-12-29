import fs from "fs";
import path from "path";
import { idOf, pagesFor } from "../src/readyList";
import { getOrder, keepOrder, openable, setOrder } from "../src/readyOrder";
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

test("a page is only laid over one that lies before it", () => {
  setOrder([{ key: "Main" }, { key: "a" }, { key: "b" }]);
  expect([openable("b", "a"), openable("a", "b"), getOrder().length]).toEqual([true, false, 3]);
  expect(keys(keepOrder(["m", "a", "b"], [{ key: "m" }, { key: "b" }, { key: "a" }], []))).toEqual(["m", "b", "a"]);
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
