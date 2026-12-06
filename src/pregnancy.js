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

// Due date from the first day of the last period.
export const dueFromPeriod = (iso) => isoDate(new Date(atNoon(iso).getTime() + PREGNANCY_DAYS * DAY));
