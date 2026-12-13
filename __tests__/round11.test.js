const fs = require("fs");
const read = (p) => fs.readFileSync(`${__dirname}/../${p}`, "utf8");
import { duasOrder, duasPeriod } from "../src/homeTiles";
import { initialState, motherWeek, sanitize, toggleMotherSurah } from "../src/state/logic";
import { palettes as colors } from "../src/theme/colors";

const at = (h, m = 0) => new Date(2026, 11, 14, h, m);
const noCity = initialState("2026-12-14");

describe("Duas follow the time of day", () => {
  it("morning from Fajr to Asr, evening to Isha, night after Isha", () => {
    expect(duasPeriod(noCity, at(7))).toBe("morning");
    expect(duasPeriod(noCity, at(17))).toBe("evening");
    expect(duasPeriod(noCity, at(21))).toBe("night");
    expect(duasPeriod(noCity, at(2))).toBe("night");
  });

  it("orders the tiles as asked", () => {
    expect(duasOrder("morning", false)).toEqual(["morning", "sunnah", "names", "family", "kids", "evening", "sleep", "zakat", "ramadan"]);
    expect(duasOrder("evening", false).slice(0, 7)).toEqual(["evening", "sunnah", "names", "family", "kids", "morning", "sleep"]);
    expect(duasOrder("night", false).slice(0, 6)).toEqual(["sleep", "evening", "sunnah", "names", "family", "kids"]);
    ["morning", "evening", "night"].forEach((p) => {
      const o = duasOrder(p, true);
      expect(o[0]).toBe("ramadan");
      expect(new Set(o).size).toBe(9);
    });
  });
});

describe("Mothers surah tracker", () => {
  it("ticks and unticks a surah for today, and keeps the week", () => {
    let s = toggleMotherSurah(noCity, "maryam", "2026-12-14");
    s = toggleMotherSurah(s, "yusuf", "2026-12-14");
    expect(s.mothers.surahs["2026-12-14"]).toEqual(["maryam", "yusuf"]);
    s = toggleMotherSurah(s, "maryam", "2026-12-14");
    expect(s.mothers.surahs["2026-12-14"]).toEqual(["yusuf"]);
    s = toggleMotherSurah(s, "luqman", "2026-12-12");
    const w = motherWeek(s, "2026-12-14");
    expect(w).toHaveLength(7);
    expect(w[6]).toEqual({ date: "2026-12-14", ids: ["yusuf"], isToday: true });
    expect(w[4].ids).toEqual(["luqman"]);
    const back = sanitize(JSON.parse(JSON.stringify(s)), "2026-12-14");
    expect(back.mothers.surahs).toEqual(s.mothers.surahs);
    expect(sanitize({ v: 1, mothers: { surahs: { bad: ["x"], "2026-12-01": ["<b>", "maryam"] } } }).mothers.surahs).toEqual({ "2026-12-01": ["maryam"] });
  });

  it("the Mothers tab shows the tracker and a tick on each surah", () => {
    const s = read("src/screens/MothersScreen.js");
    expect(s).toContain("toggleMotherSurah(st, id, today)");
    expect(s).toContain('accessibilityRole="checkbox"');
    expect(s).toContain("motherWeek(state, today)");
  });
});

describe("Home, Tasbeeh, Quran and Zakat", () => {
  it("the four Home tiles each have their own colour, day and night", () => {
    ["day", "night"].forEach((k) => {
      const tl = colors[k].tiles;
      const bgs = ["yaseen", "mulk", "tasbeeh", "namaz", "kahf"].map((x) => tl[x].bg);
      expect(new Set(bgs).size).toBe(5);
    });
  });

  it("Yaseen is written cleanly (يس) and grows with the tile", () => {
    const s = read("src/screens/HomeScreen.js");
    expect(s).toContain(">يس<");
    expect(s).toContain("const arF =");
  });

  it("every dhikr is one tap away on the Tasbeeh tab", () => {
    const s = read("src/screens/TasbeehScreen.js");
    expect(s).toContain("{ZIKR_LIST.map((z) => {");
    expect(s).toContain('mode: "free", zikr: z.id');
  });

  it("opening the full Quran shows a loader and draws pages after the slide", () => {
    const s = read("src/screens/MushafScreen.js");
    expect(s).toContain("InteractionManager.runAfterInteractions(() => setMounted(true))");
    expect(s).toContain("{mounted && window.map(");
    expect(s).toContain("<OpeningCard");
  });

  it("other tabs are prepared quietly after Home settles", () => {
    const s = read("src/screens/HomeScreen.js");
    expect(s).toContain("navigation.preload(n)");
    expect(s).toMatch(/PRELOAD_TABS = \["Quran", "Tasbeeh", "Duas", "Mothers"\]/);
  });

  it("Zakat asks three plain questions and folds the rest away", () => {
    const s = read("src/screens/ZakatScreen.js");
    const a = s.indexOf('`1 · ${t("What you have")}`');
    const b = s.indexOf('`2 · ${t("Today\'s price")}`');
    const c = s.indexOf('`3 · ${t("What you owe")}`');
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a);
    expect(c).toBeGreaterThan(b);
    expect(s.indexOf("{more ? (")).toBeGreaterThan(c);
    expect(s.indexOf('t("Stock for sale")')).toBeGreaterThan(s.indexOf("{more ? ("));
  });

  it("tiles on the Duas and Mothers tabs grow instead of cutting text", () => {
    expect(read("src/components/ArtTile.js")).toContain("minHeight: height");
  });

  it("store title fits in 30 characters", () => {
    const s = read("STORE_LISTING.md");
    const title = s.match(/App name \(30 max\):\*\* `([^`]+)`/)[1];
    expect(title.length).toBeLessThanOrEqual(30);
    expect(title.startsWith("Barakah")).toBe(true);
  });
});
