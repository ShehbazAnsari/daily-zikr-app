// Pure state logic: no React, no storage. Easy to test.
import { ALL_IDS, SURAHS, isSurahId } from "../data/surahs";
import { FATIMA_PHASES, FREE_TARGET, MAX_CUSTOM, MAX_GOAL, ZIKRS, isZikrId } from "../data/zikr";

export const STATE_VERSION = 1;

export const localDate = (d = new Date()) => {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

const dayBefore = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return localDate(new Date(y, m - 1, d - 1));
};

export const initialState = (today = localDate()) => ({
  v: STATE_VERSION,
  theme: "auto",
  mothersNight: null,
  readerNight: null,
  lastRead: { surah: "yaseen", page: 0 },
  pages: Object.fromEntries(ALL_IDS.map((id) => [id, 0])),
  tasbeeh: { mode: "fatima", phase: 0, count: 0, zikr: ZIKRS[0].id, freeCount: 0, target: FREE_TARGET },
  today: { date: today, rounds: 0, read: false },
  streak: { count: 0, lastDate: null },
  reminders: { yaseen: true, mulk: true, tasbeeh: true, nudge: true },
  customZikrs: [], // the user's own duas: { id, title, label, arabic, meaning }
  totals: {}, // all-time count per zikr id
  adhkar: { date: today, counts: {} }, // today's count per "set:dua" key
  prayer: { lat: null, lon: null, place: "", method: "Karachi", asr: "Hanafi", auto: true },
});

export const PRAYER_METHODS = {
  Karachi: "Karachi (India, Pakistan, Bangladesh)",
  MuslimWorldLeague: "Muslim World League",
  UmmAlQura: "Umm al-Qura (Saudi Arabia)",
  Egyptian: "Egyptian",
  Dubai: "Dubai (UAE)",
  Qatar: "Qatar",
  Kuwait: "Kuwait",
  NorthAmerica: "ISNA (North America)",
  MoonsightingCommittee: "Moonsighting Committee",
  Singapore: "Singapore, Malaysia",
  Turkey: "Turkey",
  Tehran: "Tehran (Iran)",
};

// Saved data comes from the phone's storage. Never trust its shape: keep only
// known keys with values of the right type and range, and fall back to defaults.
const int = (v, min, max, fallback) =>
  Number.isInteger(v) && v >= min && v <= max ? v : fallback;
const bool = (v, fallback) => (typeof v === "boolean" ? v : fallback);
const isDate = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
const text = (v, max) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max) : "");
export const CUSTOM_ID = /^c_[a-z0-9]{4,24}$/;

// A personal dua typed by the user. Only plain, length-limited text is kept.
export function cleanCustom(z) {
  if (!z || typeof z !== "object" || !CUSTOM_ID.test(z.id)) return null;
  const title = text(z.title, 60);
  if (!title) return null;
  return { id: z.id, title, label: text(z.label, 80) || "Your dua", arabic: text(z.arabic, 300), meaning: text(z.meaning, 300), custom: true };
}

export function sanitize(raw, today = localDate()) {
  const base = initialState(today);
  if (!raw || typeof raw !== "object" || raw.v !== STATE_VERSION) return base;
  const out = { ...base };
  out.theme = ["auto", "day", "night"].includes(raw.theme) ? raw.theme : base.theme;
  out.mothersNight = raw.mothersNight === null || typeof raw.mothersNight === "boolean" ? raw.mothersNight : null;
  out.readerNight = raw.readerNight === null || typeof raw.readerNight === "boolean" ? raw.readerNight : null;

  const pages = {};
  for (const id of ALL_IDS) {
    pages[id] = int(raw.pages && raw.pages[id], 0, SURAHS[id].pages.length - 1, 0);
  }
  out.pages = pages;

  const lr = raw.lastRead;
  out.lastRead =
    lr && isSurahId(lr.surah)
      ? { surah: lr.surah, page: int(lr.page, 0, SURAHS[lr.surah].pages.length - 1, 0) }
      : base.lastRead;

  const custom = Array.isArray(raw.customZikrs) ? raw.customZikrs.map(cleanCustom).filter(Boolean).slice(0, MAX_CUSTOM) : [];
  out.customZikrs = custom.filter((z, i) => custom.findIndex((y) => y.id === z.id) === i);
  const known = (id) => isZikrId(id) || out.customZikrs.some((z) => z.id === id);

  const totals = {};
  if (raw.totals && typeof raw.totals === "object") {
    for (const [id, n] of Object.entries(raw.totals)) {
      if (known(id)) totals[id] = int(n, 0, 100_000_000, 0);
    }
  }
  out.totals = totals;

  const t = raw.tasbeeh || {};
  const phase = int(t.phase, 0, FATIMA_PHASES.length - 1, 0);
  out.tasbeeh = {
    mode: t.mode === "free" ? "free" : "fatima",
    phase,
    count: int(t.count, 0, FATIMA_PHASES[phase].limit - 1, 0),
    zikr: known(t.zikr) ? t.zikr : ZIKRS[0].id,
    freeCount: int(t.freeCount, 0, 100_000_000, 0),
    target: int(t.target, 0, MAX_GOAL, FREE_TARGET),
  };

  const d = raw.today || {};
  out.today =
    isDate(d.date) && d.date === today
      ? { date: today, rounds: int(d.rounds, 0, 10_000, 0), read: bool(d.read, false) }
      : base.today;

  const s = raw.streak || {};
  out.streak = { count: int(s.count, 0, 100_000, 0), lastDate: isDate(s.lastDate) ? s.lastDate : null };

  const a = raw.adhkar || {};
  const counts = {};
  if (isDate(a.date) && a.date === today && a.counts && typeof a.counts === "object") {
    for (const [k, n] of Object.entries(a.counts)) {
      if (/^[a-z]{3,10}:[a-z0-9-]{2,30}$/.test(k)) counts[k] = int(n, 0, 1000, 0);
    }
  }
  out.adhkar = { date: today, counts };

  const pr = raw.prayer || {};
  const lat = typeof pr.lat === "number" && pr.lat >= -90 && pr.lat <= 90 ? pr.lat : null;
  const lon = typeof pr.lon === "number" && pr.lon >= -180 && pr.lon <= 180 ? pr.lon : null;
  out.prayer = {
    lat: lat !== null && lon !== null ? lat : null,
    lon: lat !== null && lon !== null ? lon : null,
    place: lat !== null && lon !== null ? text(pr.place, 40) : "",
    method: Object.prototype.hasOwnProperty.call(PRAYER_METHODS, pr.method) ? pr.method : "Karachi",
    asr: pr.asr === "Shafi" ? "Shafi" : "Hanafi",
    auto: bool(pr.auto, true),
  };

  const r = raw.reminders || {};
  out.reminders = {
    yaseen: bool(r.yaseen, true),
    mulk: bool(r.mulk, true),
    tasbeeh: bool(r.tasbeeh, true),
    nudge: bool(r.nudge, true),
  };
  return out;
}

// A new day starts: today's counters reset, the streak survives.
export function rollDay(state, today = localDate()) {
  if (state.today.date === today) return state;
  return { ...state, today: { date: today, rounds: 0, read: false }, adhkar: { date: today, counts: {} } };
}

// Reading or a finished tasbeeh round keeps the streak alive.
export function markActive(state, today = localDate()) {
  const { lastDate, count } = state.streak;
  if (lastDate === today) return state;
  const next = lastDate === dayBefore(today) ? count + 1 : 1;
  return { ...state, streak: { count: next, lastDate: today } };
}

// The streak shown on screen: it is broken if neither today nor yesterday was active.
export function visibleStreak(state, today = localDate()) {
  const { lastDate, count } = state.streak;
  if (lastDate === today || lastDate === dayBefore(today)) return count;
  return 0;
}

export function openPage(state, surah, page, today = localDate()) {
  if (!isSurahId(surah)) return state;
  const p = Math.max(0, Math.min(SURAHS[surah].pages.length - 1, page | 0));
  let next = rollDay(state, today);
  next = {
    ...next,
    lastRead: { surah, page: p },
    pages: { ...next.pages, [surah]: p },
    today: { ...next.today, read: true },
  };
  return markActive(next, today);
}

// One tap on the counter. Returns the new state and what happened, so the
// screen can pick the right haptic and celebration.
export function tap(state, today = localDate()) {
  let s = rollDay(state, today);
  const t = s.tasbeeh;
  if (t.mode === "free") {
    const freeCount = t.freeCount + 1;
    s = { ...s, tasbeeh: { ...t, freeCount }, totals: { ...s.totals, [t.zikr]: (s.totals[t.zikr] || 0) + 1 } };
    if (t.target > 0 && freeCount % t.target === 0) {
      s = markActive({ ...s, today: { ...s.today, rounds: s.today.rounds + 1 } }, today);
      return { state: s, event: "round" };
    }
    return { state: s, event: "count" };
  }
  const limit = FATIMA_PHASES[t.phase].limit;
  const count = t.count + 1;
  if (count < limit) return { state: { ...s, tasbeeh: { ...t, count } }, event: "count" };
  if (t.phase < FATIMA_PHASES.length - 1) {
    return { state: { ...s, tasbeeh: { ...t, phase: t.phase + 1, count: 0 } }, event: "phase" };
  }
  s = { ...s, tasbeeh: { ...t, phase: 0, count: 0 }, today: { ...s.today, rounds: s.today.rounds + 1 } };
  return { state: markActive(s, today), event: "round" };
}

export function resetCounter(state) {
  const t = state.tasbeeh;
  return {
    ...state,
    tasbeeh: t.mode === "free" ? { ...t, freeCount: 0 } : { ...t, phase: 0, count: 0 },
  };
}

// "auto" follows the clock: night from 7 PM to 6 AM.
export const NIGHT_FROM = 19;
export const DAY_FROM = 6;
export function isNight(theme, date = new Date()) {
  if (theme === "night") return true;
  if (theme === "day") return false;
  const h = date.getHours();
  return h >= NIGHT_FROM || h < DAY_FROM;
}

// Where the counter stands in its goal, and on the 33-bead loop.
// count: shown number, beads: lit beads (0..33), loop / loops: which pass
// around the beads, progress: 0..1 towards the goal.
export function freeProgress(freeCount, target, beads = 33) {
  const inGoal = target > 0 ? (freeCount % target === 0 && freeCount > 0 ? target : freeCount % target) : freeCount;
  const lit = inGoal === 0 ? 0 : ((inGoal - 1) % beads) + 1;
  const loop = inGoal === 0 ? 1 : Math.floor((inGoal - 1) / beads) + 1;
  const loops = target > 0 ? Math.ceil(target / beads) : null;
  const progress = target > 0 ? inGoal / target : lit / beads;
  return { count: inGoal, beads: lit, loop, loops, progress };
}

export function addCustom(state, { title, arabic, meaning }, idSeed = Math.random().toString(36).slice(2, 10)) {
  if (state.customZikrs.length >= MAX_CUSTOM) return state;
  const z = cleanCustom({ id: `c_${idSeed.replace(/[^a-z0-9]/g, "").slice(0, 20) || "dua0"}`, title, label: "Your dua", arabic, meaning });
  if (!z || state.customZikrs.some((y) => y.id === z.id)) return state;
  return { ...state, customZikrs: [z, ...state.customZikrs], tasbeeh: { ...state.tasbeeh, mode: "free", zikr: z.id, freeCount: 0 } };
}

export function removeCustom(state, id) {
  const customZikrs = state.customZikrs.filter((z) => z.id !== id);
  const totals = { ...state.totals };
  delete totals[id];
  const zikr = state.tasbeeh.zikr === id ? ZIKRS[0].id : state.tasbeeh.zikr;
  return { ...state, customZikrs, totals, tasbeeh: { ...state.tasbeeh, zikr, freeCount: zikr === state.tasbeeh.zikr ? state.tasbeeh.freeCount : 0 } };
}

// One tap on a dua card: counts up to the number of times it should be said.
export function countDua(state, set, id, max, today = localDate()) {
  let s = rollDay(state, today);
  const key = `${set}:${id}`;
  const n = s.adhkar.counts[key] || 0;
  if (n >= max) return s;
  s = { ...s, adhkar: { date: today, counts: { ...s.adhkar.counts, [key]: n + 1 } } };
  return n + 1 === max ? markActive(s, today) : s;
}

// Location is kept only to about 1 km, and only on the phone.
// Save a place (rounded to about 1 km). While the method is on "auto", the
// calculation method and Asr follow what is usual in that country.
export function setPrayerPlace(state, lat, lon, place = "", defaults = null) {
  const r = (v) => Math.round(v * 100) / 100;
  if (typeof lat !== "number" || typeof lon !== "number" || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return state;
  const next = { ...state.prayer, lat: r(lat), lon: r(lon), place: text(place, 40) };
  if (state.prayer.auto && defaults && PRAYER_METHODS[defaults.method]) {
    next.method = defaults.method;
    next.asr = defaults.asr === "Shafi" ? "Shafi" : "Hanafi";
  }
  return { ...state, prayer: next };
}

// Choosing a method or Asr by hand turns "auto" off; resetting turns it back on.
export function setPrayerMethod(state, method, asr) {
  const pr = state.prayer;
  return {
    ...state,
    prayer: {
      ...pr,
      method: PRAYER_METHODS[method] ? method : pr.method,
      asr: asr === "Shafi" || asr === "Hanafi" ? asr : pr.asr,
      auto: false,
    },
  };
}
