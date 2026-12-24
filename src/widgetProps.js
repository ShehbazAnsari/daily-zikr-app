// What the home screen widget shows. Pure, so it can be tested.
// Props are flat strings and numbers: the widget runs outside the app.
import { fmtTime, placeTime, prayerDay, prayerStatus } from "./prayer";
import { DAY_FROM, NIGHT_FROM, fullDaysStreak, isNight, localDate, visibleStreak } from "./state/logic";
import { formatHijri, toHijri } from "./hijri";
import { t } from "./i18n";

const short = (d) => fmtTime(d).replace(/ (AM|PM)$/, "");
const ampm = (d) => (d.getHours() < 12 ? "AM" : "PM");

export function widgetProps(state, now = new Date()) {
  const today = localDate(now);
  const streak = visibleStreak(state, today);
  const full = fullDaysStreak(state, today);
  const ps = prayerStatus(state.prayer, now);
  const base = {
    night: isNight(state.theme, now) ? 1 : 0,
    date: formatHijri(toHijri(now, state.hijriOffset)),
    foot: streak > 0 ? t("{n}-day streak", { n: streak }) : t("Start a streak today"),
    full: full > 0 ? t("Namaz · {n} days of all five", { n: full }) : "",
    place: state.prayer.place || "",
  };
  if (!ps) {
    return {
      ...base, has: 0, on: -1, over: "ZAHRA", title: t("Assalamu alaikum"), time: "", ampm: "", ar: "زَهْرَاء",
      sub: t("Set your city in Zahra to see prayer times here."),
      n0: "", n1: "", n2: "", n3: "", n4: "", t0: "", t1: "", t2: "", t3: "", t4: "",
    };
  }
  const five = ps.today.filter((p) => !p.notPrayer);
  const on = five.findIndex((p) => p.key === ps.next.key && p.time.getTime() === ps.next.time.getTime());
  const row = {};
  five.forEach((p, i) => {
    row[`n${i}`] = p.label;
    row[`t${i}`] = short(placeTime(state.prayer, p.time));
  });
  return {
    ...base,
    ...row,
    has: 1,
    on, // -1 after Isha: the next prayer is tomorrow's Fajr
    over: t("Next prayer").toUpperCase(),
    title: ps.next.label,
    time: short(placeTime(state.prayer, ps.next.time)),
    ampm: ampm(placeTime(state.prayer, ps.next.time)),
    ar: ps.next.arabic,
    sub: base.place,
  };
}

// iOS keeps a timeline: the widget moves on by itself at each prayer time
// and at midnight, even when the app is closed. Today and tomorrow.
export function widgetTimeline(state, now = new Date()) {
  const moments = [now];
  const local = placeTime(state.prayer, now);
  for (let d = 0; d < 2; d++) {
    const date = new Date(local.getFullYear(), local.getMonth(), local.getDate() + d, 12);
    const day = prayerDay(state.prayer, date);
    if (day) day.filter((p) => !p.notPrayer && p.time > now).forEach((p) => moments.push(new Date(p.time.getTime() + 1000)));
    // The day and night looks change at their own hours.
    for (const hr of [DAY_FROM, NIGHT_FROM]) {
      const turn = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, hr, 0, 5);
      if (turn > now) moments.push(turn);
    }
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d + 1, 0, 0, 5);
    moments.push(midnight);
  }
  return moments
    .sort((a, b) => a - b)
    .filter((m, i, all) => i === 0 || m.getTime() !== all[i - 1].getTime())
    .map((date) => ({ date, props: widgetProps(state, date) }));
}
