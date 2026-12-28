// Pure state logic: no React, no storage. Easy to test.
import { deedsPercent } from "../data/deeds";
import { addRead, cleanRead, dropRead } from "../quranRead";
import { ALL_IDS, MOTHER_IDS, SURAHS, isSurahId } from "../data/surahs";
import { ZAKAT_DEFAULT, cleanZakat } from "../zakat";
import { clockNow } from "../clock";
import { isLang } from "../i18n/langs";
import { toHijri } from "../hijri";
import { ADHKAR } from "../data/adhkar";
import { FATIMA_PHASES, FREE_TARGET, MAX_CUSTOM, MAX_GOAL, ZIKRS, isZikrId } from "../data/zikr";
import { BEAD_IDS, DEFAULT_BEAD, DEFAULT_SCENE, SCENE_IDS } from "../data/beadIds";

export const STATE_VERSION = 1;

// Today by the app clock (the real time, except in design previews).
export const localDate = (d = clockNow()) => {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

const dayBefore = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return localDate(new Date(y, m - 1, d - 1));
};
const dayAfter = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return localDate(new Date(y, m - 1, d + 1));
};

// Rest Days: `since` is the first day of the ones running now (null when none);
// spans are the past ones, [first day, last day, 1 if the streak was kept safe].
export const REST_DEFAULT = { since: null, spans: [], quiet: true, keep: true, fasts: true, hide: false, tip: false };

export const initialState = (today = localDate()) => ({
  v: STATE_VERSION,
  theme: "auto",
  lang: "en", // one of LANG_CODES in i18n/langs.js; English by default
  mothersNight: null,
  readerNight: null,
  lastRead: { kind: "surah", surah: "yaseen", page: 0 },
  lastReadAt: null, // when any Quran page (a surah or the full Quran) was last read, for the "come back" reminder
  pages: Object.fromEntries(ALL_IDS.map((id) => [id, 0])), // page within each selected surah
  finished: {}, // surah id -> the day its last page was reached
  quran: { page: 0, far: 0, mark: null, bookmarks: [], khatams: 0, history: [], read: [] }, // full Quran (Quran Majeed tab)
  habit: { date: today, seconds: 0, hasanat: 0, pages: [] }, // today's reading
  hasanatTotal: 0,
  readGoal: 10, // minutes of Quran a day
  goalKind: "min", // the daily goal counts "min" (minutes) or "page"
  pageGoal: 4, // pages of Quran a day, when goalKind is "page"
  rest: { ...REST_DEFAULT }, // days without namaz, for women; kept only on the phone
  deeds: { date: today, done: {}, own: [], log: {} }, // Good Deeds: today's ticks, and the ones the user added
  readLog: {}, // date -> seconds read that day (last LOG_DAYS days)
  pageLog: {}, // date -> different Quran pages read that day (last LOG_DAYS days), for the weekly report
  prayed: { date: today, done: [false, false, false, false, false] },
  prayStreak: { count: 0, lastDate: null }, // kept from before prayLog, see visiblePrayStreak
  prayLog: {}, // "YYYY-MM-DD" -> prayers prayed that day, one bit each (Fajr = 1 … Isha = 16)
  taraweeh: {}, // Hijri year -> 30 booleans
  hijriOffset: 0,
  textScale: 1, // reading text size: 1, 1.15 or 1.3
  fasts: {}, // Hijri year -> 30 marks: "" | "f" (fasted) | "m" (missed) | "e" (excused)
  qaza: { owed: 0, done: 0 }, // fasts to make up
  qazaSalah: { left: [0, 0, 0, 0, 0, 0], made: 0 }, // prayers to make up: Fajr, Dhuhr, Asr, Maghrib, Isha, Witr
  khatam: {}, // Hijri year -> 30 paras (juz): false, or the Ramadan day it was read (true = day not known)
  zakat: { ...ZAKAT_DEFAULT }, // the zakat calculator's last inputs (see src/zakat.js)
  mothers: { due: null, practices: { date: today, done: {} }, bag: null, names: [], letters: [], surahs: {} },
  feel: { haptic: "light", sound: "off" }, // Tasbeeh taps: vibration "off" | "light" | "strong"; sound: one of SOUNDS
  tasbeeh: { mode: "count", phase: 0, count: 0, zikr: ZIKRS[0].id, freeCount: 0, target: FREE_TARGET, plain: 0, plainTarget: 0, plainTotal: 0, bead: DEFAULT_BEAD, scene: DEFAULT_SCENE, wx: 1 }, // plain*: the simple counter for any dua; bead and scene: the look
  today: { date: today, rounds: 0, read: false },
  streak: { count: 0, lastDate: null, freezeMonth: null, freezesUsed: 0 },
  reminders: { ayah: true, yaseen: true, mulk: true, waqiah: true, tasbeeh: true, nudge: true, friday: true, ramadan: true, quran: true, weekly: true },
  customZikrs: [], // the user's own duas: { id, title, label, arabic, meaning }
  totals: {}, // all-time count per zikr id
  tasbeehTotal: 0, // every tap on the Tasbeeh tab, all three counters together
  tasbeehDays: {}, // "YYYY-MM-DD": { n: taps, r: rounds }, the last LOG_DAYS days, for the week of light and the weekly report
  adhkar: { date: today, counts: {} }, // today's count per "set:dua" key
  favQuran: [], // paras and surahs marked with a star, "p3" or "s36", newest first
  favDuas: [], // the user's saved duas, as "set:dua" keys, newest first
  guideFor: "m", // How to pray: pictures of a man ("m") or a woman ("w")
  placeAsked: false, // the card of the first launch about the city has been answered
  prayer: { lat: null, lon: null, place: "", country: "", tz: "", method: "Karachi", asr: "Hanafi", auto: true, notify: [true, true, true, true, true] },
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
  Malaysia: "Malaysia",
  Indonesia: "Indonesia",
  Morocco: "Morocco",
  Tunisia: "Tunisia",
  Jordan: "Jordan",
  Russia: "Russia",
  France: "France",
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
  out.lang = isLang(raw.lang) ? raw.lang : base.lang;
  out.mothersNight = raw.mothersNight === null || typeof raw.mothersNight === "boolean" ? raw.mothersNight : null;
  out.readerNight = raw.readerNight === null || typeof raw.readerNight === "boolean" ? raw.readerNight : null;

  const q = raw.quran || {};
  const okAyah = (v) => v && Number.isInteger(v.surah) && v.surah >= 1 && v.surah <= 114 && Number.isInteger(v.ayah) && v.ayah >= 1 && v.ayah <= 286;
  const marks = Array.isArray(q.bookmarks) ? q.bookmarks.filter(okAyah) : [];
  out.quran = {
    page: int(q.page, 0, QURAN_MAX_PAGE, 0),
    mark: okAyah(q.mark) ? { surah: q.mark.surah, ayah: q.mark.ayah } : null,
    bookmarks: marks
      .map((m) => ({ surah: m.surah, ayah: m.ayah, page: int(m.page, 0, QURAN_MAX_PAGE, 0) }))
      .filter((m, i, all) => all.findIndex((c) => c.surah === m.surah && c.ayah === m.ayah) === i)
      .slice(0, MAX_BOOKMARKS),
    khatams: int(q.khatams, 0, 10_000, 0),
    far: int(q.far, 0, QURAN_MAX_PAGE, 0),
    history: cleanHistory(q.history),
    // Before pages were counted one by one, only an unbroken reading from the start was known.
    read: Array.isArray(q.read) ? cleanRead(q.read) : cleanRead([[0, int(q.far, 0, QURAN_MAX_PAGE, 0)]]),
  };

  const pages = {};
  for (const id of ALL_IDS) {
    pages[id] = int(raw.pages && raw.pages[id], 0, SURAHS[id].pages.length - 1, 0);
  }
  out.pages = pages;
  const fin = {};
  if (raw.finished && typeof raw.finished === "object") {
    for (const id of ALL_IDS) if (isDate(raw.finished[id])) fin[id] = raw.finished[id];
  }
  out.finished = fin;

  const lr = raw.lastRead || {};
  if (lr.kind === "quran") out.lastRead = { kind: "quran", surah: null, page: int(lr.page, 0, QURAN_MAX_PAGE, 0) };
  else if (isSurahId(lr.surah)) out.lastRead = { kind: "surah", surah: lr.surah, page: int(lr.page, 0, SURAHS[lr.surah].pages.length - 1, 0) };
  else out.lastRead = base.lastRead;
  out.lastReadAt = Number.isFinite(raw.lastReadAt) && raw.lastReadAt > 0 && raw.lastReadAt < 4102444800000 ? raw.lastReadAt : null;

  const h = raw.habit || {};
  out.habit =
    isDate(h.date) && h.date === today
      ? {
          date: today,
          seconds: int(h.seconds, 0, 86_400, 0),
          hasanat: int(h.hasanat, 0, 100_000_000, 0),
          pages: Array.isArray(h.pages) ? h.pages.filter((n) => Number.isInteger(n) && n >= 0 && n < 200_000).slice(0, 700) : [],
        }
      : base.habit;
  out.hasanatTotal = int(raw.hasanatTotal, 0, 1_000_000_000_000, 0);
  out.readGoal = READ_GOALS.includes(raw.readGoal) ? raw.readGoal : 10;
  out.goalKind = raw.goalKind === "page" ? "page" : "min";
  out.pageGoal = PAGE_GOALS.includes(raw.pageGoal) ? raw.pageGoal : 4;
  out.rest = cleanRest(raw.rest, today);
  out.deeds = cleanDeeds(raw.deeds, today);
  const log = {};
  if (raw.readLog && typeof raw.readLog === "object") {
    for (const [d, n] of Object.entries(raw.readLog)) if (isDate(d) && d <= today) log[d] = int(n, 0, 86_400, 0);
  }
  out.readLog = trimLog(log);
  const pl = {};
  if (raw.pageLog && typeof raw.pageLog === "object") {
    for (const [d, n] of Object.entries(raw.pageLog)) if (isDate(d) && d <= today) pl[d] = int(n, 0, 700, 0);
  }
  if (out.habit.pages.length) pl[today] = Math.max(pl[today] || 0, out.habit.pages.length);
  out.pageLog = trimLog(pl);

  const pd = raw.prayed || {};
  out.prayed =
    isDate(pd.date) && pd.date === today && Array.isArray(pd.done) && pd.done.length === 5
      ? { date: today, done: pd.done.map((v) => v === true) }
      : base.prayed;
  const ps = raw.prayStreak || {};
  out.prayStreak = { count: int(ps.count, 0, 100_000, 0), lastDate: isDate(ps.lastDate) ? ps.lastDate : null };
  out.prayLog = cleanPrayLog(raw.prayLog, today);
  if (out.prayed.date === today && out.prayed.done.some(Boolean)) out.prayLog[today] = maskOf(out.prayed.done);
  out.hijriOffset = int(raw.hijriOffset, -2, 2, 0);
  out.textScale = TEXT_SCALES.includes(raw.textScale) ? raw.textScale : 1;
  const years = (obj, ok) => {
    const res = {};
    if (obj && typeof obj === "object") {
      for (const [y, arr] of Object.entries(obj).slice(-10)) {
        if (/^1[4-5]\d{2}$/.test(y) && Array.isArray(arr) && arr.length === 30) res[y] = arr.map(ok);
      }
    }
    return res;
  };
  out.fasts = years(raw.fasts, (v) => (["f", "m", "e"].includes(v) ? v : ""));
  // Older saves kept "Juz N read on day N" as true at index N-1: keep that day.
  out.khatam = {};
  for (const [y, arr] of Object.entries(years(raw.khatam, (v) => v))) {
    out.khatam[y] = arr.map((v, i) => (v === true ? i + 1 : Number.isInteger(v) && v >= 1 && v <= 30 ? v : false));
  }
  out.taraweeh = years(raw.taraweeh, (v) => v === true);
  const qz = raw.qaza || {};
  out.qaza = { owed: int(qz.owed, 0, 10_000, 0), done: int(qz.done, 0, 10_000, 0) };
  out.mothers = cleanMothers(raw.mothers, today);
  out.zakat = cleanZakat(raw.zakat);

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
  out.tasbeehDays = cleanTasbeehDays(raw.tasbeehDays);

  const t = raw.tasbeeh || {};
  const phase = int(t.phase, 0, FATIMA_PHASES.length - 1, 0);
  out.tasbeeh = {
    // The General counter comes first. Saved data from before the bead
    // styles existed opens on it once; after that the last mode is kept.
    mode: TASBEEH_MODES.includes(t.mode) && BEAD_IDS.includes(t.bead) ? t.mode : "count",
    phase,
    count: int(t.count, 0, FATIMA_PHASES[phase].limit - 1, 0),
    zikr: known(t.zikr) ? t.zikr : ZIKRS[0].id,
    freeCount: int(t.freeCount, 0, 100_000_000, 0),
    target: int(t.target, 0, MAX_GOAL, FREE_TARGET),
    plain: int(t.plain, 0, 100_000_000, 0),
    plainTarget: int(t.plainTarget, 0, MAX_GOAL, 0),
    plainTotal: int(t.plainTotal, 0, 1_000_000_000, 0),
    bead: BEAD_IDS.includes(t.bead) ? t.bead : DEFAULT_BEAD,
    // "auto" (by prayer time) was the old default; the stone's own day/night scene replaces it.
    // "beads" was the default before the weather came (wx): that opens on the weather once.
    scene: SCENE_IDS.includes(t.scene) && t.scene !== "auto" && (t.wx || t.scene !== "beads") ? t.scene : DEFAULT_SCENE,
    wx: 1,
  };
  // One all-time number for the whole Tasbeeh tab. Saved data from before it
  // existed starts from the dhikr totals and the simple counter.
  const counted = Object.values(totals).reduce((a, n) => a + n, 0) + out.tasbeeh.plainTotal;
  out.tasbeehTotal = int(raw.tasbeehTotal, 0, 2_000_000_000, Math.min(2_000_000_000, counted));

  const d = raw.today || {};
  out.today =
    isDate(d.date) && d.date === today
      ? { date: today, rounds: int(d.rounds, 0, 10_000, 0), read: bool(d.read, false) }
      : base.today;

  const s = raw.streak || {};
  out.streak = {
    count: int(s.count, 0, 100_000, 0),
    lastDate: isDate(s.lastDate) ? s.lastDate : null,
    freezeMonth: typeof s.freezeMonth === "string" && /^\d{4}-\d{2}$/.test(s.freezeMonth) ? s.freezeMonth : null,
    freezesUsed: int(s.freezesUsed, 0, FREEZES, 0),
  };

  const a = raw.adhkar || {};
  const counts = {};
  if (isDate(a.date) && a.date === today && a.counts && typeof a.counts === "object") {
    for (const [k, n] of Object.entries(a.counts)) {
      if (/^[a-z]{3,10}:[a-z0-9-]{2,30}$/.test(k)) counts[k] = int(n, 0, 1000, 0);
    }
  }
  out.adhkar = { date: today, counts };
  out.favDuas = cleanFavDuas(raw.favDuas);
  out.favQuran = cleanFavQuran(raw.favQuran);
  out.qazaSalah = cleanQazaSalah(raw.qazaSalah);
  out.feel = cleanFeel(raw.feel);

  out.guideFor = raw.guideFor === "w" ? "w" : "m";
  out.placeAsked = bool(raw.placeAsked, false);
  const pr = raw.prayer || {};
  const lat = typeof pr.lat === "number" && pr.lat >= -90 && pr.lat <= 90 ? pr.lat : null;
  const lon = typeof pr.lon === "number" && pr.lon >= -180 && pr.lon <= 180 ? pr.lon : null;
  out.prayer = {
    lat: lat !== null && lon !== null ? lat : null,
    lon: lat !== null && lon !== null ? lon : null,
    place: lat !== null && lon !== null ? text(pr.place, 40) : "",
    country: lat !== null && lon !== null && /^[A-Z]{2}$/.test(pr.country) ? pr.country : "",
    tz: lat !== null && lon !== null && typeof pr.tz === "string" && /^[A-Za-z_]{2,20}(\/[A-Za-z_-]{2,30}){0,2}$/.test(pr.tz) ? pr.tz : "",
    method: Object.prototype.hasOwnProperty.call(PRAYER_METHODS, pr.method) ? pr.method : "Karachi",
    asr: pr.asr === "Shafi" ? "Shafi" : "Hanafi",
    auto: bool(pr.auto, true),
    notify: Array.isArray(pr.notify) && pr.notify.length === 5 ? pr.notify.map((v) => v !== false) : [true, true, true, true, true],
  };

  const r = raw.reminders || {};
  out.reminders = {
    ayah: bool(r.ayah, true),
    yaseen: bool(r.yaseen, true),
    mulk: bool(r.mulk, true),
    waqiah: bool(r.waqiah, true),
    tasbeeh: bool(r.tasbeeh, true),
    nudge: bool(r.nudge, true),
    friday: bool(r.friday, true),
    weekly: bool(r.weekly, true),
    ramadan: bool(r.ramadan, true),
    quran: bool(r.quran, true),
  };
  return out;
}

// A new day starts: today's counters reset, the streak survives.
export function rollDay(state, today = localDate()) {
  if (state.today.date === today) return state;
  // Flying west can move the phone's date back a day: keep today's counts
  // instead of wiping them. A real new day always moves forward.
  if (today < state.today.date && dayBefore(state.today.date) === today) return state;
  return restFasts({
    ...state,
    deeds: { ...state.deeds, date: today, done: {}, log: cleanDeedLog({ ...state.deeds.log, [state.today.date]: deedsPercent(state) }) },
    today: { date: today, rounds: 0, read: false },
    adhkar: { date: today, counts: {} },
    habit: { date: today, seconds: 0, hasanat: 0, pages: [] },
    prayed: { date: today, done: [false, false, false, false, false] },
    mothers: { ...state.mothers, practices: { date: today, done: {} } },
  }, today);
}

// Two missed days a month are forgiven ("streak freeze"), for illness or travel.
export const FREEZES = 2;
const freezesLeft = (streak, today) => (streak.freezeMonth === today.slice(0, 7) ? FREEZES - streak.freezesUsed : FREEZES);

// Reading or a finished tasbeeh round keeps the streak alive.
export function markActive(state, today = localDate()) {
  const st = state.streak;
  if (st.lastDate && st.lastDate >= today) return state; // same day, or the clock went back
  const y = dayToKeep(state, today);
  if (st.lastDate === y) return { ...state, streak: { ...st, count: st.count + 1, lastDate: today } };
  if (st.lastDate === dayToKeep(state, y) && st.count > 0 && freezesLeft(st, today) > 0) {
    const month = today.slice(0, 7);
    const used = st.freezeMonth === month ? st.freezesUsed + 1 : 1;
    return { ...state, streak: { count: st.count + 1, lastDate: today, freezeMonth: month, freezesUsed: used } };
  }
  return { ...state, streak: { ...st, count: 1, lastDate: today } };
}

// The day before `day` that had to be active for the streak: Rest Days are stepped over.
function dayToKeep(state, day) {
  let d = dayBefore(day);
  for (let i = 0; i < 200 && d !== state.streak.lastDate && isKeptRest(state, d); i++) d = dayBefore(d);
  return d;
}

// The streak shown on screen: it is broken if neither today nor yesterday was active.
export function visibleStreak(state, today = localDate()) {
  const st = state.streak;
  const y = dayToKeep(state, today);
  if (st.lastDate && st.lastDate >= y) return st.count;
  if (st.lastDate === dayToKeep(state, y) && freezesLeft(st, today) > 0) return st.count;
  return 0;
}

export const streakFreezesLeft = (state, today = localDate()) => freezesLeft(state.streak, today);

export const surahPages = (id) => SURAHS[id].pages.length;

export function openPage(state, surah, page, today = localDate(), at = Date.now()) {
  if (!isSurahId(surah)) return state;
  const p = Math.max(0, Math.min(surahPages(surah) - 1, page | 0));
  let next = rollDay(state, today);
  next = {
    ...next,
    lastRead: { kind: "surah", surah, page: p },
    lastReadAt: at,
    pages: { ...next.pages, [surah]: p },
    finished: p === surahPages(surah) - 1 ? { ...next.finished, [surah]: today } : next.finished,
    today: { ...next.today, read: true },
  };
  // Read to its last page: the Mothers tracker ticks it too, for a mother who keeps one.
  if (p === surahPages(surah) - 1 && state.finished[surah] !== today && MOTHER_IDS.includes(surah)
    && (next.mothers.due || Object.keys(next.mothers.surahs).length) && !(next.mothers.surahs[today] || []).includes(surah)) {
    next = toggleMotherSurah(next, surah, today);
  }
  return markActive(next, today);
}

// Where a surah opens: the saved page, except that a surah finished on an
// earlier day starts again from its first page (a new recitation).
export function resumePage(state, surah, today = localDate()) {
  if (!isSurahId(surah)) return 0;
  const saved = state.pages[surah] || 0;
  const last = surahPages(surah) - 1;
  if (saved >= last && state.finished[surah] && state.finished[surah] !== today) return 0;
  return Math.min(saved, last);
}

// Reading the full Quran: one place to continue from, separate from the selected surahs.
export const QURAN_MAX_PAGE = 1000;

export function openQuranPage(state, page, total = QURAN_MAX_PAGE + 1, today = localDate(), at = Date.now()) {
  const p = Math.max(0, Math.min(Math.min(total, QURAN_MAX_PAGE + 1) - 1, page | 0));
  let next = rollDay(state, today);
  next = {
    ...next,
    lastRead: { kind: "quran", surah: null, page: p },
    lastReadAt: at,
    // The khatam moves on only while reading in order (a jump elsewhere is a visit, not progress).
    quran: { ...next.quran, page: p, far: p > (next.quran.far || 0) && p - (next.quran.far || 0) <= 3 ? p : next.quran.far || 0 },
    today: { ...next.today, read: true },
  };
  return markActive(next, today);
}

const validAyah = (surah, ayah) => Number.isInteger(surah) && surah >= 1 && surah <= 114 && Number.isInteger(ayah) && ayah >= 1 && ayah <= 286;

// The ayah the reader tapped: "I stopped here".
export function setMark(state, surah, ayah) {
  if (!validAyah(surah, ayah)) return state;
  return { ...state, quran: { ...state.quran, mark: { surah, ayah } } };
}

export const MAX_BOOKMARKS = 200;
export const isBookmarked = (state, surah, ayah) => state.quran.bookmarks.some((b) => b.surah === surah && b.ayah === ayah);

export function toggleBookmark(state, surah, ayah, page = 0) {
  if (!validAyah(surah, ayah)) return state;
  const q = state.quran;
  if (isBookmarked(state, surah, ayah)) {
    return { ...state, quran: { ...q, bookmarks: q.bookmarks.filter((b) => !(b.surah === surah && b.ayah === ayah)) } };
  }
  return { ...state, quran: { ...q, bookmarks: [{ surah, ayah, page: Math.max(0, Math.min(QURAN_MAX_PAGE, page | 0)) }, ...q.bookmarks].slice(0, MAX_BOOKMARKS) } };
}

export function countKhatam(state) {
  return { ...state, quran: { ...state.quran, khatams: state.quran.khatams + 1, page: 0, far: 0, read: [] }, lastRead: { kind: "quran", surah: null, page: 0 } };
}

// The last five places the Quran was read: one entry per sitting (from the
// page it opened on to the page it was left on). A sitting that ends where
// the newest one ended replaces it, so the list stays useful.
export const MAX_QURAN_HISTORY = 5;
export function cleanHistory(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((h) => h && Number.isInteger(h.to) && Number.isInteger(h.from) && Number.isFinite(h.at))
    .map((h) => ({
      from: Math.max(0, Math.min(QURAN_MAX_PAGE, h.from)),
      to: Math.max(0, Math.min(QURAN_MAX_PAGE, h.to)),
      at: Math.max(0, Math.min(4102444800000, Math.floor(h.at))),
    }))
    .slice(0, MAX_QURAN_HISTORY);
}
// Pages read, or taken back: a page, a para, a surah or all of it.
const setRead = (state, read) => (read === state.quran.read ? state : { ...state, quran: { ...state.quran, read } });
export const markPagesRead = (state, from, to = from) => setRead(state, addRead(state.quran.read, from, to));
export const unreadPages = (state, from, to) => setRead(state, dropRead(state.quran.read, from, to));
// The whole Quran back to 0: the pages, the place and the recent list. Times completed stay.
export function resetQuran(state) {
  const lastRead = state.lastRead.kind === "quran" ? { kind: "quran", surah: null, page: 0 } : state.lastRead;
  return { ...state, lastRead, quran: { ...state.quran, read: [], page: 0, far: 0, history: [] } };
}

// The sitting that is open now, kept up to date as the pages turn: `at` is when
// it began and is its name, so it is one line however long it lasts. A line that
// this sitting has carried on from, or covered, gives way to it.
export function keepSitting(state, at, from, to) {
  const entry = cleanHistory([{ from, to, at }])[0];
  if (!entry) return state;
  const list = state.quran.history || [];
  const [a, b] = [Math.min(entry.from, entry.to), Math.max(entry.from, entry.to)];
  const same = list.find((h) => h.at === entry.at);
  if (same && same.from === entry.from && same.to === entry.to && list[0] === same) return state;
  const old = list.filter((h) => h.at !== entry.at && !(h.to >= a && h.to <= b));
  return { ...state, quran: { ...state.quran, history: [entry, ...old].slice(0, MAX_QURAN_HISTORY) } };
}
export function addQuranSitting(state, from, to, at = Date.now()) {
  if (!Number.isInteger(from) || !Number.isInteger(to)) return state;
  const entry = cleanHistory([{ from, to, at }])[0];
  if (!entry) return state;
  const old = (state.quran.history || []).filter((h) => h.to !== entry.to);
  return { ...state, quran: { ...state.quran, history: [entry, ...old].slice(0, MAX_QURAN_HISTORY) } };
}
// Ramadan: a para read to its last page in the full Quran is ticked in the khatam tracker.
export function markParaRead(state, year, n, day) {
  if (!okYear(year) || !Number.isInteger(n) || n < 1 || n > 30) return state;
  const arr = paraArr(state, year);
  if (arr[n - 1]) return state;
  arr[n - 1] = paraDay(day);
  return setParas(state, year, arr);
}

// Hasanat are ten for every letter recited (Tirmidhi 2910). A mushaf page holds
// about 535 letters on average, so a page read is counted as an estimate.
export const PAGE_HASANAT = 5350;

// Time spent reading, and hasanat for each page read for a while (once a day per page).
export function addReading(state, seconds, page = null, hasanat = 0, today = localDate()) {
  let s = rollDay(state, today);
  const h = s.habit;
  const secs = Math.max(0, Math.min(3600, seconds | 0));
  const fresh = page !== null && Number.isInteger(page) && !h.pages.includes(page);
  const gain = fresh ? Math.max(0, hasanat | 0) : 0;
  s = {
    ...s,
    habit: {
      ...h,
      seconds: Math.min(86_400, h.seconds + secs),
      hasanat: h.hasanat + gain,
      pages: fresh ? [...h.pages, page].slice(-700) : h.pages,
    },
    hasanatTotal: s.hasanatTotal + gain,
    readLog: secs > 0 ? trimLog({ ...s.readLog, [today]: Math.min(86_400, (s.readLog[today] || 0) + secs) }) : s.readLog,
    pageLog: fresh ? trimLog({ ...s.pageLog, [today]: Math.min(700, h.pages.length + 1) }) : s.pageLog,
  };
  return s;
}

// ---- Daily reading goal ------------------------------------------------------
export const READ_GOALS = [5, 10, 15, 20, 30, 60];
// Six weeks of days: the weekly report shows this week and four before it, and
// compares the oldest with the week before that.
export const LOG_DAYS = 42;
const trimLog = (log) => Object.fromEntries(Object.entries(log).sort(([a], [b]) => (a < b ? -1 : 1)).slice(-LOG_DAYS));
export const setReadGoal = (state, m) => (READ_GOALS.includes(m) ? { ...state, goalKind: "min", readGoal: m } : state);
export const PAGE_GOALS = [1, 2, 4, 7, 14, 28]; // 28 pages are one para
export const setPageGoal = (state, n) => (PAGE_GOALS.includes(n) ? { ...state, goalKind: "page", pageGoal: n } : state);
export const goalMet = (state, secs, pages) => (state.goalKind === "page" ? pages >= state.pageGoal : secs > 0 && secs >= state.readGoal * 60);

// The last seven days, oldest first, with minutes read and whether the goal was met.
export function readingWeek(state, today = localDate()) {
  const days = [];
  let d = today;
  for (let i = 0; i < 7; i++) {
    const secs = state.readLog[d] || 0;
    const pages = state.pageLog[d] || 0;
    days.unshift({ date: d, minutes: Math.floor(secs / 60), pages, met: goalMet(state, secs, pages) });
    d = dayBefore(d);
  }
  return days;
}

// Five daily prayers ticked off; a day with all five keeps the prayer streak.
export function setPrayed(state, index, value, today = localDate()) {
  if (!Number.isInteger(index) || index < 0 || index > 4) return state;
  let s = rollDay(state, today);
  const done = s.prayed.done.map((v, i) => (i === index ? value === true : v));
  s = { ...s, prayed: { date: today, done }, prayLog: writeLog(s.prayLog, today, maskOf(done)) };
  const all = done.every(Boolean);
  const ps = s.prayStreak;
  if (all && ps.lastDate !== today) {
    s = { ...s, prayStreak: { count: ps.lastDate === dayBefore(today) ? ps.count + 1 : 1, lastDate: today } };
  } else if (!all && ps.lastDate === today) {
    s = { ...s, prayStreak: { count: Math.max(0, ps.count - 1), lastDate: ps.count > 1 ? dayBefore(today) : null } };
  }
  return s;
}

export function visiblePrayStreak(state, today = localDate()) {
  const { lastDate, count } = state.prayStreak;
  const legacy = lastDate && lastDate >= dayBefore(today) ? count : 0;
  return Math.max(legacy, fullDaysStreak(state, today));
}

// ---- Rest Days ----------------------------------------------------------------
const restOn = (state, date) => {
  const r = state.rest;
  if (r.since && date >= r.since) return r.keep ? 2 : 1;
  const s = r.spans.find(([a, b]) => a <= date && date <= b);
  return s ? 1 + s[2] : 0;
};
export const isRest = (state, date) => restOn(state, date) > 0;
export const isKeptRest = (state, date) => restOn(state, date) === 2; // and does not count as missed
export const REST_BACK = 60; // days a start can lie back (after a birth it can be long)
const daysFrom = (a, b) => Math.round((new Date(`${b}T12:00:00`) - new Date(`${a}T12:00:00`)) / 86400000);
export const restDay = (state, today = localDate()) => (state.rest.since ? Math.max(1, daysFrom(state.rest.since, today) + 1) : 0);

export function cleanRest(raw, today = localDate()) {
  const r = raw && typeof raw === "object" ? raw : {};
  const spans = (Array.isArray(r.spans) ? r.spans : [])
    .filter((s) => Array.isArray(s) && isDate(s[0]) && isDate(s[1]) && s[0] <= s[1] && s[1] <= today).map((s) => [s[0], s[1], s[2] === 0 ? 0 : 1]);
  return {
    since: isDate(r.since) && r.since <= today ? r.since : null, spans: spans.slice(-40),
    quiet: r.quiet !== false, keep: r.keep !== false, fasts: r.fasts !== false, hide: r.hide === true, tip: r.tip === true,
  };
}

// In Ramadan, the fasts of these days are marked "excused", which adds them to
// the fasts to make up. A mark the user made is left as it is.
function restFasts(state, today) {
  const { since, fasts } = state.rest;
  if (!since || !fasts) return state;
  let s = state;
  for (let d = since, i = 0; d <= today && i < 100; d = dayAfter(d), i++) {
    const h = toHijri(new Date(`${d}T12:00:00`), state.hijriOffset);
    if (h.month === 9 && !((s.fasts[h.year] || [])[h.day - 1])) s = setFast(s, h.year, h.day, "e");
  }
  return s;
}

export function startRest(state, since, opts = {}, today = localDate()) {
  if (!isDate(since) || since > today || daysFrom(since, today) > REST_BACK) return state;
  const { quiet, keep, fasts } = { ...state.rest, ...opts };
  return restFasts({ ...state, rest: { ...state.rest, since, quiet: quiet !== false, keep: keep !== false, fasts: fasts !== false, tip: true } }, today);
}

// Praying again. Started and ended on the same day: a slip, so nothing stays of it.
export function endRest(state, today = localDate()) {
  const r = state.rest;
  if (!r.since) return state;
  if (r.since < today) return { ...state, rest: { ...r, since: null, spans: [...r.spans, [r.since, today, r.keep ? 1 : 0]].slice(-40) } };
  const h = toHijri(new Date(`${today}T12:00:00`), state.hijriOffset);
  const back = r.fasts && h.month === 9 && (state.fasts[h.year] || [])[h.day - 1] === "e" ? setFast(state, h.year, h.day, "") : state;
  return { ...back, rest: { ...r, since: null } };
}
export const setRest = (state, patch) => ({ ...state, rest: cleanRest({ ...state.rest, ...patch }) });

// ---- Good Deeds ----------------------------------------------------------------
export const DEED_MAX = 60;
export const MAX_DEEDS = 20;
export const DEED_SLOTS = ["fajr", "noon", "maghrib", "isha"];
const isDeedId = (k) => typeof k === "string" && /^[a-z]{3,10}(_[a-z0-9]{1,12})?$/.test(k);
// How much of each past day's list was done, in percent: the last DEED_DAYS days.
export const DEED_DAYS = 60;
export function cleanDeedLog(raw) {
  const out = {};
  if (!raw || typeof raw !== "object") return out;
  for (const k of Object.keys(raw).filter(isDate).sort().slice(-DEED_DAYS)) {
    const n = int(raw[k], 0, 100, 0);
    if (n) out[k] = n;
  }
  return out;
}
export function cleanDeeds(raw, today = localDate()) {
  const r = raw && typeof raw === "object" ? raw : {};
  const own = (Array.isArray(r.own) ? r.own : [])
    .filter((d) => d && isDeedId(d.id) && d.id.startsWith("own_") && typeof d.title === "string" && d.title.trim() && DEED_SLOTS.includes(d.slot))
    .map((d) => ({ id: d.id, title: d.title.trim().slice(0, DEED_MAX), slot: d.slot })).slice(0, MAX_DEEDS);
  const done = {};
  if (r.date === today && r.done && typeof r.done === "object") for (const k of Object.keys(r.done).slice(0, 60)) if (isDeedId(k) && r.done[k] === true) done[k] = true;
  return { date: today, done, own, log: cleanDeedLog(r.log) };
}
export function toggleDeed(state, id, today = localDate()) {
  if (!isDeedId(id)) return state;
  const s = rollDay(state, today);
  const done = { ...s.deeds.done };
  if (done[id]) delete done[id];
  else done[id] = true;
  return { ...s, deeds: { ...s.deeds, date: today, done } };
}
export function addDeed(state, title, slot, seed = Date.now().toString(36)) {
  const name = String(title || "").trim().slice(0, DEED_MAX);
  if (!name || !DEED_SLOTS.includes(slot) || state.deeds.own.length >= MAX_DEEDS) return state;
  return { ...state, deeds: { ...state.deeds, own: [...state.deeds.own, { id: `own_${seed}`, title: name, slot }] } };
}
export function removeDeed(state, id) {
  const done = { ...state.deeds.done };
  delete done[id];
  return { ...state, deeds: { ...state.deeds, done, own: state.deeds.own.filter((d) => d.id !== id) } };
}

// ---- Namaz tracker: one month at a glance -------------------------------
// Each day's five prayers are kept as bits so a year fits in a few KB.
export const PRAY_LOG_DAYS = 400;
export const maskOf = (done) => done.reduce((m, v, i) => (v ? m | (1 << i) : m), 0);
export const doneOf = (mask) => [0, 1, 2, 3, 4].map((i) => (mask & (1 << i)) !== 0);
export const countOf = (mask) => doneOf(mask).filter(Boolean).length;

function writeLog(log, date, mask) {
  const next = { ...log };
  if (mask) next[date] = mask;
  else delete next[date];
  const keys = Object.keys(next).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - PRAY_LOG_DAYS))) delete next[k];
  return next;
}

export function cleanPrayLog(raw, today = localDate()) {
  const out = {};
  if (!raw || typeof raw !== "object") return out;
  const keys = Object.keys(raw).filter((k) => isDate(k) && k <= today && Number.isInteger(raw[k]) && raw[k] > 0 && raw[k] <= 31).sort();
  for (const k of keys.slice(-PRAY_LOG_DAYS)) out[k] = raw[k];
  return out;
}

// Prayers marked on a day (today reads the live list).
export const prayedMask = (state, date, today = localDate()) =>
  date === today && state.prayed.date === today ? maskOf(state.prayed.done) : state.prayLog[date] || 0;

// Mark a prayer on today or any earlier day (to fill in a day you missed
// ticking). Future days cannot be marked.
export function setPrayedOn(state, date, index, value, today = localDate()) {
  if (!isDate(date) || date > today || !Number.isInteger(index) || index < 0 || index > 4) return state;
  if (date === today) return setPrayed(state, index, value, today);
  const mask = prayedMask(state, date, today);
  const next = value === true ? mask | (1 << index) : mask & ~(1 << index);
  return { ...state, prayLog: writeLog(state.prayLog, date, next) };
}

// Days in a row with all five, ending today (or yesterday, so the streak
// does not look broken before today's prayers are done).
export function fullDaysStreak(state, today = localDate()) {
  let d = prayedMask(state, today, today) === 31 ? today : dayBefore(today);
  let n = 0;
  for (let i = 0; i < 2 * PRAY_LOG_DAYS; i++, d = dayBefore(d)) {
    if (prayedMask(state, d, today) === 31) n += 1;
    else if (!isKeptRest(state, d)) break; // Rest Days are stepped over, not counted
  }
  return n;
}

const pad2 = (n) => String(n).padStart(2, "0");
// One calendar month: every day with its prayers, and the month's totals.
export function prayerMonth(state, year, month, today = localDate()) {
  const days = [];
  const count = new Date(year, month, 0).getDate(); // month is 1–12
  let prayed = 0;
  let possible = 0;
  let full = 0;
  for (let d = 1; d <= count; d++) {
    const date = `${year}-${pad2(month)}-${pad2(d)}`;
    const future = date > today;
    const mask = future ? 0 : prayedMask(state, date, today);
    const n = countOf(mask);
    if (!future) {
      prayed += n;
      possible += isKeptRest(state, date) ? n : 5; // nothing is missed on a Rest Day
      if (n === 5) full += 1;
    }
    days.push({ date, day: d, mask, count: n, future, isToday: date === today, rest: !future && isRest(state, date) });
  }
  const lead = new Date(year, month - 1, 1).getDay(); // empty cells before day 1 (Sunday first)
  return { year, month, days, lead, prayed, possible, full, percent: possible ? Math.round((prayed / possible) * 100) : 0 };
}

// Taraweeh, one tick a night in Ramadan.
export function toggleTaraweeh(state, year, day) {
  if (!Number.isInteger(day) || day < 1 || day > 30) return state;
  const arr = state.taraweeh[year] ? [...state.taraweeh[year]] : Array.from({ length: 30 }, () => false);
  arr[day - 1] = !arr[day - 1];
  return { ...state, taraweeh: { ...state.taraweeh, [year]: arr } };
}

// The tasbeeh record of the last six weeks: taps and finished rounds per day.
export const TASBEEH_DAYS = 42;
export function cleanTasbeehDays(raw) {
  const out = {};
  if (!raw || typeof raw !== "object") return out;
  const keys = Object.keys(raw).filter(isDate).sort().slice(-TASBEEH_DAYS);
  for (const k of keys) {
    const v = raw[k] || {};
    out[k] = { n: int(v.n, 0, 1000000, 0), r: int(v.r, 0, 9999, 0) };
  }
  return out;
}
function logTasbeeh(s, today, round) {
  const d = s.tasbeehDays || {};
  const cur = d[today] || { n: 0, r: 0 };
  return { ...s, tasbeehDays: cleanTasbeehDays({ ...d, [today]: { n: cur.n + 1, r: cur.r + (round ? 1 : 0) } }) };
}

// The last seven days, oldest first, for the week of light on the Tasbeeh screen.
export function tasbeehWeek(state, today = localDate()) {
  const out = [];
  let d = today;
  for (let i = 0; i < 7; i++) {
    const v = (state.tasbeehDays || {})[d] || { n: 0, r: 0 };
    out.unshift({ date: d, n: v.n, r: v.r, isToday: i === 0 });
    d = dayBefore(d);
  }
  return out;
}

// One tap on the counter. Returns the new state and what happened, so the
// screen can pick the right haptic and celebration.
export function tap(state, today = localDate()) {
  const res = tapInner(state, today);
  const s = { ...res.state, tasbeehTotal: (res.state.tasbeehTotal || 0) + 1 };
  return { ...res, state: logTasbeeh(s, today, res.event === "round") };
}

function tapInner(state, today) {
  let s = rollDay(state, today);
  const t = s.tasbeeh;
  if (t.mode === "count") {
    // The simple counter: any dua the user knows by heart, just counted.
    const plain = t.plain + 1;
    s = { ...s, tasbeeh: { ...t, plain, plainTotal: t.plainTotal + 1 } };
    if (t.plainTarget > 0 && plain % t.plainTarget === 0) {
      s = markActive({ ...s, today: { ...s.today, rounds: s.today.rounds + 1 } }, today);
      return { state: s, event: "round" };
    }
    return { state: s, event: "count" };
  }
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

// The three ways to count: Tasbeeh-e-Fatima, a chosen dhikr, or a plain counter.
export const TASBEEH_MODES = ["count", "fatima", "free"];

export function resetCounter(state) {
  const t = state.tasbeeh;
  return {
    ...state,
    tasbeeh: t.mode === "free" ? { ...t, freeCount: 0 } : t.mode === "count" ? { ...t, plain: 0 } : { ...t, phase: 0, count: 0 },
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

export const markPlaceAsked = (state) => (state.placeAsked ? state : { ...state, placeAsked: true });

// Location is kept only to about 1 km, and only on the phone.
// Save a place (rounded to about 1 km). While the method is on "auto", the
// calculation method and Asr follow what is usual in that country.
// `where` is { country, tz }: tz only for a city picked from the list, whose own
// clock is then shown. With the phone's location, the phone's clock is right.
export function setPrayerPlace(state, lat, lon, place = "", defaults = null, where = {}) {
  const r = (v) => Math.round(v * 100) / 100;
  if (typeof lat !== "number" || typeof lon !== "number" || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return state;
  const next = { ...state.prayer, lat: r(lat), lon: r(lon), place: text(place, 40), country: where.country || "", tz: where.tz || "" };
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

// ---- Mothers -------------------------------------------------------------

export const MAX_LETTERS = 100;
export const LETTER_MAX = 1000;
const okTime = (v) => Number.isFinite(v) && v > 1_500_000_000_000 && v < 4_000_000_000_000;
const longText = (v, max) => (typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, " ").trim().slice(0, max) : "");

export const MOTHER_DAYS = 310; // a whole pregnancy, up to 42 weeks and a little more

// Tick (or untick) a surah as read today on the Mothers tab.
export function toggleMotherSurah(state, id, today = localDate()) {
  const list = (state.mothers.surahs || {})[today] || [];
  const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
  return { ...state, mothers: cleanMothers({ ...state.mothers, surahs: { ...state.mothers.surahs, [today]: next } }, today) };
}

// The ticks for `n` days starting at `from` (YYYY-MM-DD), oldest first.
export function motherDays(state, from, n, today = localDate()) {
  const out = [];
  let d = from;
  for (let i = 0; i < n; i++) {
    out.push({ date: d, ids: ((state.mothers.surahs || {})[d] || []).slice(), isToday: d === today, future: d > today });
    d = dayAfter(d);
  }
  return out;
}

// The last seven days of ticks, oldest first.
export function motherWeek(state, today = localDate()) {
  const out = [];
  let d = today;
  for (let i = 0; i < 7; i++) {
    out.unshift({ date: d, ids: ((state.mothers.surahs || {})[d] || []).slice(), isToday: i === 0 });
    d = dayBefore(d);
  }
  return out;
}

export function cleanMothers(raw, today = localDate()) {
  const m = raw && typeof raw === "object" ? raw : {};
  const pr = m.practices || {};
  const done = {};
  if (isDate(pr.date) && pr.date === today && pr.done && typeof pr.done === "object") {
    for (const [k, v] of Object.entries(pr.done)) if (/^[a-z0-9-]{2,30}$/.test(k) && v === true) done[k] = true;
  }
  const letters = (Array.isArray(m.letters) ? m.letters : [])
    .filter((l) => l && okTime(l.at) && longText(l.text, LETTER_MAX))
    .map((l) => ({ at: l.at, text: longText(l.text, LETTER_MAX) }))
    .slice(0, MAX_LETTERS);
  const bag = Array.isArray(m.bag)
    ? m.bag
        .filter((b) => b && /^[a-z0-9-]{2,30}$/.test(b.id) && text(b.text, 60))
        .map((b) => ({ id: b.id, text: text(b.text, 60), group: text(b.group, 20) || "Mother", done: b.done === true, custom: b.custom === true }))
        .slice(0, 120)
    : null;
  const names = Array.isArray(m.names) ? m.names.filter((n) => typeof n === "string" && /^[A-Za-z' -]{2,30}$/.test(n)).slice(0, 100) : [];
  // The surahs ticked each day, for a whole pregnancy: { "YYYY-MM-DD": ["maryam", ...] }.
  const surahs = {};
  if (m.surahs && typeof m.surahs === "object") {
    for (const k of Object.keys(m.surahs).filter(isDate).sort().slice(-MOTHER_DAYS)) {
      const ids = Array.isArray(m.surahs[k]) ? [...new Set(m.surahs[k].filter((x) => typeof x === "string" && /^[a-z]{2,20}$/.test(x)))].slice(0, 20) : [];
      if (ids.length) surahs[k] = ids;
    }
  }
  return {
    due: isDate(m.due) ? m.due : null,
    surahs,
    practices: { date: today, done },
    bag,
    names: [...new Set(names)],
    letters,
  };
}

export const setDue = (state, due) => ({ ...state, mothers: { ...state.mothers, due: isDate(due) ? due : null } });

export function togglePractice(state, id, today = localDate()) {
  if (!/^[a-z0-9-]{2,30}$/.test(id)) return state;
  const s = rollDay(state, today);
  const done = { ...s.mothers.practices.done };
  if (done[id]) delete done[id];
  else done[id] = true;
  return { ...s, mothers: { ...s.mothers, practices: { date: today, done } } };
}

// Letters and duas written for the baby, newest first.
export function addLetter(state, text, now = Date.now()) {
  const t = longText(text, LETTER_MAX);
  if (!t) return state;
  return { ...state, mothers: { ...state.mothers, letters: [{ at: now, text: t }, ...state.mothers.letters].slice(0, MAX_LETTERS) } };
}

export const removeLetter = (state, at) => ({ ...state, mothers: { ...state.mothers, letters: state.mothers.letters.filter((l) => l.at !== at) } });

export function toggleName(state, name) {
  if (typeof name !== "string" || !/^[A-Za-z' -]{2,30}$/.test(name)) return state;
  const names = state.mothers.names.includes(name) ? state.mothers.names.filter((n) => n !== name) : [name, ...state.mothers.names].slice(0, 100);
  return { ...state, mothers: { ...state.mothers, names } };
}

export const setBag = (state, bag) => ({ ...state, mothers: cleanMothers({ ...state.mothers, bag }, state.today.date) });

export const setHijriOffset = (state, n) => ({ ...state, hijriOffset: Math.max(-2, Math.min(2, n | 0)) });

export function setPrayerNotify(state, index, on) {
  if (!Number.isInteger(index) || index < 0 || index > 4) return state;
  const notify = state.prayer.notify.map((v, i) => (i === index ? on === true : v));
  return { ...state, prayer: { ...state.prayer, notify } };
}

// ---- Backup ---------------------------------------------------------------
// Everything lives on the phone (no account, no server). A backup is the saved
// data as text the user can keep (e.g. send to themselves) and paste back on a
// new phone. Restoring runs the same checks as loading from storage.
const BACKUP_TAG = "ZAHRA-BACKUP-1:";
const OLD_BACKUP_TAG = "BARAKAH-BACKUP-1:"; // backups made in test builds before the app was named Zahra

export const makeBackup = (state) => BACKUP_TAG + JSON.stringify(state);

export function readBackup(text, today = localDate()) {
  if (typeof text !== "string" || text.length > 500_000) return null;
  const tag = text.includes(BACKUP_TAG) ? BACKUP_TAG : OLD_BACKUP_TAG;
  const at = text.indexOf(tag);
  if (at < 0) return null;
  try {
    const raw = JSON.parse(text.slice(at + tag.length).trim());
    if (!raw || raw.v !== STATE_VERSION) return null;
    return rollDay(sanitize(raw, today), today);
  } catch {
    return null;
  }
}

// ---- Reading text size -----------------------------------------------------
export const TEXT_SCALES = [1, 1.15, 1.3];
export const setTextScale = (state, v) => (TEXT_SCALES.includes(v) ? { ...state, textScale: v } : state);

// ---- Ramadan ---------------------------------------------------------------
const blank30 = (v) => Array.from({ length: 30 }, () => v);
const okYear = (y) => Number.isInteger(y) && y >= 1400 && y <= 1599;

// Mark a day of Ramadan: fasted, missed (adds a fast to make up) or excused
// (travel, illness, pregnancy or nursing: also to be made up, or fidya as a scholar advises).
export function setFast(state, year, day, mark) {
  if (!okYear(year) || !Number.isInteger(day) || day < 1 || day > 30 || !["", "f", "m", "e"].includes(mark)) return state;
  const arr = [...(state.fasts[year] || blank30(""))];
  const was = arr[day - 1];
  arr[day - 1] = mark;
  const owes = (m) => (m === "m" || m === "e" ? 1 : 0);
  const owed = Math.max(0, state.qaza.owed + owes(mark) - owes(was));
  return { ...state, fasts: { ...state.fasts, [year]: arr }, qaza: { ...state.qaza, owed } };
}

export function makeUpFast(state, delta) {
  const done = Math.max(0, Math.min(state.qaza.owed, state.qaza.done + (delta | 0)));
  return { ...state, qaza: { ...state.qaza, done } };
}

export function addOwedFasts(state, delta) {
  const owed = Math.max(state.qaza.done, Math.min(10_000, state.qaza.owed + (delta | 0)));
  return { ...state, qaza: { ...state.qaza, owed } };
}

// The Quran in Ramadan, para by para (para = juz). People read at their
// own pace: none one day, three the next. Each para keeps the Ramadan day
// it was read, so a day shows how many were read on it.
const paraDay = (day) => (Number.isInteger(day) && day >= 1 && day <= 30 ? day : true);
const paraArr = (state, year) => [...(state.khatam[year] || blank30(false))];
const setParas = (state, year, arr) => ({ ...state, khatam: { ...state.khatam, [year]: arr } });

// Tick or untick one para (read on `day`).
export function togglePara(state, year, n, day) {
  if (!okYear(year) || !Number.isInteger(n) || n < 1 || n > 30) return state;
  const arr = paraArr(state, year);
  arr[n - 1] = arr[n - 1] ? false : paraDay(day);
  return setParas(state, year, arr);
}
// "+ one para": the first one not read yet.
export function readNextPara(state, year, day) {
  if (!okYear(year)) return state;
  const arr = paraArr(state, year);
  const i = arr.findIndex((v) => !v);
  if (i < 0) return state;
  arr[i] = paraDay(day);
  return setParas(state, year, arr);
}
// "− one para" for a day: the last para that was ticked on that day.
export function undoPara(state, year, day) {
  if (!okYear(year)) return state;
  const arr = paraArr(state, year);
  for (let i = 29; i >= 0; i--) {
    if (arr[i] === day) {
      arr[i] = false;
      return setParas(state, year, arr);
    }
  }
  return state;
}
export const parasOn = (state, year, day) => (state.khatam[year] || []).filter((v) => v === day).length;
// Where the khatam stands: read, next, today's count, and the pace of one a
// day (by the end of day N, N paras).
export function paraStats(state, year, day = null) {
  const arr = state.khatam[year] || [];
  const done = arr.filter(Boolean).length;
  const i = blank30(false).findIndex((_, k) => !arr[k]);
  return {
    done,
    next: i < 0 ? null : i + 1,
    today: day ? parasOn(state, year, day) : 0,
    behind: day ? Math.max(0, day - done) : 0,
    ahead: day ? Math.max(0, done - day) : 0,
  };
}
// Kept for older callers: tick Juz N as read on day N.
export const toggleJuz = (state, year, juz) => togglePara(state, year, juz, juz);

// Zakat calculator: merge what changed and keep it clean.
export const setZakat = (state, patch) => ({ ...state, zakat: cleanZakat({ ...state.zakat, ...patch }) });
export const setLanguage = (state, lang) => ({ ...state, lang: isLang(lang) ? lang : "en" });

// Saved duas ("My duas" in the Duas tab). Only keys of duas that exist are kept.
export const MAX_FAV_DUAS = 100;
export const isDuaKey = (k) => {
  if (typeof k !== "string") return false;
  const [set, id] = k.split(":");
  return Array.isArray(ADHKAR[set]) && ADHKAR[set].some((d) => d.id === id);
};
export function cleanFavDuas(raw) {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter(isDuaKey))].slice(0, MAX_FAV_DUAS);
}
export const isFavDua = (state, set, id) => state.favDuas.includes(`${set}:${id}`);
export function toggleFavDua(state, set, id) {
  const key = `${set}:${id}`;
  if (!isDuaKey(key)) return state;
  const has = state.favDuas.includes(key);
  const favDuas = has ? state.favDuas.filter((k) => k !== key) : [key, ...state.favDuas].slice(0, MAX_FAV_DUAS);
  return { ...state, favDuas };
}
// Favourite paras ("p1" to "p30") and surahs ("s1" to "s114") of the Quran tab.
export const isQuranKey = (k) => typeof k === "string" && ((/^p[1-9]\d?$/.test(k) && +k.slice(1) <= 30) || (/^s[1-9]\d{0,2}$/.test(k) && +k.slice(1) <= 114));
export const cleanFavQuran = (raw) => (Array.isArray(raw) ? [...new Set(raw.filter(isQuranKey))] : []);
export const toggleFavQuran = (state, key) => (isQuranKey(key)
  ? { ...state, favQuran: state.favQuran.includes(key) ? state.favQuran.filter((k) => k !== key) : [key, ...state.favQuran] }
  : state);
// The saved duas in order, each with the set it came from. The same dua kept
// from two sets (Ayat al-Kursi is in several) shows once.
export function favDuaItems(state) {
  const seen = new Set();
  const out = [];
  for (const key of state.favDuas) {
    const [set, id] = key.split(":");
    const d = (ADHKAR[set] || []).find((x) => x.id === id);
    if (!d || seen.has(d.id)) continue;
    seen.add(d.id);
    out.push({ set, d });
  }
  return out;
}

// Qaza namaz: prayers owed from the past, counted down one by one.
// Fajr, Dhuhr, Asr, Maghrib, Isha and Witr (Witr is made up in the Hanafi school).
export const QAZA_PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha", "Witr"];
export const QAZA_MAX = 40000; // about 110 years of one prayer a day
const qn = (v) => (Number.isInteger(v) ? Math.max(0, Math.min(QAZA_MAX, v)) : 0);
export function cleanQazaSalah(raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  const left = QAZA_PRAYERS.map((_, i) => qn(Array.isArray(r.left) ? r.left[i] : 0));
  const made = Number.isInteger(r.made) ? Math.max(0, Math.min(QAZA_MAX * 6, r.made)) : 0;
  return { left, made };
}
// Missed time as days: years are taken as 365 days, months as 30.
export const qazaDays = ({ years = 0, months = 0, days = 0 }) => qn((years | 0) * 365 + (months | 0) * 30 + (days | 0));
// Add the same number of each prayer (one day missed = one of each).
export function addQazaDays(state, n) {
  const d = qn(n);
  if (!d) return state;
  const q = state.qazaSalah;
  return { ...state, qazaSalah: { ...q, left: q.left.map((v) => qn(v + d)) } };
}
export function setQazaLeft(state, i, n) {
  if (!Number.isInteger(i) || i < 0 || i >= QAZA_PRAYERS.length) return state;
  const left = [...state.qazaSalah.left];
  left[i] = qn(n);
  return { ...state, qazaSalah: { ...state.qazaSalah, left } };
}
// One qaza prayed: one fewer left, one more made up.
export function prayQaza(state, i, today = localDate()) {
  const q = state.qazaSalah;
  if (!Number.isInteger(i) || !(q.left[i] > 0)) return state;
  const left = [...q.left];
  left[i] -= 1;
  return markActive({ ...state, qazaSalah: { left, made: q.made + 1 } }, today);
}
export const qazaLeft = (state) => state.qazaSalah.left.reduce((a, b) => a + b, 0);

// How a Tasbeeh tap feels: vibration and an optional bead sound.
export const HAPTICS = ["off", "light", "strong"];
export const SOUNDS = ["off", "bead", "soft", "misbaha", "wood", "stone", "water", "steel", "crystal"];
export function cleanFeel(raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  return { haptic: HAPTICS.includes(r.haptic) ? r.haptic : "light", sound: r.sound === "heart" ? "steel" : SOUNDS.includes(r.sound) ? r.sound : "off" };
}
export const setFeel = (state, patch) => ({ ...state, feel: cleanFeel({ ...state.feel, ...patch }) });
