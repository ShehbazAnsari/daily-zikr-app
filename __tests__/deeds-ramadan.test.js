import { DEEDS, RAMADAN_DEEDS, deedDay, deedsPercent, deedsToday, flipDeed } from "../src/data/deeds";
import { addDeed, cleanDeeds, initialState, localDate, rollDay, sanitize, startRest, toggleJuz } from "../src/state/logic";
import { ramadanDates, untilRamadan } from "../src/ramadan";
import KEYS from "../src/i18n/keys";

const on = (date) => initialState(date);
const ids = (s) => deedsToday(s).map((d) => d.id);
const { year } = untilRamadan(new Date(2026, 11, 28, 12));
const R = ramadanDates(year, 0, new Date(2026, 11, 28));

test("Yaseen and Al-Waqiah every day, Al-Kahf on Fridays only; reading one here ticks it", () => {
  expect(ids(on("2026-12-28"))).toEqual(expect.arrayContaining(["yaseen", "waqiah"]));
  expect(ids(on("2026-12-28"))).not.toContain("kahf");
  expect(ids(on("2027-01-01"))).toContain("kahf");
  const s = { ...on("2027-01-01"), finished: { yaseen: "2027-01-01", kahf: "2026-12-25" } };
  expect(deedsToday(s).filter((d) => d.done).map((d) => d.id)).toEqual(["yaseen"]);
});

test("Ramadan has its own list, only in Ramadan", () => {
  expect(ids(on(R[0].date))).toEqual(expect.arrayContaining(["sehri", "fast", "para", "iftardua", "taraweeh", "yaseen", "waqiah"]));
  expect(ids(on(R[0].date))).not.toContain("qadr");
  expect(ids(on(R[19].date))).toContain("qadr"); // the 21st night begins at Maghrib of the 20th
  const last = new Date(`${R[R.length - 1].date}T12:00:00`);
  last.setDate(last.getDate() + 1);
  expect(deedDay(on(localDate(last))).ramadan).toBe(false);
  expect(ids(on(localDate(last)))).not.toContain("sehri");
});

test("fast, Taraweeh and para are one with the Ramadan page", () => {
  let s = on(R[4].date);
  s = flipDeed(flipDeed(s, "fast"), "taraweeh");
  expect(s.fasts[year][4]).toBe("f");
  expect(s.taraweeh[year][4]).toBe(true);
  s = toggleJuz(s, year, 5);
  expect(deedsToday(s).filter((d) => d.done).map((d) => d.id)).toEqual(expect.arrayContaining(["fast", "taraweeh", "para"]));
  s = flipDeed(s, "fast");
  expect(s.fasts[year][4]).toBe("");
  expect(s.qaza.owed).toBe(0);
});

test("on Rest Days the fast, Taraweeh and Tahajjud are not asked for", () => {
  const s = startRest(on(R[4].date), R[4].date, {}, R[4].date);
  ["fast", "taraweeh", "tahajjud"].forEach((id) => expect(ids(s)).not.toContain(id));
});

test("each day's share is kept for the month, and survives a restart", () => {
  let s = on(R[0].date);
  deedsToday(s).filter((d) => !d.auto).forEach((d) => { s = flipDeed(s, d.id, R[0].date); });
  const p = deedsPercent(s);
  expect(p).toBeGreaterThan(30);
  s = rollDay(s, R[1].date);
  expect(s.deeds.log).toEqual({ [R[0].date]: p });
  expect(deedsPercent(s)).toBe(0);
  expect(sanitize(JSON.parse(JSON.stringify(s)), R[1].date).deeds.log).toEqual(s.deeds.log);
  expect(cleanDeeds({ log: { x: 5, "2027-02-10": 900, "2027-02-11": 0, "2027-02-12": 70 } }).log).toEqual({ "2027-02-12": 70 });
});

test("the user's own deed can sit after Maghrib too; every word can be translated", () => {
  expect(addDeed(on("2026-12-28"), "Call Ammi", "maghrib", "a1").deeds.own[0].slot).toBe("maghrib");
  [...DEEDS, ...RAMADAN_DEEDS].forEach((d) => { expect(KEYS).toContain(d.title); expect(KEYS).toContain(d.sub); });
});
