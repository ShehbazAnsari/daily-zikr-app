import { fastClock, ramadanAlerts, ramadanHome, ramadanPhase, untilRamadan, PRE_DAYS, RAMADAN_DUAS } from "../src/ramadan";
import { initialState, setFast, toggleJuz, sanitize } from "../src/state/logic";
import { prayerAlerts } from "../src/prayer";
import { homeLayout } from "../src/screens/homeLayout";

// Ramadan 1448 by the app's tabular calendar: 1 Ramadan = 8 Feb 2027,
// 30 Ramadan = 9 Mar, 1 Shawwal = 10 Mar.
const at = (y, m, d, h = 12, min = 0) => new Date(y, m - 1, d, h, min);
const mumbai = (s) => ({ ...s, prayer: { ...s.prayer, lat: 19.076, lon: 72.8777, place: "Mumbai", method: "Karachi", asr: "Hanafi" } });

describe("ramadanPhase", () => {
  it("is quiet more than two weeks before", () => {
    expect(ramadanPhase(at(2026, 12, 7)).phase).toBe("none");
  });
  it("counts down in the last 14 days", () => {
    const p = ramadanPhase(at(2027, 1, 30));
    expect(p).toMatchObject({ phase: "pre", days: 9, year: 1448 });
    expect(ramadanPhase(at(2027, 2, 7)).days).toBe(1);
    expect(ramadanPhase(at(2027, 2, 8 - PRE_DAYS - 1)).phase).toBe("none");
  });
  it("knows the day of Ramadan and the last ten nights", () => {
    expect(ramadanPhase(at(2027, 2, 8))).toMatchObject({ phase: "ramadan", day: 1, last10: false });
    expect(ramadanPhase(at(2027, 3, 4))).toMatchObject({ phase: "ramadan", day: 25, last10: true, odd: true });
  });
  it("shows Eid for three days only", () => {
    expect(ramadanPhase(at(2027, 3, 10))).toMatchObject({ phase: "eid", day: 1 });
    expect(ramadanPhase(at(2027, 3, 12)).phase).toBe("eid");
    expect(ramadanPhase(at(2027, 3, 13)).phase).toBe("none");
  });
  it("follows the moon-sighting offset", () => {
    expect(ramadanPhase(at(2027, 2, 8), -1).phase).toBe("pre");
    expect(ramadanPhase(at(2027, 2, 7), 1)).toMatchObject({ phase: "ramadan", day: 1 });
  });
  it("untilRamadan finds 1 Ramadan", () => {
    expect(untilRamadan(at(2027, 2, 1))).toMatchObject({ days: 7, year: 1448 });
  });
});

describe("fastClock", () => {
  const s = mumbai(initialState("2027-02-19"));
  it("needs a city", () => {
    expect(fastClock(initialState().prayer, at(2027, 2, 19))).toBeNull();
  });
  it("before Fajr counts to the end of sehri", () => {
    const c = fastClock(s.prayer, at(2027, 2, 19, 4, 0));
    expect(c.stage).toBe("sehri");
    expect(c.minutesLeft).toBeGreaterThan(0);
  });
  it("in the day counts to iftar", () => {
    const c = fastClock(s.prayer, at(2027, 2, 19, 16, 0));
    expect(c.stage).toBe("fasting");
    expect(c.at).toBe(c.iftar);
    expect(c.iftar.getHours()).toBe(18);
  });
  it("after iftar points to tomorrow's sehri", () => {
    const c = fastClock(s.prayer, at(2027, 2, 19, 21, 0));
    expect(c.stage).toBe("night");
    expect(c.sehri.getDate()).toBe(20);
  });
});

describe("ramadanHome", () => {
  it("reads today's fast and juz", () => {
    let s = mumbai(initialState("2027-02-19"));
    const now = at(2027, 2, 19, 16);
    expect(ramadanHome(s, now)).toMatchObject({ phase: "ramadan", day: 12, fasting: false, juzRead: false });
    s = toggleJuz(setFast(s, 1448, 12, "f"), 1448, 12);
    expect(ramadanHome(s, now)).toMatchObject({ fasting: true, juzRead: true, fasted: 1 });
  });
  it("the 21st night begins after iftar on the 20th", () => {
    const s = mumbai(initialState());
    expect(ramadanHome(s, at(2027, 2, 27, 16)).qadrNight).toBe(false); // 20 Ramadan, daytime
    const night = ramadanHome(s, at(2027, 2, 27, 21));
    expect(night).toMatchObject({ day: 20, nightNo: 21, qadrNight: true, oddNight: true });
  });
});

describe("ramadanAlerts", () => {
  const s = mumbai(initialState());
  it("schedules sehri and iftar for Ramadan days only", () => {
    const a = ramadanAlerts(s, at(2027, 2, 5, 12)); // 5–11 Feb: Ramadan from the 8th
    expect(a.filter((x) => x.kind === "sehri")).toHaveLength(4);
    expect(a.filter((x) => x.kind === "iftar")).toHaveLength(4);
    expect(a.find((x) => x.kind === "iftar").body).toContain(RAMADAN_DUAS.iftar.arabic);
  });
  it("sehri alert is 30 minutes before Fajr", () => {
    const a = ramadanAlerts(s, at(2027, 2, 19, 0, 1));
    const sehri = a[0];
    const fajr = fastClock(s.prayer, at(2027, 2, 19, 0, 1)).sehri;
    expect(sehri.kind).toBe("sehri");
    expect(fajr - sehri.at).toBe(30 * 60000);
  });
  it("can be switched off, and needs a city", () => {
    expect(ramadanAlerts({ ...s, reminders: { ...s.reminders, ramadan: false } }, at(2027, 2, 19))).toEqual([]);
    expect(ramadanAlerts(initialState(), at(2027, 2, 19))).toEqual([]);
  });
  it("keeps the whole week under the iOS limit of 64", () => {
    const total = ramadanAlerts(s, at(2027, 2, 19, 0, 1)).length + prayerAlerts(s, at(2027, 2, 19, 0, 1)).length + 6;
    expect(total).toBeLessThanOrEqual(64);
  });
  it("old saves get the Ramadan reminder on", () => {
    expect(sanitize({ reminders: { yaseen: false } }).reminders.ramadan).toBe(true);
  });
});

describe("Ramadan Home still fits one screen", () => {
  it.each([
    ["iPhone SE", 667, { top: 20, bottom: 0 }],
    ["iPhone 13 / 14", 844, { top: 47, bottom: 34 }],
    ["Small Android", 640, { top: 24, bottom: 0 }],
    ["iPhone 13 in Safari", 664, { top: 0, bottom: 0 }],
    ["iPhone 15 Pro Max", 932, { top: 59, bottom: 34 }],
  ])("%s", (_n, height, insets) => {
    const L = homeLayout(height, insets, true);
    expect(L.fits).toBe(true);
    expect(L.cardH).toBeGreaterThanOrEqual(160);
    expect(L.tileH).toBeGreaterThanOrEqual(76);
  });
});

import { readNextPara, undoPara, togglePara, paraStats, parasOn } from "../src/state/logic";
import { ramadanTracker as rt2 } from "../src/ramadan";
describe("Quran in Ramadan, para by para", () => {
  const D = "2027-02-19";
  it("reads at your own pace: two on day 1, none on day 2, three on day 3", () => {
    let s = initialState(D);
    s = readNextPara(readNextPara(s, 1448, 1), 1448, 1);
    s = readNextPara(readNextPara(readNextPara(s, 1448, 3), 1448, 3), 1448, 3);
    expect(paraStats(s, 1448, 3)).toMatchObject({ done: 5, next: 6, today: 3, ahead: 2, behind: 0 });
    expect(parasOn(s, 1448, 1)).toBe(2);
    expect(parasOn(s, 1448, 2)).toBe(0);
    expect(paraStats(s, 1448, 8)).toMatchObject({ behind: 3 });
  });
  it("undo removes the last para of that day only", () => {
    let s = readNextPara(readNextPara(initialState(D), 1448, 1), 1448, 2);
    s = undoPara(s, 1448, 1);
    expect(s.khatam[1448].slice(0, 3)).toEqual([false, 2, false]);
    expect(undoPara(s, 1448, 5)).toBe(s);
  });
  it("a para can be ticked out of order; the next is the first one missing", () => {
    let s = togglePara(initialState(D), 1448, 3, 4);
    expect(paraStats(s, 1448, 4)).toMatchObject({ done: 1, next: 1, today: 1 });
    s = togglePara(s, 1448, 3, 4);
    expect(paraStats(s, 1448, 4).done).toBe(0);
  });
  it("stops at 30 and ignores bad input", () => {
    let s = initialState(D);
    for (let i = 0; i < 35; i++) s = readNextPara(s, 1448, 10);
    expect(paraStats(s, 1448, 10)).toMatchObject({ done: 30, next: null, today: 30 });
    expect(togglePara(s, 1448, 31, 1)).toBe(s);
    expect(togglePara(s, 1448, "2", 1)).toBe(s);
  });
  it("older saves (Juz N ticked as true) keep day N; junk is cleaned", () => {
    const raw = { ...initialState(D), khatam: { 1448: [true, false, true, ...Array(27).fill(false)], 1447: [5, "x", 99, ...Array(27).fill(false)] } };
    const s = sanitize(JSON.parse(JSON.stringify(raw)), D);
    expect(s.khatam[1448].slice(0, 3)).toEqual([1, false, 3]);
    expect(s.khatam[1447].slice(0, 3)).toEqual([5, false, false]);
  });
  it("the 30-night grid shows paras per day and the total", () => {
    let s = readNextPara(readNextPara(initialState(D), 1448, 12), 1448, 12);
    const r = rt2(s, 1448, new Date(2027, 1, 19, 16));
    expect(r.juz).toBe(2);
    expect(r.days[11].paras).toBe(2);
    expect(r.days[11].juz).toBe(true);
  });
});
