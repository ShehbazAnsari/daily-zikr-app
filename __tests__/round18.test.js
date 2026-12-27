import fs from "fs";
import { TILE, homeHeaderKey, tilePhoto } from "../src/data/photos";
import { sanitize, initialState } from "../src/state/logic";
import { sceneById } from "../src/data/beads";
import { toHijri } from "../src/hijri";

const dayWith = (pred) => {
  const d = new Date(2027, 0, 1, 10);
  for (let i = 0; i < 400; i++) { if (pred(d)) return new Date(d); d.setDate(d.getDate() + 1); }
  throw new Error("none");
};

describe("photo headers and tiles (round 18)", () => {
  it("Home header: day and night, Friday, Ramadan in three tens, Eid", () => {
    const plain = dayWith((d) => d.getDay() === 2 && toHijri(d).month !== 9 && toHijri(d).month !== 10 && toHijri(d).month !== 12);
    expect(homeHeaderKey(plain, false)).toBe("day");
    expect(homeHeaderKey(plain, true)).toBe("night");
    const fri = dayWith((d) => d.getDay() === 5 && toHijri(d).month !== 9);
    expect(homeHeaderKey(fri, true)).toBe("friday");
    expect(homeHeaderKey(dayWith((d) => toHijri(d).month === 9 && toHijri(d).day === 3), false)).toBe("ram1");
    expect(homeHeaderKey(dayWith((d) => toHijri(d).month === 9 && toHijri(d).day === 15), false)).toBe("ram2");
    expect(homeHeaderKey(dayWith((d) => toHijri(d).month === 9 && toHijri(d).day === 25), true)).toBe("ram3");
    expect(homeHeaderKey(dayWith((d) => toHijri(d).month === 10 && toHijri(d).day === 1), false)).toBe("eid");
  });
  it("every tile has a picture for day and for night, and the files exist and are light", () => {
    Object.keys(TILE).forEach((k) => {
      expect(tilePhoto(k, false)).toBeTruthy();
      expect(tilePhoto(k, true)).toBeTruthy();
    });
    for (const dir of ["tiles", "headers"]) {
      for (const f of fs.readdirSync(`${__dirname}/../assets/${dir}`)) {
        expect(fs.statSync(`${__dirname}/../assets/${dir}/${f}`).size).toBeLessThan(140 * 1024);
      }
    }
  });
  it("Tasbeeh: the stone's own scene comes first, the old prayer-time Auto turns into it", () => {
    const s = initialState("2026-12-21");
    expect(sanitize({ ...s, tasbeeh: { ...s.tasbeeh, scene: "auto" } }, "2026-12-21").tasbeeh.scene).toBe("beads");
    expect(sanitize({ ...s, tasbeeh: { ...s.tasbeeh, scene: "rain" } }, "2026-12-21").tasbeeh.scene).toBe("rain");
    expect(sceneById("auto", undefined, { bead: "ruby", night: true }).id).toBe("red_night");
  });
  it("Quran and Duas headers show a picture", () => {
    expect(fs.readFileSync(`${__dirname}/../src/screens/QuranScreen.js`, "utf8")).toContain("photo={quranHeader(night)}");
    expect(fs.readFileSync(`${__dirname}/../src/screens/DuasScreen.js`, "utf8")).toContain("photo={duasHeader(night)}");
  });
});

describe("round 19: day pictures, Mothers and Prayer headers, tassel on a bead", () => {
  it("every surah tile has a day picture too", () => {
    ["mulk", "waqiah", "sleep", "ramadan", "quran", "kahf", "evening", "morning", "pray_land", "guide"].forEach((k) => {
      expect(TILE[k].day).toBeTruthy();
      expect(TILE[k].night).toBeTruthy();
      expect(fs.existsSync(`${__dirname}/../assets/tiles/${k}_day.jpg`)).toBe(true);
    });
  });
  it("the mala always has an even number of beads, so the tassel sits on one", () => {
    const src = fs.readFileSync(`${__dirname}/../src/components/BeadMala.js`, "utf8");
    expect(src).toContain("if (count % 2) count += 1;");
  });
  it("Mothers and Prayer times use the same picture header as the other tabs", () => {
    const m = fs.readFileSync(`${__dirname}/../src/screens/MothersScreen.js`, "utf8");
    expect(m).toContain("photo={motherHeader(motherNight)}");
    expect(m).not.toContain("PetalPattern");
    expect(fs.readFileSync(`${__dirname}/../src/screens/PrayerScreen.js`, "utf8")).toContain("photo={prayerHeader(night)}");
  });
});

describe("Ramadan Home tiles stay sharp (round 20)", () => {
  it("short tiles never fade their picture", () => {
    const h = fs.readFileSync(`${__dirname}/../src/screens/HomeScreen.js`, "utf8");
    expect(h).not.toContain("short && { opacity: 0.35 }");
    expect(h).toContain("art({ w, h, short })");
  });
});

describe("round 21: Eid card fits, Namaz day shade, Sunnah photos, inner headers", () => {
  const read = (f) => fs.readFileSync(`${__dirname}/../${f}`, "utf8");
  it("the Eid takbeer only takes the room left above the reading row", () => {
    const s = read("src/components/RamadanCard.js");
    expect(s).toContain("onLayout={(ev) => setRoom(ev.nativeEvent.layout.height)}");
    expect(s).toContain("TAKBEER_LINES");
  });
  it("the Ramadan and Eid cards have a photo and colours of their own by day and at night", () => {
    const s = read("src/components/RamadanCard.js");
    ["ramadan", "eid"].forEach((k) => ["day", "night"].forEach((d) => expect(fs.existsSync(`${__dirname}/../assets/tiles/card_${k}_${d}.jpg`)).toBe(true)));
    expect(s).toContain('LOOK.ramadan[night ? "night" : "day"]');
    expect(s).toContain('LOOK.eid[night ? "night" : "day"]');
    expect((read("src/screens/HomeScreen.js").match(/(<EidCard night|night=\{night\}\n\s+r=\{R\})/g) || []).length).toBe(2);
  });
  it("the dua button on the Ramadan card says its name in words", () => {
    const s = read("src/components/RamadanCard.js");
    expect(s).toContain('qadr ? t("Qadr dua") : t("Iftar dua")');
    expect(s).toContain("{duaLabel}</FitText>");
    expect(s).not.toContain("DuaHandsIcon");
  });
  it("the Namaz tile is half colour, half picture like the others", () => {
    expect(read("src/components/TileArt.js")).toContain("<PhotoTileArt photo={photo} color={color} />");
  });
  it("every Sunnah topic has a picture and every inner page has a photo header", () => {
    const s = read("src/screens/SunnahScreen.js");
    ["eat", "dawat", "sleep", "toilet", "clothes", "travel", "home", "masjid", "wudu", "sneeze", "salam"].forEach((k) => expect(s).toContain(`${k}: "`));
    ["AdhkarScreen", "NamazGuideScreen", "NamesScreen", "RamadanScreen", "SunnahScreen", "ZakatScreen"].forEach((f) => expect(read(`src/screens/${f}.js`)).toMatch(/<ScreenHeader [^\n]*photo=\{/));
  });
});

describe("round 22: tap hint whole, no header overlap, prayer-rug namaz, half-photo cards", () => {
  const read = (f) => fs.readFileSync(`${__dirname}/../${f}`, "utf8");
  it("the tap hint is one full line wide enough for every language", () => {
    const s = read("src/components/TapHint.js");
    expect(s).toContain("const CHIP_W = 236;");
    expect(s).toContain("numberOfLines={1}");
  });
  it("no inner page pulls its first card up over the header", () => {
    ["AdhkarScreen", "NamazGuideScreen", "NamesScreen", "PrayerScreen", "RamadanScreen", "ZakatScreen", "DuasScreen", "SunnahScreen"].forEach((f) =>
      expect(read(`src/screens/${f}.js`)).not.toMatch(/marginTop: -2[24] \}\}|marginTop: -16 \}\}/));
  });
  it("the Namaz tile shows a prayer rug, day and night", () => {
    expect(read("src/screens/HomeScreen.js")).toContain('tilePhoto("namaz_rug", night)');
    expect(fs.existsSync(`${__dirname}/../assets/tiles/namaz_rug_day.jpg`)).toBe(true);
  });
  it("Quran and Duas cards carry a half picture", () => {
    expect(read("src/components/QuranContinue.js")).toContain("<CardPhoto");
    expect(read("src/screens/QuranScreen.js")).toContain("<CardPhoto");
    expect((read("src/screens/DuasScreen.js").match(/<CardPhoto/g) || []).length).toBe(3); // the next prayer is on Home and the Namaz page only
    expect(read("src/screens/DuasScreen.js")).not.toContain("Next prayer");
  });
});

describe("round 23: three different Quran pictures, Home card below the curve", () => {
  const read = (f) => fs.readFileSync(`${__dirname}/../${f}`, "utf8");
  it("Quran tab: header, today's reading and continue reading each have their own picture", () => {
    expect(read("src/screens/QuranScreen.js")).toContain('tilePhoto("qgoal", night)');
    expect(read("src/components/QuranContinue.js")).toContain('tilePhoto("qcont", night)');
  });
  it("the Home card never rides up over the header", () => {
    const { homeLayout } = require("../src/screens/homeLayout");
    [[844, { top: 47, bottom: 34 }, false], [640, { top: 24, bottom: 0 }, true]].forEach(([h, i, big]) => expect(homeLayout(h, i, big).overlap).toBeLessThanOrEqual(0));
  });
});
