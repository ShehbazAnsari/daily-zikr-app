// What the home screen widget shows. Pure, so it can be tested.
import { fmtTime, prayerStatus } from "./prayer";
import { visibleStreak } from "./state/logic";
import { t } from "./i18n";

export function widgetProps(state, now = new Date()) {
  const ps = prayerStatus(state.prayer, now);
  const streak = visibleStreak(state);
  const rounds = state.today.date === state.habit.date ? state.today.rounds : 0;
  return {
    over: ps ? t("Next prayer").toUpperCase() : "BARAKAH",
    title: ps ? `${ps.next.label} ${fmtTime(ps.next.time)}` : t("Assalamu alaikum"),
    sub: rounds === 1 ? t("1 tasbeeh round today") : t("{n} tasbeeh rounds today", { n: rounds }),
    foot: streak > 0 ? t("{n}-day streak", { n: streak }) : t("Start a streak today"),
  };
}
