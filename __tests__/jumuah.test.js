import { wordsIn } from "../src/invites";
import { initialState, setPrayerPlace } from "../src/state/logic";
import { fridayHourAlert, HOUR_BEFORE, isFriday } from "../src/jumuah";
import { prayerDay } from "../src/prayer";
import { ADHKAR } from "../src/data/adhkar";

const mumbai = setPrayerPlace(initialState("2026-12-07"), 19.08, 72.88, "Mumbai");

describe("Jumu'ah", () => {
  it("knows Friday", () => {
    expect(isFriday(new Date(2026, 11, 11, 10))).toBe(true);
    expect(isFriday(new Date(2026, 11, 10, 10))).toBe(false);
  });
  it("no city: no dated alert (a weekly 5:30 PM one is used instead)", () => {
    expect(fridayHourAlert(initialState("2026-12-07"), new Date(2026, 11, 7, 9))).toBeNull();
  });
  it("from Monday, the alert is on Friday, an hour before that day's Maghrib", () => {
    const a = fridayHourAlert(mumbai, new Date(2026, 11, 7, 9));
    expect(a.at.getDay()).toBe(5);
    expect(a.at.getDate()).toBe(11);
    const maghrib = prayerDay(mumbai.prayer, new Date(2026, 11, 11, 12)).find((x) => x.key === "maghrib").time;
    expect(maghrib.getTime() - a.at.getTime()).toBe(HOUR_BEFORE * 60000);
    expect(wordsIn("en").fridayHour.map((x) => x[0])).toContain(a.title);
  });
  it("on Friday before the hour, it is today; after it, next Friday", () => {
    expect(fridayHourAlert(mumbai, new Date(2026, 11, 11, 12)).at.getDate()).toBe(11);
    expect(fridayHourAlert(mumbai, new Date(2026, 11, 11, 19)).at.getDate()).toBe(18);
  });
  it("the salawat card opens the Tasbeeh counter on salawat", () => {
    const s = ADHKAR.friday.find((d) => d.id === "salawat");
    expect(s.open).toEqual({ tab: "Tasbeeh", zikr: "salawat" });
  });
});
