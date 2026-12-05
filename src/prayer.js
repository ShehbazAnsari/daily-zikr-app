// Prayer times and Qibla, worked out on the phone (no internet) with the
// open-source `adhan` library, from the saved location and settings.
import { CalculationMethod, Coordinates, Madhab, PrayerTimes, Qibla } from "adhan";

export const PRAYERS = [
  { key: "fajr", label: "Fajr", arabic: "ٱلْفَجْر" },
  { key: "sunrise", label: "Sunrise", arabic: "ٱلشُّرُوق", notPrayer: true },
  { key: "dhuhr", label: "Dhuhr", arabic: "ٱلظُّهْر" },
  { key: "asr", label: "Asr", arabic: "ٱلْعَصْر" },
  { key: "maghrib", label: "Maghrib", arabic: "ٱلْمَغْرِب" },
  { key: "isha", label: "Isha", arabic: "ٱلْعِشَاء" },
];

function params(method, asr) {
  const make = CalculationMethod[method] || CalculationMethod.Karachi;
  const p = make();
  p.madhab = asr === "Shafi" ? Madhab.Shafi : Madhab.Hanafi;
  return p;
}

export function prayerDay(prayer, date = new Date()) {
  if (prayer.lat === null || prayer.lon === null) return null;
  const coords = new Coordinates(prayer.lat, prayer.lon);
  const day = new PrayerTimes(coords, date, params(prayer.method, prayer.asr));
  return PRAYERS.map((p) => ({ ...p, time: day[p.key] }));
}

// Today's times, which prayer is next (tomorrow's Fajr after Isha), and how long until it.
export function prayerStatus(prayer, now = new Date()) {
  const today = prayerDay(prayer, now);
  if (!today) return null;
  let next = today.find((p) => !p.notPrayer && p.time > now);
  if (!next) {
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12);
    next = prayerDay(prayer, tomorrow)[0];
  }
  const current = [...today].reverse().find((p) => !p.notPrayer && p.time <= now) || null;
  const mins = Math.max(0, Math.round((next.time - now) / 60000));
  return { today, next, current, minutesLeft: mins };
}

export const qiblaBearing = (prayer) =>
  prayer.lat === null || prayer.lon === null ? null : Qibla(new Coordinates(prayer.lat, prayer.lon));

export const fmtTime = (d) => {
  const h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${((h + 11) % 12) + 1}:${m} ${h < 12 ? "AM" : "PM"}`;
};

export const fmtLeft = (mins) => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h} hr ${m} min` : `${m} min`;
};

export const compassName = (deg) => ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][Math.round(deg / 45) % 8];
