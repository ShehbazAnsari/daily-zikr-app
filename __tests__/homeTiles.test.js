import { initialState, setPrayerPlace } from "../src/state/logic";
import { adhkarNow, ramadanDuaNow, isFriday } from "../src/homeTiles";
import { prayerDay } from "../src/prayer";
import { RAMADAN_DUAS } from "../src/ramadan";

const none = initialState("2026-12-07");
const mumbai = setPrayerPlace(initialState("2026-12-07"), 19.08, 72.88, "Mumbai");
const d = (h, m = 0, day = 7) => new Date(2026, 11, day, h, m);

describe("Home tiles: what shows now", () => {
  it("adhkar: morning before Asr, evening after (no city: 3:30 PM)", () => {
    expect(adhkarNow(none, d(6))).toBe("morning");
    expect(adhkarNow(none, d(15, 29))).toBe("morning");
    expect(adhkarNow(none, d(15, 31))).toBe("evening");
    expect(adhkarNow(none, d(23))).toBe("evening");
    expect(adhkarNow(none, d(1))).toBe("morning");
  });
  it("adhkar follows the city's own Asr", () => {
    const asr = prayerDay(mumbai.prayer, d(12)).find((p) => p.key === "asr").time;
    expect(adhkarNow(mumbai, new Date(asr.getTime() - 60000))).toBe("morning");
    expect(adhkarNow(mumbai, new Date(asr.getTime() + 60000))).toBe("evening");
  });
  it("Ramadan dua: intention before Fajr, zikr in the day, iftar from Asr, then Qadr or intention", () => {
    expect(ramadanDuaNow(none, d(3))).toBe("sehri");
    expect(ramadanDuaNow(none, d(11))).toBe("zikr");
    expect(ramadanDuaNow(none, d(17))).toBe("iftar");
    expect(ramadanDuaNow(none, d(22), false)).toBe("sehri");
    expect(ramadanDuaNow(none, d(22), true)).toBe("qadr");
  });
  it("every kind has its dua text", () => {
    for (const k of ["sehri", "zikr", "iftar", "qadr"]) {
      expect(RAMADAN_DUAS[k].arabic.length).toBeGreaterThan(10);
      expect(RAMADAN_DUAS[k].ref).toBeTruthy();
    }
  });
  it("Friday", () => {
    expect(isFriday(d(9, 0, 11))).toBe(true);
    expect(isFriday(d(9, 0, 10))).toBe(false);
  });
  it("on Fridays Dhuhr is shown as Jumu'ah", () => {
    expect(prayerDay(mumbai.prayer, d(12, 0, 11)).find((p) => p.key === "dhuhr").label).toBe("Jumu'ah");
    expect(prayerDay(mumbai.prayer, d(12, 0, 10)).find((p) => p.key === "dhuhr").label).toBe("Dhuhr");
  });
});
