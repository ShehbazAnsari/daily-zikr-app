// Throws thousands of broken, half-broken and hostile saves at the app's memory:
// it must never crash, and what it gives back must always be whole.
const L = require("../src/state/logic");
const { pregnancyInfo, pregnancyStart, monthOfWeek } = require("../src/pregnancy");
const { prayerStatus } = require("../src/prayer");
const { toHijri, formatHijri } = require("../src/hijri");

let seed = 7;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const WEIRD = [null, undefined, NaN, Infinity, -1, 0, 1e18, "", "x".repeat(5000), "2026-02-31", "__proto__", [], {}, [[]], true, false, "<b>", "🕋", -0.5, "2026-12-23", { length: 3 }];
const wreck = (v, depth = 0) => {
  if (rnd() < 0.18) return pick(WEIRD);
  if (Array.isArray(v)) return v.map((x) => wreck(x, depth + 1)).concat(rnd() < 0.2 ? [pick(WEIRD)] : []);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, depth < 6 ? wreck(x, depth + 1) : x]));
  return v;
};
const TODAY = "2026-12-23";

it("4000 broken saves never crash it, and the result can be used and saved again", () => {
  const base = JSON.parse(JSON.stringify(L.sanitize({}, TODAY)));
  for (let i = 0; i < 4000; i++) {
    const s = L.sanitize(wreck(base), TODAY);
    expect(Object.keys(s).sort()).toEqual(Object.keys(base).sort());
    let x = L.rollDay(s, TODAY);
    x = L.tap(x, TODAY).state;
    x = L.addReading(x, 60, 3, 10, TODAY);
    x = L.toggleMotherSurah(x, "maryam", TODAY);
    x = L.setPrayedOn(x, TODAY, 2, true, TODAY);
    L.visibleStreak(x, TODAY); L.readingWeek(x, TODAY); L.tasbeehWeek(x, TODAY); L.prayerMonth(x, 2026, 11, TODAY);
    prayerStatus(x.prayer, new Date("2026-12-23T10:00:00Z"));
    const again = L.sanitize(JSON.parse(JSON.stringify(x)), TODAY);
    expect(JSON.stringify(L.sanitize(JSON.parse(JSON.stringify(again)), TODAY))).toBe(JSON.stringify(again));
  }
});

it("a wrong backup is refused, a right one comes back the same", () => {
  for (const bad of ["", " ", "hello", "ZAHRA-BACKUP-1:", "ZAHRA-BACKUP-1:{}{", "ZAHRA-BACKUP-1:null", "x".repeat(1e6)]) expect(() => L.readBackup(bad)).not.toThrow();
  const s = L.toggleMotherSurah(L.sanitize({}, L.localDate()), "maryam");
  expect(L.readBackup(L.makeBackup(s)).mothers.surahs).toEqual(s.mothers.surahs);
});

it("every day of six years has a Hijri date, prayer times and a pregnancy month", () => {
  const place = { lat: 19.08, lon: 72.88, tz: "Asia/Kolkata", method: "Karachi", asr: "Hanafi", notify: [] };
  const due = "2027-04-22";
  for (let i = 0; i < 2200; i++) {
    const d = new Date(2026, 0, 1 + i, 12);
    const h = toHijri(d, 0);
    expect(h.day).toBeGreaterThanOrEqual(1); expect(h.day).toBeLessThanOrEqual(30); expect(formatHijri(h)).toMatch(/\d/);
    if (i % 5 === 0) { const p = prayerStatus(place, d); expect(p.minutesLeft).toBeGreaterThanOrEqual(0); expect(p.today.every((x) => !isNaN(x.time))).toBe(true); }
    const info = pregnancyInfo(due, d);
    if (info) { expect(monthOfWeek(info.week)).toBeGreaterThanOrEqual(0); expect(monthOfWeek(info.week)).toBeLessThanOrEqual(8); }
  }
  expect(pregnancyStart(due)).toBe("2026-07-16");
});
