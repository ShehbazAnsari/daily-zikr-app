import { JUZ, SURAH_LIST } from "../src/data/quran";
import {
  addReading,
  countKhatam,
  initialState,
  isBookmarked,
  markActive,
  openQuranPage,
  sanitize,
  setMark,
  setPrayed,
  streakFreezesLeft,
  toggleBookmark,
  visiblePrayStreak,
  visibleStreak,
} from "../src/state/logic";
import { toHijri } from "../src/hijri";

const D1 = "2026-12-06";

describe("Quran index", () => {
  it("lists every surah and juz", () => {
    expect(SURAH_LIST).toHaveLength(114);
    expect(SURAH_LIST.reduce((n, s) => n + s.ayahs, 0)).toBe(6236);
    expect(JUZ).toHaveLength(30);
    expect(JUZ[29]).toMatchObject({ surah: 78, ayah: 1 });
  });
});

describe("full Quran reading", () => {
  it("keeps its own place, marks and bookmarks", () => {
    let s = openQuranPage(initialState(D1), 300, 610, D1);
    expect(s.lastRead).toEqual({ kind: "quran", surah: null, page: 300 });
    expect(s.quran.page).toBe(300);
    expect(s.pages.yaseen).toBe(0);
    s = setMark(s, 2, 255);
    expect(s.quran.mark).toEqual({ surah: 2, ayah: 255 });
    expect(setMark(s, 999, 1)).toBe(s);
    s = toggleBookmark(s, 2, 255, 41);
    expect(isBookmarked(s, 2, 255)).toBe(true);
    expect(s.quran.bookmarks[0].page).toBe(41);
    s = toggleBookmark(s, 2, 255);
    expect(isBookmarked(s, 2, 255)).toBe(false);
    s = countKhatam(s);
    expect(s.quran).toMatchObject({ khatams: 1, page: 0 });
  });

  it("checks saved Quran data", () => {
    const s = sanitize({ ...initialState(D1), quran: { page: 99999, mark: { surah: 0, ayah: 1 }, bookmarks: [{ surah: 2, ayah: 5, page: 3 }, { surah: "a" }, { surah: 2, ayah: 5 }], khatams: -1 } }, D1);
    expect(s.quran).toEqual({ page: 0, far: 0, mark: null, bookmarks: [{ surah: 2, ayah: 5, page: 3 }], khatams: 0, history: [], read: [] });
  });
});

describe("habits", () => {
  it("adds reading time and hasanat once per page a day", () => {
    let s = addReading(initialState(D1), 30, 5, 2000, D1);
    s = addReading(s, 30, 5, 2000, D1);
    expect(s.habit).toMatchObject({ seconds: 60, hasanat: 2000, pages: [5] });
    expect(s.hasanatTotal).toBe(2000);
    s = addReading(s, 10, null, 0, "2026-12-07");
    expect(s.habit).toMatchObject({ date: "2026-12-07", seconds: 10, hasanat: 0 });
    expect(s.hasanatTotal).toBe(2000);
  });

  it("forgives two missed days a month", () => {
    let s = markActive(initialState(D1), "2026-12-01");
    s = markActive(s, "2026-12-03");
    s = markActive(s, "2026-12-05");
    expect(s.streak.count).toBe(3);
    expect(streakFreezesLeft(s, "2026-12-05")).toBe(0);
    expect(visibleStreak(s, "2026-12-07")).toBe(0);
    s = markActive(s, "2026-12-07");
    expect(s.streak.count).toBe(1);
  });

  it("tracks the five prayers and the prayer streak", () => {
    let s = initialState(D1);
    for (let i = 0; i < 5; i++) s = setPrayed(s, i, true, D1);
    expect(s.prayStreak).toEqual({ count: 1, lastDate: D1 });
    s = setPrayed(s, 2, false, D1);
    expect(visiblePrayStreak(s, D1)).toBe(0);
    expect(setPrayed(s, 9, true, D1)).toBe(s);
  });
});

describe("hijri date", () => {
  it("matches known dates within a day", () => {
    const r = toHijri(new Date(2026, 1, 19)); // 1 Ramadan 1447 in Saudi Arabia was 18 Feb 2026
    expect(r.year).toBe(1447);
    expect(r.month === 9 ? r.day : 0).toBeGreaterThanOrEqual(1);
    expect(r.month === 9 ? r.day : 99).toBeLessThanOrEqual(2);
    const e = toHijri(new Date(2026, 2, 20)); // Eid al-Fitr 1447: 20 Mar 2026
    expect([e.month, e.day <= 2]).toEqual([10, true]);
    expect(toHijri(new Date(2026, 1, 19), 1).day).toBe(r.day + 1);
  });
});

import { addOwedFasts, makeUpFast, setFast, setTextScale, toggleJuz } from "../src/state/logic";
import { DAILY, DAILY_RAMADAN, dailyItem, dailyWords } from "../src/data/daily";
import { setMoonCountry } from "../src/hijri";
import { LANG_CODES } from "../src/i18n/langs";
import { setLang, t } from "../src/i18n";
import { ADHKAR, ADHKAR_SETS } from "../src/data/adhkar";

describe("Ramadan", () => {
  it("marks fasts and counts what is owed", () => {
    let s = setFast(initialState(D1), 1448, 1, "f");
    s = setFast(s, 1448, 2, "m");
    s = setFast(s, 1448, 3, "e");
    expect(s.fasts[1448].slice(0, 4)).toEqual(["f", "m", "e", ""]);
    expect(s.qaza.owed).toBe(2);
    s = setFast(s, 1448, 2, "");
    expect(s.qaza.owed).toBe(1);
    s = makeUpFast(s, 5);
    expect(s.qaza.done).toBe(1);
    s = addOwedFasts(s, -5);
    expect(s.qaza.owed).toBe(1);
    expect(setFast(s, 1448, 31, "f")).toBe(s);
    s = toggleJuz(s, 1448, 30);
    expect(s.khatam[1448][29]).toBe(30);
    const back = sanitize({ ...s, fasts: { ...s.fasts, 99: ["f"], "1447": Array(30).fill("x") } }, D1);
    expect(back.fasts["1447"].every((v) => v === "")).toBe(true);
    expect(back.fasts[99]).toBeUndefined();
  });
});

describe("daily content", () => {
  it("the ayah of the day is always from the Quran, never a hadith, and none comes twice", () => {
    expect(DAILY).toHaveLength(72);
    DAILY.forEach((d) => {
      expect(d.ayah).toBeLessThanOrEqual(SURAH_LIST[d.surah - 1].ayahs);
      expect(d.ref).toMatch(/^[A-Z][A-Za-z' -]+ \d+:\d+$/);
    });
    expect(new Set(DAILY.map((d) => d.meaning)).size).toBe(72);
  });
  it("Ramadan has its own thirty, one a day, in its days only", () => {
    expect(DAILY_RAMADAN).toHaveLength(30);
    expect(new Set([...DAILY, ...DAILY_RAMADAN].map((d) => d.meaning)).size).toBe(102);
    DAILY_RAMADAN.forEach((d) => expect(d.ayah).toBeLessThanOrEqual(SURAH_LIST[d.surah - 1].ayahs));
    const lengths = new Set();
    for (const country of ["IN", "SA"]) {
      setMoonCountry(country);
      let run = 0;
      for (let i = 0; i < 366 * 10; i++) { // ten years, day by day
        const at = new Date(2026, 6, 1 + i, 23, 59, 59);
        const h = toHijri(at);
        const d = dailyItem(at);
        expect(dailyItem(new Date(2026, 6, 1 + i, 0, 0, 1))).toBe(d); // one a day, from midnight to midnight
        if (h.month === 9) { run += 1; expect(d).toBe(DAILY_RAMADAN[h.day - 1]); expect(run).toBe(h.day); }
        else { if (run) lengths.add(run); run = 0; expect(DAILY).toContain(d); }
      }
    }
    setMoonCountry(undefined);
    expect([...lengths].sort()).toEqual([29, 30]); // short and long months both came
    // Moved by hand in Settings, it moves along.
    const first = Array.from({ length: 366 }, (_, i) => new Date(2027, 0, 1 + i, 12)).find((x) => toHijri(x).month === 9);
    const eve = new Date(first.getFullYear(), first.getMonth(), first.getDate() - 1, 12);
    expect(DAILY).toContain(dailyItem(eve));
    expect(dailyItem(eve, 1)).toBe(DAILY_RAMADAN[0]);
    expect(DAILY).toContain(dailyItem(first, -1));
  });
  it("Hinglish in India and Pakistan while the app is in English; a chosen language in its own letters", () => {
    const d = DAILY[0];
    const T = (s) => `t:${s}`;
    const at = (country) => ({ lat: 1, lon: 1, country });
    expect(dailyWords(d, at("IN"), "en", T)).toBe(d.hinglish);
    expect(dailyWords(d, at("PK"), "en", T)).toBe(d.hinglish);
    expect(dailyWords(d, at("PK"), "ur", T)).toBe(`t:${d.meaning}`);
    expect(dailyWords(d, at("IN"), "hi", T)).toBe(`t:${d.meaning}`);
    expect(dailyWords(d, at("IN"), "ta", T)).toBe(`t:${d.meaning}`);
    expect(dailyWords(d, at("GB"), "en", T)).toBe(`t:${d.meaning}`);
    LANG_CODES.filter((l) => l !== "en").forEach((l) => { setLang(l); [...DAILY, ...DAILY_RAMADAN].forEach((x) => expect(t(x.meaning)).not.toBe(x.meaning)); });
    setLang("en");
  });
  it("rotates an ayah each day and has the new sets", () => {
    expect(DAILY.length).toBeGreaterThan(25);
    expect(dailyItem(new Date(2026, 11, 6))).not.toEqual(dailyItem(new Date(2026, 11, 7)));
    expect(dailyItem(new Date(2026, 11, 6))).toEqual(dailyItem(new Date(2026, 11, 6, 23)));
    for (const set of ["family", "friday"]) {
      expect(ADHKAR_SETS[set]).toBeTruthy();
      expect(ADHKAR[set].length).toBeGreaterThan(3);
      for (const d of ADHKAR[set]) expect(`${set}:${d.id}`).toMatch(/^[a-z]{3,10}:[a-z0-9-]{2,30}$/);
    }
    expect(setTextScale(initialState(D1), 1.3).textScale).toBe(1.3);
    expect(setTextScale(initialState(D1), 9).textScale).toBe(1);
  });
});

import { readingWeek, setReadGoal } from "../src/state/logic";

describe("daily reading goal", () => {
  it("logs minutes per day and shows the last week against the goal", () => {
    let s = setReadGoal(initialState("2026-12-01"), 5);
    expect(setReadGoal(s, 7)).toBe(s);
    s = addReading(s, 360, null, 0, "2026-12-01");
    s = addReading(s, 60, null, 0, "2026-12-03");
    const w = readingWeek(s, "2026-12-03");
    expect(w).toHaveLength(7);
    expect(w[6]).toEqual({ date: "2026-12-03", minutes: 1, pages: 0, met: false });
    expect(w[4]).toEqual({ date: "2026-12-01", minutes: 6, pages: 0, met: true });
    for (let i = 0; i < 60; i++) s = addReading(s, 60, null, 0, `2027-0${1 + Math.floor(i / 28)}-${String(1 + (i % 28)).padStart(2, "0")}`);
    expect(Object.keys(s.readLog)).toHaveLength(42);
    expect(sanitize({ ...s, readGoal: 3, readLog: { bad: 5, "2099-01-01": 9 } }, "2026-12-23")).toMatchObject({ readGoal: 10, readLog: {} });
  });
});
