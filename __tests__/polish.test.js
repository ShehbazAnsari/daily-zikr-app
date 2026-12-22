// The half-colour tiles, the flower background, quick pages and honest words.
import fs from "fs";
import path from "path";
import { ADHKAR } from "../src/data/adhkar";
import { NAMAZ_STEPS } from "../src/data/namaz";
import { RAMADAN_DUAS } from "../src/ramadan";
import { contrast, deep } from "../src/theme/shade";
import { palettes } from "../src/theme/colors";

const root = path.join(__dirname, "..");
const walk = (d) => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : e.name.endsWith(".js") ? [`${d}/${e.name}`] : []));
const files = [...walk("src"), ...walk("navigation"), "App.js"].filter((f) => !f.startsWith("src/i18n"));
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");

describe("tiles: solid colour under the words, picture on the right", () => {
  it("white words always read on the tile's own colour", () => {
    for (const mode of ["day", "night"]) {
      const tl = palettes[mode].tiles;
      for (const k of ["yaseen", "mulk", "tasbeeh", "namaz", "kahf", "waqiah", "dua"]) expect([mode, k, contrast(tl[k].bg, tl[k].title) >= 7]).toEqual([mode, k, true]);
    }
    for (const c of ["#E79A74", "#2C8C8C", "#8C5A3A", "#3E5C8A", "#FFFFFF"]) expect(contrast(deep(c), "#FBF4E4")).toBeGreaterThanOrEqual(6);
    expect(deep("#123F4A")).toBe("#123F4A"); // already dark: untouched
  });
  it("no tile fills itself with a picture edge to edge", () => {
    const s = read("src/components/CardPhoto.js");
    expect(s).toMatch(/tilePhoto: \{[^}]*width: "94%"/);
    for (const f of ["ArtTile", "TileArt", "BeadTileArt"]) expect(read(`src/components/${f}.js`)).toContain("<PhotoTileArt");
  });
});

it("the two-square star is gone from the backgrounds, the dial and the marks", () => {
  for (const f of ["src/components/Pattern.js", "src/components/QiblaArt.js", "src/components/Icons.js"]) expect([f, /rotate\(45|\[0, 45\]/.test(read(f))]).toEqual([f, false]);
});

describe("pages open quickly", () => {
  it("going to a tab from an inner page never stacks a second copy of the app", () => {
    for (const f of files) expect([f, /navigate\("Main"/.test(read(f))]).toEqual([f, false]);
  });
  it("nothing makes a finger wait: arrivals share one quick motion", () => {
    for (const f of files) if (f !== "src/motion.js") expect([f, /FadeInDown/.test(read(f))]).toEqual([f, false]);
    expect(read("src/components/TabBar.js")).toContain("navigation.preload(name)");
  });
});

it("every transliteration of a dua is whole and in plain letters", () => {
  const all = [...Object.entries(ADHKAR).flatMap(([k, l]) => l.map((d) => [k, d])), ...NAMAZ_STEPS.map((d) => ["namaz", d]), ...Object.values(RAMADAN_DUAS).map((d) => ["ramadan", d])];
  for (const [k, d] of all) {
    if (!d.translit) continue;
    expect([k, d.title, /[āīūḥṣṭẓḍĀ]/.test(d.translit)]).toEqual([k, d.title, false]);
    // Only the first ayah of a whole surah may trail off.
    if (!/Mulk|Kahf/.test(d.title)) expect([k, d.title, d.translit.includes("…")]).toEqual([k, d.title, false]);
  }
});
