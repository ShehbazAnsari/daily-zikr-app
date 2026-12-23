import { initialState, isNight, markActive, openPage, rollDay, sanitize, surahPages, tap, visibleStreak } from "../src/state/logic";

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
    expect(s.lastRead).toEqual({ kind: "surah", surah: "yaseen", page: 0 });
    expect(s.tasbeeh).toEqual({ mode: "count", bead: "auto", scene: "weather", wx: 1, phase: 0, count: 0, zikr: "astaghfirullah", freeCount: 0, target: 100, plain: 0, plainTarget: 0, plainTotal: 0 });
    expect(s.today).toEqual({ date: D1, rounds: 0, read: false });
    expect(s.streak).toEqual({ count: 0, lastDate: null, freezeMonth: null, freezesUsed: 0 });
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
    s = { ...s, tasbeeh: { ...s.tasbeeh, mode: "fatima" } }; // the General counter opens first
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
    // One missed day is forgiven (streak freeze), two are not.
    expect(visibleStreak(s, D4)).toBe(2);
    expect(visibleStreak(s, "2026-12-10")).toBe(0);
    s = markActive(s, "2026-12-10");
    expect(s.streak.count).toBe(1);
  });

  it("remembers the page per surah and marks today as read", () => {
    let s = openPage(initialState(D1), "maryam", 5, D1);
    expect(s.lastRead).toEqual({ kind: "surah", surah: "maryam", page: 5 });
    expect(s.pages.maryam).toBe(5);
    expect(s.today.read).toBe(true);
    s = openPage(s, "maryam", 500, D1);
    expect(s.pages.maryam).toBe(surahPages("maryam") - 1);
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

import { addCustom, freeProgress, removeCustom } from "../src/state/logic";

describe("zikr counter: goals, beads and totals", () => {
  it("lights one bead per tap and loops every 33", () => {
    expect(freeProgress(0, 100)).toMatchObject({ count: 0, beads: 0, loop: 1, loops: 4 });
    expect(freeProgress(1, 100)).toMatchObject({ count: 1, beads: 1, loop: 1 });
    expect(freeProgress(33, 100)).toMatchObject({ beads: 33, loop: 1 });
    expect(freeProgress(34, 100)).toMatchObject({ beads: 1, loop: 2 });
    expect(freeProgress(100, 100)).toMatchObject({ count: 100, beads: 1, loop: 4, progress: 1 });
    expect(freeProgress(101, 100)).toMatchObject({ count: 1, beads: 1, loop: 1 });
  });

  it("no limit keeps counting and never ends a round", () => {
    let s = { ...initialState(D1), tasbeeh: { ...initialState(D1).tasbeeh, mode: "free", target: 0 } };
    for (let i = 0; i < 1234; i++) s = tap(s, D1).state;
    expect(s.today.rounds).toBe(0);
    expect(freeProgress(s.tasbeeh.freeCount, 0)).toMatchObject({ count: 1234, loops: null });
    expect(s.totals.astaghfirullah).toBe(1234);
  });

  it("custom goals like 500 count a round at 500", () => {
    let s = { ...initialState(D1), tasbeeh: { ...initialState(D1).tasbeeh, mode: "free", target: 500 } };
    for (let i = 0; i < 1000; i++) s = tap(s, D1).state;
    expect(s.today.rounds).toBe(2);
  });

  it("adds, counts and removes a personal dua", () => {
    let s = addCustom(initialState(D1), { title: "  Dua for my mother  ", arabic: "", meaning: "Health and ease" }, "abc123");
    expect(s.customZikrs[0]).toMatchObject({ id: "c_abc123", title: "Dua for my mother", meaning: "Health and ease" });
    expect(s.tasbeeh.zikr).toBe("c_abc123");
    for (let i = 0; i < 5; i++) s = tap(s, D1).state;
    expect(s.totals.c_abc123).toBe(5);
    const reloaded = sanitize(JSON.parse(JSON.stringify(s)), D1);
    expect(reloaded.customZikrs).toHaveLength(1);
    expect(reloaded.totals.c_abc123).toBe(5);
    s = removeCustom(s, "c_abc123");
    expect(s.customZikrs).toHaveLength(0);
    expect(s.totals.c_abc123).toBeUndefined();
    expect(s.tasbeeh.zikr).toBe("astaghfirullah");
  });

  it("rejects empty or tampered personal duas", () => {
    expect(addCustom(initialState(D1), { title: "   " }, "x1y2z3").customZikrs).toHaveLength(0);
    const s = sanitize({ ...initialState(D1), customZikrs: [{ id: "../hack", title: "x" }, { id: "c_ok1234", title: "a".repeat(500) }], totals: { nope: 5, c_ok1234: -2 } }, D1);
    expect(s.customZikrs).toHaveLength(1);
    expect(s.customZikrs[0].title).toHaveLength(60);
    expect(s.totals).toEqual({ c_ok1234: 0 });
  });
});

import { countDua, setPrayerPlace } from "../src/state/logic";

describe("duas and prayer settings", () => {
  it("counts a dua up to its number and resets the next day", () => {
    let s = initialState(D1);
    for (let i = 0; i < 5; i++) s = countDua(s, "morning", "ikhlas", 3, D1);
    expect(s.adhkar.counts["morning:ikhlas"]).toBe(3);
    expect(visibleStreak(s, D1)).toBe(1);
    s = countDua(s, "morning", "ikhlas", 3, D2);
    expect(s.adhkar.counts["morning:ikhlas"]).toBe(1);
  });

  it("stores location rounded to about 1 km and rejects nonsense", () => {
    let s = setPrayerPlace(initialState(D1), 19.07612, 72.87765);
    expect(s.prayer).toMatchObject({ lat: 19.08, lon: 72.88 });
    expect(setPrayerPlace(s, 500, 1).prayer.lat).toBe(19.08);
    const bad = sanitize({ ...initialState(D1), prayer: { lat: "x", lon: 2, method: "evil", asr: 3 }, adhkar: { date: D1, counts: { "<script>": 4, "kids:k-eat": 2 } } }, D1);
    expect(bad.prayer).toEqual({ lat: null, lon: null, place: "", country: "", tz: "", method: "Karachi", asr: "Hanafi", auto: true, notify: [true, true, true, true, true] });
    expect(bad.adhkar.counts).toEqual({ "kids:k-eat": 2 });
  });
});

import { setPrayerMethod } from "../src/state/logic";

describe("prayer place and method", () => {
  it("follows the country while on auto, keeps a hand-picked method", () => {
    let s = initialState("2026-12-06");
    s = setPrayerPlace(s, 21.42, 39.83, "Makkah", { method: "UmmAlQura", asr: "Shafi" });
    expect(s.prayer).toMatchObject({ method: "UmmAlQura", asr: "Shafi", auto: true, place: "Makkah" });
    s = setPrayerMethod(s, "MuslimWorldLeague", "Hanafi");
    expect(s.prayer.auto).toBe(false);
    s = setPrayerPlace(s, 40.71, -74.01, "New York", { method: "NorthAmerica", asr: "Shafi" });
    expect(s.prayer).toMatchObject({ method: "MuslimWorldLeague", asr: "Hanafi", place: "New York" });
  });

  it("ignores bad coordinates and unknown methods", () => {
    const s = initialState("2026-12-06");
    expect(setPrayerPlace(s, NaN, 10)).toBe(s);
    expect(setPrayerPlace(s, 95, 10)).toBe(s);
    expect(setPrayerMethod(s, "Hacked", "x").prayer).toMatchObject({ method: s.prayer.method, asr: s.prayer.asr });
  });
});

import { makeBackup, readBackup } from "../src/state/logic";

describe("backup", () => {
  it("round-trips progress and rejects anything else", () => {
    const s = openPage(initialState(D1), "maryam", 3, D1);
    const back = readBackup(`Here is my backup ${makeBackup(s)}`, D1);
    expect(back.pages.maryam).toBe(3);
    expect(back.streak).toEqual(s.streak);
    expect(readBackup("hello", D1)).toBeNull();
    expect(readBackup("BARAKAH-BACKUP-1:{bad json", D1)).toBeNull();
    expect(readBackup('BARAKAH-BACKUP-1:{"v":1,"theme":"<script>","pages":{"maryam":9999}}', D1).theme).toBe("auto");
  });
});
