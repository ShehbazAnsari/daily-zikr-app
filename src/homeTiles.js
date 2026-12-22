// What the Home tiles show right now. Pure, so it can be tested.
//
// One surah tile follows the day (homeSurahNow): Yaseen by day, Al-Waqiah
// from Maghrib to Isha, Al-Mulk from Isha until Fajr.
// Normal days: that surah, Tasbeeh-e-Fatima, Namaz and Duas (always 4th).
// Fridays: Surah Al-Kahf, Tasbeeh, the surah of the hour and Namaz, with
// Dhuhr shown as Jumu'ah.
// Ramadan: Namaz & Taraweeh, the surah of the hour, Tasbeeh and Duas.
import { placeTime, prayerDay } from "./prayer";

const at = (now, h, m = 0) => new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m);
// Today's Fajr, Asr and Isha from the city, or plain hours when no city is set.
function marks(state, now) {
  const day = prayerDay(state.prayer, placeTime(state.prayer, now));
  const get = (k) => day && day.find((p) => p.key === k).time;
  return {
    fajr: get("fajr") || at(now, 5),
    dhuhr: get("dhuhr") || at(now, 12, 30),
    asr: get("asr") || at(now, 15, 30),
    maghrib: get("maghrib") || at(now, 18),
    isha: get("isha") || at(now, 20),
    hasCity: !!day,
  };
}

// "morning" from midnight until Asr, "evening" from Asr.
export function adhkarNow(state, now = new Date()) {
  return now < marks(state, now).asr ? "morning" : "evening";
}

// Ramadan's dua tile: the intention for the fast before Fajr, zikr through
// the fasting day, the iftar dua from Asr, and after Isha the Laylatul Qadr
// dua in the last ten nights (the intention for tomorrow on other nights).
export function ramadanDuaNow(state, now = new Date(), qadrNight = false) {
  const m = marks(state, now);
  if (now < m.fajr) return "sehri";
  if (now < m.asr) return "zikr";
  if (now < m.isha) return "iftar";
  return qadrNight ? "qadr" : "sehri";
}

export const isFriday = (now = new Date()) => now.getDay() === 5;

// From Maghrib until Isha, Surah Al-Waqiah takes Surah Yaseen's place on Home:
// the time it is traditionally read. Times come from the city when one is set.
export function waqiahNow(state, now = new Date()) {
  const m = marks(state, now);
  return now >= m.maghrib && now < m.isha;
}

// The surah on Home right now: Al-Waqiah from Maghrib until Isha, Al-Mulk
// from Isha until Fajr (before sleep), and Yaseen through the day. On Friday
// Surah Al-Kahf takes the afternoon, from Dhuhr (Jumu'ah) until Maghrib.
export function homeSurahNow(state, now = new Date()) {
  const m = marks(state, now);
  if (now >= m.maghrib && now < m.isha) return "waqiah";
  if (now >= m.isha || now < m.fajr) return "mulk";
  if (isFriday(now) && now >= m.dhuhr) return "kahf";
  return "yaseen";
}

// The part of the day for the Duas tab: "morning" from Fajr until Asr,
// "evening" from Asr until Isha, "night" from Isha until Fajr.
export function duasPeriod(state, now = new Date()) {
  const m = marks(state, now);
  if (now >= m.isha || now < m.fajr) return "night";
  return now < m.asr ? "morning" : "evening";
}

// The order of the Duas tiles for that part of the day. In Ramadan season
// Ramadan always comes first; otherwise it rests at the end after Zakat.
// Anxiety, debt & rizq is always second, right after the duas of the hour,
// Sunnah & duas always third, and How to pray follows it.
const DUAS_ORDER = {
  morning: ["morning", "relief", "sunnah", "namaz", "names", "family", "kids", "evening", "sleep"],
  evening: ["evening", "relief", "sunnah", "namaz", "names", "family", "kids", "morning", "sleep"],
  night: ["sleep", "relief", "sunnah", "evening", "namaz", "names", "family", "kids", "morning"],
};
export function duasOrder(period, season) {
  const order = DUAS_ORDER[period] || DUAS_ORDER.morning;
  return season ? ["ramadan", ...order, "zakat"] : [...order, "zakat", "ramadan"];
}
