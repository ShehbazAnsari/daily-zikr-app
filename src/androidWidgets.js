// What the three Android widgets are given. They run outside the app and wake by
// themselves, so each gets enough to go on alone: the prayer times of the next weeks,
// and the due date to count the week from. Pure, so it can be tested.
import { fmtTime, placeTime, prayerDay } from "./prayer";
import { localDate } from "./state/logic";
import { FIRST_READ_PAGE, MUSHAF_TOTAL, juzAt, pageNo } from "./data/mushaf";
import { pageTitle } from "./quranWords";
import { formatHijri, moonVersion, toHijri } from "./hijri";
import { getLang, isRTL, t } from "./i18n";

export const WIDGET_DAYS = 45;
const short = (d) => fmtTime(d).replace(/ (AM|PM)$/, "");
const DAY = 86_400_000;
// A line that starts with a number must still run from the right in Arabic, Urdu and
// Persian; their letters are also taller, so the layouts leave them more room.
const fromRight = (x) => (isRTL() && x ? `\u200F${x}` : x);
const tall = () => (isRTL() ? 1 : 0);

// 45 days of times are worked out again only when something about them changes.
let kept = { key: "", value: null };
export function todayWidget(state, now = new Date()) {
  const { prayer } = state;
  const local = placeTime(prayer, now);
  const key = [localDate(local), JSON.stringify(prayer), state.hijriOffset, state.theme, getLang(), moonVersion()].join("|");
  if (kept.key === key) return kept.value;
  const gap = local.getTime() - now.getTime(); // the place's clock ahead of the phone's
  const at = (i) => new Date(local.getFullYear(), local.getMonth(), local.getDate() + i, 12);
  const names = (friday) => {
    // Any Friday, any other day: prayerDay knows what the midday prayer is called.
    for (let i = 0; i < 7; i++) {
      if ((at(i).getDay() === 5) !== friday) continue;
      const day = prayerDay({ ...prayer, lat: prayer.lat ?? 0, lon: prayer.lon ?? 0 }, at(i));
      if (day) return day.filter((x) => !x.notPrayer).map((x) => x.label);
    }
    return ["", "", "", "", ""];
  };
  const days = [];
  for (let i = 0; i < WIDGET_DAYS; i++) {
    const day = prayerDay(prayer, at(i));
    if (!day) continue;
    const midnight = new Date(local.getFullYear(), local.getMonth(), local.getDate() + i);
    days.push({
      f: midnight.getTime() - gap, // from this moment on the phone's clock
      d: fromRight(formatHijri(toHijri(new Date(midnight.getTime() + DAY / 2), state.hijriOffset))),
      j: at(i).getDay() === 5 ? 1 : 0,
      t: day.filter((x) => !x.notPrayer).map((x) => short(placeTime(prayer, x.time))),
    });
  }
  const value = {
    theme: state.theme,
    tall: tall(),
    title: t("Prayer times"),
    hello: t("Assalamu alaikum"),
    sub: t("Set your city in Zahra to see prayer times here."),
    old: t("Open Zahra once to bring the times up to date."),
    place: prayer.place || "",
    names: names(false),
    friday: names(true),
    days,
  };
  kept = { key, value };
  return value;
}

export function quranWidget(state) {
  // The same as the reading card on the Quran tab.
  const q = state.quran;
  const started = q.page > 0 || (q.history || []).length > 0;
  const at = started ? Math.min(q.page, MUSHAF_TOTAL - 1) : FIRST_READ_PAGE;
  return {
    theme: state.theme,
    tall: tall(),
    over: started ? t("Continue reading") : t("Quran"),
    surah: pageTitle(at),
    where: `${t("Para {n}", { n: juzAt(at) })} · ${t("Page {n}", { n: pageNo(at) })}`,
    button: started ? t("Continue") : t("Start reading"),
  };
}

export function mothersWidget(state) {
  return {
    theme: state.theme,
    tall: tall(),
    due: state.mothers.due || "",
    title: t("Mothers"),
    none: t("Add your due date"),
    week: t("Week {n}"),
    toGo: t("days to go"),
    mark: fromRight(" ").trim(),
    passed: t("Due date passed"),
  };
}
