// The reminder words: where they are in Hinglish, that they change from day to day and with
// the day of the week and the Hijri year, and that an iPhone has room for all of them.
jest.mock("react-native", () => ({ Platform: { OS: "ios" } }));
jest.mock("expo-notifications", () => ({ SchedulableTriggerInputTypes: { DATE: "date", WEEKLY: "weekly", DAILY: "daily" }, AndroidImportance: {} }));
import { DAWAT } from "../src/data/dawat";
import { MORE, speakFor, wordsFor } from "../src/invites";
import { MOST, planReminders } from "../src/notifications";
import { initialState, setPrayerPlace, setRest, startRest } from "../src/state/logic";
import { setLang } from "../src/i18n";
import KEYS from "../src/i18n/keys";
import { ramadanDates } from "../src/ramadan";
import { toHijri } from "../src/hijri";

const place = (country, lat, lon, tz) => {
  const s = setPrayerPlace(initialState("2026-12-28"), lat, lon, "x", { method: "Karachi", asr: "Hanafi" }, { country, tz });
  return { ...s, prayer: { ...s.prayer, notify: [true, true, true, true, true] } };
};
const mumbai = place("IN", 19.076, 72.8777);
const dubai = place("AE", 25.2, 55.27);
const now = new Date(2026, 11, 28, 5, 0); // a Monday
const all = Object.entries(DAWAT).flatMap(([k, pool]) => pool.map(([title, body]) => ({ k, title, body })));
const text = (p) => p.map((x) => `${x.content.title}|${x.content.body}`);
afterEach(() => setLang("en"));

describe("the words", () => {
  it("there are many, no two the same, short enough for a lock screen", () => {
    expect(all.length).toBeGreaterThanOrEqual(150);
    expect(new Set(all.map((x) => x.title)).size).toBe(all.length);
    expect(new Set(all.map((x) => x.body)).size).toBe(all.length);
    all.forEach((x) => expect([x.title, x.title.length <= 44, x.body.length <= 165]).toEqual([x.title, true, true]));
  });
  it("in English letters, kind, and never a scolding", () => {
    all.forEach((x) => {
      const s = `${x.title} ${x.body}`;
      expect(s).not.toMatch(/[\u0600-\u06FF\u0900-\u097F]/);
      expect(s).not.toMatch(/bhool gaye|nahi padhi|gunahgaar|sharam|azaab|jahannam|period/i);
      expect(s.replace(/\{(m|n|day|where)\}/g, "")).not.toMatch(/[{}]/);
    });
  });
  it("the others can all be translated", () => {
    const keys = new Set(KEYS);
    Object.values(MORE).flat().forEach((x) => { if (x.title[0] !== "{") expect([x.title, keys.has(x.title)]).toEqual([x.title, true]); expect([x.body, keys.has(x.body)]).toEqual([x.body, true]); });
  });
});

describe("which language", () => {
  it("Hinglish in India, Pakistan and Bangladesh, whatever the app's language; elsewhere that language", () => {
    setLang("ur");
    ["IN", "PK", "BD"].forEach((c) => { expect(speakFor({ country: c })).toBe(true); expect(wordsFor("tasbeeh", now).body).toMatch(/[a-z]/); });
    expect(text(planReminders(mumbai, now)).join()).not.toMatch(/[\u0900-\u097F]/);
    const ae = planReminders(dubai, now);
    expect(ae.find((x) => x.key === "mulk").content.body).toMatch(/[\u0600-\u06FF]/);
    setLang("en");
    expect(planReminders(dubai, now).find((x) => x.key === "mulk").content.body).toMatch(/Mulk|sleep|book/i);
  });
});

describe("the plan", () => {
  it("a whole week of prayers and reminders fits, with nothing said twice", () => {
    const p = planReminders(mumbai, now);
    expect(p.length).toBeLessThanOrEqual(MOST);
    expect(new Set(text(p)).size).toBe(p.length);
    expect(p.filter((x) => ["fajr", "dhuhr", "asr", "maghrib", "isha"].includes(x.key)).length).toBeGreaterThanOrEqual(32);
    p.forEach((x) => expect(`${x.content.title}${x.content.body}`).not.toMatch(/[{}]|undefined/));
  });
  it("each weekday's morning has its own words, and Friday has its own prayer words", () => {
    const p = planReminders(mumbai, now);
    p.filter((x) => x.key === "yaseen").forEach((x) => expect(DAWAT[`day${x.at.getDay()}`].map((d) => d[0])).toContain(x.content.title));
    const fri = p.find((x) => x.key === "dhuhr" && x.at.getDay() === 5);
    expect(DAWAT.jumuah.map((d) => d[0])).toContain(fri.content.title);
  });
  it("in Ramadan: sehri and iftar of the day, mornings of Ramadan, and the last ten nights; none of them come again", () => {
    const days = ramadanDates(1448, 0, new Date(2027, 1, 10));
    const [y, m, d] = days[18].date.split("-").map(Number); // the 19th
    const p = planReminders(mumbai, new Date(y, m - 1, d, 1));
    expect(p.length).toBeLessThanOrEqual(MOST);
    const has = (k) => p.filter((x) => x.key === k);
    expect(has("sehri").length).toBeGreaterThanOrEqual(5);
    expect(has("iftar")[0].content.body).toContain("Dhahabaz-zama");
    expect(has("maghrib")).toHaveLength(0);
    expect(DAWAT.ramadanDay.map((x) => x[1])).toContain(has("yaseen")[0].content.body);
    const nights = has("mulk");
    nights.forEach((x) => { expect(DAWAT.qadr.some((q) => q[0] === x.content.title)).toBe(toHijri(x.at).day >= 20); });
    [...has("yaseen"), ...nights.filter((x) => toHijri(x.at).day >= 20)].forEach((x) => expect(x.trigger.type).toBe("date"));
  });
  it("Eid, Arafah, Ashura and the bright days are greeted on their date, once", () => {
    speakFor({ country: "IN" });
    const found = {};
    for (let i = 0; i < 400; i++) {
      const at = new Date(2027, 0, 1 + i, 12);
      for (const k of ["yaseen", "mulk"]) { const w = wordsFor(k, at); if (w.once) { found[w.kind] = (found[w.kind] || 0) + 1; const h = toHijri(at); if (w.kind === "arafahEve") expect([h.month, h.day]).toEqual([12, 8]); if (w.kind === "eidFitr") expect([h.month, h.day]).toEqual([10, 1]); } }
    }
    ["eidFitr", "eidAdha", "arafahEve", "ashuraEve", "dhulHijjah", "ramadanEve"].forEach((k) => expect([k, found[k] >= 1 && found[k] <= 2]).toEqual([k, true]));
    expect(found.whiteEve).toBeGreaterThanOrEqual(10);
  });
  it("on Rest Days with alerts quiet, no prayer is called", () => {
    const s = setRest(startRest(mumbai, "2026-12-27", { quiet: true, keep: true, fasts: true }), {});
    expect(planReminders(s, now).some((x) => ["fajr", "isha"].includes(x.key))).toBe(false);
  });
});
