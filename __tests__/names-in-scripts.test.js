import { ALLAH_IN, PARAS_IN, SURAHS_IN, allahLabel, callLabel, paraLabel, placeLabel, refLabel, surahLabel } from "../src/i18n/names";
import { setLang, tIn } from "../src/i18n";
import { ADHKAR } from "../src/data/adhkar";
import { SUNNAH_TOPICS } from "../src/data/sunnah";
import { findSurahs } from "../src/surahSearch";
import { roomy } from "../src/components/Text";
import { prayerMarks } from "../src/tileMath";
import { fonts } from "../src/theme/fonts";

jest.mock("react-native", () => ({ StyleSheet: { flatten: (s) => (Array.isArray(s) ? Object.assign({}, ...s.flat(9).filter(Boolean)) : s) }, Text: "Text" }));

const OWN = { hi: /^[\u0900-\u097f\s-]+$/, bn: /^[\u0980-\u09ff\s'-]+$/, ta: /^[\u0b80-\u0bff\s-]+$/, ru: /^[\u0400-\u04ff\s'-]+$/ };
afterEach(() => setLang("en"));

describe("names in the letters of the chosen language", () => {
  it.each([["surahs", SURAHS_IN, 114], ["paras", PARAS_IN, 30], ["names of Allah", ALLAH_IN, 99]])("%s: all there, in their own letters, none twice", (_, all, n) => {
    for (const [lang, list] of Object.entries(all)) {
      expect([lang, list.length]).toEqual([lang, n]);
      list.forEach((x) => expect([lang, x, OWN[lang].test(x)]).toEqual([lang, x, true]));
      if (n !== 99) expect(new Set(list).size).toBe(n);
    }
  });
  it("agree with the names already used elsewhere", () => {
    const same = { "Surah Yusuf": 12, "Surah Maryam": 19, "Surah Luqman": 31, "Surah Al-Inshiqaq": 84, "Surah Al-Ikhlas": 112, "Surah Al-Falaq": 113, "Surah An-Nas": 114, "Surah Al-Kahf": 18 };
    setLang("hi");
    for (const [k, n] of Object.entries(same)) expect(tIn("hi", k)).toBe(`सूरह ${surahLabel(n)}`);
  });
  it("Latin letters in Latin languages, Arabic in Arabic, Urdu and Persian", () => {
    expect(surahLabel(2)).toBe("Al-Baqarah");
    expect(paraLabel(2)).toBe("Sayaqul");
    setLang("hi");
    expect(paraLabel(2)).toBe("सयक़ूल");
    expect(placeLabel(94, 5)).toBe("अश-शरह 94:5");
    expect(callLabel(1)).toBe("रहमान");
    setLang("ur");
    expect(surahLabel(2)).toBe("البقرة");
    expect(callLabel(1)).toBe("رحمن");
    expect(allahLabel(48)).not.toMatch(/[A-Za-z]/);
  });
  it("no source is left in Latin letters", () => {
    const all = [...Object.values(ADHKAR).flat().map((d) => d.source), ...SUNNAH_TOPICS.flatMap((x) => x.sunnahs.map((s) => s.source))].filter(Boolean);
    for (const lang of ["hi", "bn", "ta", "ru", "ur", "ar", "fa"]) {
      setLang(lang);
      all.forEach((s) => expect(refLabel(s)).not.toMatch(/[A-Za-z]{2,}/));
    }
    setLang("tr");
    expect(refLabel("Bukhari 1")).toBe("Bukhari 1");
  });
});

describe("finding a surah in the chosen language's letters", () => {
  it("with or without the dots and the word surah", () => {
    setLang("hi");
    for (const q of ["बक़रा", "बकरा", "सूरह बक़रा", "Baqarah"]) expect(findSurahs(q)[0].n).toBe(2);
    setLang("bn");
    expect(findSurahs("সূরা ইয়াসিন")[0].n).toBe(36);
    setLang("ru");
    expect(findSurahs("бакара")[0].n).toBe(2);
  });
});

describe("the Namaz tile", () => {
  const five = (lang) => { setLang(lang); return prayerMarks(null, [], false).map((m) => m.letter).join(" "); };
  it("has the first letters of the prayers in the chosen language", () => {
    expect(five("en")).toBe("F D A M I");
    expect(five("hi")).toBe("फ़ ज़ अ म ई");
    expect(five("ur")).toBe("ف ظ ع م ع");
  });
});

describe("no letter is cut off at the top", () => {
  const tight = { fontFamily: fonts.display, fontSize: 19, lineHeight: 22, color: "#fff" };
  it("a tight line height is dropped for scripts our typefaces do not have", () => {
    for (const s of ["सोने से पहले", "ঘুমের আগে", "தூங்கும் முன்", "سونے سے پہلے"]) expect(roomy(tight, s)).toEqual({ fontFamily: fonts.display, fontSize: 19, color: "#fff" });
    expect(roomy([tight, { letterSpacing: 1 }], ["1 ", "आज"])).not.toHaveProperty("letterSpacing");
  });
  it("English, Russian and the Quran's typeface keep theirs", () => {
    expect(roomy(tight, "Before sleep")).toBe(tight);
    expect(roomy(tight, "Перед сном")).toBe(tight);
    const quran = { fontFamily: fonts.quran, fontSize: 22, lineHeight: 30 };
    expect(roomy(quran, "أَدْعِيَة")).toBe(quran);
  });
  it("every screen uses the app's own Text", () => {
    const fs = require("fs");
    for (const dir of ["src/components", "src/screens"]) for (const f of fs.readdirSync(dir)) {
      if (f === "Text.js") continue;
      expect([f, /import \{[^}]*\bText\b[^}]*\} from "react-native"/.test(fs.readFileSync(`${dir}/${f}`, "utf8"))]).toEqual([f, false]);
    }
  });
});

describe("cards that open a page", () => {
  it("press in on the drawing thread, and an iPhone keeps no pictures of them that it would have to make again", () => {
    const fs = require("fs");
    const read = (f) => fs.readFileSync(`src/${f}`, "utf8");
    for (const f of ["components/ArtTile.js", "screens/DuasScreen.js", "screens/MothersScreen.js", "screens/HomeScreen.js", "screens/QuranScreen.js", "components/QuranLists.js"]) expect(read(f)).toContain("<PressableStill");
    expect(read("components/PressableStill.js")).not.toContain("reanimated");
    expect(read("components/ArtTile.js")).not.toContain("shouldRasterizeIOS");
  });
});
