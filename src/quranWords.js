// Words about the full Quran, kept apart from the screens so the reminders
// and tests can use them too.
import { FIRST_READ_PAGE, MUSHAF_TOTAL, isGuidePage, juzAt, juzRange, surahsOn } from "./data/mushaf";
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

// Where a page sits in the whole Quran: the percent from the first ayah to
// the last, which para it is in, and how full each of the 30 paras is
// (1 for paras behind you, a part for the one you are in, 0 ahead).
export function quranProgress(page) {
  const p = Math.max(0, Math.min(MUSHAF_TOTAL - 1, page));
  const span = MUSHAF_TOTAL - 1 - FIRST_READ_PAGE;
  // One decimal below 10%, so the first pages already show movement.
  const raw = p <= FIRST_READ_PAGE ? 0 : Math.min(100, ((p - FIRST_READ_PAGE + 1) / (span + 1)) * 100);
  const percent = raw < 10 ? Math.round(raw * 10) / 10 : Math.round(raw);
  const juz = juzAt(p);
  const paras = Array.from({ length: 30 }, (_, i) => {
    if (i + 1 < juz) return 1;
    if (i + 1 > juz) return 0;
    const [a, b] = juzRange(juz);
    return p < a ? 0 : Math.min(1, (p - a + 1) / (b - a + 1));
  });
  return { percent, juz, paras };
}
