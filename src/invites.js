// Reminder words written as an invitation, never a scolding: a kind line, a reason from the
// Quran or authentic hadith where there is one, and an easy first step. There are many for
// each reminder and they take turns, so they never feel repeated. The words themselves are
// in data/dawat, the same ones in every language. All references are for the Alim's review.
import { getLang } from "./i18n";
import { countryOf } from "./data/cities";
import { toHijri } from "./hijri";

// Read the first time it is needed: only one of these is ever used on a phone.
const LOAD = {
  hinglish: () => require("./data/dawat/hinglish"), en: () => require("./data/dawat/en"), bn: () => require("./data/dawat/bn"),
  hi: () => require("./data/dawat/hi"), ur: () => require("./data/dawat/ur"), ar: () => require("./data/dawat/ar"), fa: () => require("./data/dawat/fa"),
  id: () => require("./data/dawat/id"), ms: () => require("./data/dawat/ms"), tr: () => require("./data/dawat/tr"), fr: () => require("./data/dawat/fr"),
  es: () => require("./data/dawat/es"), de: () => require("./data/dawat/de"), ru: () => require("./data/dawat/ru"), sw: () => require("./data/dawat/sw"), ta: () => require("./data/dawat/ta"),
};
export const VOICES = Object.keys(LOAD);
export const wordsIn = (v) => (LOAD[v] || LOAD.en)().default;

// Bengali in Bangladesh, and Bengali or Tamil for anyone who chose it, in India too;
// otherwise Hinglish in India and Pakistan;
// anywhere else the language chosen in the app.
export function voiceOf(prayer, lang = getLang()) {
  const c = countryOf(prayer);
  if (c === "BD" || lang === "bn") return "bn";
  if (lang === "ta") return "ta";
  if (c === "IN" || c === "PK") return "hinglish";
  return LOAD[lang] ? lang : "en";
}
// Set when the reminders are planned, from the saved city, or the phone's own clock before
// a city is chosen. Until then, the app's language.
let voice = null;
export const speakFor = (prayer) => (voice = prayer ? voiceOf(prayer) : null);
export const voiceNow = () => voice || getLang();

// Days since 1 Jan 1970 in local time, so the turn changes at midnight.
const dayNo = (d) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);

const prayerKind = (key, date) => (key === "dhuhr" && date.getDay() === 5 ? "jumuah" : key);
const fill = (x, vars) => x.replace(/\{(\w+)\}/g, (m, k) => (vars[k] === undefined ? m : String(vars[k])));

// The words for a reminder on a date, with the blanks filled in. A pool for one weekday
// moves on week by week, the others day by day. `salt` starts elsewhere in the pool.
export function invite(kind, date = new Date(), vars = {}, salt = 0) {
  const all = wordsIn(voiceNow());
  const k = kind === "prayer" ? prayerKind(vars.key, date) : kind === "yaseen" ? `day${date.getDay()}` : kind;
  let pool = all[k] || all.fajr;
  // The words about a streak only when there is one to keep.
  if (k === "nudge" && !(vars.n > 0)) pool = pool.filter(([a]) => !a.includes("{n}"));
  const n = /^(day|friday|jumuah|week)/.test(k) ? Math.floor((dayNo(date) + 3) / 7) : dayNo(date);
  const [title, body] = pool[(((n + salt) % pool.length) + pool.length) % pool.length];
  return { title: fill(title, vars), body: fill(body, vars) };
}

// What the morning, tasbeeh and night reminders say on a date: words of the weekday, or of
// a special day of the Hijri year. `once` marks the special ones: they must not come again
// a week later.
export function wordsFor(kind, date, offset = 0) {
  const day = (plus) => toHijri(new Date(date.getFullYear(), date.getMonth(), date.getDate() + plus, 12), offset);
  const h = day(0);
  const next = day(1);
  const say = (k, vars) => ({ once: true, kind: k, ...invite(k, date, vars) });
  if (kind === "yaseen") {
    if (h.month === 10 && h.day === 1) return say("eidFitr");
    if (h.month === 12 && h.day === 10) return say("eidAdha");
    if (h.month === 12 && h.day === 1) return say("dhulHijjah");
    if (h.month === 9) return say("ramadanDay", { day: h.day });
    return { once: false, kind: `day${date.getDay()}`, ...invite(kind, date) };
  }
  if (kind === "mulk") {
    if (next.month === 9 && next.day === 1) return say("ramadanEve");
    if (h.month === 9 && next.month === 9 && next.day >= 21) return say("qadr");
    if (next.month === 12 && next.day === 9) return say("arafahEve");
    if (next.month === 1 && next.day === 10) return say("ashuraEve");
    // Not in Ramadan, when every day is a fast, and not on 13 Dhul-Hijjah, a day of Eid.
    if (next.day === 13 && ![9, 12].includes(next.month)) return say("whiteEve");
  }
  if (kind === "tasbeeh" && h.month === 9) return say("ramadanNight");
  return { once: false, kind, ...invite(kind, date) };
}

// When to invite someone back to the Quran: two days after they last read
// it, at 7:30 PM (or tomorrow evening if that has passed). Null if they
// have never opened the full Quran, or read it today.
export const QURAN_HOUR = { hour: 19, minute: 30 };
export function quranInviteAt(lastAt, now = new Date()) {
  if (!lastAt) return null;
  const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate());
  const at = day(new Date(lastAt));
  at.setDate(at.getDate() + 2);
  at.setHours(QURAN_HOUR.hour, QURAN_HOUR.minute, 0, 0);
  if (at > now) return at;
  // Already more than a day away: this evening, or tomorrow if it has passed.
  const next = day(now);
  next.setHours(QURAN_HOUR.hour, QURAN_HOUR.minute, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);
  return next;
}

// Whole days between the last reading and a moment.
export const daysSince = (lastAt, at) => {
  const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  return Math.max(1, Math.round((day(at) - day(new Date(lastAt))) / 86400000));
};
