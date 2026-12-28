// Free, offline reminders. Everything is scheduled on the phone itself:
// no server, no account, no internet needed.
import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import { visibleStreak } from "./state/logic";
import { prayerAlerts } from "./prayer";
import { isRamadanDate, ramadanAlerts, ramadanOn, SEHRI_MINUTES } from "./ramadan";
import { t } from "./i18n";
import { FALLBACK, fridayHourAlert, fridayHourText } from "./jumuah";
import { WAQIAH_FALLBACK, waqiahAlerts } from "./waqiah";
import { daysSince, invite, quranInviteAt, speakFor, voiceNow, wordsFor } from "./invites";
import { MUSHAF_TOTAL, pageNo } from "./data/mushaf";
import { pageTitle } from "./quranWords";
import { SURAHS } from "./data/surahs";
import { dailyItem, dailyText } from "./data/daily";

const CHANNEL = "reminders";
const PRAYER_CHANNEL = "prayers";
export const REMINDERS = [
  { key: "yaseen", title: "Surah Yaseen in the morning", when: "Every day · 8:30 AM", hour: 8, minute: 30,
    body: "Start your day with Surah Yaseen. Your page is saved where you left it." },
  { key: "mulk", title: "Surah Mulk before sleep", when: "Every night · 10:00 PM", hour: 22, minute: 0,
    body: "Surah Mulk before sleep — only 4 pages." },
  { key: "tasbeeh", title: "Tasbeeh-e-Fatima", when: "After Isha · 9:30 PM", hour: 21, minute: 30,
    body: "SubhanAllah 33, Alhamdulillah 33, Allahu Akbar 34." },
];
export const AYAH = { key: "ayah", title: "Ayah of the day", when: "Every day · 7:00 AM", hour: 7, minute: 0 };
export const WAQIAH = { key: "waqiah", title: "Surah Al-Waqiah after Maghrib", when: "Every evening · after Maghrib",
  body: "Surah Al-Waqiah after Maghrib: 6 pages. Your page is saved where you left it." };
export const FRIDAY = { key: "friday", title: "Jumu'ah: Surah Al-Kahf", when: "Fridays · 9:00 AM, and an hour before Maghrib", weekday: 6, hour: 9, minute: 0,
  body: "Jumu'ah Mubarak. Read Surah Al-Kahf and send blessings on the Prophet ﷺ today." };
export const RAMADAN = { key: "ramadan", title: "Sehri and iftar in Ramadan", when: "{n} min before sehri ends · at iftar with the dua", vars: { n: SEHRI_MINUTES } };
export const QURAN = { key: "quran", title: "Come back to the Quran", when: "If a day passes without reading · 7:30 PM" };
export const WEEKLY = { key: "weekly", title: "Your weekly report", when: "Every Sunday · 10:00 AM", weekday: 1, hour: 10, minute: 0 };
export const NUDGE = { key: "nudge", title: "Missed reading nudge", when: "Only if nothing read by 8:00 PM", hour: 20, minute: 0 };

let configured = false;
function configure() {
  if (configured || Platform.OS === "web") return;
  configured = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

async function ensureChannel() {
  if (Platform.OS !== "android") return;
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: t("Reminders"),
    importance: Notifications.AndroidImportance.DEFAULT,
    vibrationPattern: [0, 200],
    lightColor: "#C9A24D",
  });
  await Notifications.setNotificationChannelAsync(PRAYER_CHANNEL, {
    name: t("Prayer times"),
    importance: Notifications.AndroidImportance.HIGH,
    sound: "default",
    vibrationPattern: [0, 300, 150, 300],
    lightColor: "#C9A24D",
  });
}


export async function hasPermission() {
  if (Platform.OS === "web") return false;
  const { status } = await Notifications.getPermissionsAsync();
  return status === "granted";
}

export async function askPermission() {
  if (Platform.OS === "web") return false;
  configure();
  await ensureChannel();
  const current = await Notifications.getPermissionsAsync();
  if (current.status === "granted") return true;
  if (!current.canAskAgain) return false;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

// Where a tapped notification leads: the weekly report, or Home for the ayah of the day. Also
// when that tap is what started the app. The others open the app where it was.
export function watchTaps(places) {
  if (Platform.OS === "web") return () => {};
  const open = (r) => {
    const place = r?.notification?.request?.content?.data?.open;
    if (!Object.prototype.hasOwnProperty.call(places, place)) return;
    try {
      Notifications.clearLastNotificationResponse(); // or it would open again next time
    } catch {}
    places[place]();
  };
  try {
    open(Notifications.getLastNotificationResponse());
  } catch {}
  const sub = Notifications.addNotificationResponseReceivedListener(open);
  return () => sub.remove();
}

// An iPhone keeps at most 64 waiting notifications, and drops the rest without a word.
// There the next days' ayahs are few, so that the prayers keep their week.
const IPHONE = Platform.OS === "ios";
export const MOST = IPHONE ? 62 : 110;
export const AYAH_DAYS = IPHONE ? 3 : 14;
const T = Notifications.SchedulableTriggerInputTypes || {};
const on = (at, channelId = CHANNEL) => ({ type: T.DATE, date: at, channelId });

const ayahContent = (state, at) => ({ ...dailyText(dailyItem(at, state.hijriOffset), voiceNow()), data: { open: "home" } });

// Everything that should be waiting, from the current settings. Nothing is scheduled here,
// so it can be tested.
export function planReminders(state, now = new Date()) {
  speakFor(state.prayer);
  const plan = [];
  // The three daily ones: one for each day of the week, each with its own words, so they
  // differ even if the app is not opened, and never run out. A special day (Ramadan, Eid,
  // the eve of Arafah) is set for that date only.
  for (const r of REMINDERS) {
    if (!state.reminders[r.key]) continue;
    for (let d = 0; d < 7; d++) {
      const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, r.hour, r.minute);
      if (at <= now) at.setDate(at.getDate() + 7);
      const { title, body, once } = wordsFor(r.key, at, state.hijriOffset);
      plan.push({ key: r.key, at, content: { title, body }, trigger: once ? on(at)
        : { type: T.WEEKLY, weekday: at.getDay() + 1, hour: r.hour, minute: r.minute, channelId: CHANNEL } });
    }
  }

  // The ayah of the day: another each morning, the one on the card in Duas. A tap opens Home.
  if (state.reminders.ayah) {
    const from = new Date(now.getFullYear(), now.getMonth(), now.getDate(), AYAH.hour, AYAH.minute) > now ? 0 : 1;
    for (let d = from; d < from + AYAH_DAYS; d++) {
      const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, AYAH.hour, AYAH.minute);
      plan.push({ key: "ayah", at, content: ayahContent(state, at), trigger: on(at) });
    }
  }

  if (state.reminders.waqiah) {
    const times = waqiahAlerts(state, now);
    times.forEach((at) => plan.push({ key: "waqiah", at, content: invite("waqiah", at), trigger: on(at) }));
    if (!times.length) {
      plan.push({ key: "waqiah", at: now, content: invite("waqiah", now), trigger: { type: T.DAILY, hour: WAQIAH_FALLBACK.hour, minute: WAQIAH_FALLBACK.minute, channelId: CHANNEL } });
    }
  }

  if (state.reminders.friday) {
    const fri = new Date(now);
    fri.setDate(now.getDate() + ((5 - now.getDay() + 7) % 7));
    plan.push({ key: "friday", at: fri, content: invite("friday", fri),
      trigger: { type: T.WEEKLY, weekday: FRIDAY.weekday, hour: FRIDAY.hour, minute: FRIDAY.minute, channelId: CHANNEL } });
    // The hour of acceptance: an hour before this city's Maghrib, or 5:30 PM
    // every Friday when no city is set.
    const hour = fridayHourAlert(state, now);
    const text = fridayHourText(hour ? hour.at : fri);
    plan.push({ key: "fridayHour", at: hour ? hour.at : fri, content: { title: text.title, body: text.body },
      trigger: hour ? on(hour.at) : { type: T.WEEKLY, weekday: FALLBACK.weekday, hour: FALLBACK.hour, minute: FALLBACK.minute, channelId: CHANNEL } });
  }

  // Sunday morning: the week that ended last night. A tap opens the report.
  // The version follows the week, not the day, so it changes every Sunday.
  if (state.reminders.weekly) {
    const sunday = new Date(now);
    sunday.setDate(now.getDate() + ((7 - now.getDay()) % 7));
    plan.push({ key: "week", at: sunday, content: { ...invite("week", sunday), data: { open: "week" } },
      trigger: { type: T.WEEKLY, weekday: WEEKLY.weekday, hour: WEEKLY.hour, minute: WEEKLY.minute, channelId: CHANNEL } });
  }

  // The nudge fires once: today at 8 PM if nothing has been read yet,
  // otherwise tomorrow at 8 PM. Opening any surah reschedules it.
  if (state.reminders.nudge) {
    const at = new Date(now);
    at.setHours(NUDGE.hour, NUDGE.minute, 0, 0);
    if (state.today.read || at <= now) at.setDate(at.getDate() + 1);
    plan.push({ key: "nudge", at, content: invite("nudge", at, { n: visibleStreak(state) }), trigger: on(at) });
  }

  // Come back to the Quran: once, two days after the last reading.
  if (state.reminders.quran) {
    const c = quranInvite(state, now);
    if (c) plan.push({ key: "quran", at: c.at, content: c.content, trigger: on(c.at) });
  }

  // In Ramadan the iftar alert (with its dua) takes the place of Maghrib. The nearest
  // come first: if there is no room for the whole week, the last days wait for the next opening.
  const ram = ramadanAlerts(state, now);
  const prayers = (state.rest.since && state.rest.quiet ? [] : prayerAlerts(state, now)).filter((a) => !(a.key === "maghrib" && ramadanOn(state) && isRamadanDate(a.at, state.hijriOffset)));
  const dated = [...ram, ...prayers].sort((a, b) => a.at - b.at).slice(0, Math.max(0, MOST - plan.length));
  dated.forEach((a) => plan.push({ key: a.kind || a.key, at: a.at, content: { title: a.title, body: a.body, sound: "default" }, trigger: on(a.at, PRAYER_CHANNEL) }));
  return plan;
}

// Rebuild the whole schedule. One at a time: two at once (the app asks twice when it is
// opened) could each add theirs, and every reminder would come double.
let line = Promise.resolve();
let latest = 0;
let waiting = ""; // what the phone was last given since the app was opened
const signOf = (plan) => JSON.stringify(plan.map(({ content, trigger }) => [content, trigger]));
export function syncReminders(state) {
  if (Platform.OS === "web") return Promise.resolve();
  const mine = ++latest;
  line = line.catch(() => {}).then(async () => {
    if (mine !== latest) return; // a newer one is waiting
    configure();
    if (!(await hasPermission())) return;
    // The same as it already has: nothing to do. Opening the app asked twice, and each time
    // some sixty reminders were taken back and given to the phone again, one by one.
    const plan = planReminders(state);
    const sign = signOf(plan);
    if (sign === waiting) return;
    await ensureChannel();
    waiting = ""; // until the last one is in
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const { content, trigger } of plan) {
      if (mine !== latest) return;
      await Notifications.scheduleNotificationAsync({ content, trigger });
    }
    waiting = sign;
  });
  return line;
}

// Where the person left off, in words, for the "come back" invite.
export function lastPlace(state) {
  const lr = state.lastRead;
  if (lr.kind === "quran") return `${pageTitle(Math.min(lr.page, MUSHAF_TOTAL - 1))}, ${t("Page {n}", { n: pageNo(Math.min(lr.page, MUSHAF_TOTAL - 1)) })}`;
  const s = SURAHS[lr.surah];
  return `${t(s.name)}, ${t("Page {n} of {m}", { n: lr.page + 1, m: s.pages.length })}`;
}

export function quranInvite(state, now = new Date()) {
  const at = quranInviteAt(state.lastReadAt, now);
  if (!at) return null;
  return { at, content: invite("quran", at, { n: daysSince(state.lastReadAt, at), where: lastPlace(state) }) };
}

let shown = -1;
// "Preview a reminder" in Settings: a real notification a few seconds later.
export async function previewReminder(state) {
  if (Platform.OS === "web") return false;
  if (!(await askPermission())) return false;
  speakFor(state.prayer);
  const now = new Date();
  shown += 1; // another one each time
  await Notifications.scheduleNotificationAsync({
    content: shown % 4 === 0 ? ayahContent(state, now) : invite(["mulk", "tasbeeh", "waqiah"][(shown % 4) - 1], now, {}, shown),
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 3, channelId: CHANNEL },
  });
  return true;
}
