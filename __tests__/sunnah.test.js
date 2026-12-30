// Sunnah & Duas: everyday acts, each dua and sunnah with its source, in all
// three languages, and wired into the adhkar sets so counting and saving work.
import fs from "fs";
import path from "path";
import KEYS from "../src/i18n/keys";
import hi from "../src/i18n/hi";
import ur from "../src/i18n/ur";
import { ADHKAR, ADHKAR_SETS } from "../src/data/adhkar";
import { SUNNAH_DUAS, SUNNAH_TOPICS, sunnahTopic } from "../src/data/sunnah";
import { cleanFavDuas, favDuaItems, toggleFavDua, countDua, initialState } from "../src/state/logic";

const ARABIC = /[؀-ۿ]/;
const HARAKAT = /[ً-ْ]/;

describe("sunnah topics", () => {
  test("cover the asked-for acts and a few everyday basics", () => {
    const keys = SUNNAH_TOPICS.map((x) => x.key);
    ["eat", "dawat", "sleep", "toilet", "clothes", "travel"].forEach((k) => expect(keys).toContain(k));
    ["home", "masjid", "wudu", "sneeze", "salam"].forEach((k) => expect(keys).toContain(k));
    expect(new Set(keys).size).toBe(keys.length);
  });

  test("each topic has at least two duas and three sunnahs, all with a source", () => {
    SUNNAH_TOPICS.forEach((tp) => {
      expect(SUNNAH_DUAS[tp.set].length).toBeGreaterThanOrEqual(2);
      expect(tp.sunnahs.length).toBeGreaterThanOrEqual(3);
      tp.sunnahs.forEach((s) => {
        expect(s.text.length).toBeGreaterThan(10);
        expect(s.source).toMatch(/\d/);
      });
      expect(tp.arabic).toMatch(ARABIC);
    });
  });

  test("every dua has voweled Arabic, transliteration, meaning, count and source", () => {
    Object.values(SUNNAH_DUAS).flat().forEach((d) => {
      expect(d.arabic).toMatch(ARABIC);
      expect(d.arabic).toMatch(HARAKAT);
      expect(d.translit.length).toBeGreaterThan(5);
      expect(d.meaning.length).toBeGreaterThan(5);
      expect(d.count).toBeGreaterThanOrEqual(1);
      expect(d.source).toMatch(/\d/);
    });
  });

  test("sunnah dua ids are unique and not used by any other set", () => {
    const mine = Object.values(SUNNAH_DUAS).flat().map((d) => d.id);
    expect(new Set(mine).size).toBe(mine.length);
    const others = Object.entries(ADHKAR).filter(([k]) => !k.startsWith("sunnah_")).flatMap(([, v]) => v.map((d) => d.id));
    mine.forEach((id) => expect(others).not.toContain(id));
  });

  test("well-known duas are word for word", () => {
    const all = Object.values(SUNNAH_DUAS).flat();
    const get = (id) => all.find((d) => d.id === id).arabic;
    expect(get("sleep-name")).toBe("ٱللَّهُمَّ بِٱسْمِكَ أَمُوتُ وَأَحْيَا");
    expect(get("toilet-out")).toBe("غُفْرَانَكَ، ٱلْحَمْدُ لِلَّهِ ٱلَّذِىٓ أَذْهَبَ عَنِّى ٱلْأَذَىٰ وَعَافَانِى");
    expect(get("home-in")).toBe("ٱللَّهُمَّ إِنِّىٓ أَسْأَلُكَ خَيْرَ ٱلْمَوْلِجِ وَخَيْرَ ٱلْمَخْرَجِ، بِسْمِ ٱللَّهِ وَلَجْنَا، وَبِسْمِ ٱللَّهِ خَرَجْنَا، وَعَلَى ٱللَّهِ رَبِّنَا تَوَكَّلْنَا");
    expect(ADHKAR.kids.find((d) => d.id === "k-toilet-out").arabic).toBe(get("toilet-out"));
    expect(ADHKAR.kids.find((d) => d.id === "k-sleep").arabic).toBe(get("sleep-name"));
    expect(get("masjid-in")).toBe("ٱللَّهُمَّ ٱفْتَحْ لِي أَبْوَابَ رَحْمَتِكَ");
    expect(get("dawat-host")).toContain("بَارِكْ لَهُمْ فِيمَا رَزَقْتَهُمْ");
    expect(get("travel-journey")).toContain("سُبْحَانَ ٱلَّذِي سَخَّرَ لَنَا هَٰذَا");
  });

  test("every text is translated into Hindi and Urdu", () => {
    const texts = [];
    SUNNAH_TOPICS.forEach((tp) => {
      texts.push(tp.title, tp.sub, ...tp.sunnahs.map((s) => s.text));
      SUNNAH_DUAS[tp.set].forEach((d) => texts.push(d.title, d.meaning, ...(d.note ? [d.note] : [])));
    });
    texts.forEach((x) => {
      const i = KEYS.indexOf(x);
      expect(`${x}:${i >= 0}`).toBe(`${x}:true`);
      expect(hi[i]).not.toBe(x);
      expect(ur[i]).not.toBe(x);
    });
  });

  test("unknown topic falls back to the first", () => {
    expect(sunnahTopic("nope")).toBe(SUNNAH_TOPICS[0]);
    expect(sunnahTopic("travel").key).toBe("travel");
  });
});

describe("sunnah duas behave like adhkar", () => {
  const base = { favDuas: [], adhkar: { date: "", counts: {} } };
  test("they are adhkar sets with a title", () => {
    SUNNAH_TOPICS.forEach((tp) => {
      expect(ADHKAR[tp.set]).toBe(SUNNAH_DUAS[tp.set]);
      expect(ADHKAR_SETS[tp.set].title).toBe(tp.title);
    });
  });
  test("can be saved to My duas and survive cleaning", () => {
    const s = toggleFavDua(base, "sunnah_travel", "travel-journey");
    expect(s.favDuas).toEqual(["sunnah_travel:travel-journey"]);
    expect(cleanFavDuas(s.favDuas)).toEqual(["sunnah_travel:travel-journey"]);
    expect(favDuaItems(s)[0].d.id).toBe("travel-journey");
  });
  test("can be counted", () => {
    const s = countDua(initialState("2026-12-10"), "sunnah_eat", "eat-end", 1, "2026-12-10");
    expect(s.adhkar.counts["sunnah_eat:eat-end"]).toBe(1);
  });
});

describe("sunnah screen", () => {
  test("is a route, and the Duas tab has its tile", () => {
    const nav = fs.readFileSync(path.join(__dirname, "../navigation/AppNavigator.js"), "utf8");
    expect(nav).toMatch(/name="Sunnah"/);
    const duas = fs.readFileSync(path.join(__dirname, "../src/screens/DuasScreen.js"), "utf8");
    expect(duas).toMatch(/navigation.navigate\("Sunnah"\)/);
  });
});
