// Prayer times, worked out on the phone (no internet) with the
// open-source `adhan` library, from the saved location and settings.
import { invite } from "./invites";
import { CalculationMethod, Coordinates, HighLatitudeRule, Madhab, PolarCircleResolution, PrayerTimes } from "adhan";
import { getLang, isRTL, t } from "./i18n";
import { moonVersion, toHijri } from "./hijri";

export const PRAYERS = [
  { key: "fajr", label: "Fajr", arabic: "ٱلْفَجْر" },
  { key: "sunrise", label: "Sunrise", arabic: "ٱلشُّرُوق", notPrayer: true },
  { key: "dhuhr", label: "Dhuhr", arabic: "ٱلظُّهْر" },
  { key: "asr", label: "Asr", arabic: "ٱلْعَصْر" },
  { key: "maghrib", label: "Maghrib", arabic: "ٱلْمَغْرِب" },
  { key: "isha", label: "Isha", arabic: "ٱلْعِشَاء" },
];

// Official timetables the library has no name for: Fajr and Isha angles, and
// the minutes the authority adds. Malaysia and Indonesia were checked against
// their own printed tables.
const OWN = {
  Malaysia: { fajrAngle: 18, ishaAngle: 18, add: { fajr: 2, sunrise: -2, dhuhr: 2, asr: 1, maghrib: 1, isha: 1 } },
  Indonesia: { fajrAngle: 20, ishaAngle: 18, add: { fajr: 2, sunrise: -2, dhuhr: 3, asr: 2, maghrib: 2, isha: 2 } },
  Morocco: { fajrAngle: 19, ishaAngle: 17, add: { dhuhr: 1 } },
  Tunisia: { fajrAngle: 18, ishaAngle: 18, add: { dhuhr: 1 } },
  Jordan: { fajrAngle: 18, ishaAngle: 18, add: { dhuhr: 1, maghrib: 5 } },
  Russia: { fajrAngle: 16, ishaAngle: 15, add: { dhuhr: 1 } },
  France: { fajrAngle: 12, ishaAngle: 12, add: { dhuhr: 1 } },
};

function params(method, asr, coords, date) {
  const own = OWN[method];
  const make = own ? CalculationMethod.Other : CalculationMethod[method] || CalculationMethod.MuslimWorldLeague;
  const p = make();
  if (own) {
    p.fajrAngle = own.fajrAngle;
    p.ishaAngle = own.ishaAngle;
    p.methodAdjustments = { ...p.methodAdjustments, ...own.add };
  }
  // In Saudi Arabia Isha is 90 minutes after Maghrib, and 120 in Ramadan.
  if (method === "UmmAlQura" && toHijri(date).month === 9) p.ishaInterval = 120;
  p.madhab = asr === "Shafi" ? Madhab.Shafi : Madhab.Hanafi;
  // Far north or south (UK, Scandinavia, Canada in summer) the sky never gets
  // fully dark, so Fajr and Isha need the recommended high-latitude rule, and
  // inside the polar circles the nearest place with a normal day is used.
  p.highLatitudeRule = HighLatitudeRule.recommended(coords);
  p.polarCircleResolution = PolarCircleResolution.AqrabBalad;
  return p;
}

// How far a picked city's clock is from the phone's, in milliseconds (summer
// time included). 0 for the phone's own location, or if the phone cannot tell.
const clocks = new Map();
const gaps = new Map();
function clockGap(tz, date) {
  if (!tz) return 0;
  // The clocks change only on a quarter of an hour, so one answer serves the whole
  // quarter: asking the phone each time was the slowest part of drawing the times.
  const key = `${tz}|${Math.floor(date.getTime() / 900000)}|${date.getTimezoneOffset()}`;
  if (gaps.has(key)) return gaps.get(key);
  if (gaps.size > 400) gaps.clear();
  const gap = askGap(tz, date);
  gaps.set(key, gap);
  return gap;
}
function askGap(tz, date) {
  try {
    if (!clocks.has(tz)) {
      clocks.set(tz, new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }));
    }
    const v = {};
    for (const x of clocks.get(tz).formatToParts(date)) v[x.type] = Number(x.value);
    const there = Date.UTC(v.year, v.month - 1, v.day, v.hour % 24, v.minute);
    const here = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes());
    return Number.isFinite(there) ? there - here : 0;
  } catch {
    return 0;
  }
}
// A moment as the saved place's clock and calendar show it.
export const placeTime = (prayer, date = new Date()) => {
  const gap = clockGap(prayer && prayer.tz, date);
  return gap ? new Date(date.getTime() + gap) : date;
};

// The last days worked out are kept: every page that shows a prayer asks for the same day
// again and again, each time it is drawn.
const daysKept = new Map();
export function prayerDay(prayer, date = new Date()) {
  if (prayer.lat === null || prayer.lon === null) return null;
  const key = [prayer.lat, prayer.lon, prayer.method, prayer.asr, date.getFullYear(), date.getMonth(), date.getDate(), date.getTimezoneOffset(), getLang(), moonVersion()].join();
  if (!daysKept.has(key)) {
    if (daysKept.size > 60) daysKept.clear();
    daysKept.set(key, workOutDay(prayer, date));
  }
  return daysKept.get(key);
}
function workOutDay(prayer, date) {
  const coords = new Coordinates(prayer.lat, prayer.lon);
  const day = new PrayerTimes(coords, date, params(prayer.method, prayer.asr, coords, date));
  if (PRAYERS.some((p) => !(day[p.key] instanceof Date) || Number.isNaN(day[p.key].getTime()))) return null;
  // On Fridays the midday prayer is Jumu'ah.
  const friday = date.getDay() === 5;
  return PRAYERS.map((p) => (friday && p.key === "dhuhr"
    ? { ...p, label: t("Jumu'ah"), arabic: "ٱلْجُمُعَة", time: day[p.key] }
    : { ...p, label: t(p.label), time: day[p.key] }));
}

// Today's times, which prayer is next (tomorrow's Fajr after Isha), and how long until it.
export function prayerStatus(prayer, now = new Date()) {
  const local = placeTime(prayer, now); // the date there, which can differ from the phone's
  const today = prayerDay(prayer, local);
  if (!today) return null;
  let next = today.find((p) => !p.notPrayer && p.time > now);
  if (!next) {
    const tomorrow = new Date(local.getFullYear(), local.getMonth(), local.getDate() + 1, 12);
    const t = prayerDay(prayer, tomorrow);
    if (!t) return null;
    next = t[0];
  }
  // From sunrise until Dhuhr there is none: the time of Fajr has ended.
  const last = [...today].reverse().find((p) => p.time <= now);
  const current = last && !last.notPrayer ? last : null;
  const mins = Math.max(0, Math.round((next.time - now) / 60000));
  return { today, next, current, minutesLeft: mins };
}

// Among Arabic letters "5:52 AM" would turn into "AM 5:52": two marks with no width hold it
// together, and the outer two keep the line around it running from the right.
export const fmtTime = (d) => (isRTL() ? `\u200F\u200E${clock12(d)}\u200E\u200F` : clock12(d));

export const clock12 = (d) => {
  const h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${((h + 11) % 12) + 1}:${m} ${h < 12 ? "AM" : "PM"}`;
};

// A prayer's time on the saved place's own clock.
export const fmtAt = (d, prayer) => fmtTime(placeTime(prayer, d));

export const fmtLeft = (mins) => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? t("{h} hr {m} min", { h, m }) : t("{m} min", { m });
};

// iOS keeps at most 64 pending notifications, so one week is scheduled at a time.
export const PRAYER_DAYS = 7;

// Prayer times change every day, so the next week is scheduled one by one.
// Opening the app moves the window forward.
export function prayerAlerts(state, from = new Date()) {
  const p = state.prayer;
  if (p.lat === null || p.lon === null || !p.notify.some(Boolean)) return [];
  const prayers = PRAYERS.filter((x) => !x.notPrayer);
  const out = [];
  const local = placeTime(p, from);
  for (let d = 0; d < PRAYER_DAYS; d++) {
    const date = new Date(local.getFullYear(), local.getMonth(), local.getDate() + d, 12);
    const day = prayerDay(p, date);
    if (!day) continue;
    day
      .filter((t) => !t.notPrayer)
      .forEach((t) => {
        const i = prayers.findIndex((x) => x.key === t.key);
        if (p.notify[i] && t.time > from) {
          // A warm invitation, a different one for each prayer of the day.
          out.push({ at: t.time, key: t.key, ...invite("prayer", t.time, { key: t.key, name: t.label, arabic: t.arabic }, i) });
        }
      });
  }
  return out;
}
