// Week of pregnancy from the due date (40 weeks from the first day of the last period).
import { PREGNANCY_DAYS, TRIMESTERS } from "./data/mothers";

const DAY = 86_400_000;
const atNoon = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
};
export const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function pregnancyInfo(due, today = new Date()) {
  if (!due) return null;
  const now = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12);
  const left = Math.round((atNoon(due) - now) / DAY);
  const done = PREGNANCY_DAYS - left;
  if (done < 0 || left > PREGNANCY_DAYS) return null;
  const week = Math.min(42, Math.floor(done / 7) + 1);
  const trimester = TRIMESTERS.find((t) => week >= t.weeks[0] && week <= t.weeks[1]) || TRIMESTERS[2];
  return { week, days: done % 7, left, progress: Math.min(1, done / PREGNANCY_DAYS), trimester, overdue: left < 0 };
}

// The nine months as weeks of pregnancy (they end with the trimesters, at 13 and 27).
export const MONTH_WEEKS = [[1, 4], [5, 8], [9, 13], [14, 17], [18, 22], [23, 27], [28, 31], [32, 35], [36, 40]];
export const monthOfWeek = (week) => Math.max(0, MONTH_WEEKS.findIndex(([, b]) => week <= b)) || (week > 40 ? 8 : 0);

// The first day of a pregnancy that is due on `due`, and the day `n` days on.
export const pregnancyStart = (due) => dayOn(due, -PREGNANCY_DAYS);
export const dayOn = (iso, n) => {
  const d = atNoon(iso);
  return isoDate(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12));
};

// Due date from the first day of the last period.
export const dueFromPeriod = (iso) => isoDate(new Date(atNoon(iso).getTime() + PREGNANCY_DAYS * DAY));
