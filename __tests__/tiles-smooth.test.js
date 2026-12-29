const fs = require("fs");
const read = (p) => fs.readFileSync(`${__dirname}/../${p}`, "utf8");
import { beadCount, beadsLit, dayFrac, prayerMarks, sunOnArc, arcLayout, evenArc } from "../src/tileMath";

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

  it("the prayers on the arc never touch, on any tile, also with Taraweeh", () => {
    [[120, 120], [140, 118], [169, 166], [150, 140], [280, 260], [350, 110]].forEach(([w, h]) => [5, 6].forEach((n) => {
      const L = arcLayout(w, h, false, n);
      const { marks } = evenArc(Array.from({ length: n }, (_, i) => ({ at: i / 10 })), null);
      const p = marks.map((m) => ({ x: L.left + m.at * (L.right - L.left), y: L.base - (L.base - L.peak) * Math.sin(Math.PI * m.at) }));
      p.slice(1).forEach((q, i) => expect(Math.hypot(q.x - p[i].x, q.y - p[i].y)).toBeGreaterThan(L.r * 2 + 2));
      if (L.compass) p.forEach((q) => expect(Math.hypot(q.x - L.compass.x, q.y - L.compass.y)).toBeGreaterThan(L.r + L.compass.r + 2));
    }));
    expect(arcLayout(169, 166).compass.r).toBeGreaterThan(24);
    expect(arcLayout(169, 90, true).compass).toBeNull();
  });

  it("the sun keeps its place between the prayers on the even arc", () => {
    const m = prayerMarks(status(15), [], false);
    const e = evenArc(m, sunOnArc(status(15), at(14)));
    expect(e.sun).toBeGreaterThan(e.marks[1].at);
    expect(e.sun).toBeLessThan(e.marks[2].at);
    expect(evenArc(m, null).sun).toBeNull();
  });

  it("the whole Namaz tile opens the Namaz page: the compass on it is only a picture", () => {
    const s = read("src/screens/HomeScreen.js");
    expect(s).not.toContain('navigate("Qibla")');
    expect(s.match(/bearing=\{qibla\}/g)).toHaveLength(2);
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
    ["PhotoTileArt", "BeadTileArt", "PrayerArcArt"].forEach((a) => expect(s).toContain(`<${a} `));
    ["kahf", "waqiah", "mulk", "quran"].forEach((k) => expect(s).toContain(`tilePhoto("${k}", night)`));
    expect(s).not.toMatch(/art=\{null\}/);
    expect(s).not.toContain("function Dots");
  });

  it("gradient names are unique per tile, so web pages never mix them up", () => {
    const s = read("src/screens/HomeScreen.js");
    const ids = [...s.matchAll(/Art \{\.\.\.a\} id="(\w+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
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
    expect(s).toMatch(/setTimeout\(\(\) => \{\s+saved\.current = cur;\s+update\(\(s\) => openPage\(s, surahId, cur\)\);\s+\}, 300\)/);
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

describe("the Namaz page opens and answers quickly", () => {
  const p = read("src/screens/PrayerScreen.js");
  it("an iPhone page opens as the tabs do, and a swipe back slides it", () => {
    const n = read("navigation/AppNavigator.js");
    expect(n).toContain('Platform.OS === "ios" ? "fade"');
    expect(n).toContain("animationMatchesGesture: false");
  });
  it("the dial on the tile is a picture, and the month is one drawing", () => {
    expect(read("src/components/QiblaArt.js").split("export function QiblaStill")[1]).not.toMatch(/<(Plate|Rose|Dial) /);
    expect(read("src/components/PrayerTracker.js")).not.toContain("<DayRing");
  });
  it("the next prayer tile does something, and tabs stay once made", () => {
    expect(p).toContain("<NextTile onPress={toList}");
    expect(p).toContain("scrollTo(");
    expect(p.match(/styles\.gone/g).length).toBeGreaterThanOrEqual(3);
  });
  it("the clock of a place is asked once for each quarter of an hour", () => {
    const { placeTime } = require("../src/prayer");
    const spy = jest.spyOn(Intl.DateTimeFormat.prototype, "formatToParts");
    const at = new Date(2026, 5, 3, 9, 1);
    const a = placeTime({ tz: "Asia/Karachi" }, at).getTime();
    for (let i = 0; i < 20; i++) expect(placeTime({ tz: "Asia/Karachi" }, at).getTime()).toBe(a);
    expect(spy.mock.calls.length).toBeLessThanOrEqual(1);
    spy.mockRestore();
  });
});
