// Surah Al-Waqiah after Maghrib: a reminder a little after this city's
// Maghrib for the next few evenings, or 7:15 PM every evening when no city
// is set. Pure, so it can be tested.
import { placeTime, prayerDay } from "./prayer";

export const AFTER_MAGHRIB = 15; // minutes after Maghrib
export const WAQIAH_FALLBACK = { hour: 19, minute: 15 };
export const WAQIAH_DAYS = 3; // rescheduled every time the app opens

export function waqiahAlerts(state, from = new Date(), days = WAQIAH_DAYS) {
  const p = state.prayer;
  if (p.lat === null || p.lon === null) return [];
  const out = [];
  const local = placeTime(p, from);
  for (let d = 0; d < days + 1 && out.length < days; d++) {
    const date = new Date(local.getFullYear(), local.getMonth(), local.getDate() + d, 12);
    const day = prayerDay(p, date);
    const maghrib = day && day.find((x) => x.key === "maghrib");
    if (!maghrib) continue;
    const at = new Date(maghrib.time.getTime() + AFTER_MAGHRIB * 60000);
    if (at > from) out.push(at);
  }
  return out;
}
