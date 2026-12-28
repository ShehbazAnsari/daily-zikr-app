// Keeps the home screen widgets up to date. Only real app builds have widgets
// (not Expo Go or the web), so everything here fails quietly elsewhere.
import { Platform } from "react-native";
import { widgetTimeline } from "./widgetProps";
import { mothersWidget, quranWidget, todayWidget } from "./androidWidgets";

let widgets; // undefined: not looked yet, null: none here
const last = {};

// Sent only when something on that widget changes, so counting on the tasbeeh sends nothing.
function send(name, props) {
  const key = JSON.stringify(props);
  if (key === last[name]) return;
  last[name] = key;
  widgets[name].updateSnapshot(props);
}

// Opening the app comes first: the widgets' 45 days of prayer times are worked out a few
// seconds later, once. `atOnce`: the app is going away, so now or never.
export const AFTER_OPENING_MS = 4000;
let from = Date.now() + AFTER_OPENING_MS;
let later = null; // the newest state that waits
export function syncWidget(state, now = new Date(), atOnce = false) {
  if (Platform.OS === "web" || widgets === null) return;
  const left = from - Date.now();
  if (left > 0 && !atOnce) {
    if (!later) setTimeout(() => { const s = later; later = null; if (s) syncWidget(s); }, left);
    later = state;
    return;
  }
  from = 0;
  later = null;
  try {
    if (widgets === undefined) {
      const Constants = require("expo-constants").default;
      widgets = Constants.executionEnvironment === "storeClient" ? null : {
        today: require("./widgets/TodayWidget").default,
        quran: require("./widgets/QuranWidget").default,
        mothers: require("./widgets/MothersWidget").default,
      };
      if (!widgets) return;
    }
    if (Platform.OS === "ios") {
      // A timeline lets the widget move to the next prayer by itself.
      const entries = widgetTimeline(state, now);
      const key = JSON.stringify(entries.map((e) => e.props)).slice(0, 4000) + entries.length;
      if (key === last.today) return;
      last.today = key;
      widgets.today.updateTimeline(entries);
    } else {
      send("today", todayWidget(state, now));
      send("quran", quranWidget(state));
      send("mothers", mothersWidget(state));
    }
  } catch {
    widgets = null;
  }
}
