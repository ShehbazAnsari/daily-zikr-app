import { homeSurahNow } from "../src/homeTiles";
const at = (d, h, m = 0) => new Date(2026, 11, d, h, m); // Dec 2026: the 18th is a Friday
const st = { prayer: {} };
describe("Friday surah of the hour (round 16)", () => {
  it("Yaseen in the morning, Al-Kahf from Dhuhr to Maghrib, Al-Waqiah to Isha, Al-Mulk after Isha", () => {
    expect(at(18, 9).getDay()).toBe(5);
    expect(homeSurahNow(st, at(18, 9))).toBe("yaseen");
    expect(homeSurahNow(st, at(18, 13))).toBe("kahf");
    expect(homeSurahNow(st, at(18, 17, 30))).toBe("kahf");
    expect(homeSurahNow(st, at(18, 19))).toBe("waqiah");
    expect(homeSurahNow(st, at(18, 21))).toBe("mulk");
  });
  it("other days never show Al-Kahf", () => {
    expect(homeSurahNow(st, at(17, 13))).toBe("yaseen");
    expect(homeSurahNow(st, at(19, 15))).toBe("yaseen");
  });
});
