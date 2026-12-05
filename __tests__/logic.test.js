import { initialState, isNight, markActive, openPage, rollDay, sanitize, tap, visibleStreak } from "../src/state/logic";
import { SURAHS } from "../src/data/surahs";

const D1 = "2026-12-06";
const D2 = "2026-12-07";
const D4 = "2026-12-09";

describe("saved data is checked before use", () => {
  it("falls back to defaults for junk", () => {
    expect(sanitize(null, D1)).toEqual(initialState(D1));
    expect(sanitize("hack", D1)).toEqual(initialState(D1));
    expect(sanitize({ v: 99 }, D1)).toEqual(initialState(D1));
  });

  it("drops out-of-range and unknown values", () => {
    const s = sanitize(
      {
        v: 1,
        theme: "<script>",
        pages: { yaseen: 999, mulk: -3, evil: 5 },
        lastRead: { surah: "../../etc", page: 2 },
        tasbeeh: { mode: "fatima", phase: 7, count: 1e9, zikr: "nope", freeCount: -1 },
        today: { date: D1, rounds: "lots", read: "yes" },
        streak: { count: 1.5, lastDate: "yesterday" },
        reminders: { yaseen: "on" },
        injected: { admin: true },
      },
      D1
    );
    expect(s.theme).toBe("auto");
    expect(s.pages.yaseen).toBe(0);
    expect(s.pages.mulk).toBe(0);
    expect(s.pages.evil).toBeUndefined();
    expect(s.lastRead).toEqual({ surah: "yaseen", page: 0 });
    expect(s.tasbeeh).toEqual({ mode: "fatima", phase: 0, count: 0, zikr: "astaghfirullah", freeCount: 0, target: 100 });
    expect(s.today).toEqual({ date: D1, rounds: 0, read: false });
    expect(s.streak).toEqual({ count: 0, lastDate: null });
    expect(s.reminders.yaseen).toBe(true);
    expect(s.injected).toBeUndefined();
  });

  it("keeps good values", () => {
    const good = { ...initialState(D1), theme: "night", pages: { ...initialState(D1).pages, yusuf: 18 } };
    expect(sanitize(good, D1).pages.yusuf).toBe(18);
    expect(sanitize(good, D1).theme).toBe("night");
  });
});

describe("Tasbeeh-e-Fatima", () => {
  it("goes 33 → 33 → 34 and then counts a round", () => {
    let s = initialState(D1);
    const events = [];
    for (let i = 0; i < 100; i++) {
      const r = tap(s, D1);
      s = r.state;
      events.push(r.event);
    }
    expect(events.filter((e) => e === "phase")).toHaveLength(2);
    expect(events.indexOf("phase")).toBe(32); // 33rd tap
    expect(events.lastIndexOf("phase")).toBe(65); // 66th tap
    expect(events[99]).toBe("round"); // 100th tap
    expect(s.today.rounds).toBe(1);
    expect(s.tasbeeh.phase).toBe(0);
    expect(visibleStreak(s, D1)).toBe(1);
  });

  it("zikr counter uses the chosen round size", () => {
    let s = { ...initialState(D1), tasbeeh: { ...initialState(D1).tasbeeh, mode: "free", target: 33 } };
    for (let i = 0; i < 99; i++) s = tap(s, D1).state;
    expect(s.today.rounds).toBe(3);
  });

  it("free counter counts a round every 100", () => {
    let s = { ...initialState(D1), tasbeeh: { ...initialState(D1).tasbeeh, mode: "free" } };
    for (let i = 0; i < 200; i++) s = tap(s, D1).state;
    expect(s.today.rounds).toBe(2);
    expect(s.tasbeeh.freeCount).toBe(200);
  });
});

describe("streak and reading progress", () => {
  it("grows on consecutive days and breaks after a gap", () => {
    let s = initialState(D1);
    s = markActive(s, D1);
    s = markActive(s, D1);
    expect(s.streak.count).toBe(1);
    s = markActive(s, D2);
    expect(s.streak.count).toBe(2);
    expect(visibleStreak(s, D4)).toBe(0);
    s = markActive(s, D4);
    expect(s.streak.count).toBe(1);
  });

  it("remembers the page per surah and marks today as read", () => {
    let s = openPage(initialState(D1), "maryam", 5, D1);
    expect(s.lastRead).toEqual({ surah: "maryam", page: 5 });
    expect(s.pages.maryam).toBe(5);
    expect(s.today.read).toBe(true);
    s = openPage(s, "maryam", 500, D1);
    expect(s.pages.maryam).toBe(SURAHS.maryam.pages.length - 1);
    expect(openPage(s, "not-a-surah", 1, D1)).toBe(s);
  });

  it("starts a fresh day", () => {
    const s = rollDay({ ...initialState(D1), today: { date: D1, rounds: 4, read: true } }, D2);
    expect(s.today).toEqual({ date: D2, rounds: 0, read: false });
  });
});

describe("auto theme", () => {
  const at = (h) => new Date(2026, 11, 6, h, 0);
  it("is night from 7 PM to 6 AM", () => {
    expect(isNight("auto", at(19))).toBe(true);
    expect(isNight("auto", at(2))).toBe(true);
    expect(isNight("auto", at(6))).toBe(false);
    expect(isNight("auto", at(18))).toBe(false);
    expect(isNight("day", at(23))).toBe(false);
    expect(isNight("night", at(12))).toBe(true);
  });
});
