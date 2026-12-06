// What the home screen widget shows. Pure, so it can be tested.
import { fmtTime, prayerStatus } from "./prayer";
import { visibleStreak } from "./state/logic";

export function widgetProps(state, now = new Date()) {
  const ps = prayerStatus(state.prayer, now);
  const streak = visibleStreak(state);
  const rounds = state.today.date === state.habit.date ? state.today.rounds : 0;
  return {
    over: ps ? "NEXT PRAYER" : "BARAKAH",
    title: ps ? `${ps.next.label} ${fmtTime(ps.next.time)}` : "Assalamu alaikum",
    sub: `${rounds} tasbeeh ${rounds === 1 ? "round" : "rounds"} today`,
    foot: streak > 0 ? `${streak}-day streak` : "Start a streak today",
  };
}
