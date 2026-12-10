import KEYS from "../src/i18n/keys";
import { LANGS, LANG_CODES, RTL_LANGS, isLang } from "../src/i18n/langs";
import { setLang, getLang, isRTL, t } from "../src/i18n";
import { initialState, sanitize, setLanguage, STATE_VERSION } from "../src/state/logic";

const NEW = ["ar", "bn", "id", "ms", "tr", "fa", "fr", "ru", "sw", "es", "de", "ta"];
const lists = Object.fromEntries(NEW.map((c) => [c, require(`../src/i18n/${c}`).default]));
const vars = (s) => (s.match(/\{\w+\}/g) || []).sort().join(",");

describe("the twelve added languages", () => {
  afterEach(() => setLang("en"));

  it("offers English plus fourteen languages, each named in itself, English first", () => {
    expect(LANG_CODES).toEqual(["en", "ar", "ur", "hi", "bn", "id", "ms", "tr", "fa", "fr", "ru", "sw", "es", "de", "ta"]);
    expect(new Set(LANG_CODES).size).toBe(LANG_CODES.length);
    LANGS.forEach(([, name]) => expect(name.trim().length).toBeGreaterThan(1));
  });

  it.each(NEW)("%s has one line for every key, none empty", (c) => {
    const list = lists[c];
    expect(list.length).toBe(KEYS.length);
    list.forEach((tr, i) => expect(`${i}:${typeof tr === "string" && tr.trim().length > 0}`).toBe(`${i}:true`));
  });

  it.each(NEW)("%s keeps every {value} of its English line", (c) => {
    lists[c].forEach((tr, i) => expect(`${i}:${vars(tr)}`).toBe(`${i}:${vars(KEYS[i])}`));
  });

  it.each(NEW)("%s line numbers match their place", (c) => {
    const src = require("fs").readFileSync(`${__dirname}/../src/i18n/${c}.js`, "utf8");
    const nums = [...src.matchAll(/\/\* (\d+) \*\//g)].map((m) => Number(m[1]));
    expect(nums).toEqual(KEYS.map((_, i) => i));
  });

  it.each(NEW)("%s writes numbers with Latin digits, like the rest of the app", (c) => {
    lists[c].forEach((tr, i) => expect(`${i}:${/[٠-٩۰-۹০-৯]/.test(tr)}`).toBe(`${i}:false`));
  });

  it.each(NEW)("%s is really translated, not left in English", (c) => {
    const same = lists[c].filter((tr, i) => tr === KEYS[i] && /[a-z]{4,}\s+[a-z]{4,}/i.test(KEYS[i]));
    expect(same.length).toBeLessThan(KEYS.length * 0.03);
  });

  it("each language switches the text and falls back to English for unknown keys", () => {
    const sample = { ar: "اللغة", de: "Sprache", tr: "Dil", ta: "மொழி", fr: "Langue", sw: "Lugha" };
    for (const [c, word] of Object.entries(sample)) {
      setLang(c);
      expect(getLang()).toBe(c);
      expect(t("Language")).toBe(word);
      expect(t("not a key {n}", { n: 4 })).toBe("not a key 4");
    }
  });

  it("fills values in translated lines", () => {
    setLang("es");
    expect(t("{n} of {m} done", { n: 2, m: 5 })).toBe("2 de 5 hechas");
    setLang("ru");
    expect(t("Ramadan {year}", { year: 2027 })).toBe("Рамадан 2027");
  });

  it("is right to left for Arabic, Urdu and Persian only", () => {
    expect(RTL_LANGS.sort()).toEqual(["ar", "fa", "ur"]);
    for (const c of LANG_CODES) {
      setLang(c);
      expect(`${c}:${isRTL()}`).toBe(`${c}:${["ar", "fa", "ur"].includes(c)}`);
    }
  });
});

describe("choosing and saving a language", () => {
  afterEach(() => setLang("en"));

  it("starts in English", () => {
    expect(initialState().lang).toBe("en");
    expect(sanitize(null).lang).toBe("en");
  });

  it.each(LANG_CODES)("keeps %s when chosen and when the app reloads", (c) => {
    const s = setLanguage(initialState(), c);
    expect(s.lang).toBe(c);
    expect(sanitize({ ...JSON.parse(JSON.stringify(s)), v: STATE_VERSION }).lang).toBe(c);
  });

  it.each(["xx", "EN", "__proto__", "constructor", "toString", "", null, 3, {}, ["ar"]])(
    "turns a tampered or unknown language %p into English",
    (bad) => {
      expect(setLanguage(initialState(), bad).lang).toBe("en");
      expect(sanitize({ v: STATE_VERSION, lang: bad }).lang).toBe("en");
      expect(isLang(bad)).toBe(false);
      setLang(bad);
      expect(getLang()).toBe("en");
      expect(t("Language")).toBe("Language");
    },
  );
});
