// Progress is the pages really read, not the place you jumped to.
import fs from "fs";
import { READ_PAGES, addRead, cleanRead, countRead, dropRead, hasRead, paraPages, paraPart, readProgress, surahPages, surahPart, turnedOn } from "../src/quranRead";
import { JUZ_START, MUSHAF_TOTAL, surahsOn } from "../src/data/mushaf";
import { countKhatam, initialState, keepSitting, markPagesRead, openQuranPage, resetQuran, sanitize, unreadPages } from "../src/state/logic";

const D = "2026-12-23";
const open = (s, n) => openQuranPage(s, JUZ_START[n - 1], MUSHAF_TOTAL, D);

describe("how much is read", () => {
  it("opening para 15, or para 30, is no progress at all", () => {
    let s = open(open(initialState(D), 15), 30);
    expect(s.quran.page).toBe(JUZ_START[29]);
    expect(readProgress(s.quran.read)).toMatchObject({ done: 0, percent: 0, complete: false });
    s = markPagesRead(s, JUZ_START[29]);
    const p = readProgress(s.quran.read);
    expect(p.done).toBe(1);
    expect(p.percent).toBe(0.1);
    expect(p.paras.filter((x) => x > 0)).toHaveLength(1);
  });
  it("three pages of para 15 count as three, there and nowhere else", () => {
    const a = JUZ_START[14];
    const r = [a, a + 1, a + 2].reduce((x, p) => addRead(x, p), []);
    expect(r).toEqual([[a, a + 2]]);
    expect(paraPart(r, 15)).toMatchObject({ done: 3, of: JUZ_START[15] - a });
    expect(paraPart(r, 14).done).toBe(0);
    expect(paraPart(r, 16).done).toBe(0);
  });
  it("a page read twice counts once", () => expect(countRead(addRead(addRead([], 50), 50))).toBe(1));
  it("the thirty paras are the whole Quran, once each", () => {
    let r = [];
    for (let n = 1; n <= 30; n++) r = addRead(r, ...paraPages(n));
    expect(countRead(r)).toBe(READ_PAGES);
    expect(readProgress(r)).toMatchObject({ percent: 100, complete: true });
    expect(Array.from({ length: 30 }, (_, i) => paraPages(i + 1)).reduce((n, [a, b]) => n + b - a + 1, 0)).toBe(READ_PAGES);
    // one page short is never 100
    expect(readProgress(dropRead(r, 400, 400))).toMatchObject({ percent: 99, complete: false });
  });
  it("a surah's pages are the pages it is on", () => {
    for (let n = 1; n <= 114; n++) {
      const [a, b] = surahPages(n);
      const on = Array.from({ length: MUSHAF_TOTAL }, (_, i) => i).filter((i) => surahsOn(i).includes(n));
      expect([n, a, b]).toEqual([n, on[0], on[on.length - 1]]);
    }
  });
  it("the same as counting every page by hand, over 3000 random steps", () => {
    let r = [];
    const by = new Set();
    let x = 7;
    const rnd = (n) => (x = (x * 48271) % 2147483647) % n;
    for (let i = 0; i < 3000; i++) {
      const a = 2 + rnd(847);
      const b = Math.min(848, a + rnd(30));
      const add = rnd(3) > 0;
      r = add ? addRead(r, a, b) : dropRead(r, a, b);
      for (let p = a; p <= b; p++) add ? by.add(p) : by.delete(p);
    }
    expect(countRead(r)).toBe(by.size);
    for (let p = 0; p < 849; p++) expect(hasRead(r, p)).toBe(by.has(p));
    expect(cleanRead(r)).toEqual(r);
  });
  it("swiping on counts the page left, however quickly; back or a jump does not", () => {
    expect(turnedOn(10, 11)).toBe(true);
    expect(turnedOn(10, 9)).toBe(false);
    expect(turnedOn(10, 10)).toBe(false);
    expect(turnedOn(10, 300)).toBe(false);
    expect(fs.readFileSync("src/screens/MushafScreen.js", "utf8")).toContain("seen.current = [was, false]; // a jump");
  });
});

describe("back to 0", () => {
  const s0 = markPagesRead(markPagesRead(open(initialState(D), 3), ...paraPages(1)), ...paraPages(15));
  it("one para, and the others stay", () => {
    const s = unreadPages(s0, ...paraPages(15));
    expect(paraPart(s.quran.read, 15).done).toBe(0);
    expect(paraPart(s.quran.read, 1).share).toBe(1);
  });
  it("one surah", () => {
    const s = unreadPages(s0, ...surahPages(1));
    expect(surahPart(s.quran.read, 1).done).toBe(0);
    expect(countRead(s.quran.read)).toBeGreaterThan(0);
  });
  it("the whole Quran: pages, place and recent list; the single surahs are not touched", () => {
    const s = resetQuran({ ...keepSitting(s0, 5, 60, 62), pages: { ...s0.pages, yaseen: 4 } });
    expect(s.quran).toMatchObject({ read: [], page: 0, history: [] });
    expect(s.lastRead.page).toBe(0);
    expect(s.pages.yaseen).toBe(4);
  });
  it("starting again after finishing keeps the number of times", () => {
    const s = countKhatam(markPagesRead(s0, 2, 848));
    expect(s.quran).toMatchObject({ khatams: 1, read: [] });
  });
});

describe("recently read", () => {
  it("one sitting is one line, however many pages, and keeps its name", () => {
    let s = initialState(D);
    for (let p = 364; p < 370; p++) s = keepSitting(s, 1000, 364, p);
    expect(s.quran.history).toEqual([{ from: 364, to: 369, at: 1000 }]);
    expect(keepSitting(s, 1000, 364, 369)).toBe(s); // nothing changed: nothing is drawn again
    s = keepSitting(s, 2000, 369, 371); // carried on later: the old line gives way
    expect(s.quran.history).toEqual([{ from: 369, to: 371, at: 2000 }]);
    [10, 100, 200, 300, 500, 600].forEach((p, i) => { s = keepSitting(s, 3000 + i, p, p + 1); });
    expect(s.quran.history).toHaveLength(5);
    expect(s.quran.history[0].from).toBe(600);
  });
  it("is written while reading, so nothing moves on coming back", () => {
    const m = fs.readFileSync("src/screens/MushafScreen.js", "utf8");
    expect(m).toContain("return keepSitting(openQuranPage(s, cur), at, a, cur);");
    expect(fs.readFileSync("src/components/QuranContinue.js", "utf8")).toContain("key={h.at}");
    expect(fs.readFileSync("src/state/AppState.js", "utf8")).toContain("near = false");
  });
});

describe("saved data", () => {
  const load = (quran) => sanitize({ ...initialState(D), quran }, D).quran.read;
  it("survives a reload, and broken lists are made safe", () => {
    expect(load({ read: [[2, 9], [40, 41]] })).toEqual([[2, 9], [40, 41]]);
    expect(load({ read: [[40, 41], [9, 2], "x", [0, 5], [6, 7], [800, 99999], [1.5, 3], null] })).toEqual([[2, 7], [40, 41], [800, 848]]);
    expect(load({ read: "all" })).toEqual([]);
  });
  it("an older save keeps what was read in order from the start, never a jump", () => {
    expect(load({ page: 819, far: 12 })).toEqual([[2, 12]]);
    expect(load({ page: 819, far: 0 })).toEqual([]);
  });
});

describe("finding a surah as people write it", () => {
  const { findSurahs } = require("../src/surahSearch");
  const first = (q) => (findSurahs(q)[0] || {}).n;
  it("common spellings, Arabic and Urdu letters, numbers and meanings", () => {
    const want = { yaseen: 36, yasin: 36, "surah yaseen": 36, "Ya Sin": 36, rehman: 55, rahman: 55, mulk: 67, waqia: 56, waqiah: 56, kahf: 18, "al kahf": 18, muzammil: 73, baqarah: 2, fatiha: 1, ikhlas: 112, "یس": 36, "الكهف": 18, "سورۃ الرحمن": 55, "67": 67, cave: 18 };
    for (const [q, n] of Object.entries(want)) expect([q, first(q)]).toEqual([q, n]);
    expect(findSurahs("zzz")).toEqual([]);
    expect(findSurahs("  ")).toHaveLength(114);
    findSurahs("al").forEach((x, i, all) => expect(all.indexOf(x)).toBe(i));
  });
});
