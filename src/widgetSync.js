// Keeps the home screen widget up to date. Only real app builds have widgets
// (not Expo Go or the web), so everything here fails quietly elsewhere.
import { Platform } from "react-native";
import { widgetProps } from "./widgetProps";

let widget;
export function syncWidget(state) {
  if (Platform.OS === "web") return;
  try {
    if (widget === undefined) {
      const Constants = require("expo-constants").default;
      widget = Constants.executionEnvironment === "storeClient" ? null : require("./widgets/TodayWidget").default;
    }
    if (widget) widget.updateSnapshot(widgetProps(state));
  } catch {
    widget = null;
  }
}
