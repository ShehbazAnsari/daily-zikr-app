const fs = require("fs");
const read = (p) => fs.readFileSync(`${__dirname}/../${p}`, "utf8");
import { beadCount, beadsLit, dayFrac, prayerMarks, sunOnArc } from "../src/tileMath";

const at = (h, m = 0) => new Date(2026, 11, 13, h, m);
const status = (nextH) => {
  const today = [
    { label: "Fajr", time: at(5, 30) },
    { label: "Sunrise", time: at(6, 50), notPrayer: true },
    { label: "Dhuhr", time: at(12, 30) },
    { label: "Asr", time: at(15, 50) },
    { label: "Maghrib", time: at(18, 0) },
    { label: "Isha", time: at(19, 20) },
  ];
  return { today, next: today.find((p) => p.time.getHours() === nextH) };
};

describe("Home tile pictures", () => {
  it("places a time across the drawn day, 4 AM to 10 PM", () => {
    expect(dayFrac(at(4))).toBe(0);
    expect(dayFrac(at(13))).toBe(0.5);
    expect(dayFrac(at(22))).toBe(1);
    expect(dayFrac(at(2))).toBe(0);
    expect(dayFrac(at(23, 30))).toBe(1);
  });

  it("puts the five prayers on the arc in order, marks prayed ones and the next one", () => {
    const m = prayerMarks(status(15), [true, true, false, false, false], false);
    expect(m.map((x) => x.letter)).toEqual(["F", "D", "A", "M", "I"]);
    m.slice(1).forEach((x, i) => expect(x.at).toBeGreaterThan(m[i].at));
    expect(m.map((x) => x.done)).toEqual([true, true, false, false, false]);
    expect(m.findIndex((x) => x.next)).toBe(2);
  });

  it("shows J for Jumu'ah on Fridays and usual times before a city is set", () => {
    const m = prayerMarks(null, [false, false, false, false, false], true);
    expect(m[1].letter).toBe("J");
    expect(m.some((x) => x.next)).toBe(false);
    m.slice(1).forEach((x, i) => expect(x.at).toBeGreaterThan(m[i].at));
  });

  it("a prayer already prayed is not shown as next", () => {
    const m = prayerMarks(status(15), [true, true, true, false, false], false);
    expect(m.some((x) => x.next)).toBe(false);
  });

  it("the sun is on the arc from sunrise to Maghrib only", () => {
    expect(sunOnArc(status(12), at(12))).toBeCloseTo(dayFrac(at(12)));
    expect(sunOnArc(status(5), at(5, 45))).toBeNull();
    expect(sunOnArc(status(19), at(18, 30))).toBeNull();
    expect(sunOnArc(null, at(10))).not.toBeNull();
    expect(sunOnArc(null, at(21))).toBeNull();
  });

  it("short adhkar sets still draw a full string of beads, lit in proportion", () => {
    expect(beadCount(4)).toBe(12);
    expect(beadCount(10)).toBe(10);
    expect(beadsLit(2, 4)).toBe(6);
    expect(beadsLit(4, 4)).toBe(12);
    expect(beadsLit(0, 10)).toBe(0);
    expect(beadsLit(15, 10)).toBe(10);
    expect(beadsLit(1, 0)).toBe(0);
  });

  it("every Home tile has its own picture, and the Namaz tile draws the day's arc", () => {
    const s = read("src/screens/HomeScreen.js");
    ["MihrabArt", "NightArt", "CaveArt", "BeadsArt", "LanternArt", "PrayerArcArt"].forEach((a) => expect(s).toContain(`<${a} `));
    expect(s).not.toMatch(/art=\{null\}/);
    expect(s).not.toContain("function Dots");
  });

  it("gradient names are unique per tile, so web pages never mix them up", () => {
    const s = read("src/screens/HomeScreen.js");
    const ids = [...s.matchAll(/Art \{\.\.\.a\} id="(\w+)"/g)].map((m) => m[1]);
    expect(ids.length).toBeGreaterThan(6);
    const yaseen = ids.filter((x) => x === "yaseen").length;
    // Yaseen appears once per layout (normal, Friday, Ramadan): only one shows at a time.
    expect(new Set(ids.filter((x) => x !== "yaseen")).size).toBe(ids.length - yaseen);
  });
});

describe("surah reader stays smooth", () => {
  it("pages redraw only when they change, and each page image is decoded once", () => {
    const s = read("src/components/CurlPage.js");
    expect(s).toContain("export default React.memo(CurlPage)");
    expect((s.match(/<Image/g) || []).length).toBe(1);
  });

  it("the saved page waits until the turn has settled", () => {
    const s = read("src/screens/ReaderScreen.js");
    expect(s).toMatch(/setTimeout\(\(\) => update\(\(s\) => openPage\(s, surahId, cur\)\), 300\)/);
    expect(s).toContain("const Segments = React.memo(");
  });

  it("reading time is saved once a minute, not every few seconds", () => {
    ["src/screens/ReaderScreen.js", "src/screens/MushafScreen.js"].forEach((p) => {
      expect(read(p)).toContain("pending >= 60");
      expect(read(p)).not.toContain("pending >= 15");
    });
    expect(read("src/screens/MushafScreen.js")).toContain("const PageImage = React.memo(");
  });
});
