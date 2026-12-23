const fs = require("fs");
const { MONTH_WEEKS, monthOfWeek, pregnancyStart, dayOn, pregnancyInfo, isoDate } = require("../src/pregnancy");
const { MOTHER_DAYS, cleanMothers, defaultState, toggleMotherSurah } = require("../src/state/logic");
const read = (f) => fs.readFileSync(f, "utf8");

describe("the nine months", () => {
  it("cover weeks 1 to 40 with no gap, and end with the trimesters", () => {
    expect(MONTH_WEEKS).toHaveLength(9);
    MONTH_WEEKS.forEach(([a, b], i) => { if (i) expect(a).toBe(MONTH_WEEKS[i - 1][1] + 1); expect(b).toBeGreaterThan(a); });
    expect([MONTH_WEEKS[0][0], MONTH_WEEKS[2][1], MONTH_WEEKS[5][1], MONTH_WEEKS[8][1]]).toEqual([1, 13, 27, 40]);
  });
  it("every week has its month, also past the due date", () => {
    expect([1, 4, 5, 13, 14, 23, 27, 28, 36, 40, 41, 42].map(monthOfWeek)).toEqual([0, 0, 1, 2, 3, 5, 5, 6, 8, 8, 8, 8]);
  });
  it("the first day is week 1, whatever the year, leap days and summer time", () => {
    for (const due of ["2027-04-22", "2028-03-01", "2028-02-29", "2027-10-31", "2027-01-01"]) {
      const s = pregnancyStart(due);
      expect(pregnancyInfo(due, new Date(`${s}T12:00:00`))).toMatchObject({ week: 1, days: 0, left: 280 });
      expect(dayOn(s, 280)).toBe(due);
    }
  });
  it("ticks of a whole pregnancy are kept", () => {
    expect(MOTHER_DAYS).toBeGreaterThanOrEqual(42 * 7);
    const surahs = {};
    for (let i = 0; i < 294; i++) surahs[dayOn("2026-03-01", i)] = ["maryam"];
    const kept = cleanMothers({ surahs }, "2026-12-20").surahs;
    expect(Object.keys(kept)).toHaveLength(294);
    expect(kept["2026-03-01"]).toEqual(["maryam"]);
  });
});

it("the Al-Kahf card opens the surah", () => {
  const { ADHKAR } = require("../src/data/adhkar");
  expect(ADHKAR.friday.find((d) => d.id === "kahf").open).toEqual({ surah: "kahf" });
  expect(read("src/screens/AdhkarScreen.js")).toContain('t("Open Surah Al-Kahf")');
});

it("the flowers lie on a header only lightly, and each header gets its page's colour", () => {
  const band = read("src/components/Pattern.js").split("export function HeaderBand")[1];
  expect(band).toContain("strokeOpacity={HEADER_FLOWERS}");
  expect(Number(read("src/components/Pattern.js").match(/HEADER_FLOWERS = ([\d.]+)/)[1])).toBeLessThanOrEqual(0.2);
  for (const f of fs.readdirSync("src/screens")) {
    const s = read(`src/screens/${f}`);
    for (const m of s.match(/<(ScreenHeader|HeaderBand)[^\n]*/g) || []) expect([f, /\bbg=\{/.test(m)]).toEqual([f, true]);
  }
});
