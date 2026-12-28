// The ayah of the day on the lock screen: one each morning, the same as the card, and a tap
// opens Home.
jest.mock("react-native", () => ({ Platform: { OS: "ios" }, Linking: {} }));
jest.mock("@react-navigation/native", () => ({ createNavigationContainerRef: () => ({}), StackActions: {} }));
jest.mock("expo-notifications", () => ({ SchedulableTriggerInputTypes: { DATE: "date", WEEKLY: "weekly", DAILY: "daily" }, AndroidImportance: {} }));
import { AYAH, AYAH_DAYS, planReminders } from "../src/notifications";
import { dailyItem, dailyWords } from "../src/data/daily";
import { initialState, sanitize } from "../src/state/logic";
import { placeOf } from "../src/widgetOpen";
import { setLang, t } from "../src/i18n";

const place = (country, lat, lon) => ({ ...initialState(), prayer: { ...initialState().prayer, country, lat, lon, place: "x" } });
const india = place("IN", 19.07, 72.87);
const night = new Date(2026, 11, 28, 22, 0);
const ayahs = (s, now = night) => planReminders(s, now).filter((x) => x.key === "ayah");
afterEach(() => setLang("en"));

it("comes at 7 every morning, another each day, the one on the card", () => {
  const a = ayahs(india);
  expect(a.length).toBe(AYAH_DAYS);
  expect(new Set(a.map((x) => x.content.body)).size).toBe(a.length);
  a.forEach((x) => {
    expect([x.at.getHours(), x.at.getMinutes()]).toEqual([AYAH.hour, AYAH.minute]);
    const item = dailyItem(x.at, 0);
    expect(x.content.body.startsWith(dailyWords(item, india.prayer, "en", t))).toBe(true);
    expect(x.content.body).toContain(`${item.surah}:${item.ayah}`);
    expect(x.content.data).toEqual({ open: "home" });
  });
});
it("speaks Hinglish in India, Bengali in Bangladesh, the app's language elsewhere, and no Arabic but in Arabic", () => {
  expect(ayahs(india)[0].content.body).not.toMatch(/[\u0600-\u06FF]/);
  expect(ayahs(place("BD", 23.8, 90.4))[0].content.title).toMatch(/[\u0980-\u09FF]/);
  setLang("fr");
  expect(ayahs(place("FR", 48.8, 2.3))[0].content.title).toBe("Verset du jour");
});
it("this morning's is not planned once it has gone by, and it can be switched off", () => {
  ayahs(india, new Date(2026, 11, 28, 7, 0)).forEach((x) => expect(x.at.getDate()).not.toBe(28));
  expect(ayahs({ ...india, reminders: { ...india.reminders, ayah: false } })).toEqual([]);
});
it("is on for everyone who already has the app, and their other choices stay", () => {
  const r = sanitize({ ...initialState(), reminders: { yaseen: false, mulk: true } }).reminders;
  expect([r.ayah, r.yaseen, r.mulk]).toEqual([true, false, true]);
});
it("the prayers of the next days are still all there", () => {
  const p = planReminders(india, night).filter((x) => ["fajr", "dhuhr", "asr", "maghrib", "isha"].includes(x.key));
  expect(p.length).toBeGreaterThanOrEqual(29);
});
it("a widget's address may name Home too", () => expect(placeOf("zahra://open/home")).toBe("home"));

describe("on Android there is room for two weeks, beside every prayer of the week", () => {
  it("fourteen ayahs, thirty-five prayers", () => {
    jest.resetModules();
    jest.doMock("react-native", () => ({ Platform: { OS: "android" }, Linking: {} }));
    const n = require("../src/notifications");
    const p = n.planReminders({ ...india, prayer: { ...india.prayer, notify: [true, true, true, true, true] } }, night);
    expect(p.filter((x) => x.key === "ayah")).toHaveLength(14);
    expect(p.filter((x) => ["fajr", "dhuhr", "asr", "maghrib", "isha"].includes(x.key)).length).toBeGreaterThanOrEqual(30);
    expect(p.length).toBeLessThanOrEqual(n.MOST);
  });
});
