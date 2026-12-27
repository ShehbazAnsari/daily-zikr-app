const fs = require("fs");
const read = (p) => fs.readFileSync(`${__dirname}/../${p}`, "utf8");
import { duasOrder, homeSurahNow } from "../src/homeTiles";
import { ADHKAR, ADHKAR_SETS } from "../src/data/adhkar";
import { FARD_RAKAHS, NAMAZ_STEPS } from "../src/data/namaz";

const keys = read("src/i18n/keys.js");
const hasKey = (s) => keys.includes(JSON.stringify(s) + ",");

describe("Worry, Anxiety & Debt duas", () => {
  it("is a full set, every dua sourced", () => {
    expect(ADHKAR_SETS.relief.title).toBe("Anxiety, Debt & Rizq");
    expect(ADHKAR.relief.length).toBe(13);
    ADHKAR.relief.forEach((d) => {
      expect(d.arabic.length).toBeGreaterThan(5);
      expect(d.source).toBeTruthy();
      expect(d.meaning).toBeTruthy();
    });
  });

  it("always sits 2nd in the Duas grid (3rd in Ramadan, after the Ramadan tile)", () => {
    ["morning", "evening", "night"].forEach((p) => {
      expect(duasOrder(p, false)[1]).toBe("relief");
      expect(duasOrder(p, true)[2]).toBe("relief");
    });
  });

  it("every title, meaning and note is translated", () => {
    ADHKAR.relief.forEach((d) => [d.title, d.meaning, d.note].filter(Boolean).forEach((s) => expect([s, hasKey(s)]).toEqual([s, true])));
  });
});

describe("How to pray", () => {
  it("covers the whole prayer, from intention to salam", () => {
    const ids = NAMAZ_STEPS.map((s) => s.id);
    expect(ids[0]).toBe("niyyah");
    ["takbir", "fatiha", "ruku", "sajdah", "tashahhud", "salawat", "salam"].forEach((id) => expect(ids).toContain(id));
    expect(FARD_RAKAHS.map((p) => p.rakahs)).toEqual([2, 4, 4, 3, 4]);
  });

  it("every step is translated", () => {
    NAMAZ_STEPS.forEach((s) => [s.title, s.how, s.meaning, s.note].filter(Boolean).forEach((x) => expect([x, hasKey(x)]).toEqual([x, true])));
  });

  it("opens from the Prayer screen and the Duas grid", () => {
    expect(read("src/screens/PrayerScreen.js")).toMatch(/navigate\("NamazGuide"\)/);
    expect(read("navigation/AppNavigator.js")).toMatch(/name="NamazGuide"/);
  });
});

describe("Tasbeeh tap hint", () => {
  const hint = read("src/components/TapHint.js");
  it("never blocks the tap and respects reduced motion", () => {
    expect(hint).toMatch(/pointerEvents="none"/);
    expect(hint).toMatch(/useReducedMotion/);
  });
  it("shows only until the first ever tap", () => {
    expect(read("src/screens/TasbeehScreen.js")).toMatch(/tasbeehTotal \|\| 0\) === 0 && count === 0 \? \(\s*<View pointerEvents="none"[^\n]*\n\s*<TapHint/);
  });
});

describe("Tasbeeh bottom row is clean", () => {
  const src = read("src/screens/TasbeehScreen.js");
  it("shows today's count; the streak only in Tasbeeh-e-Fatima (round 15); never all-time", () => {
    // Zahra: today's count and the streak sit top right, away from the buttons.
    expect(src).toContain('t("Counted today")');
    expect(src).toContain("{todayTaps.toLocaleString()}");
    expect(src).not.toMatch(/t\("All time"\)|FlameIcon/);
    expect(src).toMatch(/const infoLine = fatima\s*\? `\$\{t\("Streak"\)\}/);
  });
  it("still saves every tap in the lifetime total", () => {
    expect(read("src/state/logic.js")).toMatch(/tasbeehTotal/);
  });
});

describe("Tap hint hand", () => {
  it("is a pointing hand, not a single raised finger", () => {
    const hint = read("src/components/TapHint.js");
    expect(hint).toMatch(/index finger up, three fingers folded, thumb/);
    expect(hint).not.toMatch(/<Rect/);
  });
});

describe("Tasbeeh ring stays inside the arch", () => {
  it("is never wider than the screen allows", () => {
    const src = read("src/screens/TasbeehScreen.js");
    expect(src).toMatch(/sw \/ 390, \(sh - insets\.top - tabSpace\) \/ 714/);
    expect(read("src/components/TapHint.js")).toMatch(/size \* 1\.02/);
  });
});

describe("Prayer times: How to pray leads the page", () => {
  const src = read("src/screens/PrayerScreen.js");
  it("wears the screen's own colour, not a fixed green", () => {
    expect(src).toContain("guideTone(colors.hero)");
    expect(src).not.toContain("#1F6150");
  });
  it("the Qibla leads the page, then the next prayer and How to pray side by side; today and the month are one tab", () => {
    const at = (k) => { const i = src.indexOf(k); expect([k, i > 0]).toEqual([k, true]); return i; };
    expect(at("<QiblaTile")).toBeLessThan(at("<NextTile"));
    expect(at("<NextTile")).toBeLessThan(at('"NamazGuide"'));
    expect(at('"NamazGuide"')).toBeLessThan(at("<Tabs tabs"));
    expect(at("<RestChip")).toBeLessThan(at("<PrayerMonth"));
    expect(src).not.toContain('key: "tracker"');
  });
});

describe("Friend feedback: relief groups, namaz additions, Sunnah back", () => {
  it("groups the relief duas by need, each group with at least one sourced dua", () => {
    const groups = [...new Set(ADHKAR.relief.map((d) => d.group))];
    expect(groups).toEqual(["Anxiety & Stress", "Sadness & Depression", "Loan & Debt", "Rizq (provision)", "Fear of enemies"]);
    groups.forEach((g) => expect([g, hasKey(g)]).toEqual([g, true]));
    expect(read("src/screens/AdhkarScreen.js")).toMatch(/<GroupHeader/);
  });
  it("Sunnah & Duas is always third, Anxiety, Debt & Rizq second", () => {
    ["morning", "evening", "night"].forEach((p) => expect(duasOrder(p, false).slice(1, 3)).toEqual(["relief", "sunnah"]));
  });
  it("adds the standing praise after ruku and the duas after every fard prayer", () => {
    const ids = NAMAZ_STEPS.map((s) => s.id);
    expect(ids.indexOf("qawmah-dua")).toBe(ids.indexOf("qawmah") + 1);
    ["after", "after-tahlil", "after-ainni", "after-kursi", "after-tasbeeh"].forEach((id) => expect(ids).toContain(id));
    expect(NAMAZ_STEPS.find((s) => s.id === "after").section).toBe("After every fard prayer");
    expect(NAMAZ_STEPS.find((s) => s.id === "after-tasbeeh").open).toEqual({ tab: "Tasbeeh" });
  });
  it("back from a Sunnah topic returns to the topic grid, and All topics is centred", () => {
    const src = read("src/screens/SunnahScreen.js");
    expect(src).toMatch(/addListener\("beforeRemove"/);
    expect(src).toMatch(/e\.preventDefault\(\);\s*choose\(null\)/);
    expect(src).toMatch(/allText: \{[^}]*textAlign: "center"/);
    expect(read("src/components/SwipeBack.js")).toMatch(/requestAnimationFrame\(settle\)/);
  });
});

describe("Home: one surah tile through the day, Duas always 4th", () => {
  const st = { prayer: {} };
  it("Yaseen by day, Al-Waqiah from Maghrib to Isha, Al-Mulk from Isha until Fajr", () => {
    expect(homeSurahNow(st, new Date(2026, 11, 14, 9, 0))).toBe("yaseen");
    expect(homeSurahNow(st, new Date(2026, 11, 14, 17, 59))).toBe("yaseen");
    expect(homeSurahNow(st, new Date(2026, 11, 14, 18, 30))).toBe("waqiah");
    expect(homeSurahNow(st, new Date(2026, 11, 14, 20, 1))).toBe("mulk");
    expect(homeSurahNow(st, new Date(2026, 11, 15, 3, 0))).toBe("mulk");
    expect(homeSurahNow(st, new Date(2026, 11, 15, 5, 30))).toBe("yaseen");
  });
  it("normal days, Friday and Ramadan end with Duas; no separate Mulk tile; Kahf is the Friday afternoon surah", () => {
    const s = read("src/screens/HomeScreen.js");
    expect(s).not.toContain("mulkTile");
    expect((s.match(/\{duasTile\}/g) || []).length).toBe(3);
    expect(s).toMatch(/surahNow === "kahf"/);
    expect(s).toMatch(/\{surahTile\}\s*\{tasbeehTile\}\s*\{namazTile\}\s*\{duasTile\}/);
    expect(s).toMatch(/\{surahTile\}\s*\{tasbeehTile\}\s*\{duasTile\}/);
    expect(s).toContain("c={tl.kahf}");
    expect(s).toContain("c={tl.dua}");
  });
  it("tiles wear their tab's colours: Tasbeeh in midnight indigo", () => {
    const c = read("src/theme/colors.js");
    expect(c).toContain('tasbeeh: { bg: "#1C2556"');
  });
});

describe("Arabic in Scheherazade New", () => {
  it("every Arabic text uses the Scheherazade New font, loaded at start", () => {
    expect(read("src/theme/fonts.js")).toContain('quran: "ScheherazadeNew_400Regular"');
    expect(read("App.js")).toContain("ScheherazadeNew_400Regular");
    expect(read("App.js")).not.toContain("AmiriQuran_400Regular");
  });
});
