const fs = require("fs");
const read = (p) => fs.readFileSync(`${__dirname}/../${p}`, "utf8");
import { initialState, resetCounter, sanitize, tap } from "../src/state/logic";
import { waqiahNow } from "../src/homeTiles";

describe("simple counter", () => {
  it("counts any dua, keeps an all-time total, and finishes a goal as a round", () => {
    let s = initialState("2026-12-14");
    s = { ...s, tasbeeh: { ...s.tasbeeh, mode: "count", plainTarget: 3 } };
    for (let i = 0; i < 3; i++) s = tap(s, "2026-12-14").state;
    expect(s.tasbeeh.plain).toBe(3);
    expect(s.tasbeeh.plainTotal).toBe(3);
    expect(s.today.rounds).toBe(1);
    s = resetCounter(s);
    expect(s.tasbeeh.plain).toBe(0);
    expect(s.tasbeeh.plainTotal).toBe(3);
    const back = sanitize(JSON.parse(JSON.stringify(s)), "2026-12-14");
    expect(back.tasbeeh.mode).toBe("count");
    expect(sanitize({ ...s, tasbeeh: { ...s.tasbeeh, mode: "hack" } }, "2026-12-14").tasbeeh.mode).toBe("count");
  });
  it("is the first choice on the Tasbeeh tab, then Tasbeeh-e-Fatima, then the Zikr counter", () => {
    const src = read("src/screens/TasbeehScreen.js");
    const a = src.indexOf('["count", t("Counter"), t("Any dua, just count")]');
    const b = src.indexOf('["fatima", t("Tasbeeh-e-Fatima")');
    const c = src.indexOf('["free", t("Zikr counter")');
    expect(a).toBeGreaterThan(0);
    expect(a).toBeLessThan(b);
    expect(b).toBeLessThan(c);
    expect(src).toMatch(/const disc = (\d+) \* S;/);
    expect(Number(src.match(/const disc = (\d+) \* S;/)[1])).toBeGreaterThanOrEqual(180);
  });
});

describe("Waqiah between Maghrib and Isha", () => {
  const st = initialState("2026-12-14"); // no city: Maghrib 18:00, Isha 20:00
  it("shows only in that window", () => {
    expect(waqiahNow(st, new Date(2026, 11, 14, 17, 59))).toBe(false);
    expect(waqiahNow(st, new Date(2026, 11, 14, 18, 30))).toBe(true);
    expect(waqiahNow(st, new Date(2026, 11, 14, 20, 1))).toBe(false);
  });
  it("Home swaps the Yaseen tile for Waqiah", () => {
    const src = read("src/screens/HomeScreen.js");
    expect(src).toContain('surahNow === "waqiah" ? (');
    expect(src).toContain('open("waqiah")');
  });
});

describe("Sunnah & Duas topics are all visible", () => {
  it("opens on a grid of every topic, with a next-topic link", () => {
    const src = read("src/screens/SunnahScreen.js");
    expect(src).toContain("SUNNAH_TOPICS.slice(0, shown).map((x, i)");
    expect(src).toContain("<ArtTile");
    expect(src).not.toContain("horizontal\n");
    expect(src).toContain('t("Next topic")');
  });
});

describe("tasbeeh controls", () => {
  it("vibration sits at the bottom beside Reset, with names under both", () => {
    const src = read("src/screens/TasbeehScreen.js");
    expect(src).not.toContain("feelCorner");
    // Zahra: Reset, Beads & Scenes and Vibration share one row under the tap button.
    const bottom = src.slice(src.indexOf("const controls = useMemo"));
    expect(src).toMatch(/\{\/\* Reset, Beads & Scenes and Vibration[^\n]*\n\s+\{controls\}/);
    expect(bottom.indexOf('t("Reset counter")')).toBeLessThan(bottom.indexOf('t("Beads & Scenes")'));
    expect(bottom.indexOf('t("Beads & Scenes")')).toBeLessThan(bottom.indexOf('t("Sound and vibration")'));
    expect(bottom).toContain('t("Vibration")');
    expect(src).toContain('t("Counted today")');
  });
});

describe("one tap circle and one total for all three counters", () => {
  it("keeps the same space for every mode and a big centred button", () => {
    const src = read("src/screens/TasbeehScreen.js");
    // One layout for all three counters, scaled from a 390-wide design.
    expect(src).toMatch(/const S = Math\.max\(0\.55, Math\.min\(1\.6, sw \/ 390/);
    expect(src).toContain("<GemButton size={disc} bead={bead} S={S} lang={lang} />");
    expect(src).not.toMatch(/height: fatima \? 104 : 136/);
  });
  it("counts every tap from every mode in one all-time number", () => {
    let s = initialState("2026-12-14");
    s = tap({ ...s, tasbeeh: { ...s.tasbeeh, mode: "fatima" } }, "2026-12-14").state; // Fatima
    s = tap({ ...s, tasbeeh: { ...s.tasbeeh, mode: "free" } }, "2026-12-14").state;
    s = tap({ ...s, tasbeeh: { ...s.tasbeeh, mode: "count" } }, "2026-12-14").state;
    expect(s.tasbeehTotal).toBe(3);
    const old = { ...JSON.parse(JSON.stringify(s)) }; delete old.tasbeehTotal;
    expect(sanitize(old, "2026-12-14").tasbeehTotal).toBe(2); // dhikr + counter, from before
  });
});
