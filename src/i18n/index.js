// Languages. Every English string in the app is its own key: t("Your
// sections") gives the Hindi or Urdu text when one is chosen and the English
// otherwise, so a missing translation never shows a blank. Values in {braces}
// are filled in: t("Page {n} of {m}", { n: 3, m: 8 }).
import KEYS from "./keys";
import hiList from "./hi";
import urList from "./ur";

export const LANGS = [
  ["en", "English"],
  ["hi", "हिन्दी"],
  ["ur", "اردو"],
];
// English -> translation, built once from the two lists that share KEYS' order.
const table = (list) => {
  const out = Object.create(null);
  KEYS.forEach((k, i) => {
    if (typeof list[i] === "string" && list[i]) out[k] = list[i];
  });
  return out;
};
const DICT = { hi: table(hiList), ur: table(urList) };
let current = "en";

export const setLang = (lang) => {
  current = DICT[lang] ? lang : "en";
};
export const getLang = () => current;
export const isRTL = () => current === "ur";

export function t(s, vars) {
  const table = DICT[current];
  let out = (table && table[s]) || s;
  if (vars) out = out.replace(/\{(\w+)\}/g, (m, k) => (vars[k] === undefined ? m : String(vars[k])));
  return out;
}
