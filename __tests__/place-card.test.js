import fs from "fs";
import { initialState, markPlaceAsked, sanitize, setPrayerPlace } from "../src/state/logic";
import { prayerDay, prayerStatus } from "../src/prayer";
import { REMINDERS } from "../src/notifications";
import { homeSurahNow } from "../src/homeTiles";

jest.mock("react-native", () => ({ Platform: { OS: "ios" } }));
jest.mock("expo-notifications", () => ({ SchedulableTriggerInputTypes: { DATE: "date", WEEKLY: "weekly", DAILY: "daily" }, AndroidImportance: {} }));
const read = (f) => fs.readFileSync(`${__dirname}/../${f}`, "utf8");
const day = new Date(2026, 11, 28, 12);
const mumbai = setPrayerPlace(initialState("2026-12-28"), 19.08, 72.88, "Mumbai");

describe("the city, asked once", () => {
  it("the answer is saved and survives a restart; a phone from before has not been asked", () => {
    const s = initialState("2026-12-28");
    expect(s.placeAsked).toBe(false);
    expect(sanitize(markPlaceAsked(s), "2026-12-28").placeAsked).toBe(true);
    expect(sanitize({ ...s, placeAsked: "yes" }, "2026-12-28").placeAsked).toBe(false);
  });
  it("reminders are asked for only after the card", () => {
    expect(read("App.js")).toMatch(/settled = loaded && \(state\.placeAsked \|\| prayer\.lat !== null\)/);
  });
  it("the Namaz page has the tile above the Qibla, and the city bar in its place later", () => {
    const p = read("src/screens/PrayerScreen.js");
    expect(p.indexOf("<PlaceTile")).toBeGreaterThan(0);
    expect(p.indexOf("<PlaceTile")).toBeLessThan(p.indexOf("<QiblaTile"));
    expect(p.indexOf("styles.placeBar")).toBeLessThan(p.indexOf("<QiblaTile"));
    expect(p).not.toContain("Where are you?");
  });
});

it("no prayer is 'now' between sunrise and Dhuhr", () => {
  const times = Object.fromEntries(prayerDay(mumbai.prayer, day).map((x) => [x.key, x.time.getTime()]));
  const at = (ms) => prayerStatus(mumbai.prayer, new Date(ms)).current;
  expect(at(times.sunrise - 60000).key).toBe("fajr");
  expect(at(times.sunrise + 60000)).toBeNull();
  expect(at(times.dhuhr + 60000).key).toBe("dhuhr");
  expect(at(times.isha + 60000).key).toBe("isha");
});

it("Yaseen at 8:30 in the morning, Tasbeeh at 9:30 and Mulk at 10 at night", () => {
  expect(REMINDERS.map((r) => [r.key, r.hour, r.minute])).toEqual([["yaseen", 8, 30], ["mulk", 22, 0], ["tasbeeh", 21, 30]]);
});

it("Home's surah follows the clock without a city, and the city's times with one", () => {
  const none = initialState("2026-12-28");
  expect([4, 6, 19, 21].map((h) => homeSurahNow(none, new Date(2026, 11, 28, h)))).toEqual(["mulk", "yaseen", "waqiah", "mulk"]);
  const june = new Date(2027, 5, 14, 18, 30); // before Maghrib in Mumbai
  expect(homeSurahNow(none, june)).toBe("waqiah");
  expect(homeSurahNow(mumbai, june)).toBe("yaseen");
});
