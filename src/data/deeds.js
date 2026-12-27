// Good Deeds, laid around the prayers of the day. `auto`: the app knows by itself
// that it was done here; it can be ticked by hand too, for what was done elsewhere.
import { ADHKAR } from "./adhkar";
import { goalMet } from "../state/logic";

const adhkarDone = (set) => (s) => ADHKAR[set].every((d) => (s.adhkar.counts[`${set}:${d.id}`] || 0) >= d.count);
const read = (id) => (s) => s.finished[id] === s.today.date;

export const DEEDS = [
  { id: "morning", slot: "fajr", title: "Morning adhkar", sub: "Ticked when you finish them here", auto: adhkarDone("morning"), go: ["Adhkar", { set: "morning" }] },
  { id: "quran", slot: "fajr", title: "Quran", sub: "Your daily reading goal", auto: (s) => goalMet(s, s.habit.seconds, s.habit.pages.length), go: ["Main", { screen: "Quran" }] },
  { id: "salawat", slot: "noon", title: "Send salawat", sub: "For each one, Allah sends ten blessings (Muslim 408)" },
  { id: "sadaqah", slot: "noon", title: "Give a little sadaqah", sub: "A kind word is charity too (Bukhari 2989)" },
  { id: "evening", slot: "noon", title: "Evening adhkar", sub: "Ticked when you finish them here", auto: adhkarDone("evening"), go: ["Adhkar", { set: "evening" }] },
  { id: "fatima", slot: "isha", title: "Tasbeeh-e-Fatima", sub: "33 · 33 · 34 before sleep", auto: (s) => s.today.rounds > 0, go: ["Main", { screen: "Tasbeeh" }] },
  { id: "mulk", slot: "isha", title: "Surah Mulk", sub: "Before sleep", auto: read("mulk"), go: ["Reader", { surah: "mulk" }] },
];

// Today's list: each deed with whether it is done, and whether the app ticked it.
export function deedsToday(state) {
  const { done, own } = state.deeds;
  const live = state.deeds.date === state.today.date;
  return [...DEEDS, ...own.map((d) => ({ ...d, own: true }))].map((d) => {
    const self = !!d.auto && d.auto(state);
    return { ...d, self, done: self || (live && !!done[d.id]) };
  });
}
