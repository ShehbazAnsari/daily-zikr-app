import { addDeed, addReading, cleanDeeds, cleanRest, endRest, fullDaysStreak, initialState, markActive, prayerMonth, readingWeek, removeDeed, restDay, rollDay, sanitize, setPageGoal, setPrayedOn, setReadGoal, startRest, toggleDeed, visibleStreak } from "../src/state/logic";
import { deedsToday } from "../src/data/deeds";
import { weekReport } from "../src/week";
import { toHijri } from "../src/hijri";

const at = (d) => rollDay(initialState("2026-12-01"), d);
const all = (s, date, today) => [0, 1, 2, 3, 4].reduce((x, i) => setPrayedOn(x, date, i, true, today), s);

describe("Rest Days", () => {
  test("a week of rest keeps both streaks, and no day is missed", () => {
    let s = at("2026-12-20");
    for (const d of ["2026-12-18", "2026-12-19", "2026-12-20"]) s = all(s, d, "2026-12-20");
    s = { ...s, streak: { ...s.streak, count: 9, lastDate: "2026-12-20" } };
    s = startRest(s, "2026-12-21", {}, "2026-12-21");
    s = rollDay(s, "2026-12-27");
    expect(restDay(s, "2026-12-27")).toBe(7);
    expect(fullDaysStreak(s, "2026-12-27")).toBe(3);
    expect(visibleStreak(s, "2026-12-27")).toBe(9);
    expect(prayerMonth(s, 2026, 12, "2026-12-27").possible).toBe(100); // 20 days, not 27
    expect(prayerMonth(s, 2026, 12, "2026-12-27").days[22].rest).toBe(true);
    s = endRest(s, "2026-12-27");
    expect(s.rest).toMatchObject({ since: null, spans: [["2026-12-21", "2026-12-27", 1]] });
    s = all(rollDay(s, "2026-12-28"), "2026-12-28", "2026-12-28");
    expect(fullDaysStreak(s, "2026-12-28")).toBe(4);
    expect(markActive(s, "2026-12-28").streak.count).toBe(10);
  });
  test("with 'Keep my streak safe' off, the days count as any other", () => {
    let s = all(at("2026-12-20"), "2026-12-20", "2026-12-20");
    s = rollDay(startRest(s, "2026-12-21", { keep: false }, "2026-12-21"), "2026-12-24");
    expect(fullDaysStreak(s, "2026-12-24")).toBe(0);
    expect(prayerMonth(s, 2026, 12, "2026-12-24").possible).toBe(120);
  });
  test("a day really missed before the rest still ends the streak", () => {
    let s = { ...at("2026-12-20"), streak: { count: 5, lastDate: "2026-12-15", freezeMonth: null, freezesUsed: 0 } };
    s = rollDay(startRest(s, "2026-12-20", {}, "2026-12-20"), "2026-12-24");
    expect(visibleStreak(s, "2026-12-24")).toBe(0);
    expect(markActive(s, "2026-12-24").streak.count).toBe(1);
  });
  test("a tap by mistake leaves nothing behind; future and far days are refused", () => {
    const s = at("2026-12-20");
    expect(endRest(startRest(s, "2026-12-20", {}, "2026-12-20"), "2026-12-20").rest.spans).toEqual([]);
    expect(startRest(s, "2026-12-21", {}, "2026-12-20")).toBe(s);
    expect(startRest(s, "2026-01-01", {}, "2026-12-20")).toBe(s);
  });
  test("in Ramadan the fasts go to the ones to make up, once each, and never over the user's own mark", () => {
    const day = "2027-02-20";
    const h = toHijri(new Date(`${day}T12:00:00`), 0);
    expect(h.month).toBe(9);
    let s = startRest(at(day), day, {}, day);
    expect(s.fasts[h.year][h.day - 1]).toBe("e");
    expect(s.qaza.owed).toBe(1);
    s = rollDay(rollDay(s, "2027-02-21"), "2027-02-21");
    expect(s.qaza.owed).toBe(2);
    expect(endRest(startRest(at(day), day, {}, day), day).qaza.owed).toBe(0);
    expect(startRest(at(day), day, { fasts: false }, day).qaza.owed).toBe(0);
  });
  test("saved data is checked", () => {
    expect(cleanRest({ since: "x", spans: [["2026-12-05", "2026-12-01", 1], 4, ["2026-12-01", "2026-12-05", 0]] }, "2026-12-20")).toMatchObject({ since: null, spans: [["2026-12-01", "2026-12-05", 0]], quiet: true });
    expect(sanitize({ v: 1 }, "2026-12-20").rest.since).toBeNull();
  });
  test("the weekly report does not call them missed", () => {
    let s = all(at("2026-12-13"), "2026-12-13", "2026-12-13");
    s = rollDay(startRest(rollDay(s, "2026-12-14"), "2026-12-14", {}, "2026-12-14"), "2026-12-20");
    expect(weekReport(s, 1, "2026-12-20")).toMatchObject({ prayed: 5, possible: 5, hardest: null });
  });
  test("never on Home, a widget or a shared picture", () => {
    const fs = require("fs");
    ["src/screens/HomeScreen.js", "src/widgetProps.js", "src/components/ShareCards.js", "src/androidWidgets.js"].forEach((f) => expect(fs.readFileSync(f, "utf8")).not.toMatch(/state\.rest\b|RestDays|isRest/));
  });
});

test("a goal in pages is met by pages, one in minutes by minutes", () => {
  let s = setPageGoal(at("2026-12-20"), 2);
  s = addReading(addReading(s, 5, 10, 0, "2026-12-20"), 5, 11, 0, "2026-12-20");
  expect(readingWeek(s, "2026-12-20")[6]).toMatchObject({ pages: 2, met: true });
  expect(readingWeek(setReadGoal(s, 5), "2026-12-20")[6].met).toBe(false);
  expect(setPageGoal(s, 3)).toBe(s);
  expect(sanitize({ ...s, pageGoal: 99, goalKind: "x" }, "2026-12-20")).toMatchObject({ pageGoal: 4, goalKind: "min" });
});

test("Good Deeds: some tick themselves, some by hand, and each day starts fresh", () => {
  let s = at("2026-12-20");
  expect(deedsToday(s).filter((d) => d.done)).toHaveLength(0);
  s = { ...s, today: { ...s.today, rounds: 1 }, finished: { mulk: "2026-12-20" } };
  expect(deedsToday(s).filter((d) => d.self).map((d) => d.id)).toEqual(["fatima", "mulk"]);
  s = toggleDeed(addDeed(s, "  Call Ammi  ", "isha", "a1"), "own_a1", "2026-12-20");
  expect(deedsToday(s).at(-1)).toMatchObject({ title: "Call Ammi", done: true, own: true });
  expect(cleanDeeds(JSON.parse(JSON.stringify(s.deeds)), "2026-12-20")).toEqual(s.deeds);
  const next = rollDay(s, "2026-12-21");
  expect(deedsToday(next).filter((d) => d.done)).toHaveLength(0);
  expect(next.deeds.own).toHaveLength(1);
  expect(removeDeed(s, "own_a1").deeds).toMatchObject({ own: [], done: {} });
  expect(addDeed(s, "   ", "isha")).toBe(s);
});
