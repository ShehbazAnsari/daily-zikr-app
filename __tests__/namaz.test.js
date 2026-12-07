import { initialState, sanitize, setPrayed, setPrayedOn, prayedMask, prayerMonth, fullDaysStreak, visiblePrayStreak, cleanPrayLog, toggleTaraweeh, setFast, toggleJuz, maskOf, doneOf, countOf, PRAY_LOG_DAYS } from "../src/state/logic";
import { ramadanDates, ramadanTracker } from "../src/ramadan";
import { searchCities, CITIES } from "../src/data/cities";

const all5 = (s, date, today) => [0, 1, 2, 3, 4].reduce((x, i) => setPrayedOn(x, date, i, true, today), s);

describe("prayer log", () => {
  const today = "2026-12-07";
  it("bits round-trip", () => {
    expect(maskOf([true, false, true, false, true])).toBe(21);
    expect(doneOf(21)).toEqual([true, false, true, false, true]);
    expect(countOf(31)).toBe(5);
  });
  it("ticking today writes the log too", () => {
    const s = setPrayed(initialState(today), 0, true, today);
    expect(s.prayLog[today]).toBe(1);
    expect(prayedMask(s, today, today)).toBe(1);
    expect(setPrayed(s, 0, false, today).prayLog[today]).toBeUndefined();
  });
  it("can fill in an earlier day, never a future one", () => {
    let s = setPrayedOn(initialState(today), "2026-12-05", 2, true, today);
    expect(s.prayLog["2026-12-05"]).toBe(4);
    s = setPrayedOn(s, "2026-12-05", 2, false, today);
    expect(s.prayLog["2026-12-05"]).toBeUndefined();
    expect(setPrayedOn(s, "2026-12-08", 0, true, today)).toBe(s);
    expect(setPrayedOn(s, "bad", 0, true, today)).toBe(s);
    expect(setPrayedOn(s, "2026-12-05", 7, true, today)).toBe(s);
  });
  it("yesterday's ticks survive a new day", () => {
    const s = setPrayed(initialState("2026-12-06"), 4, true, "2026-12-06");
    const next = sanitize(JSON.parse(JSON.stringify(s)), today);
    expect(next.prayed.done.some(Boolean)).toBe(false);
    expect(prayedMask(next, "2026-12-06", today)).toBe(16);
  });
  it("streak counts full days, even ones filled in later", () => {
    let s = initialState(today);
    s = all5(s, "2026-12-04", today);
    s = all5(s, "2026-12-05", today);
    s = all5(s, "2026-12-06", today);
    expect(fullDaysStreak(s, today)).toBe(3);
    s = all5(s, today, today);
    expect(fullDaysStreak(s, today)).toBe(4);
    expect(visiblePrayStreak(s, today)).toBe(4);
    s = setPrayedOn(s, "2026-12-05", 1, false, today);
    expect(fullDaysStreak(s, today)).toBe(2);
  });
  it("keeps the old streak for people who update", () => {
    const s = { ...initialState(today), prayStreak: { count: 40, lastDate: "2026-12-06" } };
    expect(visiblePrayStreak(s, today)).toBe(40);
  });
  it("bad saved logs are cleaned and capped", () => {
    expect(cleanPrayLog({ "2026-12-01": 31, "2026-12-02": 99, x: 3, "2027-01-01": 1, "2026-12-03": 1.5 }, today)).toEqual({ "2026-12-01": 31 });
    const big = {};
    for (let i = 0; i < 500; i++) big[new Date(2025, 0, 1 + i, 12).toISOString().slice(0, 10)] = 31;
    expect(Object.keys(cleanPrayLog(big, "2026-12-31")).length).toBe(PRAY_LOG_DAYS);
  });
});

describe("prayer month", () => {
  const today = "2026-12-07";
  it("counts only days up to today", () => {
    let s = all5(initialState(today), "2026-12-01", today);
    s = setPrayedOn(s, "2026-12-02", 0, true, today);
    const m = prayerMonth(s, 2026, 12, today);
    expect(m.days).toHaveLength(31);
    expect(m.lead).toBe(2); // 1 Dec 2026 is a Tuesday
    expect(m.possible).toBe(35);
    expect(m.prayed).toBe(6);
    expect(m.full).toBe(1);
    expect(m.days[6]).toMatchObject({ isToday: true, future: false });
    expect(m.days[7].future).toBe(true);
    expect(m.percent).toBe(17);
  });
  it("February in a leap year", () => {
    expect(prayerMonth(initialState(), 2028, 2, "2028-03-01").days).toHaveLength(29);
  });
});

describe("Ramadan tracker", () => {
  it("knows the dates of Ramadan 1448", () => {
    const d = ramadanDates(1448, 0, new Date(2027, 1, 1, 12));
    expect(d[0]).toEqual({ day: 1, date: "2027-02-08" });
    expect(d.length).toBeGreaterThanOrEqual(29);
    expect(ramadanDates(1448, 1, new Date(2027, 1, 1, 12))[0].date).toBe("2027-02-07");
  });
  it("brings prayers, fasts, taraweeh and juz together", () => {
    const now = new Date(2027, 1, 10, 20);
    let s = initialState("2027-02-10");
    s = all5(s, "2027-02-08", "2027-02-10");
    s = setPrayedOn(s, "2027-02-09", 0, true, "2027-02-10");
    s = setFast(s, 1448, 1, "f");
    s = toggleTaraweeh(s, 1448, 1);
    s = toggleJuz(s, 1448, 2);
    const r = ramadanTracker(s, 1448, now);
    expect(r.days[0]).toMatchObject({ day: 1, count: 5, fast: "f", taraweeh: true });
    expect(r.days[1]).toMatchObject({ count: 1, juz: true });
    expect(r.days[2]).toMatchObject({ isToday: true, future: false });
    expect(r.days[3].future).toBe(true);
    expect(r).toMatchObject({ prayed: 6, possible: 15, fasts: 1, taraweeh: 1, juz: 1 });
  });
  it("taraweeh ticks on and off and survives a save", () => {
    let s = toggleTaraweeh(initialState(), 1448, 30);
    expect(s.taraweeh[1448][29]).toBe(true);
    expect(sanitize(JSON.parse(JSON.stringify(s))).taraweeh[1448][29]).toBe(true);
    s = toggleTaraweeh(s, 1448, 30);
    expect(s.taraweeh[1448][29]).toBe(false);
    expect(toggleTaraweeh(s, 1448, 31)).toBe(s);
  });
});

describe("city search", () => {
  it("empty shows every city", () => {
    expect(searchCities("  ")).toBe(CITIES);
  });
  it("finds by the start of a word first, ignoring case", () => {
    const r = searchCities("MUM");
    expect(r[0].name).toMatch(/^Mumbai/);
  });
  it("matches inside names too, and copes with odd input", () => {
    expect(searchCities("umba").some((c) => c.name.startsWith("Mumbai"))).toBe(true);
    expect(searchCities("zzzz")).toEqual([]);
    expect(searchCities(null)).toBe(CITIES);
    expect(() => searchCities("(+*?[")).not.toThrow();
    expect(searchCities("a".repeat(500))).toEqual([]);
  });
  it("every listed city has a name, country and real coordinates", () => {
    for (const c of CITIES) {
      expect(c.name.length).toBeGreaterThan(1);
      expect(Math.abs(c.lat)).toBeLessThanOrEqual(90);
      expect(Math.abs(c.lon)).toBeLessThanOrEqual(180);
    }
  });
});
