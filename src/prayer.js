// Prayer times, worked out on the phone (no internet) with the
// open-source `adhan` library, from the saved location and settings.
import { CalculationMethod, Coordinates, HighLatitudeRule, Madhab, PolarCircleResolution, PrayerTimes } from "adhan";
import { t, t as tr } from "./i18n";

export const PRAYERS = [
  { key: "fajr", label: "Fajr", arabic: "ٱلْفَجْر" },
  { key: "sunrise", label: "Sunrise", arabic: "ٱلشُّرُوق", notPrayer: true },
  { key: "dhuhr", label: "Dhuhr", arabic: "ٱلظُّهْر" },
  { key: "asr", label: "Asr", arabic: "ٱلْعَصْر" },
  { key: "maghrib", label: "Maghrib", arabic: "ٱلْمَغْرِب" },
  { key: "isha", label: "Isha", arabic: "ٱلْعِشَاء" },
];

function params(method, asr, coords) {
  const make = CalculationMethod[method] || CalculationMethod.MuslimWorldLeague;
  const p = make();
  p.madhab = asr === "Shafi" ? Madhab.Shafi : Madhab.Hanafi;
  // Far north or south (UK, Scandinavia, Canada in summer) the sky never gets
  // fully dark, so Fajr and Isha need the recommended high-latitude rule, and
  // inside the polar circles the nearest place with a normal day is used.
  p.highLatitudeRule = HighLatitudeRule.recommended(coords);
  p.polarCircleResolution = PolarCircleResolution.AqrabBalad;
  return p;
}

export function prayerDay(prayer, date = new Date()) {
  if (prayer.lat === null || prayer.lon === null) return null;
  const coords = new Coordinates(prayer.lat, prayer.lon);
  const day = new PrayerTimes(coords, date, params(prayer.method, prayer.asr, coords));
  if (PRAYERS.some((p) => !(day[p.key] instanceof Date) || Number.isNaN(day[p.key].getTime()))) return null;
  // On Fridays the midday prayer is Jumu'ah.
  const friday = date.getDay() === 5;
  return PRAYERS.map((p) => (friday && p.key === "dhuhr"
    ? { ...p, label: t("Jumu'ah"), arabic: "ٱلْجُمُعَة", time: day[p.key] }
    : { ...p, label: t(p.label), time: day[p.key] }));
}

// Today's times, which prayer is next (tomorrow's Fajr after Isha), and how long until it.
export function prayerStatus(prayer, now = new Date()) {
  const today = prayerDay(prayer, now);
  if (!today) return null;
  let next = today.find((p) => !p.notPrayer && p.time > now);
  if (!next) {
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12);
    const t = prayerDay(prayer, tomorrow);
    if (!t) return null;
    next = t[0];
  }
  const current = [...today].reverse().find((p) => !p.notPrayer && p.time <= now) || null;
  const mins = Math.max(0, Math.round((next.time - now) / 60000));
  return { today, next, current, minutesLeft: mins };
}

export const fmtTime = (d) => {
  const h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${((h + 11) % 12) + 1}:${m} ${h < 12 ? "AM" : "PM"}`;
};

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
  for (let d = 0; d < PRAYER_DAYS; d++) {
    const date = new Date(from.getFullYear(), from.getMonth(), from.getDate() + d, 12);
    const day = prayerDay(p, date);
    if (!day) continue;
    day
      .filter((t) => !t.notPrayer)
      .forEach((t) => {
        const i = prayers.findIndex((x) => x.key === t.key);
        if (p.notify[i] && t.time > from) {
          out.push({ at: t.time, key: t.key, title: `${t.label} · ${t.arabic}`, body: p.place ? tr("It's time for {name} in {place}. Allahu Akbar.", { name: t.label, place: p.place }) : tr("It's time for {name}. Allahu Akbar.", { name: t.label }) });
        }
      });
  }
  return out;
}
