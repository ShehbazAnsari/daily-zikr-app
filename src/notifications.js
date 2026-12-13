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

const CHANNEL = "reminders";
const PRAYER_CHANNEL = "prayers";
export const REMINDERS = [
  { key: "yaseen", title: "Surah Yaseen in the morning", when: "Every day · 7:00 AM", hour: 7, minute: 0,
    body: "Start your day with Surah Yaseen. Your page is saved where you left it." },
  { key: "mulk", title: "Surah Mulk before sleep", when: "Every night · 10:00 PM", hour: 22, minute: 0,
    body: "Surah Mulk before sleep — only 4 pages." },
  { key: "tasbeeh", title: "Tasbeeh-e-Fatima", when: "After Isha · 9:00 PM", hour: 21, minute: 0,
    body: "SubhanAllah 33, Alhamdulillah 33, Allahu Akbar 34." },
];
export const WAQIAH = { key: "waqiah", title: "Surah Al-Waqiah after Maghrib", when: "Every evening · after Maghrib",
  body: "Surah Al-Waqiah after Maghrib: 6 pages. Your page is saved where you left it." };
export const FRIDAY = { key: "friday", title: "Jumu'ah: Surah Al-Kahf", when: "Fridays · 9:00 AM, and an hour before Maghrib", weekday: 6, hour: 9, minute: 0,
  body: "Jumu'ah Mubarak. Read Surah Al-Kahf and send blessings on the Prophet ﷺ today." };
export const RAMADAN = { key: "ramadan", title: "Sehri and iftar in Ramadan", when: "{n} min before sehri ends · at iftar with the dua", vars: { n: SEHRI_MINUTES } };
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

// Rebuild the whole schedule from the current settings. Cheap and always correct.
export async function syncReminders(state) {
  if (Platform.OS === "web") return;
  configure();
  if (!(await hasPermission())) return;
  await ensureChannel();
  await Notifications.cancelAllScheduledNotificationsAsync();

  for (const r of REMINDERS) {
    if (!state.reminders[r.key]) continue;
    await Notifications.scheduleNotificationAsync({
      content: { title: t(r.title), body: t(r.body) },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: r.hour, minute: r.minute, channelId: CHANNEL },
    });
  }

  if (state.reminders.waqiah) {
    const times = waqiahAlerts(state);
    const content = { title: t(WAQIAH.title), body: t(WAQIAH.body) };
    if (times.length) {
      for (const at of times) {
        await Notifications.scheduleNotificationAsync({ content, trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL } });
      }
    } else {
      await Notifications.scheduleNotificationAsync({
        content,
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: WAQIAH_FALLBACK.hour, minute: WAQIAH_FALLBACK.minute, channelId: CHANNEL },
      });
    }
  }

  if (state.reminders.friday) {
    await Notifications.scheduleNotificationAsync({
      content: { title: t(FRIDAY.title), body: t(FRIDAY.body) },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: FRIDAY.weekday, hour: FRIDAY.hour, minute: FRIDAY.minute, channelId: CHANNEL },
    });
    // The hour of acceptance: an hour before this city's Maghrib, or 5:30 PM
    // every Friday when no city is set.
    const hour = fridayHourAlert(state);
    const text = fridayHourText();
    await Notifications.scheduleNotificationAsync({
      content: { title: text.title, body: text.body },
      trigger: hour
        ? { type: Notifications.SchedulableTriggerInputTypes.DATE, date: hour.at, channelId: CHANNEL }
        : { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: FALLBACK.weekday, hour: FALLBACK.hour, minute: FALLBACK.minute, channelId: CHANNEL },
    });
  }

  // In Ramadan the iftar alert (with its dua) takes the place of Maghrib.
  const ram = ramadanAlerts(state);
  const prayers = prayerAlerts(state).filter((a) => !(a.key === "maghrib" && ramadanOn(state) && isRamadanDate(a.at, state.hijriOffset)));
  for (const a of [...ram, ...prayers]) {
    await Notifications.scheduleNotificationAsync({
      content: { title: a.title, body: a.body, sound: "default" },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: a.at, channelId: PRAYER_CHANNEL },
    });
  }

  // The nudge fires once: today at 8 PM if nothing has been read yet,
  // otherwise tomorrow at 8 PM. Opening any surah reschedules it.
  if (state.reminders.nudge) {
    const at = new Date();
    at.setHours(NUDGE.hour, NUDGE.minute, 0, 0);
    if (state.today.read || at <= new Date()) at.setDate(at.getDate() + 1);
    const streak = visibleStreak(state);
    await Notifications.scheduleNotificationAsync({
      content: {
        title: t("You haven't read today"),
        body: streak > 0
          ? t("Two minutes for Surah Mulk? Keep your {n}-day streak going.", { n: streak })
          : t("Two minutes for Surah Mulk before sleep?"),
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL },
    });
  }
}

// "Preview a reminder" in Settings: a real notification a few seconds later.
export async function previewReminder(state) {
  if (Platform.OS === "web") return false;
  if (!(await askPermission())) return false;
  const streak = visibleStreak(state);
  await Notifications.scheduleNotificationAsync({
    content: {
      title: t("You haven't read Surah Mulk tonight"),
      body: streak > 0 ? t("Two minutes before sleep? Your {n}-day streak is waiting.", { n: streak }) : t("Two minutes before sleep?"),
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 3, channelId: CHANNEL },
  });
  return true;
}
