// Languages. Every English string in the app is its own key: t("Your
// sections") gives the chosen language's text when there is one and the English
// otherwise, so a missing translation never shows a blank. Values in {braces}
// are filled in: t("Page {n} of {m}", { n: 3, m: 8 }).
import KEYS from "./keys";
import hiList from "./hi";
import urList from "./ur";
import arList from "./ar";
import bnList from "./bn";
import idList from "./id";
import msList from "./ms";
import trList from "./tr";
import faList from "./fa";
import frList from "./fr";
import ruList from "./ru";
import swList from "./sw";
import esList from "./es";
import deList from "./de";
import taList from "./ta";
import { LANGS, RTL_LANGS } from "./langs";

export { LANGS, RTL_LANGS };
// English -> translation, built once from the lists that share KEYS' order.
const table = (list) => {
  const out = Object.create(null);
  KEYS.forEach((k, i) => {
    if (typeof list[i] === "string" && list[i]) out[k] = list[i];
  });
  return out;
};
const LISTS = {
  hi: hiList, ur: urList, ar: arList, bn: bnList, id: idList, ms: msList, tr: trList,
  fa: faList, fr: frList, ru: ruList, sw: swList, es: esList, de: deList, ta: taList,
};
const DICT = Object.create(null);
// Each table is built the first time its language is chosen.
const dict = (lang) => {
  if (typeof lang !== "string" || !Object.prototype.hasOwnProperty.call(LISTS, lang)) return null;
  if (!DICT[lang]) DICT[lang] = table(LISTS[lang]);
  return DICT[lang];
};
let current = "en";

export const setLang = (lang) => {
  current = dict(lang) ? lang : "en";
};
export const getLang = () => current;
export const isRTL = () => RTL_LANGS.includes(current);

// The same, in a language that may not be the app's own.
export const tIn = (lang, s) => (dict(lang) || {})[s] || s;

export function t(s, vars) {
  const table = current === "en" ? null : dict(current);
  let out = (table && table[s]) || s;
  if (vars) out = out.replace(/\{(\w+)\}/g, (m, k) => (vars[k] === undefined ? m : String(vars[k])));
  return out;
}
