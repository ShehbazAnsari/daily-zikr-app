const fs = require("fs");
const path = require("path");
import { MUSHAF_PAGES } from "../src/data/mushafSource";
import { GUIDE_PAGES, JUZ_START, MUSHAF_TOTAL, SURAH_AT_TOP, SURAH_START, juzAt, juzRange, pageNo, surahAt, surahsOn } from "../src/data/mushaf";
import { DAILY_IDS, SURAHS, SURAH_INFO } from "../src/data/surahs";
import { surahColors } from "../src/theme/colors";
import {
  MAX_QURAN_HISTORY, addQuranSitting, cleanHistory, countKhatam, initialState, markParaRead, openQuranPage, sanitize, setPrayerPlace, togglePara,
} from "../src/state/logic";
import { AFTER_MAGHRIB, waqiahAlerts } from "../src/waqiah";
import { prayerDay } from "../src/prayer";

const root = path.join(__dirname, "..");
const D = "2026-12-13";

describe("the full Quran (Quran Majeed)", () => {
  it("has every page, in order, after the colour guide", () => {
    expect(MUSHAF_TOTAL).toBe(849);
    expect(MUSHAF_PAGES.length).toBe(MUSHAF_TOTAL);
    for (let i = 1; i <= 849; i++) expect(fs.existsSync(path.join(root, `assets/mushaf/${String(i).padStart(3, "0")}.webp`))).toBe(true);
    expect(GUIDE_PAGES).toBe(2);
    expect(pageNo(0)).toBe(2);
  });

  it("knows where all 114 surahs and 30 paras begin", () => {
    expect(SURAH_START.length).toBe(114);
    expect(SURAH_AT_TOP.length).toBe(114);
    for (let n = 1; n < 114; n++) expect(SURAH_START[n]).toBeGreaterThanOrEqual(SURAH_START[n - 1]);
    expect(JUZ_START.length).toBe(30);
    for (let n = 1; n < 30; n++) expect(JUZ_START[n]).toBeGreaterThan(JUZ_START[n - 1]);
    // Fatiha and Baqarah on the first printed pages; the end of the mushaf holds the last three.
    expect(pageNo(SURAH_START[0])).toBe(4);
    expect(pageNo(SURAH_START[1])).toBe(5);
    expect(surahsOn(MUSHAF_TOTAL - 1)).toEqual([113, 114]); // the end of Al-Falaq, then An-Nas
    expect(surahsOn(SURAH_START[111])).toEqual([111, 112, 113]);
    // Paras start where the printed page says so (checked by eye on the scans).
    expect(pageNo(JUZ_START[1])).toBe(31);
    expect(pageNo(JUZ_START[29])).toBe(821);
  });

  it("the well-known surahs land on the right pages", () => {
    expect(pageNo(SURAH_START[17])).toBe(410); // Al-Kahf
    expect(pageNo(SURAH_START[35])).toBe(613); // Ya-Sin
    expect(pageNo(SURAH_START[54])).toBe(742); // Ar-Rahman
    expect(pageNo(SURAH_START[55])).toBe(747); // Al-Waqi'ah
    expect(pageNo(SURAH_START[66])).toBe(789); // Al-Mulk
  });

  it("says which surah and para a page is in", () => {
    expect(surahAt(SURAH_START[35])).toBe(36);
    expect(juzAt(JUZ_START[9])).toBe(10);
    expect(juzAt(JUZ_START[9] - 1)).toBe(9);
    expect(juzRange(30)).toEqual([JUZ_START[29], MUSHAF_TOTAL - 1]);
    expect(juzRange(1)).toEqual([JUZ_START[0], JUZ_START[1] - 1]);
  });

  it("stays a reasonable size", () => {
    let total = 0;
    for (const f of fs.readdirSync(path.join(root, "assets/mushaf"))) total += fs.statSync(path.join(root, "assets/mushaf", f)).size;
    expect(total).toBeLessThan(66 * 1024 * 1024);
  });
});

describe("Quran reading keeps its own place", () => {
  it("opening the Quran does not move the single surahs, and remembers the furthest page", () => {
    let s = initialState(D);
    s = { ...s, pages: { ...s.pages, yaseen: 4 } };
    for (const p of [2, 3, 4, 5]) s = openQuranPage(s, p, MUSHAF_TOTAL, D);
    expect(s.quran.far).toBe(5);
    s = openQuranPage(s, 300, MUSHAF_TOTAL, D); // a jump: a visit, not khatam progress
    s = openQuranPage(s, 120, MUSHAF_TOTAL, D);
    expect(s.quran.page).toBe(120);
    expect(s.quran.far).toBe(5);
    s = openQuranPage(s, 6, MUSHAF_TOTAL, D);
    expect(s.quran.far).toBe(6);
    expect(s.pages.yaseen).toBe(4);
    expect(s.lastRead).toEqual({ kind: "quran", surah: null, page: 6 });
    expect(countKhatam(s).quran.far).toBe(0);
  });

  it("keeps the last five sittings, newest first, one per place", () => {
    let s = initialState(D);
    for (let i = 0; i < 8; i++) s = addQuranSitting(s, i * 10, i * 10 + 3, 1000 + i);
    expect(s.quran.history.length).toBe(MAX_QURAN_HISTORY);
    expect(s.quran.history[0]).toEqual({ from: 70, to: 73, at: 1007 });
    s = addQuranSitting(s, 73, 73, 2000);
    expect(s.quran.history[0]).toEqual({ from: 73, to: 73, at: 2000 });
    expect(s.quran.history.filter((h) => h.to === 73).length).toBe(1);
  });

  it("cleans tampered history and pages when loading", () => {
    expect(cleanHistory("x")).toEqual([]);
    expect(cleanHistory([{ from: -5, to: 99999, at: 5 }, { from: "a", to: 1, at: 1 }, null])).toEqual([{ from: 0, to: 1000, at: 5 }]);
    const s = sanitize({ ...initialState(D), quran: { page: 10, far: -3, history: [{ from: 1, to: 2, at: 3 }, ...Array(9).fill({ from: 1, to: 1, at: 1 })] } }, D);
    expect(s.quran.far).toBe(0);
    expect(s.quran.history.length).toBe(MAX_QURAN_HISTORY);
  });

  it("in Ramadan, finishing a para ticks it once and never unticks it", () => {
    let s = initialState(D);
    s = markParaRead(s, 1448, 3, 5);
    expect(s.khatam[1448][2]).toBe(5);
    s = markParaRead(s, 1448, 3, 9);
    expect(s.khatam[1448][2]).toBe(5);
    expect(markParaRead(s, 1448, 31, 1)).toBe(s);
    expect(togglePara(s, 1448, 3, 5).khatam[1448][2]).toBe(false);
  });
});

describe("Kahf, Waqiah and Rahman", () => {
  it("are daily surahs with their pages, colours and facts", () => {
    for (const [id, n, pages] of [["kahf", 18, 18], ["waqiah", 56, 6], ["rahman", 55, 5]]) {
      expect(DAILY_IDS).toContain(id);
      expect(SURAHS[id].no).toBe(n);
      expect(SURAHS[id].pages.length).toBe(pages);
      expect(SURAH_INFO[id].ayahs).toBeGreaterThan(0);
      expect(surahColors[id].day.accent).toMatch(/^#/);
    }
  });

  it("Waqiah is reminded a little after this city's Maghrib, for the next few evenings", () => {
    const s = setPrayerPlace(initialState(D), 19.08, 72.88, "Mumbai");
    const from = new Date(2026, 11, 13, 9);
    const times = waqiahAlerts(s, from);
    expect(times.length).toBe(3);
    const maghrib = prayerDay(s.prayer, new Date(2026, 11, 13, 12)).find((x) => x.key === "maghrib").time;
    expect(times[0].getTime() - maghrib.getTime()).toBe(AFTER_MAGHRIB * 60000);
    expect(times[1].getDate()).toBe(14);
    // Late in the evening, tonight's has passed: it starts tomorrow.
    expect(waqiahAlerts(s, new Date(2026, 11, 13, 23))[0].getDate()).toBe(14);
    // No city: none dated (a daily 7:15 PM one is used instead).
    expect(waqiahAlerts(initialState(D), from)).toEqual([]);
    expect(initialState(D).reminders.waqiah).toBe(true);
    expect(fs.readFileSync(path.join(root, "src/notifications.js"), "utf8")).toMatch(/state\.reminders\.waqiah/);
  });

  it("on Friday Home shows Al-Kahf first, then the Friday adhkar, Yaseen and Namaz", () => {
    const src = fs.readFileSync(path.join(root, "src/screens/HomeScreen.js"), "utf8");
    const fri = src.slice(src.indexOf("{friday ? ("), src.indexOf(") : (", src.indexOf("{friday ? (")));
    const order = ['open("kahf")', 'set: "friday"', 'open("yaseen")', "{namazTile}"].map((k) => fri.indexOf(k));
    order.forEach((i) => expect(i).toBeGreaterThan(-1));
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });
});
