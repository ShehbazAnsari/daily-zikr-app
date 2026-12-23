// Words about the full Quran, kept apart from the screens so the reminders
// and tests can use them too.
import { isGuidePage, surahsOn } from "./data/mushaf";
import { SURAH_LIST } from "./data/quran";
import { fmtTime } from "./prayer";
import { t } from "./i18n";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// When a sitting was, with the weekday and full date so it is easy to recall:
// "Today · Sunday, 13 December 2026 · 9:40 PM".
export function whenRead(at, now = new Date()) {
  const d = new Date(at);
  const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(now) - day(d)) / 86400000);
  const date = `${t(WEEKDAYS[d.getDay()])}, ${d.getDate()} ${t(MONTHS[d.getMonth()])} ${d.getFullYear()}`;
  const near = diff === 0 ? `${t("Today")} · ` : diff === 1 ? `${t("Yesterday")} · ` : "";
  return `${near}${date} · ${fmtTime(d)}`;
}

// What a page holds, in words: "Al-Baqarah · Para 2".
export const pageTitle = (p) => (isGuidePage(p) ? t("Tajweed colour guide") : surahsOn(p).map((n) => SURAH_LIST[n - 1].name).join(" · "));
