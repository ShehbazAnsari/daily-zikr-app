// Good Deeds, laid around the prayers of the day. `auto`: the app knows by itself
// that it was done here; it can be ticked by hand too, for what was done elsewhere.
import { ADHKAR } from "./adhkar";
import { goalMet, setFast, toggleDeed, toggleTaraweeh } from "../state/logic";
import { toHijri } from "../hijri";

const adhkarDone = (set) => (s) => ADHKAR[set].every((d) => (s.adhkar.counts[`${set}:${d.id}`] || 0) >= d.count);
const read = (id) => (s) => s.finished[id] === s.today.date;

const adhkar = (id, slot, title) => ({ id, slot, title, sub: "Ticked when you finish them here", auto: adhkarDone(id), go: ["Adhkar", { set: id }] });
const surah = (id, slot, title, sub, extra) => ({ id, slot, title, sub, auto: read(id), go: ["Reader", { surah: id }], ...extra });
const QURAN = { id: "quran", slot: "fajr", title: "Quran", sub: "Your daily reading goal", auto: (s) => goalMet(s, s.habit.seconds, s.habit.pages.length), go: ["Main", { screen: "Quran" }] };
const SALAWAT = { id: "salawat", slot: "noon", title: "Send salawat", sub: "For each one, Allah sends ten blessings (Muslim 408)" };
const SADAQAH = { id: "sadaqah", slot: "noon", title: "Give a little sadaqah", sub: "A kind word is charity too (Bukhari 2989)" };
const YASEEN = surah("yaseen", "fajr", "Surah Yaseen", "8 pages in the morning");
const KAHF = surah("kahf", "noon", "Surah Al-Kahf", "The light of Friday (Al-Hakim 3392)", { friday: true });
const WAQIAH = surah("waqiah", "maghrib", "Surah Al-Waqiah", "6 pages in the evening");
const MULK = surah("mulk", "isha", "Surah Mulk", "4 pages before sleep");
const FATIMA = { id: "fatima", slot: "isha", title: "Tasbeeh-e-Fatima", sub: "33 · 33 · 34 before sleep", auto: (s) => s.today.rounds > 0, go: ["Main", { screen: "Tasbeeh" }] };

// `friday`: on Fridays only.
export const DEEDS = [adhkar("morning", "fajr", "Morning adhkar"), YASEEN, QURAN, KAHF, SALAWAT, SADAQAH, adhkar("evening", "noon", "Evening adhkar"), WAQIAH, FATIMA, MULK];

// Ramadan has its own day. The fast, Taraweeh and the para are the same ticks as on the
// Ramadan page: marked in one place, marked in both. `last10`: from the eve of the 21st.
export const RAMADAN_DEEDS = [
  { id: "sehri", slot: "sehri", title: "Eat sehri", sub: "There is blessing in it (Bukhari 1923)" },
  { id: "tahajjud", slot: "sehri", title: "Tahajjud and dua", sub: "Even two rakats before Fajr" },
  { id: "fast", slot: "sehri", title: "I'm fasting today", sub: "Also ticked in your 30 days" },
  adhkar("morning", "fajr", "Morning adhkar"), YASEEN,
  { id: "para", slot: "fajr", title: "Read a para", sub: "One a day is a khatam in the month", go: ["Ramadan", { para: true }], auto: (s, c) => (s.khatam[c.year] || []).some((v) => v === c.day) },
  KAHF, SADAQAH, SALAWAT, adhkar("evening", "noon", "Evening adhkar"),
  { id: "iftardua", slot: "maghrib", title: "Dua at iftar", sub: "The dua of the fasting person is not turned back (Tirmidhi 3598)", go: ["Ramadan", { tab: "duas" }] },
  { id: "feed", slot: "maghrib", title: "Share your iftar", sub: "The same reward as the one who fasted (Tirmidhi 807)" },
  WAQIAH,
  { id: "taraweeh", slot: "isha", title: "Taraweeh", sub: "Also ticked in your 30 days" },
  { id: "qadr", slot: "isha", title: "Look for Laylatul Qadr", sub: "Better than a thousand months (Quran 97:3)", go: ["Ramadan", { tab: "duas" }], last10: true },
  FATIMA, MULK,
];

// What kind of day it is: Friday, or a day of Ramadan with its number.
export function deedDay(state) {
  const d = new Date(`${state.today.date}T12:00:00`);
  const h = toHijri(d, state.hijriOffset);
  return { friday: d.getDay() === 5, ramadan: h.month === 9, day: h.day, year: h.year };
}

const excused = (s, c) => !!s.rest.since || (s.fasts[c.year] || [])[c.day - 1] === "e";
const LINKED = {
  fast: { is: (s, c) => (s.fasts[c.year] || [])[c.day - 1] === "f", flip: (s, c) => setFast(s, c.year, c.day, LINKED.fast.is(s, c) ? "" : "f") },
  taraweeh: { is: (s, c) => !!(s.taraweeh[c.year] || [])[c.day - 1], flip: (s, c) => toggleTaraweeh(s, c.year, c.day) },
};

// Today's list: each deed with whether it is done, and whether the app ticked it.
export function deedsToday(state) {
  const { done, own } = state.deeds;
  const live = state.deeds.date === state.today.date;
  const c = deedDay(state);
  const list = (c.ramadan ? RAMADAN_DEEDS : DEEDS).filter((d) => (!d.friday || c.friday) && (!d.last10 || c.day >= 20)
    && !(c.ramadan && excused(state, c) && ["fast", "taraweeh", "tahajjud"].includes(d.id)));
  return [...list, ...own.map((d) => ({ ...d, own: true }))].map((d) => {
    if (c.ramadan && LINKED[d.id]) return { ...d, self: false, done: LINKED[d.id].is(state, c) };
    const self = !!d.auto && !!d.auto(state, c);
    return { ...d, self, done: self || (live && !!done[d.id]) };
  });
}

export function flipDeed(state, id, today) {
  const c = deedDay(state);
  return c.ramadan && LINKED[id] ? LINKED[id].flip(state, c) : toggleDeed(state, id, today);
}

// How much of the day's list is done, 0 to 100.
export function deedsPercent(state) {
  const list = deedsToday(state);
  return list.length ? Math.round((list.filter((d) => d.done).length / list.length) * 100) : 0;
}
