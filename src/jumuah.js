// Jumu'ah (Friday): the reminder for the hour of acceptance, an hour before
// Maghrib. Pure, so it can be tested.
import { placeTime, prayerDay } from "./prayer";
import { t } from "./i18n";
import { inHinglish, invite } from "./invites";

export const HOUR_BEFORE = 60; // minutes before Maghrib
export const FALLBACK = { weekday: 6, hour: 17, minute: 30 }; // Friday 5:30 PM when no city is set (weekday: Sunday = 1)
export const isFriday = (d = new Date()) => d.getDay() === 5;

// The next Friday reminder (this Friday if it is still ahead), from the
// city's own Maghrib time. Null when no place is set.
export function fridayHourAlert(state, from = new Date()) {
  const p = state.prayer;
  if (p.lat === null || p.lon === null) return null;
  const local = placeTime(p, from);
  for (let d = 0; d < 8; d++) {
    const date = new Date(local.getFullYear(), local.getMonth(), local.getDate() + d, 12);
    if (date.getDay() !== 5) continue;
    const day = prayerDay(p, date);
    const maghrib = day && day.find((x) => x.key === "maghrib");
    if (!maghrib) continue;
    const at = new Date(maghrib.time.getTime() - HOUR_BEFORE * 60000);
    if (at > from) return { at, ...fridayHourText(date) };
  }
  return null;
}

export const fridayHourText = (date = new Date()) => (inHinglish() ? invite("fridayHour", date) : {
  title: t("The hour of acceptance"),
  body: t("The last hour of Friday is here. Make dua: Allah gives whatever a Muslim asks in it."),
});
