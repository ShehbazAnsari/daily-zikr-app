// Keeps the home screen widget up to date. Only real app builds have widgets
// (not Expo Go or the web), so everything here fails quietly elsewhere.
import { Platform } from "react-native";
import { widgetProps, widgetTimeline } from "./widgetProps";

let widget;
let last = "";
export function syncWidget(state, now = new Date()) {
  if (Platform.OS === "web") return;
  try {
    if (widget === undefined) {
      const Constants = require("expo-constants").default;
      widget = Constants.executionEnvironment === "storeClient" ? null : require("./widgets/TodayWidget").default;
    }
    if (!widget) return;
    if (Platform.OS === "ios") {
      // A timeline lets the widget move to the next prayer by itself.
      const entries = widgetTimeline(state, now);
      const key = JSON.stringify(entries.map((e) => e.props)).slice(0, 4000) + entries.length;
      if (key === last) return;
      last = key;
      widget.updateTimeline(entries);
    } else {
      const props = widgetProps(state, now);
      const key = JSON.stringify(props);
      if (key === last) return;
      last = key;
      widget.updateSnapshot(props);
    }
  } catch {
    widget = null;
  }
}
