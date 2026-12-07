// What happens across midnight, long breaks, time zones and app updates.
// There is no server: everything lives in the saved state on the phone, so
// these tests save, reload (sanitize) and roll the day exactly as the app does.
import { initialState, rollDay, sanitize, markActive, visibleStreak, setPrayed, prayedMask, visiblePrayStreak, setFast, toggleTaraweeh, setZakat, openPage, makeBackup, readBackup } from "../src/state/logic";

const reload = (s, today) => rollDay(sanitize(JSON.parse(JSON.stringify(s)), today), today);
const activeOn = (s, day) => markActive(rollDay(s, day), day);

describe("midnight", () => {
  it("resets today's counts but keeps everything else", () => {
    let s = initialState("2026-12-07");
    s = activeOn(s, "2026-12-07");
    s = { ...s, today: { ...s.today, rounds: 3, read: true } };
    s = setPrayed(s, 0, true, "2026-12-07");
    s = setFast(s, 1448, 1, "f");
    s = setZakat(s, { cash: 1000 });
    s = openPage(s, "yaseen", 4, "2026-12-07");
    const next = reload(s, "2026-12-08");
    expect(next.today).toEqual({ date: "2026-12-08", rounds: 0, read: false });
    expect(next.prayed.done).toEqual([false, false, false, false, false]);
    expect(prayedMask(next, "2026-12-07", "2026-12-08")).toBe(1); // yesterday kept in the log
    expect(visibleStreak(next, "2026-12-08")).toBe(1); // streak still alive the next day
    expect(next.fasts[1448][0]).toBe("f");
    expect(next.zakat.cash).toBe(1000);
    expect(next.pages.yaseen).toBe(4);
  });
  it("a streak grows one a day and survives each reload", () => {
    let s = initialState("2026-12-01");
    for (let d = 1; d <= 10; d++) {
      const day = `2026-12-${String(d).padStart(2, "0")}`;
      s = reload(activeOn(s, day), day);
    }
    expect(visibleStreak(s, "2026-12-10")).toBe(10);
    expect(visibleStreak(s, "2026-12-11")).toBe(10); // not broken before you read tomorrow
  });
  it("one missed day is forgiven twice a month, a long break resets", () => {
    let s = activeOn(initialState("2026-12-01"), "2026-12-01");
    s = activeOn(s, "2026-12-02");
    s = activeOn(reload(s, "2026-12-04"), "2026-12-04"); // missed the 3rd
    expect(visibleStreak(s, "2026-12-04")).toBe(3);
    expect(visibleStreak(reload(s, "2026-12-09"), "2026-12-09")).toBe(0); // away four days
    s = activeOn(reload(s, "2026-12-09"), "2026-12-09");
    expect(visibleStreak(s, "2026-12-09")).toBe(1);
  });
  it("opening the app after weeks away does not crash or keep stale counts", () => {
    let s = { ...initialState("2026-10-01"), today: { date: "2026-10-01", rounds: 9, read: true } };
    s = reload(s, "2026-12-07");
    expect(s.today.rounds).toBe(0);
    expect(visibleStreak(s, "2026-12-07")).toBe(0);
  });
});

describe("time zones and clocks", () => {
  it("flying west (date goes back a day) keeps today's progress and streak", () => {
    let s = activeOn(initialState("2026-12-08"), "2026-12-07");
    s = activeOn(s, "2026-12-08");
    s = { ...s, today: { ...s.today, rounds: 2 } };
    const back = rollDay(s, "2026-12-07");
    expect(back.today.rounds).toBe(2);
    expect(visibleStreak(back, "2026-12-07")).toBe(2);
    expect(markActive(back, "2026-12-07").streak).toEqual(back.streak); // no reset to 1
  });
  it("flying east (date jumps ahead) starts a fresh day as normal", () => {
    let s = activeOn(initialState("2026-12-07"), "2026-12-07");
    s = rollDay(s, "2026-12-08");
    expect(s.today.date).toBe("2026-12-08");
    expect(visibleStreak(s, "2026-12-08")).toBe(1);
  });
  it("a prayer streak is not lost when the date goes back", () => {
    const s = { ...initialState("2026-12-08"), prayStreak: { count: 5, lastDate: "2026-12-08" } };
    expect(visiblePrayStreak(s, "2026-12-07")).toBe(5);
  });
});

describe("updates and backups", () => {
  it("an older save without the newer fields loads with them added", () => {
    const old = JSON.parse(JSON.stringify(initialState("2026-12-07")));
    delete old.prayLog; delete old.taraweeh; delete old.zakat; delete old.lang; delete old.reminders.ramadan;
    old.streak = { count: 12, lastDate: "2026-12-06", freezeMonth: null, freezesUsed: 0 };
    const s = reload(old, "2026-12-07");
    expect(s.prayLog).toEqual({});
    expect(s.taraweeh).toEqual({});
    expect(s.lang).toBe("en");
    expect(s.reminders.ramadan).toBe(true);
    expect(visibleStreak(s, "2026-12-07")).toBe(12);
  });
  it("saving and loading many times changes nothing", () => {
    let s = activeOn(initialState("2026-12-07"), "2026-12-07");
    s = toggleTaraweeh(setPrayed(s, 2, true, "2026-12-07"), 1448, 3);
    const once = reload(s, "2026-12-07");
    expect(reload(reload(once, "2026-12-07"), "2026-12-07")).toEqual(once);
  });
  it("a backup restores everything on a new phone", () => {
    let s = activeOn(initialState("2026-12-07"), "2026-12-07");
    s = setZakat(setPrayed(s, 4, true, "2026-12-07"), { bank: 50000 });
    const back = readBackup(makeBackup(s), "2026-12-07");
    expect(back.streak).toEqual(s.streak);
    expect(back.prayLog).toEqual(s.prayLog);
    expect(back.zakat.bank).toBe(50000);
  });
  it("damaged or foreign data never crashes, it starts fresh", () => {
    for (const bad of [null, "x", 42, [], { v: 99 }, { v: 1, streak: "lol", prayLog: [1, 2], zakat: { cash: "9" } }]) {
      expect(() => reload(bad, "2026-12-07")).not.toThrow();
    }
  });
});
