// The weekly report's numbers: one Sunday-to-Saturday week read from what the
// phone already keeps. Pure logic, no React, easy to test.
import { countOf, goalMet, isKeptRest, localDate, prayedMask } from "./state/logic";

const p2 = (n) => String(n).padStart(2, "0");
export const addDays = (iso, n) => {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
};
const dow = (iso) => new Date(`${iso}T12:00:00`).getDay();

export const WEEKS_BACK = 4; // this week and the four before it
export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const weekStart = (today = localDate(), back = 0) => addDays(today, -dow(today) - 7 * back);

// The first day anything was recorded, so someone who joined on a Wednesday is
// not shown Sunday's prayers as missed.
function firstDay(state, today) {
  const all = [state.readLog, state.prayLog, state.tasbeehDays].flatMap((o) => Object.keys(o || {}));
  return all.reduce((a, b) => (b < a ? b : a), today);
}

function daysOf(state, start, today) {
  const since = firstDay(state, today);
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(start, i);
    const future = date > today;
    const secs = future ? 0 : (state.readLog || {})[date] || 0;
    const mask = future ? 0 : prayedMask(state, date, today);
    const tb = (!future && (state.tasbeehDays || {})[date]) || { n: 0, r: 0 };
    return {
      date, i, future, isToday: date === today, counted: !future && date >= since,
      secs, minutes: Math.floor(secs / 60), met: !future && goalMet(state, secs, (state.pageLog || {})[date] || 0), rest: !future && isKeptRest(state, date),
      pages: future ? 0 : (state.pageLog || {})[date] || 0,
      mask, prayers: countOf(mask), taps: tb.n, rounds: tb.r,
    };
  });
}
const sum = (days, k) => days.reduce((n, d) => n + d[k], 0);
const isActive = (d) => d.secs > 0 || d.prayers > 0 || d.taps > 0;

export const hasWeek = (state, back, today = localDate()) =>
  back >= 0 && back <= WEEKS_BACK && daysOf(state, weekStart(today, back), today).some(isActive);

// Opens on the last full week; someone who only just started sees this one.
export const openingWeek = (state, today = localDate()) => (hasWeek(state, 1, today) ? 1 : 0);

export function weekReport(state, back = 1, today = localDate()) {
  const start = weekStart(today, back);
  const days = daysOf(state, start, today);
  const counted = days.filter((d) => d.counted);
  const active = days.filter(isActive);
  const secs = sum(days, "secs");
  const prayed = sum(days, "prayers");
  const taps = sum(days, "taps");

  // The best day weighs the three equally kindly: prayers, reading, tasbeeh.
  const maxS = Math.max(1, ...days.map((d) => d.secs));
  const maxT = Math.max(1, ...days.map((d) => d.taps));
  const score = (d) => d.prayers / 5 + d.secs / maxS + (0.5 * d.taps) / maxT;
  const best = active.length > 1 ? active.reduce((a, b) => (score(b) > score(a) ? b : a)) : null;

  // The prayer that slipped most, over whole days only (today is not over).
  const whole = counted.filter((d) => !d.isToday && !d.rest);
  const per = PRAYERS.map((_, p) => whole.filter((d) => d.mask & (1 << p)).length);
  const low = Math.min(...per);
  const allFive = whole.length >= 3 && low === whole.length;
  const hardest = whole.length >= 3 && prayed > 0 && low < Math.max(...per) ? { prayer: per.indexOf(low), n: low, of: whole.length } : null;

  const before = back > 0 ? sum(daysOf(state, addDays(start, -7), today), "secs") : 0;
  const more = back > 0 && before > 0 ? Math.floor((secs - before) / 60) : 0;
  return {
    back, start, end: addDays(start, 6), days, empty: active.length === 0,
    secs, minutes: Math.floor(secs / 60), pages: sum(days, "pages"), readDays: days.filter((d) => d.secs > 0).length,
    prayed, possible: counted.reduce((n, d) => n + (d.rest ? d.prayers : 5), 0), fullDays: days.filter((d) => d.prayers === 5).length,
    taps, rounds: sum(days, "rounds"),
    best, hardest, allFive, more: more > 0 ? more : 0,
  };
}

// "13 – 19 Dec", or "27 Dec – 2 Jan" across two months.
export function weekLabel(r, t) {
  const [, m1, d1] = r.start.split("-").map(Number);
  const [, m2, d2] = r.end.split("-").map(Number);
  return m1 === m2 ? `${d1} – ${d2} ${t(MONTHS[m2 - 1])}` : `${d1} ${t(MONTHS[m1 - 1])} – ${d2} ${t(MONTHS[m2 - 1])}`;
}

export const duration = (min, t) => (min >= 60 ? t("{h} hr {m} min", { h: Math.floor(min / 60), m: min % 60 }) : t("{m} min", { m: min }));
