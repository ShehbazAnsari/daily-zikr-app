import KEYS from "../src/i18n/keys";
import hi from "../src/i18n/hi";
import ur from "../src/i18n/ur";
import { setLang, t } from "../src/i18n";

const vars = (s) => (s.match(/\{\w+\}/g) || []).sort().join(",");

describe("translations", () => {
  afterEach(() => setLang("en"));
  it("keys are unique", () => {
    expect(new Set(KEYS).size).toBe(KEYS.length);
  });
  it.each([["hi", hi], ["ur", ur]])("%s has one line for every key, none empty", (_l, list) => {
    expect(list.length).toBe(KEYS.length);
    list.forEach((tr, i) => expect(`${i}:${typeof tr === "string" && tr.trim().length > 0}`).toBe(`${i}:true`));
  });
  it.each(["hi", "ur"])("%s line numbers match their place", (l) => {
    const fs = require("fs");
    const nums = [];
    for (let p = 1; p <= 7; p++) {
      const src = fs.readFileSync(`${__dirname}/../src/i18n/${l}/p${p}.js`, "utf8");
      for (const m of src.matchAll(/\/\* (\d+) \*\//g)) nums.push(Number(m[1]));
    }
    expect(nums).toEqual(KEYS.map((_, i) => i));
  });
  it.each([["hi", hi], ["ur", ur]])("%s keeps every {value} of its English line", (_l, list) => {
    list.forEach((tr, i) => {
      if (tr) expect(`${i}:${vars(tr)}`).toBe(`${i}:${vars(KEYS[i])}`);
    });
  });
  it("falls back to English and fills values", () => {
    setLang("hi");
    expect(t("Your sections")).toBe("आपके सेक्शन");
    expect(t("not a key {n}", { n: 3 })).toBe("not a key 3");
    setLang("ur");
    expect(t("Page {n} of {m}", { n: 2, m: 8 })).toBe("صفحہ 2 / 8");
    setLang("xx");
    expect(t("Your sections")).toBe("Your sections");
  });
});

describe("every text in the code has a translation", () => {
  it("each t(\"…\") key is in keys.js", () => {
    const fs = require("fs");
    const path = require("path");
    const files = [];
    const walk = (d) => {
      for (const f of fs.readdirSync(d)) {
        const p = path.join(d, f);
        if (fs.statSync(p).isDirectory()) {
          if (!/i18n/.test(p)) walk(p);
        } else if (/\.js$/.test(f)) files.push(p);
      }
    };
    walk(path.join(__dirname, "../src"));
    const known = new Set(KEYS);
    const missing = [];
    for (const f of files) {
      const s = fs.readFileSync(f, "utf8");
      for (const m of s.matchAll(/\bt[rz]?\(\s*"((?:[^"\\]|\\.)*)"/g)) {
        const k = JSON.parse(`"${m[1]}"`);
        if (!known.has(k)) missing.push(`${path.basename(f)}: ${k}`);
      }
    }
    expect(missing).toEqual([]);
  });
});
