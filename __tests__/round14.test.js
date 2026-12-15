const fs = require("fs");
const read = (p) => fs.readFileSync(`${__dirname}/../${p}`, "utf8");
import { duasOrder } from "../src/homeTiles";
import { ADHKAR, ADHKAR_SETS } from "../src/data/adhkar";
import { FARD_RAKAHS, NAMAZ_STEPS } from "../src/data/namaz";

const keys = read("src/i18n/keys.js");
const hasKey = (s) => keys.includes(JSON.stringify(s) + ",");

describe("Worry, anxiety & debt duas", () => {
  it("is a full set, every dua sourced", () => {
    expect(ADHKAR_SETS.relief.title).toBe("Worry, anxiety & debt");
    expect(ADHKAR.relief.length).toBe(9);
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
    expect(read("src/screens/TasbeehScreen.js")).toMatch(/tasbeehTotal \|\| 0\) === 0 && count === 0 \? <TapHint/);
  });
});

describe("Tasbeeh bottom row is clean", () => {
  const src = read("src/screens/TasbeehScreen.js");
  const bottom = src.slice(src.indexOf("<View style={styles.bottomRow}>"), src.indexOf("</ScrollView>"));
  it("shows one number, today's count, and no streak or all-time", () => {
    expect(bottom).toContain('t("Counted today")');
    expect(bottom).toContain("{todayTaps.toLocaleString()}");
    expect(src).not.toMatch(/t\("All time"\)|t\("Streak"\)|visibleStreak|FlameIcon/);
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
  it("is never wider than the arch's inner line allows", () => {
    const src = read("src/screens/TasbeehScreen.js");
    expect(src).toMatch(/const ARCH_GAP = (\d+);/);
    expect(Number(src.match(/const ARCH_GAP = (\d+);/)[1])).toBeGreaterThanOrEqual(40);
    expect(src).toMatch(/sw - ARCH_GAP \* 2/);
    expect(read("src/components/TapHint.js")).toMatch(/size \* 1\.02/);
  });
});

describe("Prayer times: How to pray leads the page", () => {
  const src = read("src/screens/PrayerScreen.js");
  it("wears the screen's own colour, not a fixed green", () => {
    expect(src).toContain("guideTone(colors.hero)");
    expect(src).not.toContain("#1F6150");
  });
  it("is the bigger tile, and the next-prayer card below is more compact", () => {
    expect(src).toMatch(/height=\{150\} big/);
    expect(src).toMatch(/nextName: \{ fontFamily: fonts\.display, fontSize: 26,/);
  });
});
